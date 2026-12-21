# Better Auth boilerplate

Next.js 16 (App Router) + Better Auth + Drizzle (Postgres/Neon) + Tailwind v4.
A starting point for new projects that need production-ready authentication.

## What's included

- **Email + password**: sign up, sign in ("keep me signed in"), sign out
- **Email verification** (on by default, `lib/authentication/verification.ts`), with resend
- **Password reset**: request link, choose new password, "password changed" email, all sessions revoked
- **Settings page**: change password, list devices, sign out one or all other devices
- **Social sign-in**: GitHub and Google, shown only when their keys are set
- **Roles and permissions** (Better Auth `admin` plugin): `user`, `admin`, `owner`, with a pure `can()` check that matches the server
- **Users admin page** (`/admin/users`): search, change role, suspend/restore
- **Rate limiting**: Better Auth's own for `/api/auth/*`, plus a Postgres-backed limiter for server actions (per IP and per email)
- **Breached-password check** (`haveIBeenPwned` plugin)
- **Optional Cloudflare Turnstile** captcha (`CAPTCHA_ENABLED` in `lib/authentication/captcha.ts`)
- **JWT for a separate backend** (`jwt` plugin, Ed25519, 15 min): `lib/api.ts` calls `API_URL` with a bearer token; the backend verifies it against `/api/auth/jwks`
- **Emails** through Resend; without a key in development they're printed to the server console
- Security headers, open-redirect-safe `callbackUrl`, and no account enumeration through responses or timing

## How it's wired

| Piece | File |
| --- | --- |
| Better Auth config | `src/lib/authentication/auth.ts` |
| Roles and permissions | `src/lib/authentication/permissions.ts` |
| Session helpers (`getSession`, `requireSession`, `requirePermission`) | `src/lib/authentication/session.ts` |
| Server actions for every form | `src/actions/{auth,account,admin}.ts` |
| Routes and protected prefixes | `src/lib/routes.ts` |
| Optimistic cookie check (not the security boundary) | `src/proxy.ts` |
| Auth tables | `src/db/schema/auth.ts`, `src/db/schema/rate-limit.ts` |
| Env validation | `src/env.ts` |

Credential flows run through **server actions** (validated with Zod and rate limited there), so their
HTTP endpoints are switched off in `disabledPaths`. If you add the Better Auth client SDK and call them
from the browser, remove them from that list.

Every protected page and server action must call `requireSession()` or `requirePermission()`;
`proxy.ts` only checks that a cookie exists.

## Getting started

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL
npm run db:migrate            # creates the auth tables (migration is in drizzle/)
npm run dev
```

Sign up at http://localhost:3000/sign-up. The verification link prints in the terminal until you set
`RESEND_API_KEY`. Then make yourself the owner:

```bash
npm run set-owner -- you@example.com
```

## Making it yours

- **Name**: `src/lib/site.ts` (used in emails and page titles)
- **Colors**: the tokens at the top of `src/app/globals.css`
- **Roles**: edit `statement` and `roles` in `permissions.ts`, then `homeFor()` in `home.ts`
- **Protected pages**: add prefixes to `PROTECTED_ROUTE_PREFIXES` in `routes.ts`
- **Your tables**: add files under `src/db/schema/`, export them from `schema/index.ts`, then `npm run db:generate`
- **New Better Auth plugins**: add them in `auth.ts`, run `npm run auth:generate` to update `schema/auth.ts`, then `npm run db:generate`
- **No separate backend?** Remove the `jwt` plugin from `auth.ts`, delete `lib/api.ts`, and drop `API_URL`/`AUTH_AUDIENCE` from `env.ts`
