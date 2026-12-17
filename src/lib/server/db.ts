// Server only: Neon Postgres for learner accounts (tables in scripts/db/accounts.sql).
// Course content is not read from here: pages stay static and use data/*.json.
import { neon } from "@neondatabase/serverless";
import type { NextRequest, NextResponse } from "next/server";
import { readSession, signSession, SESSION_COOKIE, SESSION_DAYS } from "./session";

let client: ReturnType<typeof neon> | null = null;

/** The SQL client, or null when DATABASE_URL is not configured (accounts are then switched off). */
export function db() {
  if (!process.env.DATABASE_URL) return null;
  client ??= neon(process.env.DATABASE_URL);
  return client;
}

export const sessionSecret = () => process.env.SESSION_SECRET ?? "";
/** Accounts work only with a database and a long enough session secret. */
export const accountsEnabled = () => Boolean(db() && sessionSecret().length >= 32);

export const nowSeconds = () => Math.floor(Date.now() / 1000);

/** The logged-in learner's id from the session cookie, or null. */
export function sessionUserId(request: NextRequest): number | null {
  return readSession(request.cookies.get(SESSION_COOKIE)?.value, sessionSecret(), nowSeconds());
}

/** Log the learner in on this browser. */
export function setSession(response: NextResponse, id: number) {
  response.cookies.set(SESSION_COOKIE, signSession(id, sessionSecret(), nowSeconds()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

/** Usernames allowed to open /admin (ADMIN_USERNAMES="owner,helper"). */
export function isAdmin(username: string | null | undefined): boolean {
  if (!username) return false;
  return (process.env.ADMIN_USERNAMES ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).includes(username);
}

/** Mark the learner as active now and today (for active-learner stats). Cheap: last_seen is only rewritten every 5 minutes. */
export async function touch(id: number) {
  const sql = db();
  if (!sql) return;
  await sql.query("update users set last_seen_at = now() where id = $1 and last_seen_at < now() - interval '5 minutes'", [id]);
  await sql.query("insert into user_activity_days (user_id, day) values ($1, current_date) on conflict do nothing", [id]);
}
