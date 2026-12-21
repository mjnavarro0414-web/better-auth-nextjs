"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/lib/authentication/auth";
import { ROLE_NAMES } from "@/lib/authentication/permissions";
import { requirePermission } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

/*
 * Every action re-checks the permission against the database (not the cookie
 * cache) before calling Better Auth, which checks it again on its side.
 */

const userIdSchema = z.string().min(1).max(255);

/**
 * Gives an account a role. Nobody can change their own (so the last owner can't
 * lock themselves out). The person is signed out everywhere so the new role
 * applies at once instead of after the 5-minute session cookie cache expires.
 */
export async function setUserRoleAction(formData: FormData): Promise<void> {
  const session = await requirePermission({ user: ["set-role"] });
  const userId = userIdSchema.safeParse(formData.get("userId"));
  const role = z.enum(ROLE_NAMES).safeParse(formData.get("role"));
  if (!userId.success || !role.success) return;
  if (userId.data === session.user.id) return;

  const requestHeaders = await headers();
  await auth.api.setRole({
    body: { userId: userId.data, role: role.data },
    headers: requestHeaders,
  });
  await auth.api.revokeUserSessions({
    body: { userId: userId.data },
    headers: requestHeaders,
  });

  revalidatePath(routes.adminUsers);
}

export async function banUserAction(formData: FormData): Promise<void> {
  const session = await requirePermission({ user: ["ban"] });

  const userId = userIdSchema.safeParse(formData.get("userId"));
  if (!userId.success || userId.data === session.user.id) return;

  const reason = z
    .string()
    .trim()
    .max(200)
    .safeParse(formData.get("banReason") ?? "");

  // Also deletes all of the user's sessions.
  await auth.api.banUser({
    body: {
      userId: userId.data,
      banReason: reason.success && reason.data ? reason.data : undefined,
    },
    headers: await headers(),
  });

  revalidatePath(routes.adminUsers);
}

export async function unbanUserAction(formData: FormData): Promise<void> {
  await requirePermission({ user: ["ban"] });

  const userId = userIdSchema.safeParse(formData.get("userId"));
  if (!userId.success) return;

  await auth.api.unbanUser({
    body: { userId: userId.data },
    headers: await headers(),
  });

  revalidatePath(routes.adminUsers);
}
