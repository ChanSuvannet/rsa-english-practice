// Learner numbers for the site admin (usernames in ADMIN_USERNAMES).
import { NextResponse, type NextRequest } from "next/server";
import { db, isAdmin, sessionUserId } from "@/lib/server/db";

export async function GET(request: NextRequest) {
  const sql = db();
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const me = (await sql.query("select username from users where id = $1", [id])) as { username: string }[];
  if (!isAdmin(me[0]?.username)) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const [totals] = (await sql.query(`
    select
      (select count(*)::int from users) as users,
      (select count(*)::int from users where created_at >= now() - interval '1 day') as new_today,
      (select count(*)::int from users where created_at >= now() - interval '7 days') as new_week,
      (select count(distinct user_id)::int from user_activity_days where day = current_date) as active_today,
      (select count(distinct user_id)::int from user_activity_days where day > current_date - 7) as active_week,
      (select count(distinct user_id)::int from user_activity_days where day > current_date - 30) as active_month`)) as Record<string, number>[];

  const daily = await sql.query(`
    select to_char(d.day, 'YYYY-MM-DD') as day, count(a.user_id)::int as active
    from generate_series(current_date - 13, current_date, interval '1 day') as d(day)
    left join user_activity_days a on a.day = d.day::date
    group by d.day order by d.day`);

  const learners = await sql.query(`
    select u.id::text as id, u.first_name || ' ' || u.last_name as name, u.username, u.sex, u.age, u.phone, u.email,
           u.created_at as joined, u.last_seen_at as last_seen, u.login_count as logins,
           (select count(*)::int from user_activity_days d where d.user_id = u.id) as days_active,
           (select count(*)::int from user_progress p where p.user_id = u.id) as progress_keys
    from users u order by u.last_seen_at desc limit 200`);

  return NextResponse.json({ totals, daily, learners });
}
