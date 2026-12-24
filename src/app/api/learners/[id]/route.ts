// One learner's public profile: name, role, university, bio, activity and results. Phone, Facebook and Telegram are sent only when the
// learner shares them, and only to people who are logged in.
import { NextResponse, type NextRequest } from "next/server";
import levels from "@data/levels.json";
import { LEADERBOARD_KEY } from "@/lib/leaders";
import { fullName } from "@/lib/name";
import { buildPerformance, field, type Items } from "@/lib/performance";
import { db, sessionUserId } from "@/lib/server/db";

const READY = [...levels].sort((a, b) => a.order - b.order).filter((l) => l.examReady).map((l) => l.slug);
type Row = {
  id: string; first_name: string; last_name: string; created_at: string; seen_days: number; days_active: number;
  headline: string; school: string; bio: string; phone: string; facebook: string; telegram: string; show_phone: boolean; show_links: boolean; items: Items | null;
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: publicId } = await params;
  const viewer = sessionUserId(request);
  const sql = db();
  const none = NextResponse.json({ learner: null }, { status: 404 });
  if (!sql || !/^[0-9a-f]{12}$/.test(publicId)) return none;
  const [u] = (await sql.query(
    `select u.id::text as id, u.first_name, u.last_name, u.created_at, floor(extract(epoch from now() - u.last_seen_at) / 86400)::int as seen_days,
            u.headline, u.school, u.bio, u.phone, u.facebook, u.telegram, u.show_phone, u.show_links,
            (select count(*)::int from user_activity_days d where d.user_id = u.id) as days_active,
            (select jsonb_object_agg(p.key, case when jsonb_typeof(p.value) = 'object' then p.value - 'answers' - 'draw' - 'days' else 'null'::jsonb end) from user_progress p where p.user_id = u.id) as items
     from users u where u.public_id = $1`,
    [publicId],
  )) as Row[];
  if (!u) return none;
  const items = u.items ?? {};
  const me = viewer !== null && String(viewer) === u.id;
  const hidden = field(items[LEADERBOARD_KEY], "hide") === true;
  if (hidden && !me) return none;

  const shares = (u.show_phone && !!u.phone) || (u.show_links && !!(u.facebook || u.telegram));
  const open = viewer !== null;
  return NextResponse.json({
    learner: {
      name: fullName(u.first_name, u.last_name), headline: u.headline, school: u.school, bio: u.bio, me, hidden, joined: u.created_at, daysActive: u.days_active,
      active: u.seen_days < 1 ? "today" : u.seen_days < 7 ? "week" : "earlier",
      contact: { phone: open && u.show_phone ? u.phone : null, facebook: open && u.show_links && u.facebook ? u.facebook : null, telegram: open && u.show_links && u.telegram ? u.telegram : null },
      contactLocked: shares && !open,
      performance: buildPerformance(items, READY, u.days_active),
    },
  }, { headers: { "Cache-Control": "private, no-store" } });
}
