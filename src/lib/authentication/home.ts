import { routes } from "@/lib/routes";
import { can } from "./permissions";

/**
 * Where a signed-in person lands when no page was asked for: people who manage
 * accounts go to the users list, everyone else to the dashboard. Add a branch
 * per role that has its own home.
 */
export function homeFor(role: string | null | undefined): string {
  if (can(role, { user: ["list"] })) return routes.adminUsers;
  return routes.dashboard;
}
