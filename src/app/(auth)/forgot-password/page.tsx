import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/features/authentication/components/forms/ForgotPasswordForm";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { routes } from "@/lib/routes";

export const instant = false;

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        title="Reset your password"
        description="Enter the email you signed up with and we'll send you a link to choose a new password."
      />
      <ForgotPasswordForm />
      <AuthFooter>
        Remembered it?{" "}
        <Link href={routes.signIn} className={textLink}>
          Back to sign in
        </Link>
      </AuthFooter>
    </>
  );
}
