"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import {
  passwordChangedEmail,
  sendEmailInBackground,
} from "@/lib/authentication/email";
import type { FormState } from "@/lib/form-state";
import { requireSession } from "@/lib/authentication/session";
import { changePasswordSchema } from "@/lib/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { auth } from "@/lib/authentication/auth";
import { routes } from "@/lib/routes";

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error);

  const limit = await rateLimit([
    {
      scope: "change-password:user",
      identifier: user.id,
      limit: 5,
      windowSeconds: 15 * 60,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

  try {
    // Signs out every other device and issues a new session for this one.
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });
  } catch (error) {
    return authErrorState(error);
  }

  sendEmailInBackground(
    passwordChangedEmail({ to: user.email, name: user.name }),
  );
  revalidatePath(routes.settings);

  return {
    status: "success",
    message: "Password changed. Your other devices have been signed out.",
  };
}

const sessionIdSchema = z.string().min(1).max(255);

export async function revokeSessionAction(formData: FormData): Promise<void> {
  const { session: current } = await requireSession();

  const sessionId = sessionIdSchema.safeParse(formData.get("sessionId"));
  if (!sessionId.success || sessionId.data === current.id) return;

  const requestHeaders = await headers();

  // Session tokens never leave the server: the form only carries the session ID,
  // which is resolved to a token from this user's own session list.
  const sessions = await auth.api.listSessions({ headers: requestHeaders });
  const target = sessions.find((s) => s.id === sessionId.data);
  if (!target) return;

  await auth.api.revokeSession({
    body: { token: target.token },
    headers: requestHeaders,
  });
  revalidatePath(routes.settings);
}

export async function revokeOtherSessionsAction(): Promise<void> {
  await requireSession();
  await auth.api.revokeOtherSessions({ headers: await headers() });
  revalidatePath(routes.settings);
}
