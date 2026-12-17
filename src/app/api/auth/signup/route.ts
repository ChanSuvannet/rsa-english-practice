// Sign up: the form's fields are checked again here, the password is hashed, and the learner is logged in.
import { NextResponse, type NextRequest } from "next/server";
import { accountsEnabled, db, setSession, touch } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { validateSignup, type SignupField, type SignupInput } from "@/lib/signup";

const TAKEN: Record<"username" | "phone" | "email", string> = {
  username: "This username is taken. Please choose another.",
  phone: "This phone number already has an account. Please log in.",
  email: "This email already has an account. Please log in.",
};

export async function POST(request: NextRequest) {
  const sql = db();
  if (!sql || !accountsEnabled()) return NextResponse.json({ error: "Accounts are not available yet." }, { status: 503 });

  let body: Partial<SignupInput>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const fields: SignupField[] = ["firstName", "lastName", "sex", "age", "phone", "email", "username", "password"];
  const input = Object.fromEntries(fields.map((f) => [f, String(body?.[f] ?? "")])) as SignupInput;
  const checked = validateSignup(input);
  if (!checked.ok) return NextResponse.json({ errors: checked.errors }, { status: 400 });
  const v = checked.value;

  // Friendly messages for what is already used (the unique indexes below are the real guard).
  const used = (await sql.query(
    "select username = $1 as username, phone = $2 as phone, email = $3 as email from users where username = $1 or phone = $2 or email = $3",
    [v.username, v.phone, v.email],
  )) as { username: boolean; phone: boolean; email: boolean }[];
  const errors: Partial<Record<SignupField, string>> = {};
  for (const row of used) for (const k of ["username", "phone", "email"] as const) if (row[k]) errors[k] = TAKEN[k];
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 409 });

  let id: number;
  try {
    const rows = (await sql.query(
      `insert into users (username, phone, email, first_name, last_name, sex, age, password_hash)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning id::int`,
      [v.username, v.phone, v.email, v.firstName, v.lastName, v.sex, v.age, await hashPassword(v.password)],
    )) as { id: number }[];
    id = rows[0].id;
  } catch (e) {
    // Two sign-ups with the same details at the same moment: the second one lands here.
    if ((e as { code?: string }).code === "23505") return NextResponse.json({ error: "This username, phone or email was just taken. Please check and try again." }, { status: 409 });
    throw e;
  }
  await touch(id);
  const response = NextResponse.json({ ok: true, created: true });
  setSession(response, id);
  return response;
}
