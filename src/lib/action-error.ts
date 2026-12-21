import "server-only";

import { isAPIError } from "better-auth/api";
import { z } from "zod";

import type { FormState } from "@/lib/form-state";

type Fields = Record<string, string>;

/** User-facing messages for Better Auth error codes. */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    "That email and password don't match. Check them and try again.",
  INVALID_PASSWORD: "Your current password is incorrect.",
  INVALID_TOKEN: "This link is invalid or has expired. Request a new one.",
  TOKEN_EXPIRED: "This link has expired. Request a new one.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Use 128 characters or fewer.",
  PASSWORD_COMPROMISED:
    "This password has appeared in a known data breach. Choose a different password.",
  USER_ALREADY_EXISTS:
    "An account with this email already exists. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Sign in instead.",
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    "Your account uses social sign-in, so it has no password to change.",
  SESSION_EXPIRED:
    "For your security, sign in again before making this change.",
  BANNED_USER:
    "This account has been suspended. Contact support if you think this is a mistake.",
};

const GENERIC_ERROR =
  "Something went wrong on our side. Try again in a moment.";

export function validationErrorState(
  error: z.ZodError,
  fields?: Fields,
): FormState {
  return {
    status: "error",
    fieldErrors: z.flattenError(error).fieldErrors as FormState["fieldErrors"],
    fields,
  };
}

export function rateLimitedState(
  retryAfterSeconds: number,
  fields?: Fields,
): FormState {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  const wait =
    retryAfterSeconds < 60
      ? `${retryAfterSeconds} seconds`
      : `${minutes} minute${minutes === 1 ? "" : "s"}`;
  return {
    status: "error",
    message: `Too many attempts. Try again in ${wait}.`,
    fields,
  };
}

/** Maps any thrown error to a safe FormState. Unknown errors are logged, never shown. */
export function authErrorState(error: unknown, fields?: Fields): FormState {
  if (isAPIError(error)) {
    const code = error.body?.code;
    const message = code ? AUTH_ERROR_MESSAGES[code] : undefined;
    if (message) return { status: "error", message, fields };

    if (error.statusCode >= 400 && error.statusCode < 500) {
      console.warn("[auth] unmapped client error", {
        code,
        message: error.message,
      });
      return {
        status: "error",
        message: error.body?.message ?? GENERIC_ERROR,
        fields,
      };
    }
  }

  console.error("[auth] unexpected error", error);
  return { status: "error", message: GENERIC_ERROR, fields };
}

export function getErrorCode(error: unknown): string | undefined {
  return isAPIError(error) ? error.body?.code : undefined;
}
