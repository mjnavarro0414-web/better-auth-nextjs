# Boilerplate notes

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
