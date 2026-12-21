/**
 * Makes one account the owner: the only role with account control (listing
 * users, roles, bans). For the first owner, or to recover if nobody is: an
 * owner can't change their own role in the app, and nobody else can give the
 * role out until there is one.
 *
 *   npm run set-owner -- someone@example.com
 *
 * The person's sessions are ended so the role applies at once.
 */
import { loadEnvConfig } from "@next/env";
import { neon } from "@neondatabase/serverless";

loadEnvConfig(process.cwd());

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    console.error("Usage: npm run set-owner -- <email of the account>");
    process.exit(1);
  }
  const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) {
    console.error("Set MIGRATION_DATABASE_URL or DATABASE_URL.");
    process.exit(1);
  }
  const sql = neon(url);

  const rows = (await sql`
    with u as (
      update "user" set role = 'owner', updated_at = now()
       where lower(email) = ${email}
      returning id
    ),
    s as (
      delete from "session" where user_id in (select id from u) returning id
    )
    select (select count(*) from u)::int as changed, (select count(*) from s)::int as signed_out
  `) as { changed: number; signed_out: number }[];

  if (!rows[0] || rows[0].changed === 0) {
    console.error("No account has that email. Sign up with it first, then run this again.");
    process.exit(1);
  }
  console.log(
    `Done: that account is now the owner. ${rows[0].signed_out} session(s) ended; sign in again.`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
