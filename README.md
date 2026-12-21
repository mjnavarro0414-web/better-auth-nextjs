# Extraction notes

This boilerplate was extracted from the E-Cemetery frontend's Better Auth setup on 2026-12-21.
This file records what came over, what changed, and what has and hasn't been checked.

## Status

- `npm run typecheck`, `npm run lint` and `next build` pass.
- **Not yet tested** against a real database or in a browser: sign-up, email verification,
  password reset and social sign-in haven't been run end to end.
- Nothing is committed yet.

## Carried over from E-Cemetery

- **Auth pages**: sign in, sign up, verify email, forgot password, reset password.
- **Server actions** for every form, rate limited per IP and per email (Postgres-backed limiter).
  Credential endpoints stay disabled over HTTP (`disabledPaths`); forms go through server actions.
- **Settings page**: change password, list devices, sign out one or all other devices.
- **Users admin page** (`/admin/users`): search, change role, suspend/restore.
- **Better Auth plugins**: `admin` (roles), `haveIBeenPwned`, `jwt` (Ed25519, 15 min), optional
  Turnstile `captcha`, `nextCookies`.
- **Resend emails** (verification, reset, password changed); printed to the console in
  development without a key.
- **`lib/api.ts`**: calls a separate backend (`API_URL`) with a short-lived JWT, verified against
  `/api/auth/jwks`.
- `proxy.ts` cookie check, open-redirect-safe `callbackUrl`, security headers, Zod env validation,
  `scripts/set-owner.ts`, and a fresh Drizzle migration for the 7 auth tables.

## Changed or removed

| Area | E-Cemetery | Boilerplate |
| --- | --- | --- |
| Roles | `user`, `crew`, `staff`, `admin`, `owner` | `user`, `admin`, `owner` |
| Permissions | `record`, `job` resources | one example `project` resource |
| Emails | + payment reminder, visit-done | auth emails only |
| Admin actions / set-owner | write to `audit_log` | no audit log |
| Auth brand | handwritten cemetery logo | plain text from `lib/site.ts` |
| Styling | cemetery theme and fonts | small colour token set in `globals.css`, with dark mode |
| Social sign-in buttons | commented out | on (shown only when keys are set) |
| Email verification | off | **on by default** |
| Plugin order | captcha added after `nextCookies()` | `nextCookies()` last |
| `drizzle.config.ts` | requires `MIGRATION_DATABASE_URL` | falls back to `DATABASE_URL`; `strict` option removed |
| Signed-in home (`homeFor`) | owner / admin / crew / dashboard | users page for owners, dashboard for everyone else |

## Possible bug to fix in E-Cemetery

In E-Cemetery's `src/lib/authentication/auth.ts`, the captcha plugin is spread **after**
`nextCookies()`, which Better Auth expects to be the last plugin. It's harmless while
`CAPTCHA_ENABLED` is false, but should be reordered before turning the captcha on.

## Versions

Fresh installs resolved newer versions than E-Cemetery uses: better-auth 1.7.31, Next 16.5.3,
drizzle-orm / drizzle-kit 1.0.0-rc.5. `package-lock.json` pins these.
