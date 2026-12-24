// Edit profile (logged in): every field is checked again here.
import { NextResponse, type NextRequest } from "next/server";
import { db, sessionUserId } from "@/lib/server/db";
import { validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";

const TAKEN = { phone: "Another account already uses this phone number.", email: "Another account already uses this email." };

export async function POST(request: NextRequest) {
  const sql = db();
  const id = sessionUserId(request);
  if (!sql || id === null) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  let body: Partial<Record<keyof ProfileInput, unknown>>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const text = (k: keyof ProfileInput) => String(body?.[k] ?? "").slice(0, 1000);
  const checked = validateProfile({
    firstName: text("firstName"), lastName: text("lastName"), sex: text("sex"), age: text("age"), phone: text("phone"), email: text("email"),
    headline: text("headline"), school: text("school"), bio: text("bio"), facebook: text("facebook"), telegram: text("telegram"), showPhone: body?.showPhone === true, showLinks: body?.showLinks === true,
  });
  if (!checked.ok) return NextResponse.json({ errors: checked.errors }, { status: 400 });
  const v = checked.value;

  const used = (await sql.query("select phone = $2 as phone, email = $3 as email from users where id <> $1 and (phone = $2 or email = $3)", [id, v.phone, v.email])) as { phone: boolean; email: boolean }[];
  const errors: ProfileErrors = {};
  for (const row of used) for (const k of ["phone", "email"] as const) if (row[k]) errors[k] = TAKEN[k];
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 409 });
  try {
    await sql.query(
      `update users set first_name = $2, last_name = $3, sex = $4, age = $5, phone = $6, email = $7, facebook = $8, telegram = $9, show_phone = $10, show_links = $11, headline = $12, school = $13, bio = $14 where id = $1`,
      [id, v.firstName, v.lastName, v.sex, v.age, v.phone, v.email, v.facebook, v.telegram, v.showPhone, v.showLinks, v.headline, v.school, v.bio],
    );
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return NextResponse.json({ error: "This phone number or email was just taken by another account." }, { status: 409 });
    throw e;
  }
  return NextResponse.json({ ok: true });
}
