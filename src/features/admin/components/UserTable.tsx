import {
  banUserAction,
  setUserRoleAction,
  unbanUserAction,
} from "@/actions/admin";

import {
  parseRoles,
  ROLE_NAMES,
  roleLabels,
} from "@/lib/authentication/permissions";
import { formatDate } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/SubmitButton";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date;
};

function Status({ user }: { user: AdminUser }) {
  const [label, className] = user.banned
    ? ["Suspended", "bg-danger-soft text-danger"]
    : user.emailVerified
      ? ["Active", "bg-accent-soft text-accent"]
      : ["Unverified", "bg-paper text-ink-muted"];
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

export function UserTable({
  users,
  currentUserId,
  canSetRole,
  canBan,
}: {
  users: AdminUser[];
  currentUserId: string;
  canSetRole: boolean;
  canBan: boolean;
}) {
  if (users.length === 0) {
    return (
      <p className="border-y border-line py-10 text-center text-sm text-ink-muted">
        No users match that search.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-line">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="text-[13px] text-ink-subtle">
          <tr className="border-b border-line">
            <th className="py-3 pr-4 font-medium">User</th>
            <th className="py-3 pr-4 font-medium">Role</th>
            <th className="py-3 pr-4 font-medium">Status</th>
            <th className="py-3 pr-4 font-medium">Joined</th>
            <th className="py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const role = parseRoles(user.role)[0]!;

            return (
              <tr key={user.id}>
                <td className="py-3 pr-4">
                  <p className="font-medium">
                    {user.name}
                    {isSelf ? (
                      <span className="font-normal text-ink-subtle">
                        {" "}
                        (you)
                      </span>
                    ) : null}
                  </p>
                  <p className="text-[13px] text-ink-subtle">{user.email}</p>
                </td>
                <td className="py-3 pr-4">
                  {canSetRole && !isSelf ? (
                    <form
                      action={setUserRoleAction}
                      className="flex items-center gap-2"
                    >
                      <input type="hidden" name="userId" value={user.id} />
                      <label htmlFor={`role-${user.id}`} className="sr-only">
                        Role for {user.email}
                      </label>
                      <select
                        id={`role-${user.id}`}
                        name="role"
                        defaultValue={role}
                        className="h-9 rounded-md border border-line bg-surface px-2 text-sm"
                      >
                        {ROLE_NAMES.map((name) => (
                          <option key={name} value={name}>
                            {roleLabels[name]}
                          </option>
                        ))}
                      </select>
                      <SubmitButton
                        variant="secondary"
                        size="sm"
                        pendingLabel="Saving…"
                      >
                        Save
                      </SubmitButton>
                    </form>
                  ) : (
                    roleLabels[role]
                  )}
                </td>
                <td className="py-3 pr-4">
                  <Status user={user} />
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-ink-muted">
                  {formatDate(user.createdAt)}
                </td>
                <td className="py-3 text-right">
                  {canBan && !isSelf ? (
                    <form
                      action={user.banned ? unbanUserAction : banUserAction}
                    >
                      <input type="hidden" name="userId" value={user.id} />
                      <SubmitButton
                        variant="ghost"
                        size="sm"
                        pendingLabel="Saving…"
                      >
                        {user.banned ? "Restore" : "Suspend"}
                      </SubmitButton>
                    </form>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
