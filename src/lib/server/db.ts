// Server only: Neon Postgres for learner accounts (tables in scripts/db/accounts.sql).
// Course content is not read from here: pages stay static and use data/*.json.
import { neon } from "@neondatabase/serverless";
import type { NextRequest } from "next/server";
import { readSession, SESSION_COOKIE } from "./session";

let client: ReturnType<typeof neon> | null = null;

/** The SQL client, or null when DATABASE_URL is not configured (accounts are then switched off). */
export function db() {
  if (!process.env.DATABASE_URL) return null;
  client ??= neon(process.env.DATABASE_URL);
  return client;
}

export const nowSeconds = () => Math.floor(Date.now() / 1000);

/** The logged-in learner's Telegram id from the session cookie, or null. */
export function sessionUserId(request: NextRequest): number | null {
  return readSession(request.cookies.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET ?? "", nowSeconds());
}

/** Telegram ids allowed to open /admin (ADMIN_TELEGRAM_IDS="123,456"). */
export function isAdmin(id: number | null): boolean {
  if (id === null) return false;
  return (process.env.ADMIN_TELEGRAM_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean).includes(String(id));
}

/** Mark the learner as active now and today (for active-learner stats). Cheap: last_seen is only rewritten every 5 minutes. */
export async function touch(id: number) {
  const sql = db();
  if (!sql) return;
  await sql.query("update users set last_seen_at = now() where telegram_id = $1 and last_seen_at < now() - interval '5 minutes'", [id]);
  await sql.query("insert into user_activity_days (user_id, day) values ($1, current_date) on conflict do nothing", [id]);
}
