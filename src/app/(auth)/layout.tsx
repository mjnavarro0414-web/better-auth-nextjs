import { redirect } from "next/navigation";

import { homeFor } from "@/lib/authentication/home";
import { getSession } from "@/lib/authentication/session";

export const instant = false;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real session check (not just the cookie), so a stale cookie can't cause a redirect loop.
  const session = await getSession();

  if (session) redirect(homeFor(session.user.role));

  return (
    <div
      // The token palette (and the visitor's chosen colours), as on the home page.
      className="flex min-h-dvh flex-col items-center justify-center px-6 pt-12 pb-24"
    >
      <main className="w-full max-w-90">{children}</main>
    </div>
  );
}
