import "server-only";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { routes } from "../routes";
import { can, type Permissions } from "./permissions";

/**
 * Validates the session against the database (or the signed cookie cache).
 * Wrapped in React `cache()` so layouts, pages and components in the same
 * request share one lookup.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * Use at the top of every protected page and server action. proxy.ts only
 * performs an optimistic cookie check; this is the real authorization gate.
 */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect(routes.signIn);
  return session;
}

/**
 * Like getSession, but skips the 5-minute cookie cache and reads the database,
 * so a role change, ban or revoked session takes effect immediately.
 * Use for admin pages and any action gated by a permission.
 */
export const getFreshSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });
});

/**
 * Gate for permission-protected pages and server actions. Unauthenticated users
 * go to sign-in; signed-in users without the permission get a 404, so the
 * existence of admin pages isn't revealed.
 */
export async function requirePermission(permissions: Permissions) {
  const session = await getFreshSession();
  if (!session) redirect(routes.signIn);
  if (!can(session.user.role, permissions)) notFound();
  return session;
}
