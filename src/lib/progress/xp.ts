// Motivation: XP for every answer, a daily goal, civil-service ranks, the exam countdown and a
// short profile (name). Everything lives in the browser like the rest of the progress.
import type { ProgressStore } from "./store";
import { dayKey, recordActivity } from "./streak";

export const XP_KEY = "rsa-xp";
export const GOAL_KEY = "rsa-goal";
export const PROFILE_KEY = "rsa-profile";
export const XP_RIGHT = 10;
export const XP_TRY = 2;
export const GOALS = [10, 20, 40] as const;
const DEFAULT_GOAL = 20;
const KEEP_DAYS = 60;

export type DayStat = { answered: number; correct: number };
export type XpRecord = { total: number; perfect: number; days: Record<string, DayStat> };

const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0);

export function readXp(store: ProgressStore): XpRecord {
  const r = store.get<Partial<XpRecord>>(XP_KEY);
  if (!r || typeof r !== "object") return { total: 0, perfect: 0, days: {} };
  const days: Record<string, DayStat> = {};
  if (r.days && typeof r.days === "object") {
    for (const [k, v] of Object.entries(r.days)) {
      if (v && typeof v === "object") days[k] = { answered: num((v as DayStat).answered), correct: num((v as DayStat).correct) };
    }
  }
  return { total: num(r.total), perfect: num(r.perfect), days };
}

export function dailyGoal(store: ProgressStore): number {
  const g = store.get<{ perDay?: number }>(GOAL_KEY)?.perDay;
  return GOALS.includes(g as (typeof GOALS)[number]) ? (g as number) : DEFAULT_GOAL;
}

export function setDailyGoal(store: ProgressStore, perDay: number) {
  if (GOALS.includes(perDay as (typeof GOALS)[number])) store.set(GOAL_KEY, { perDay });
}

/** Record one checked answer: XP, today's count and the streak day. */
export function recordAnswer(store: ProgressStore, correct: boolean, now: Date = new Date()) {
  const r = readXp(store);
  const today = dayKey(now);
  const before = r.days[today] ?? { answered: 0, correct: 0 };
  const after: DayStat = { answered: before.answered + 1, correct: before.correct + (correct ? 1 : 0) };
  const gained = correct ? XP_RIGHT : XP_TRY;
  const days = { ...r.days, [today]: after };
  const kept = Object.keys(days).sort().slice(-KEEP_DAYS);
  store.set(XP_KEY, { total: r.total + gained, perfect: r.perfect, days: Object.fromEntries(kept.map((k) => [k, days[k]])) });
  recordActivity(store, now);
  const goal = dailyGoal(store);
  return { gained, total: r.total + gained, today: after, goal, goalJustMet: before.answered < goal && after.answered >= goal };
}

export function recordPerfect(store: ProgressStore) {
  const r = readXp(store);
  store.set(XP_KEY, { ...r, perfect: r.perfect + 1 });
}

/** The last 7 days, oldest first, ending today. */
export function weekStrip(store: ProgressStore, now: Date = new Date()) {
  const r = readXp(store);
  const goal = dailyGoal(store);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const day = dayKey(d);
    const answered = r.days[day]?.answered ?? 0;
    return { day, label: d.toLocaleDateString("en-GB", { weekday: "narrow" }), answered, met: answered >= goal, today: i === 6 };
  });
}

/** Days (in the kept history) on which the daily goal was reached. */
export function goalDays(store: ProgressStore): number {
  const goal = dailyGoal(store);
  return Object.values(readXp(store).days).filter((d) => d.answered >= goal).length;
}

export type Rank = { xp: number; title: string; km: string; icon: string };
// The XP level names. They describe learning and are never job titles: a learner is not an "Officer" because of XP.
export const RANKS: Rank[] = [
  { xp: 0, title: "New Learner", km: "អ្នករៀនថ្មី", icon: "🌱" },
  { xp: 100, title: "Active Learner", km: "អ្នករៀនសកម្ម", icon: "📘" },
  { xp: 300, title: "Regular Learner", km: "អ្នករៀនទៀងទាត់", icon: "📅" },
  { xp: 700, title: "Dedicated Learner", km: "អ្នករៀនឧស្សាហ៍", icon: "🔥" },
  { xp: 1500, title: "Skilled Learner", km: "អ្នករៀនមានជំនាញ", icon: "🎯" },
  { xp: 3000, title: "Strong Learner", km: "អ្នករៀនពូកែ", icon: "💪" },
  { xp: 5500, title: "Outstanding Learner", km: "អ្នករៀនឆ្នើម", icon: "⭐" },
  { xp: 9000, title: "Champion", km: "ជើងឯក", icon: "🏆" },
  { xp: 14000, title: "Grand Champion", km: "ជើងឯកកំពូល", icon: "👑" },
];

export function rankOf(total: number) {
  let i = 0;
  while (i + 1 < RANKS.length && total >= RANKS[i + 1].xp) i++;
  const rank = RANKS[i];
  const next = RANKS[i + 1] ?? null;
  const pct = next ? Math.round(((total - rank.xp) / (next.xp - rank.xp)) * 100) : 100;
  return { rank, index: i, next, pct };
}

/** Whole days from today to a YYYY-MM-DD date (negative if past); null if there is no valid date. */
export function daysUntil(date: string, now: Date = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? "");
  if (!m) return null;
  const target = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (Number.isNaN(target)) return null;
  return Math.round((target - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

export type Profile = { name?: string; examDate?: string };

export function getProfile(store: ProgressStore): Profile {
  const p = store.get<Profile>(PROFILE_KEY);
  const out: Profile = {};
  if (typeof p?.name === "string" && p.name.trim()) out.name = p.name.trim().slice(0, 30);
  if (typeof p?.examDate === "string" && daysUntil(p.examDate) !== null) out.examDate = p.examDate;
  return out;
}

export function setProfile(store: ProgressStore, patch: Profile) {
  const next: Profile = { ...getProfile(store), ...patch };
  if (typeof next.name === "string") next.name = next.name.trim().slice(0, 30);
  if (!next.name) delete next.name;
  if (!next.examDate) delete next.examDate;
  store.set(PROFILE_KEY, next);
}
