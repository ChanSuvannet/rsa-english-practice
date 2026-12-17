// Sign-up form rules, shared by the form (instant messages) and the server (the real check).
export type Sex = "male" | "female" | "other";
export const SEXES: { value: Sex; label: string }[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other / prefer not to say" },
];
export const AGE_MIN = 15;
export const AGE_MAX = 80;
export const PASSWORD_MIN = 8;

export type SignupInput = {
  firstName: string; lastName: string; sex: string; age: string; phone: string; email: string; username: string; password: string;
};
export type SignupValue = {
  firstName: string; lastName: string; sex: Sex; age: number; phone: string; email: string; username: string; password: string;
};
export type SignupField = keyof SignupInput;
export type SignupResult = { ok: true; value: SignupValue } | { ok: false; errors: Partial<Record<SignupField, string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[a-z0-9_.]{3,30}$/;

/** One way to write a phone number: Cambodian numbers as 0XXXXXXXX (from +855 or 855), others as +digits. */
export function normalizePhone(raw: string): string | null {
  const s = String(raw ?? "").trim().replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(s)) return null;
  let p = s;
  if (p.startsWith("+855")) p = "0" + p.slice(4);
  else if (p.startsWith("855") && p.length >= 11) p = "0" + p.slice(3);
  if (/^0\d{8,9}$/.test(p)) return p;
  if (/^\+\d{8,15}$/.test(p)) return p;
  return null;
}

export const normalizeEmail = (raw: string) => String(raw ?? "").trim().toLowerCase();
export const normalizeUsername = (raw: string) => String(raw ?? "").trim().toLowerCase();

/** Check the whole form. Every wrong field gets its own message. */
export function validateSignup(input: SignupInput): SignupResult {
  const errors: Partial<Record<SignupField, string>> = {};
  const firstName = String(input.firstName ?? "").trim();
  const lastName = String(input.lastName ?? "").trim();
  if (!firstName || firstName.length > 50) errors.firstName = "Please write your first name.";
  if (!lastName || lastName.length > 50) errors.lastName = "Please write your last name.";

  const sex = String(input.sex ?? "");
  if (!SEXES.some((s) => s.value === sex)) errors.sex = "Please choose one.";

  const ageText = String(input.age ?? "").trim();
  const age = Number(ageText);
  if (!/^\d+$/.test(ageText) || age < AGE_MIN || age > AGE_MAX) errors.age = `Age must be a number from ${AGE_MIN} to ${AGE_MAX}.`;

  const phone = normalizePhone(input.phone);
  if (!phone) errors.phone = "Please write a phone number, e.g. 012 345 678.";

  const email = normalizeEmail(input.email);
  if (!EMAIL.test(email) || email.length > 120) errors.email = "Please write an email address, e.g. name@gmail.com.";

  const username = normalizeUsername(input.username);
  if (!USERNAME.test(username) || /^\d+$/.test(username)) {
    errors.username = "3–30 letters, numbers, _ or . (not only numbers).";
  }

  const password = String(input.password ?? "");
  if (password.length < PASSWORD_MIN || password.length > 200) errors.password = `At least ${PASSWORD_MIN} characters.`;

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { firstName, lastName, sex: sex as Sex, age, phone: phone!, email, username, password } };
}

/** What the learner typed in "Username, phone or email" on the login form. */
export function loginIdentifier(raw: string): { kind: "phone" | "email" | "username"; value: string } | null {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  if (s.includes("@")) return { kind: "email", value: normalizeEmail(s) };
  const phone = normalizePhone(s);
  if (phone) return { kind: "phone", value: phone };
  return { kind: "username", value: normalizeUsername(s) };
}
