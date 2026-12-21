import type { Metadata } from "next";
import Link from "next/link";

import { ResendVerificationForm } from "@/features/authentication/components/forms/ResendVerificationForm";
import { getPendingVerificationEmail } from "@/lib/authentication/pending-verification";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { routes } from "@/lib/routes";

export const instant = false;

export const metadata: Metadata = { title: "Verify your email" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Three ways to land here:
 * 1. After sign-up, or signing in unverified: "check your inbox".
 * 2. From an expired or invalid email link: Better Auth adds ?error=CODE.
 * 3. From a valid link: Better Auth signs the user in, and the (auth)
 *    layout forwards them to the dashboard before this page renders.
 */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;
  const pendingEmail = (await getPendingVerificationEmail()) ?? undefined;

  if (error) {
    const expired = error === "TOKEN_EXPIRED";
    return (
      <>
        <AuthHeading
          title={expired ? "This link has expired" : "This link isn't valid"}
          description="Verification links expire after 24 hours and stop working once a newer one is sent. Enter your email to get a new link."
        />
        <ResendVerificationForm defaultEmail={pendingEmail} />
        <AuthFooter>
          <Link href={routes.signIn} className={textLink}>
            Back to sign in
          </Link>
        </AuthFooter>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Check your email"
        description={
          pendingEmail ? (
            <>
              We sent a verification link to{" "}
              <span className="font-medium text-ink">{pendingEmail}</span>. Open
              it to finish setting up your account.
            </>
          ) : (
            "We sent you a verification link. Open it to finish setting up your account."
          )
        }
      />
      <p className="mb-5 text-sm text-ink-muted">
        Nothing arrived after a few minutes? Check your spam folder, or send a
        new link.
      </p>
      <ResendVerificationForm defaultEmail={pendingEmail} />
      <AuthFooter>
        Already verified?{" "}
        <Link href={routes.signIn} className={textLink}>
          Sign in
        </Link>
      </AuthFooter>
    </>
  );
}
