// Log in with username, phone or email and the password. Five wrong passwords in a row lock the
// account for 15 minutes, so a password cannot be guessed by trying many.
import { NextResponse, type NextRequest } from "next/server";
import { accountsEnabled, db, setSession, touch } from "@/lib/server/db";
import { DUMMY_HASH, verifyPassword } from "@/lib/server/password";
import { loginIdentifier } from "@/lib/signup";

const MAX_TRIES = 5;
const WRONG = "Wrong username, phone, email or password.";

export async function POST(request: NextRequest) {
  const sql = db();
  if (!sql || !accountsEnabled()) return NextResponse.json({ error: "Accounts are not available yet." }, { status: 503 });

  let body: { identifier?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const who = loginIdentifier(String(body?.identifier ?? ""));
  const password = String(body?.password ?? "");
  if (!who || !password || password.length > 200) return NextResponse.json({ error: "Please write your username, phone or email and your password." }, { status: 400 });

  const rows = (await sql.query(
    `select id::int, password_hash, locked_until > now() as locked from users where ${who.kind} = $1`,
    [who.value],
  )) as { id: number; password_hash: string; locked: boolean | null }[];
  const user = rows[0];
  if (user?.locked) return NextResponse.json({ error: "Too many wrong passwords. Please wait 15 minutes and try again." }, { status: 429 });

  const ok = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) {
    if (user) {
      await sql.query(
        `update users set failed_logins = failed_logins + 1,
           locked_until = case when failed_logins + 1 >= $2 then now() + interval '15 minutes' else locked_until end
         where id = $1`,
        [user.id, MAX_TRIES],
      );
    }
    return NextResponse.json({ error: WRONG }, { status: 401 });
  }

  await sql.query(
    "update users set failed_logins = 0, locked_until = null, last_login_at = now(), last_seen_at = now(), login_count = login_count + 1 where id = $1",
    [user.id],
  );
  await touch(user.id);
  const response = NextResponse.json({ ok: true, created: false });
  setSession(response, user.id);
  return response;
}
