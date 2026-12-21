import Link from "next/link";
import { redirect } from "next/navigation";

import { homeFor } from "@/lib/authentication/home";
import { getSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

/** Public landing page. Signed-in people go straight to their own home. */
export default async function Home() {
  // A real session check, not just the cookie, so a stale cookie can't bounce anyone.
  const session = await getSession();
  if (session) redirect(homeFor(session.user.role));

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{siteConfig.name}</h1>
      <p className="max-w-md text-ink-muted">{siteConfig.description}</p>
      <div className="flex gap-3">
        <Link href={routes.signIn} className={buttonStyles()}>
          Sign in
        </Link>
        <Link href={routes.signUp} className={buttonStyles({ variant: "secondary" })}>
          Create an account
        </Link>
      </div>
    </main>
  );
}
