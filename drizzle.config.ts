import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Load .env, .env.local, etc. the same way Next.js does.
loadEnvConfig(process.cwd());

// Migrations create and alter tables. If you give the app a restricted database
// role (recommended), set MIGRATION_DATABASE_URL to the owner's connection
// string; otherwise DATABASE_URL is used for both.
const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;

if (!url) {
  throw new Error("Set MIGRATION_DATABASE_URL or DATABASE_URL to run migrations");
}

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  verbose: true,
});
