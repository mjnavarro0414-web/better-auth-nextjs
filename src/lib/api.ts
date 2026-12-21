import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { env } from "@/env";
import { auth } from "@/lib/authentication/auth";

/**
 * Client for a separate backend API (API_URL). Server-side only: the browser never sees
 * the token. Each call asks Better Auth for a short-lived JWT for the current
 * session and sends it as "Authorization: Bearer <token>".
 */

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      /** 0 when the API could not be reached or no token could be had */
      status: number;
      /** For logs: prefixed with where it came from, "[API] ..." */
      error: string;
      /** The API's own message, safe to show a user (empty when it sent none) */
      message: string;
      /** Field-by-field problems on a 400, keyed by the API's field names ("last_name") */
      fields?: Record<string, string>;
    };

/**
 * One token per server request, shared by every apiFetch in it (React cache),
 * so a page making several calls asks Better Auth once.
 */
const sessionToken = cache(
  async (): Promise<{ token: string } | { error: string }> => {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session) return { error: "not signed in to the frontend" };
    try {
      const { token } = await auth.api.getToken({ headers: reqHeaders });
      return { token };
    } catch (err) {
      console.error("[api] could not get a token for the API", err);
      return {
        error: `could not get a token for the API: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  },
);

/** What `binary: true` returns: a file the API sent, such as a photo. */
export type ApiFile = { contentType: string; bytes: ArrayBuffer };

/**
 * Calls the API as the signed-in user. `path` starts with "/", e.g. "/api/me". A string body
 * is sent as JSON; a FormData body as a form, for uploads. With `binary`, a successful answer is
 * returned as an ApiFile rather than parsed as JSON.
 */
export async function apiFetch<T = unknown>(
  path: string,
  init: RequestInit & { anonymous?: boolean; binary?: boolean } = {},
): Promise<ApiResult<T>> {
  const { anonymous, binary, ...rest } = init;
  const reqHeaders = new Headers(rest.headers);

  if (!anonymous) {
    const t = await sessionToken();
    if ("error" in t) return { ok: false, status: 0, error: `[frontend] ${t.error}`, message: "" };
    reqHeaders.set("Authorization", `Bearer ${t.token}`);
  }
  // A FormData body sets its own type (with the form's boundary): leave it alone.
  if (typeof rest.body === "string" && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(`${env.API_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
      cache: "no-store",
      signal: rest.signal ?? AbortSignal.timeout(10_000),
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: `API unreachable at ${env.API_URL} (${err instanceof Error ? err.message : String(err)})`,
      message: "",
    };
  }

  if (binary && res.ok) {
    const file: ApiFile = {
      contentType: res.headers.get("Content-Type") ?? "application/octet-stream",
      bytes: await res.arrayBuffer(),
    };
    return { ok: true, status: res.status, data: file as T };
  }

  const body: unknown =
    res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const b = (body && typeof body === "object" ? body : {}) as {
      error?: unknown;
      fields?: unknown;
    };
    const message = typeof b.error === "string" ? b.error : "";
    const fields =
      b.fields && typeof b.fields === "object"
        ? (b.fields as Record<string, string>)
        : undefined;
    return {
      ok: false,
      status: res.status,
      error: `[API] ${message || res.statusText}`,
      message,
      fields,
    };
  }
  return { ok: true, status: res.status, data: body as T };
}

/**
 * For pages and loaders: the data, or an error thrown to the nearest error
 * boundary. Use apiFetch directly when a failure is part of the flow (a form).
 */
export async function apiData<T>(
  path: string,
  init?: RequestInit & { anonymous?: boolean },
): Promise<T> {
  const result = await apiFetch<T>(path, init);
  if (!result.ok) throw new Error(`${path}: ${result.error}`);
  return result.data;
}
