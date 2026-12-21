import "server-only";

import { cookies } from "next/headers";

/**
 * Remembers which address is awaiting verification so /verify-email can show it
 * without putting the email in the URL (where it would end up in logs and history).
 */
const COOKIE_NAME = "pending_verification_email";

export async function setPendingVerificationEmail(email: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function getPendingVerificationEmail() {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export async function clearPendingVerificationEmail() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
