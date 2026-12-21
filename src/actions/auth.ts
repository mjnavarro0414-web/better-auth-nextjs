"use server";

import {
  authErrorState,
  getErrorCode,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { auth, enabledSocialProviders } from "@/lib/authentication/auth";
import { getClientIp, rateLimit } from "@/lib/authentication/rate-limit";
import { EMAIL_VERIFICATION_REQUIRED } from "@/lib/authentication/verification";
import { routes, safeCallbackUrl } from "@/lib/routes";
import { FormState } from "@/lib/form-state";
import {
  clearPendingVerificationEmail,
  setPendingVerificationEmail,
} from "@/lib/authentication/pending-verification";
import {
  forgotPasswordSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  socialProviderSchema,
} from "@/lib/validation";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

const field = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

/* ─── Sign in ────────────────────────────────────────────────────── */

export async function signInAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const fields = { email: field(formData, "email") };

  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error, fields);

  const { email, password, rememberMe, callbackUrl } = parsed.data;
  const requestHeaders = await headers();

  const limit = await rateLimit([
    {
      scope: "sign-in:ip",
      identifier: getClientIp(requestHeaders),
      limit: 20,
      windowSeconds: 10 * MINUTE,
    },
    {
      scope: "sign-in:email",
      identifier: email,
      limit: 10,
      windowSeconds: 15 * MINUTE,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

  try {
    await auth.api.signInEmail({
      body: { email, password, rememberMe, callbackURL: routes.verifyEmail },
      headers: requestHeaders,
    });
  } catch (error) {
    // Correct password but unverified email: Better Auth has already sent a
    // fresh verification link (emailVerification.sendOnSignIn).
    if (getErrorCode(error) === "EMAIL_NOT_VERIFIED") {
      await setPendingVerificationEmail(email);
      redirect(routes.verifyEmail);
    }
    return authErrorState(error, fields);
  }

  await clearPendingVerificationEmail();
  // With no page asked for, go home: the home page sends each person to their own dashboard.
  redirect(safeCallbackUrl(callbackUrl, routes.home));
}

/* ─── Sign up ────────────────────────────────────────────────────── */

export async function signUpAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const fields = {
    name: field(formData, "name"),
    email: field(formData, "email"),
  };

  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error, fields);

  const { name, email, password } = parsed.data;
  const requestHeaders = await headers();

  const limit = await rateLimit([
    {
      scope: "sign-up:ip",
      identifier: getClientIp(requestHeaders),
      limit: 5,
      windowSeconds: HOUR,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

  try {
    // With requireEmailVerification, an existing email returns a fake success
    // (no account enumeration) and no session is created.
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: routes.verifyEmail },
      headers: requestHeaders,
    });
  } catch (error) {
    return authErrorState(error, fields);
  }

  // Without verification, signing up has already signed the person in.
  if (!EMAIL_VERIFICATION_REQUIRED) redirect(routes.dashboard);

  await setPendingVerificationEmail(email);
  redirect(routes.verifyEmail);
}

/* ─── Social sign in ─────────────────────────────────────────────── */

export async function signInSocialAction(formData: FormData): Promise<void> {
  const provider = socialProviderSchema.safeParse(formData.get("provider"));
  if (!provider.success || !enabledSocialProviders.includes(provider.data)) {
    redirect(`${routes.signIn}?error=provider_unavailable`);
  }

  const requestHeaders = await headers();
  const limit = await rateLimit([
    {
      scope: "social:ip",
      identifier: getClientIp(requestHeaders),
      limit: 30,
      windowSeconds: 10 * MINUTE,
    },
  ]);
  if (!limit.success) redirect(`${routes.signIn}?error=rate_limited`);

  const { url } = await auth.api.signInSocial({
    body: {
      provider: provider.data,
      callbackURL: safeCallbackUrl(formData.get("callbackUrl")),
      errorCallbackURL: routes.signIn,
    },
    headers: requestHeaders,
  });

  if (!url) redirect(`${routes.signIn}?error=provider_unavailable`);
  redirect(url);
}

/* ─── Sign out ───────────────────────────────────────────────────── */

export async function signOutAction(): Promise<void> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    // Already signed out or session gone: nothing to revoke.
    console.warn("[auth] sign-out failed", getErrorCode(error) ?? error);
  }
  redirect(routes.signIn);
}

/* ─── Password reset ─────────────────────────────────────────────── */

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const fields = { email: field(formData, "email") };

  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error, fields);

  const { email } = parsed.data;
  const requestHeaders = await headers();

  const limit = await rateLimit([
    {
      scope: "forgot-password:ip",
      identifier: getClientIp(requestHeaders),
      limit: 10,
      windowSeconds: HOUR,
    },
    {
      scope: "forgot-password:email",
      identifier: email,
      limit: 3,
      windowSeconds: HOUR,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

  try {
    // Responds identically whether or not the account exists.
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: routes.resetPassword },
      headers: requestHeaders,
    });
  } catch (error) {
    return authErrorState(error, fields);
  }

  return {
    status: "success",
    message: `If an account exists for ${email}, a link to reset your password is on its way. It expires in 30 minutes.`,
    fields,
  };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error);

  const { token, password } = parsed.data;
  const requestHeaders = await headers();

  const limit = await rateLimit([
    {
      scope: "reset-password:ip",
      identifier: getClientIp(requestHeaders),
      limit: 10,
      windowSeconds: HOUR,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

  try {
    // Also revokes every existing session (revokeSessionsOnPasswordReset).
    await auth.api.resetPassword({
      body: { token, newPassword: password },
      headers: requestHeaders,
    });
  } catch (error) {
    return authErrorState(error);
  }

  redirect(`${routes.signIn}?reset=success`);
}

/* ─── Email verification ─────────────────────────────────────────── */

export async function resendVerificationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const fields = { email: field(formData, "email") };

  const parsed = resendVerificationSchema.safeParse(
    Object.fromEntries(formData),
  );
  if (!parsed.success) return validationErrorState(parsed.error, fields);

  const { email } = parsed.data;
  const requestHeaders = await headers();

  const limit = await rateLimit([
    {
      scope: "resend-verification:ip",
      identifier: getClientIp(requestHeaders),
      limit: 10,
      windowSeconds: HOUR,
    },
    {
      scope: "resend-verification:email",
      identifier: email,
      limit: 3,
      windowSeconds: HOUR,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

  try {
    // Responds identically for unknown, unverified and verified addresses.
    await auth.api.sendVerificationEmail({
      body: { email, callbackURL: routes.verifyEmail },
      headers: requestHeaders,
    });
  } catch (error) {
    return authErrorState(error, fields);
  }

  await setPendingVerificationEmail(email);

  return {
    status: "success",
    message: `If ${email} is waiting to be verified, a new link is on its way.`,
    fields,
  };
}
