import type { Metadata } from "next";

import { roleLabels, parseRoles } from "@/lib/authentication/permissions";
import { requireSession } from "@/lib/authentication/session";

export const instant = false;

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user } = await requireSession();
  const roles = parseRoles(user.role).map((r) => roleLabels[r]);

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">
        Welcome, {user.name || user.email}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Signed in as {user.email} ({roles.join(", ")}). Build your app from here.
      </p>
    </>
  );
}
