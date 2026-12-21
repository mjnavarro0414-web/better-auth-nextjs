import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, haveIBeenPwned, jwt } from "better-auth/plugins";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "@/env";
import {
  passwordChangedEmail,
  resetPasswordEmail,
  sendEmailInBackground,
  verificationEmail,
} from "@/lib/authentication/email";

import { siteConfig } from "@/lib/site";
import { CAPTCHA_ENABLED } from "./captcha";
import { ac, DEFAULT_ROLE, roles } from "./permissions";
import { EMAIL_VERIFICATION_REQUIRED } from "./verification";

const socialProviders = {
  ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
    ? {
        github: {
          clientId: env.GITHUB_CLIENT_ID,
          clientSecret: env.GITHUB_CLIENT_SECRET,
        },
      }
    : {}),
  ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account" as const,
        },
      }
    : {}),
};

export type SocialProvider = "github" | "google";

/** Providers with credentials configured; the UI renders a button for each. */
export const enabledSocialProviders = Object.keys(
  socialProviders,
) as SocialProvider[];

export const auth = betterAuth({
  appName: siteConfig.name,
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.BETTER_AUTH_URL],

  database: drizzleAdapter(db, { provider: "pg", schema }),

  emailAndPassword: {
    enabled: true,
    // When on, no session is created until the email is verified (see verification.ts).
    requireEmailVerification: EMAIL_VERIFICATION_REQUIRED,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 60 * 30, // 30 minutes
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      sendEmailInBackground(
        resetPasswordEmail({ to: user.email, name: user.name, url }),
      );
    },
    onPasswordReset: async ({ user }) => {
      sendEmailInBackground(
        passwordChangedEmail({ to: user.email, name: user.name }),
      );
    },
  },

  emailVerification: {
    sendOnSignUp: EMAIL_VERIFICATION_REQUIRED,
    // An unverified user who tries to sign in gets a fresh link.
    sendOnSignIn: EMAIL_VERIFICATION_REQUIRED,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24, // 24 hours
    sendVerificationEmail: async ({ user, url }) => {
      sendEmailInBackground(
        verificationEmail({ to: user.email, name: user.name, url }),
      );
    },
  },

  socialProviders,

  account: {
    accountLinking: {
      enabled: true,
      // Only link an OAuth account to an existing user whose email is already
      // verified (prevents pre-account-takeover). This is the default; kept explicit.
      requireLocalEmailVerified: true,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // extend the session at most once a day
    cookieCache: {
      // Signed cookie that caches the session for 5 minutes, saving a database
      // round trip on most requests. Revoked sessions stay valid until it expires.
      enabled: true,
      maxAge: 60 * 5,
    },
  },

  // Applies to requests hitting /api/auth/* directly. Server actions call
  // auth.api.* in-process, so they are rate limited separately (lib/rate-limit.ts).
  // "database" storage is shared across serverless instances; "memory" is not.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
  },

  // Credential flows run through server actions (validated and rate limited
  // there), so their HTTP endpoints are closed. Remove entries from this list
  // if you add the Better Auth client SDK and call these from the browser.
  disabledPaths: [
    "/sign-up/email",
    "/sign-in/email",
    "/request-password-reset",
    "/reset-password",
    "/send-verification-email",
    "/change-password",
  ],

  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
    database: {
      // Fetch session + user in a single query.
      joins: true,
    },
  },

  plugins: [
    // Rejects passwords found in known breaches on sign-up, reset and change.
    // Only the first 5 characters of the password's SHA-1 hash leave the server.
    haveIBeenPwned(),
    // Roles, permissions and user management. Adds user.role, user.banned,
    // user.banReason, user.banExpires and session.impersonatedBy.
    // Users can never set their own role: the field is not accepted as input.
    admin({
      ac,
      roles,
      defaultRole: DEFAULT_ROLE,
      // Accounts with these roles can't be impersonated (nobody has "impersonate-admins").
      // Who may manage accounts at all is decided by the roles' permissions: only owner.
      adminRoles: ["owner", "admin"],
      bannedUserMessage:
        "This account has been suspended. Contact support if you think this is a mistake.",
    }),
    // Issues short-lived Ed25519 JWTs for an external API (lib/api.ts) and publishes
    // the public keys at /api/auth/jwks. The API verifies iss, aud and exp,
    // so the backend must expect this issuer and AUTH_AUDIENCE.
    jwt({
      jwks: { keyPairConfig: { alg: "EdDSA", crv: "Ed25519" } },
      jwt: {
        issuer: env.BETTER_AUTH_URL,
        audience: env.AUTH_AUDIENCE,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ role: user.role ?? DEFAULT_ROLE }),
      },
      // Tokens are fetched server-side with auth.api.getToken (lib/api.ts);
      // don't attach one to every get-session response.
      disableSettingJwtHeader: true,
    }),
    // Off by default: see CAPTCHA_ENABLED.
    ...(CAPTCHA_ENABLED
      ? [
          captcha({
            provider: "cloudflare-turnstile",
            secretKey: env.TURNSTILE_SECRET_KEY!,
            // optional:
            // endpoints: ["/sign-up/email", "/sign-in/email", "/forget-password"],
          }),
        ]
      : []),

    // Must stay last: lets auth.api.* set cookies from server actions.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
