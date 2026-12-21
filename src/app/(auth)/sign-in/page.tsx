import type { Metadata } from "next";
import Link from "next/link";

import { AuthBrand } from "@/features/authentication/components/AuthBrand";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { SignInForm } from "@/features/authentication/components/forms/SignInForm";
import { routes, safeCallbackUrl } from "@/lib/routes";
import { Notice } from "@/components/ui/Notice";
import { SocialSignIn } from "@/features/authentication/components/SocialSignIn";

export const instant = false;

export const metadata: Metadata = { title: "Sign in" };

const ERROR_MESSAGES: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password instead.",
  rate_limited: "Too many sign-in attempts. Try again in a few minutes.",
  provider_unavailable:
    "That sign-in option isn't available. Use your email and password.",
  access_denied: "Sign-in was cancelled before it finished.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const callbackUrl =
    typeof params.callbackUrl === "string"
      ? safeCallbackUrl(params.callbackUrl)
      : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  const passwordReset = params.reset === "success";

  return (
    <>
      <AuthBrand />
      <AuthHeading title="Sign in" description="Welcome back." />
      {passwordReset ? (
        <div className="mb-6">
          <Notice tone="success">
            Password updated. Sign in with your new password.
          </Notice>
        </div>
      ) : null}
      {error ? (
        <div className="mb-6">
          <Notice tone="error">
            {ERROR_MESSAGES[error] ?? "Sign-in didn't finish. Try again."}
          </Notice>
        </div>
      ) : null}
      <SocialSignIn callbackUrl={callbackUrl} />
      <SignInForm callbackUrl={callbackUrl} />

      <AuthFooter>
        New here?{" "}
        <Link href={routes.signUp} className={textLink}>
          Create an account
        </Link>
      </AuthFooter>
    </>
  );
}
