// Create the learner-account tables in Neon (idempotent).
// Usage: npm run db:migrate   (reads DATABASE_URL from .env.local; never prints it)
import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run `neon init` (or `neon env pull`) to write .env.local first.");
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  await pool.query(readFileSync(new URL("accounts.sql", import.meta.url), "utf8"));
  const { rows } = await pool.query("select table_name from information_schema.tables where table_schema = 'public' and table_name in ('users','user_progress','user_activity_days') order by 1");
  console.log("account tables:", rows.map((r) => r.table_name).join(", "));
} catch (e) {
  console.error("Migration failed:", e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
