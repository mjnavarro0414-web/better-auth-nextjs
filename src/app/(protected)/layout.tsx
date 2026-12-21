import Link from "next/link";

import { SignOutButton } from "@/features/authentication/components/SignOutButton";
import { can } from "@/lib/authentication/permissions";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

export const instant = false;

const navLink = "text-sm text-ink-muted hover:text-ink";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // proxy.ts only checks that a cookie exists; this validates the session.
  // Pages and server actions still check for themselves.
  const { user } = await requireSession();
  const canManageUsers = can(user.role, { user: ["list"] });

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6">
          <Link href={routes.dashboard} className="font-semibold">
            {siteConfig.name}
          </Link>
          <Link href={routes.dashboard} className={navLink}>
            Dashboard
          </Link>
          {canManageUsers ? (
            <Link href={routes.adminUsers} className={navLink}>
              Users
            </Link>
          ) : null}
          <Link href={routes.settings} className={navLink}>
            Settings
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-ink-subtle sm:inline">
              {user.email}
            </span>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
