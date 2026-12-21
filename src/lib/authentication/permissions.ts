import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

/**
 * Everything that can be permission-checked, as resource → actions.
 * `defaultStatements` covers user management (list, set-role, ban, …) used by
 * Better Auth's admin endpoints. Replace `project` with your own resources.
 */
export const statement = {
  ...defaultStatements,
  project: ["create", "read", "update", "delete"],
} as const;

export const ac = createAccessControl(statement);

/**
 * Roles and what each may do. A user with no role is treated as "user".
 * Rename or add roles freely; existing rows keep whatever string they hold,
 * so migrate them if you rename one.
 */
export const roles = {
  user: ac.newRole({
    project: ["create", "read"],
  }),
  /** Day-to-day administration of app data. No say over accounts. */
  admin: ac.newRole({
    project: ["create", "read", "update", "delete"],
  }),
  /**
   * Whoever runs the system. The only role with account control: listing users,
   * giving and taking roles, banning, impersonating and deleting accounts.
   * Make the first one with `npm run set-owner -- you@example.com`.
   */
  owner: ac.newRole({
    project: ["create", "read", "update", "delete"],
    ...adminAc.statements,
  }),
};

export type Role = keyof typeof roles;

export const ROLE_NAMES = Object.keys(roles) as [Role, ...Role[]];

export const roleLabels: Record<Role, string> = {
  user: "User",
  admin: "Admin",
  owner: "Owner",
};

export const DEFAULT_ROLE: Role = "user";

export type Permissions = {
  [Resource in keyof typeof statement]?: Array<
    (typeof statement)[Resource][number]
  >;
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && value in roles;
}

/** Roles stored on a user. Better Auth allows several, comma-separated. */
export function parseRoles(role: string | null | undefined): Role[] {
  const parsed = (role ?? "")
    .split(",")
    .map((r) => r.trim())
    .filter(isRole);
  return parsed.length > 0 ? parsed : [DEFAULT_ROLE];
}

/**
 * Pure permission check (no database call). Matches how Better Auth's admin
 * plugin evaluates roles, so UI checks and server checks agree.
 */
export function can(
  role: string | null | undefined,
  permissions: Permissions,
): boolean {
  return parseRoles(role).some((r) => roles[r].authorize(permissions).success);
}
