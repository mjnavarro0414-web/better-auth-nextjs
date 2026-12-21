import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

import { isProtectedRoute, routes } from "@/lib/routes";

/**
 * Next.js 16 "proxy" (formerly middleware).
 *
 * Optimistic page protection: checks only that a session cookie exists, with no
 * database call, so it adds no latency. It is NOT the security boundary. Every
 * protected page and server action validates the session with requireSession().
 *
 * Auth pages are deliberately not redirected here based on the cookie: a stale
 * cookie would bounce users between /sign-in and /dashboard forever. The (auth)
 * layout performs that redirect after a real session check instead.
 */

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isProtectedRoute(pathname)) return NextResponse.next();
  if (getSessionCookie(request)) return NextResponse.next();

  const signInUrl = new URL(routes.signIn, request.url);
  signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  // Everything except API routes, Next.js internals and static files.
  // Which paths are protected is decided by isProtectedRoute() in lib/routes.ts.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
