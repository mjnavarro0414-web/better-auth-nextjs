import "server-only";

import { createHash } from "node:crypto";

import { lt, sql } from "drizzle-orm";
import { after } from "next/server";

import { db } from "@/db";
import { actionRateLimit } from "@/db/schema";

export type RateLimitRule = {
  /** Logical bucket, e.g. "sign-in:email". */
  scope: string;
  /** Value being limited, e.g. an email or IP. Hashed before storage. */
  identifier: string;
  limit: number;
  windowSeconds: number;
};

export type RateLimitResult =
  | { success: true }
  | { success: false; retryAfterSeconds: number };

const hashKey = (scope: string, identifier: string) =>
  `${scope}:${createHash("sha256").update(identifier).digest("base64url")}`;

/**
 * Atomic fixed-window counter: a single INSERT … ON CONFLICT statement, so it
 * is race-free across serverless instances and works over Neon's HTTP driver.
 * Uses the database clock to avoid skew between instances.
 */
async function consume({
  scope,
  identifier,
  limit,
  windowSeconds,
}: RateLimitRule): Promise<RateLimitResult> {
  const window = sql`(${windowSeconds}::integer * interval '1 second')`;
  const expired = sql`${actionRateLimit.windowStart} <= now() - ${window}`;

  const [row] = await db
    .insert(actionRateLimit)
    .values({
      key: hashKey(scope, identifier),
      count: 1,
      windowStart: sql`now()`,
    })
    .onConflictDoUpdate({
      target: actionRateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${actionRateLimit.count} + 1 end`,
        windowStart: sql`case when ${expired} then now() else ${actionRateLimit.windowStart} end`,
      },
    })
    .returning({
      count: actionRateLimit.count,
      retryAfterSeconds: sql<number>`greatest(1, ceil(extract(epoch from (${actionRateLimit.windowStart} + ${window} - now()))))::integer`,
    });

  if (!row || row.count <= limit) return { success: true };
  return { success: false, retryAfterSeconds: Number(row.retryAfterSeconds) };
}

/**
 * Consumes one attempt from every rule. Fails if any rule is exhausted.
 *
 * Fails open on database errors: if the database is unreachable the auth call
 * that follows fails anyway, and locking every user out would be worse.
 */
export async function rateLimit(
  rules: RateLimitRule[],
): Promise<RateLimitResult> {
  scheduleCleanup();

  try {
    const results = await Promise.all(rules.map(consume));
    const blocked = results.filter((r) => !r.success);
    if (blocked.length === 0) return { success: true };
    return {
      success: false,
      retryAfterSeconds: Math.max(...blocked.map((r) => r.retryAfterSeconds)),
    };
  } catch (error) {
    console.error("[rate-limit] check failed, allowing request", error);
    return { success: true };
  }
}

/** Roughly 1 in 100 calls deletes counters idle for over a day. */
function scheduleCleanup() {
  if (Math.random() > 0.01) return;

  const cleanup = async () => {
    try {
      await db
        .delete(actionRateLimit)
        .where(lt(actionRateLimit.windowStart, sql`now() - interval '1 day'`));
    } catch (error) {
      console.error("[rate-limit] cleanup failed", error);
    }
  };

  try {
    after(cleanup);
  } catch {
    void cleanup();
  }
}

/**
 * Client IP for rate limiting. Vercel, Netlify, Cloudflare and most managed
 * platforms overwrite these headers. When self-hosting, make sure your reverse
 * proxy sets them; otherwise clients can spoof them.
 */
export function getClientIp(requestHeaders: Headers): string {
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (forwardedFor) return forwardedFor;

  return "unknown";
}
