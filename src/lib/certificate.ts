// Level certificates: the learner's name (saved, and synced to the account), the day of the pass and a
// short certificate number made from the level, the name and the day (so a reprint shows the same number).

/** Progress key for the name printed on every certificate: { name }. */
export const CERT_NAME_KEY = "rsa-certificate-name";

const TZ = "Asia/Phnom_Penh";

/** The day as YYYYMMDD in Cambodia's time zone. */
function ymd(time: number): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(time));
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}${get("month")}${get("day")}`;
}

/** "23 December 2026" in Cambodia's time zone. */
export const certificateDate = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

/** A short, stable number such as REP-B1-20261223-7F3A (REP = RSA English Practice). */
export function certificateNumber(slug: string, name: string, time: number): string {
  const day = ymd(time);
  const text = `${slug}|${name.trim().replace(/\s+/g, " ").toLowerCase()}|${day}`;
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  const tag = ((h >>> 0) & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  return `REP-${slug.toUpperCase()}-${day}-${tag}`;
}

/** What each level means on the CEFR scale, printed under the level name. */
export const CEFR_BAND: Record<string, string> = {
  B1: "Independent user · Threshold",
  B2: "Independent user · Vantage",
  C1: "Proficient user · Advanced",
  C2: "Proficient user · Mastery",
};
