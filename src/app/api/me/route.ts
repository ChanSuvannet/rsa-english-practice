// The logged-in learner (or null). Also records that they are active today.
import { NextResponse, type NextRequest } from "next/server";
import { accountsEnabled, db, isAdmin, sessionUserId, touch } from "@/lib/server/db";

type Row = {
  id: string; username: string; first_name: string; last_name: string; sex: string; age: number;
  phone: string; email: string; created_at: string; days_active: number;
  public_id: string; headline: string; school: string; bio: string; facebook: string; telegram: string; show_phone: boolean; show_links: boolean;
};

export async function GET(request: NextRequest) {
  const sql = db();
  const enabled = accountsEnabled();
  const id = sessionUserId(request);
  if (!sql || !enabled || id === null) return NextResponse.json({ enabled, user: null });

  const rows = (await sql.query(
    `select u.id::text as id, u.username, u.first_name, u.last_name, u.sex, u.age, u.phone, u.email, u.created_at,
            u.public_id, u.headline, u.school, u.bio, u.facebook, u.telegram, u.show_phone, u.show_links,
            (select count(*)::int from user_activity_days d where d.user_id = u.id) as days_active
     from users u where u.id = $1`,
    [id],
  )) as Row[];
  const u = rows[0];
  if (!u) return NextResponse.json({ enabled, user: null });
  await touch(id);
  return NextResponse.json({
    enabled,
    user: {
      id: u.id, name: u.first_name, firstName: u.first_name, lastName: u.last_name, fullName: `${u.first_name} ${u.last_name}`, username: u.username, sex: u.sex, age: u.age,
      phone: u.phone, email: u.email, joined: u.created_at, daysActive: u.days_active, admin: isAdmin(u.username),
      publicId: u.public_id, headline: u.headline, school: u.school, bio: u.bio, facebook: u.facebook, telegram: u.telegram, showPhone: u.show_phone, showLinks: u.show_links,
    },
  });
}
