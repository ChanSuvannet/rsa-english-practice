// The logged-in learner (or null). Also records that they are active today.
import { NextResponse, type NextRequest } from "next/server";
import { db, isAdmin, sessionUserId, touch } from "@/lib/server/db";

export async function GET(request: NextRequest) {
  const sql = db();
  const enabled = Boolean(sql && process.env.TELEGRAM_BOT_TOKEN && process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME);
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ enabled, user: null });

  const rows = (await sql.query(
    `select u.telegram_id::text as id, u.first_name, u.username, u.photo_url, u.created_at,
            (select count(*)::int from user_activity_days d where d.user_id = u.telegram_id) as days_active
     from users u where u.telegram_id = $1`,
    [id],
  )) as { id: string; first_name: string; username: string | null; photo_url: string | null; created_at: string; days_active: number }[];
  const u = rows[0];
  if (!u) return NextResponse.json({ enabled, user: null });
  await touch(id);
  return NextResponse.json({
    enabled,
    user: { id: u.id, name: u.first_name, username: u.username, photoUrl: u.photo_url, joined: u.created_at, daysActive: u.days_active, admin: isAdmin(id) },
  });
}
