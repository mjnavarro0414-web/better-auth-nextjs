<<<<<<< HEAD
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
=======
What this boilerplate contains, the defaults it ships with, and what has and hasn't been checked.

## Status

- `npm run typecheck`, `npm run lint` and `next build` pass.
- **Not yet tested** against a real database or in a browser: sign-up, email verification,
  password reset and social sign-in haven't been run end to end.

## What's included

- **Auth pages**: sign in, sign up, verify email, forgot password, reset password.
- **Server actions** for every form, rate limited per IP and per email (Postgres-backed limiter).
  Credential endpoints are disabled over HTTP (`disabledPaths`); forms go through server actions.
- **Settings page**: change password, list devices, sign out one or all other devices.
- **Users admin page** (`/admin/users`): search, change role, suspend/restore.
- **Better Auth plugins**: `admin` (roles), `haveIBeenPwned`, `jwt` (Ed25519, 15 min), optional
  Turnstile `captcha`, and `nextCookies` (always last).
- **Resend emails** (verification, reset, password changed); printed to the console in
  development without a key.
- **`lib/api.ts`**: calls a separate backend (`API_URL`) with a short-lived JWT, verified against
  `/api/auth/jwks`.
- `proxy.ts` cookie check, open-redirect-safe `callbackUrl`, security headers, Zod env validation,
  `scripts/set-owner.ts`, and a Drizzle migration for the 7 auth tables.

## Defaults

| Area | Default | Where to change it |
| --- | --- | --- |
| Roles | `user`, `admin`, `owner` | `src/lib/authentication/permissions.ts` |
| Permissions | one example `project` resource | `statement` in `permissions.ts` |
| Signed-in home | users page for owners, dashboard for everyone else | `homeFor()` in `home.ts` |
| Email verification | **on** | `src/lib/authentication/verification.ts` |
| Captcha (Turnstile) | off | `src/lib/authentication/captcha.ts` |
| Social sign-in buttons | shown only when GitHub/Google keys are set | `.env` |
| Emails | verification, reset, password changed | `src/lib/authentication/email.ts` |
| Brand | plain text app name | `src/lib/site.ts` |
| Styling | small colour token set, with dark mode | top of `src/app/globals.css` |
| Migrations database | `MIGRATION_DATABASE_URL`, falling back to `DATABASE_URL` | `drizzle.config.ts` |

## Versions

better-auth 1.7.31, Next 16.5.3, drizzle-orm / drizzle-kit 1.0.0-rc.5, pinned in
`package-lock.json`.
>>>>>>> 76e0205a2c65883eceeed373321cfa633d06d96d
