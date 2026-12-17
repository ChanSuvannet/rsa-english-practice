// Change password (logged in): needs the current password.
import { NextResponse, type NextRequest } from "next/server";
import { db, sessionUserId } from "@/lib/server/db";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { PASSWORD_MIN } from "@/lib/signup";

export async function POST(request: NextRequest) {
  const sql = db();
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  let body: { current?: unknown; next?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const current = String(body?.current ?? ""), next = String(body?.next ?? "");
  if (next.length < PASSWORD_MIN || next.length > 200) return NextResponse.json({ error: `The new password needs at least ${PASSWORD_MIN} characters.` }, { status: 400 });

  const rows = (await sql.query("select password_hash from users where id = $1", [id])) as { password_hash: string }[];
  if (!rows[0] || !(await verifyPassword(current, rows[0].password_hash))) {
    return NextResponse.json({ error: "Your current password is not right." }, { status: 401 });
  }
  await sql.query("update users set password_hash = $2 where id = $1", [id, await hashPassword(next)]);
  return NextResponse.json({ ok: true });
}
