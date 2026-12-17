// Telegram login: the browser posts the signed user it got from Telegram's login popup (or from the
// #tgAuthResult redirect on phones). Signs the learner up on first login, logs them in after that.
import { NextResponse, type NextRequest } from "next/server";
import { verifyTelegramLogin } from "@/lib/server/telegram";
import { signSession, SESSION_COOKIE, SESSION_DAYS } from "@/lib/server/session";
import { db, nowSeconds, touch } from "@/lib/server/db";

export async function POST(request: NextRequest) {
  const sql = db();
  const token = process.env.TELEGRAM_BOT_TOKEN ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  if (!sql || !token || secret.length < 32) return NextResponse.json({ error: "Login is not available yet" }, { status: 503 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  // Telegram sends numbers for id and auth_date; the hash is over their text form.
  const data = Object.fromEntries(Object.entries(body ?? {}).filter(([, v]) => typeof v === "string" || typeof v === "number").map(([k, v]) => [k, String(v)]));
  const user = verifyTelegramLogin(data, token, nowSeconds());
  if (!user) return NextResponse.json({ error: "Telegram could not confirm this login. Please try again." }, { status: 401 });

  const rows = (await sql.query(
    `insert into users (telegram_id, first_name, last_name, username, photo_url)
     values ($1, $2, $3, $4, $5)
     on conflict (telegram_id) do update set
       first_name = excluded.first_name, last_name = excluded.last_name, username = excluded.username,
       photo_url = excluded.photo_url, last_login_at = now(), last_seen_at = now(), login_count = users.login_count + 1
     returning (xmax = 0) as created`,
    [user.id, user.firstName, user.lastName, user.username, user.photoUrl],
  )) as { created: boolean }[];
  await touch(user.id);

  const response = NextResponse.json({ ok: true, created: Boolean(rows[0]?.created), user: { id: String(user.id), name: user.firstName } });
  response.cookies.set(SESSION_COOKIE, signSession(user.id, secret, nowSeconds()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  return response;
}
