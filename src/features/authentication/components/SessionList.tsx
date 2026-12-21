import {
  revokeOtherSessionsAction,
  revokeSessionAction,
} from "@/actions/account";

import { describeUserAgent, formatDateTime } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/SubmitButton";

type SessionItem = {
  id: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Server Component: only IDs and display data are rendered.
 * Session tokens stay on the server (see revokeSessionAction).
 */
export function SessionList({
  sessions,
  currentSessionId,
}: {
  sessions: SessionItem[];
  currentSessionId: string;
}) {
  const sorted = [...sessions].sort((a, b) => {
    if (a.id === currentSessionId) return -1;
    if (b.id === currentSessionId) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
  const hasOthers = sorted.some((s) => s.id !== currentSessionId);

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {sorted.map((s) => {
          const isCurrent = s.id === currentSessionId;
          return (
            <li
              key={s.id}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {describeUserAgent(s.userAgent)}
                  {isCurrent ? (
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                      This device
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[13px] text-ink-subtle">
                  {isCurrent
                    ? "Active now"
                    : `Last active ${formatDateTime(s.updatedAt)}`}
                  {s.ipAddress ? `, IP ${s.ipAddress}` : ""}
                </p>
              </div>
              {isCurrent ? null : (
                <form action={revokeSessionAction}>
                  <input type="hidden" name="sessionId" value={s.id} />
                  <SubmitButton
                    variant="secondary"
                    size="sm"
                    pendingLabel="Signing out…"
                  >
                    Sign out
                  </SubmitButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      {hasOthers ? (
        <form action={revokeOtherSessionsAction} className="mt-5">
          <SubmitButton variant="secondary" pendingLabel="Signing out…">
            Sign out of all other devices
          </SubmitButton>
        </form>
      ) : (
        <p className="mt-4 text-sm text-ink-subtle">
          You&apos;re not signed in anywhere else.
        </p>
      )}
    </div>
  );
}
