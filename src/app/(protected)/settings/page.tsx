import { SessionList } from "@/features/authentication/components/SessionList";
import { ChangePasswordForm } from "@/features/authentication/components/forms/ChangePasswordForm";
import { auth } from "@/lib/authentication/auth";
import { requireSession } from "@/lib/authentication/session";
import type { Metadata } from "next";
import { headers } from "next/headers";

export const instant = false;

export const metadata: Metadata = { title: "Settings" };

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t border-line py-10 md:grid-cols-[16rem_1fr] md:gap-10">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const { session } = await requireSession();
  const requestHeaders = await headers();

  const [sessions, accounts] = await Promise.all([
    auth.api.listSessions({ headers: requestHeaders }),
    auth.api.listUserAccounts({ headers: requestHeaders }),
  ]);

  const hasPassword = accounts.some(
    (account) => account.providerId === "credential",
  );

  return (
    <>
      <h1 className="mb-6 text-xl font-semibold tracking-tight">Settings</h1>

      <Section
        title="Password"
        description="Changing your password signs you out on every other device."
      >
        {hasPassword ? (
          <ChangePasswordForm />
        ) : (
          <p className="text-sm text-ink-muted">
            You sign in with a connected account, so there&apos;s no password to
            change.
          </p>
        )}
      </Section>

      <Section
        title="Sessions"
        description="Devices currently signed in to your account. Sign out any you don't recognize."
      >
        <SessionList
          sessions={sessions.map(
            ({ id, userAgent, ipAddress, createdAt, updatedAt }) => ({
              id,
              userAgent,
              ipAddress,
              createdAt,
              updatedAt,
            }),
          )}
          currentSessionId={session.id}
        />
      </Section>
    </>
  );
}
