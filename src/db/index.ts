import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { env } from "@/env";
import { relations } from "./schema";

const sql = neon(env.DATABASE_URL);

export const db = drizzle({ client: sql, relations });

export type Database = typeof db;
