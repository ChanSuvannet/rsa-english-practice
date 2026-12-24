// The public Top 10 lists (see src/lib/leaders.ts). Names and public profile ids only: no account ids, usernames or contact details.
import { NextResponse, type NextRequest } from "next/server";
import levels from "@data/levels.json";
import { buildLeaders, LEADERBOARD_KEY, type LeaderRow } from "@/lib/leaders";
import { accountsEnabled, db, sessionUserId } from "@/lib/server/db";

const READY = [...levels].sort((a, b) => a.order - b.order).filter((l) => l.examReady).map((l) => l.slug);
const KEYS = ["rsa-xp", LEADERBOARD_KEY, ...READY.map((slug) => `rsa-${slug}-exam`)];
const KEEP_MS = 30_000; // one database read serves everybody for 30 seconds
let saved: { at: number; rows: LeaderRow[] } | null = null;

async function rows(sql: NonNullable<ReturnType<typeof db>>): Promise<LeaderRow[]> {
  const now = Date.now();
  if (saved && now - saved.at < KEEP_MS) return saved.rows;
  const list = (await sql.query(
    `select u.id::text as id, u.public_id as "publicId", u.first_name as "firstName", u.last_name as "lastName", u.headline, u.school,
            (select count(*)::int from user_activity_days d where d.user_id = u.id) as "daysActive",
            jsonb_object_agg(p.key, case when jsonb_typeof(p.value) = 'object' then p.value - 'draw' - 'answers' - 'days' else 'null'::jsonb end) as items
     from users u join user_progress p on p.user_id = u.id and p.key = any($1::text[])
     group by u.id`,
    [KEYS],
  )) as LeaderRow[];
  saved = { at: now, rows: list };
  return list;
}

export async function GET(request: NextRequest) {
  const id = sessionUserId(request);
  const sql = db();
  if (!sql || !accountsEnabled()) return NextResponse.json({ enabled: false, xp: [], exams: [], certificates: [] });
  let list: LeaderRow[];
  try { list = await rows(sql); } catch {
    if (!saved) return NextResponse.json({ error: "The lists cannot be loaded right now." }, { status: 503 });
    list = saved.rows; // database out of reach: show the last list we had
  }
  const leaders = buildLeaders(list, READY, id === null ? undefined : String(id));
  return NextResponse.json({ enabled: true, ...leaders }, { headers: { "Cache-Control": "private, no-store" } });
}
