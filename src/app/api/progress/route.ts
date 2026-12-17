// The logged-in learner's saved progress: GET all of it, POST changes ({ set: {key: value}, remove: [key] }).
import { NextResponse, type NextRequest } from "next/server";
import { db, sessionUserId, touch } from "@/lib/server/db";
import { isStorableKey } from "@/lib/sync";

const MAX_KEYS = 300;
const MAX_VALUE = 50_000; // characters of JSON per key

export async function GET(request: NextRequest) {
  const sql = db();
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const rows = (await sql.query("select key, value from user_progress where user_id = $1", [id])) as { key: string; value: unknown }[];
  return NextResponse.json({ progress: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}

export async function POST(request: NextRequest) {
  const sql = db();
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  let body: { set?: Record<string, unknown>; remove?: string[] };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const raw = Object.entries(body.set ?? {});
  const rawRemove = Array.isArray(body.remove) ? body.remove : [];
  if (raw.length + rawRemove.length > MAX_KEYS) return NextResponse.json({ error: "Too many keys" }, { status: 413 });
  // Keys that are not course progress are skipped, so one stray key never costs the learner the rest.
  const set = raw.filter(([k, v]) => isStorableKey(k) && v !== undefined && JSON.stringify(v).length <= MAX_VALUE);
  const remove = rawRemove.filter(isStorableKey);
  if (set.length) {
    await sql.query(
      `insert into user_progress (user_id, key, value, updated_at)
       select $1, key, value, now() from jsonb_each($2::jsonb)
       on conflict (user_id, key) do update set value = excluded.value, updated_at = now()`,
      [id, JSON.stringify(Object.fromEntries(set))],
    );
  }
  if (remove.length) await sql.query("delete from user_progress where user_id = $1 and key = any($2::text[])", [id, remove]);
  await touch(id);
  return NextResponse.json({ ok: true, saved: set.length, removed: remove.length, skipped: raw.length + rawRemove.length - set.length - remove.length });
}
