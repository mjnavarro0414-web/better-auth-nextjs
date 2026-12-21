import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Fixed-window counters for server action rate limiting (see lib/rate-limit.ts).
 * Keys are hashed, so no emails or IP addresses are stored in plain text.
 */
export const actionRateLimit = pgTable(
  "action_rate_limit",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull().default(0),
    windowStart: timestamp("window_start", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("action_rate_limit_window_start_idx").on(table.windowStart),
  ],
);
