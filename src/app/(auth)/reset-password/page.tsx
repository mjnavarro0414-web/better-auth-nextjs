import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { buttonStyles } from "@/styles/button-styles";
import { ResetPasswordForm } from "@/features/authentication/components/forms/ResetPasswordForm";
import { routes } from "@/lib/routes";
import type { Metadata } from "next";
import Link from "next/link";

export const instant = false;

export const metadata: Metadata = { title: "Choose a new password" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Better Auth redirects here from the emailed link with ?token=… or ?error=INVALID_TOKEN.
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  const hasError = typeof params.error === "string";

  if (!token || hasError) {
    return (
      <>
        <AuthHeading
          title="This link has expired"
          description="Reset links work once and expire after 30 minutes. Request a new one to continue."
        />
        <Link
          href={routes.forgotPassword}
          className={buttonStyles({ className: "w-full" })}
        >
          Request a new link
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Choose a new password"
        description="After saving, you'll be signed out on every device and can sign in with the new password."
      />
      <ResetPasswordForm token={token} />
      <AuthFooter>
        <Link href={routes.signIn} className={textLink}>
          Back to sign in
        </Link>
      </AuthFooter>
    </>
  );
}
