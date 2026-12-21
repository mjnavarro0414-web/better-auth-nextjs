import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";

import { auth } from "@/lib/authentication/auth";
import { can } from "@/lib/authentication/permissions";
import { routes } from "@/lib/routes";
import { requirePermission } from "@/lib/authentication/session";
import { buttonStyles } from "@/styles/button-styles";
import { UserTable } from "@/features/admin/components/UserTable";

export const instant = false;

export const metadata: Metadata = { title: "Users" };

const PAGE_SIZE = 25;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Fresh database check; users without the permission get a 404.
  const session = await requirePermission({ user: ["list"] });

  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = Math.max(
    1,
    Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) ||
      1,
  );

  const { users, total } = await auth.api.listUsers({
    query: {
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      sortBy: "createdAt",
      sortDirection: "desc",
      ...(query
        ? {
            searchValue: query,
            searchField: "email" as const,
            searchOperator: "contains" as const,
          }
        : {}),
    },
    headers: await headers(),
  });

  const pageHref = (target: number) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (target > 1) search.set("page", String(target));
    const qs = search.toString();
    return qs ? `${routes.adminUsers}?${qs}` : routes.adminUsers;
  };

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Users</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Changing a role or suspending someone signs them out on every
            device.
          </p>
        </div>
        <form className="flex gap-2" role="search">
          <label htmlFor="q" className="sr-only">
            Search by email
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search by email"
            className="h-9 w-56 rounded-md border border-line bg-surface px-3 text-sm outline-none focus-visible:border-accent"
          />
          <button
            type="submit"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            Search
          </button>
        </form>
      </div>

      <UserTable
        users={users}
        currentUserId={session.user.id}
        canSetRole={can(session.user.role, { user: ["set-role"] })}
        canBan={can(session.user.role, { user: ["ban"] })}
      />

      <div className="mt-5 flex items-center justify-between gap-4 text-sm text-ink-muted">
        <p>{total === 0 ? "No users" : `Showing ${from}–${to} of ${total}`}</p>
        <div className="flex gap-2">
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              Previous
            </Link>
          ) : null}
          {to < total ? (
            <Link
              href={pageHref(page + 1)}
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              Next
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}
