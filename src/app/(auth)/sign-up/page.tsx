import { AuthBrand } from "@/features/authentication/components/AuthBrand";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { SignUpForm } from "@/features/authentication/components/forms/SignUpForm";
import { SocialSignIn } from "@/features/authentication/components/SocialSignIn";
import { routes } from "@/lib/routes";
import type { Metadata } from "next";
import Link from "next/link";

// The layout redirects signed-in people away, which stops this page from rendering; without
// this, Next's dev check for an "instant" navigation reports an error on every such redirect.
export const instant = false;

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <AuthBrand />
      <AuthHeading
        title="Create an account"
        description="It takes less than a minute."
      />
      <SocialSignIn />
      <SignUpForm />
      <AuthFooter>
        Already have an account?{" "}
        <Link href={routes.signIn} className={textLink}>
          Sign in
        </Link>
      </AuthFooter>
    </>
  );
}
