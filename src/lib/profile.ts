// Edit-profile rules, shared by the form (instant messages) and the server (the real check).
// Social links are saved as a name only, and the address is always built here, so a profile can never
// send people to another site.
import { AGE_MAX, AGE_MIN, normalizeEmail, normalizePhone, SEXES, type Sex } from "@/lib/signup";

export type ProfileInput = { firstName: string; lastName: string; sex: string; age: string; phone: string; email: string; headline: string; school: string; bio: string; facebook: string; telegram: string; showPhone: boolean; showLinks: boolean };
export type ProfileValue = Omit<ProfileInput, "sex" | "age"> & { sex: Sex; age: number };
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export const HEADLINE_MAX = 60, SCHOOL_MAX = 100, BIO_MAX = 300;
/** "Student · Royal University of Phnom Penh" */
export const aboutLine = (headline?: string | null, school?: string | null) => [headline, school].filter(Boolean).join(" · ");
const tidy = (raw: unknown) => String(raw ?? "").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim();
// Everybody can read these texts, so they must not carry links (spam and tricks). Social links have their own fields.
const LINK = /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|info|me|io|co|ru|cn|xyz|link|shop|site|online|top|app|ly|kh)\b/i;

/** The part after the site's own address, or the text itself when it is not an address; null for another site. */
function handleOf(raw: string, hosts: string[]): { path: string; query: string } | null {
  const s = raw.trim();
  if (!/[/:]/.test(s) && !hosts.includes(s.toLowerCase())) return { path: s.replace(/^@/, ""), query: "" };
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port || !hosts.includes(url.hostname.toLowerCase().replace(/^(www|m|web|mbasic)\./, ""))) return null;
  return { path: url.pathname.replace(/^\/+|\/+$/g, ""), query: url.search };
}

/** "" when empty, the Facebook name or number, or null when it is not a Facebook profile. */
export function cleanFacebook(raw: string): string | null {
  if (!raw.trim()) return "";
  const h = handleOf(raw, ["facebook.com", "fb.com"]);
  if (!h) return null;
  if (h.path === "profile.php") { const id = new URLSearchParams(h.query).get("id") ?? ""; return /^\d{5,20}$/.test(id) ? id : null; }
  return /^[A-Za-z0-9.]{3,60}$/.test(h.path) && /[A-Za-z0-9]/.test(h.path) ? h.path : null;
}
/** "" when empty, the Telegram name without @, or null when it is not one. */
export function cleanTelegram(raw: string): string | null {
  if (!raw.trim()) return "";
  const h = handleOf(raw, ["t.me", "telegram.me"]);
  return h && /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(h.path) ? h.path : null;
}
export const facebookUrl = (name: string) => (/^\d+$/.test(name) ? `https://www.facebook.com/profile.php?id=${name}` : `https://www.facebook.com/${encodeURIComponent(name)}`);
export const telegramUrl = (name: string) => `https://t.me/${encodeURIComponent(name)}`;
/** 012345678 → 012 345 678 */
export const showPhoneNumber = (p: string) => (p.startsWith("0") ? p.replace(/^(\d{3})(\d{3})(\d+)$/, "$1 $2 $3") : p);

export function validateProfile(input: ProfileInput): { ok: true; value: ProfileValue } | { ok: false; errors: ProfileErrors } {
  const errors: ProfileErrors = {};
  const firstName = String(input.firstName ?? "").trim().replace(/\s+/g, " "), lastName = String(input.lastName ?? "").trim().replace(/\s+/g, " ");
  if (!firstName || firstName.length > 50) errors.firstName = "Please write your first name.";
  if (!lastName || lastName.length > 50) errors.lastName = "Please write your last name.";
  if (!SEXES.some((s) => s.value === input.sex)) errors.sex = "Please choose one.";
  const age = Number(input.age);
  if (!/^\d+$/.test(String(input.age ?? "").trim()) || age < AGE_MIN || age > AGE_MAX) errors.age = `Age must be a number from ${AGE_MIN} to ${AGE_MAX}.`;
  const phone = normalizePhone(input.phone);
  if (!phone) errors.phone = "Please write a phone number, e.g. 012 345 678.";
  const email = normalizeEmail(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) errors.email = "Please write an email address, e.g. name@gmail.com.";
  const headline = tidy(input.headline), school = tidy(input.school), bio = tidy(input.bio);
  for (const [key, value, max] of [["headline", headline, HEADLINE_MAX], ["school", school, SCHOOL_MAX], ["bio", bio, BIO_MAX]] as const) {
    if (value.length > max) errors[key] = `Please use ${max} characters or fewer.`;
    else if (LINK.test(value)) errors[key] = "Please write this without links.";
  }
  const facebook = cleanFacebook(String(input.facebook ?? "")), telegram = cleanTelegram(String(input.telegram ?? ""));
  if (facebook === null) errors.facebook = "Please write your Facebook address or name, e.g. facebook.com/dara.sok.";
  if (telegram === null) errors.telegram = "Please write your Telegram name, e.g. @dara_sok.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { firstName, lastName, sex: input.sex as Sex, age, phone: phone!, email, headline, school, bio, facebook: facebook!, telegram: telegram!, showPhone: input.showPhone === true, showLinks: input.showLinks === true } };
}
