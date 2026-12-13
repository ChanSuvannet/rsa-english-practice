// Daily study streak: the days (local calendar) on which the student answered at least one question.
import type { ProgressStore } from "./store";

export const ACTIVITY_KEY = "rsa-activity";
const KEEP = 400;

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const daysOf = (store: ProgressStore): string[] => {
  const r = store.get<{ days?: unknown }>(ACTIVITY_KEY);
  return Array.isArray(r?.days) ? r.days.filter((x): x is string => typeof x === "string") : [];
};

export function recordActivity(store: ProgressStore, now: Date = new Date()) {
  const days = daysOf(store);
  const today = dayKey(now);
  if (days.includes(today)) return;
  store.set(ACTIVITY_KEY, { days: [...days, today].slice(-KEEP) });
}

/** Consecutive days with activity ending today – or yesterday, so the streak survives until today ends. */
export function streakDays(store: ProgressStore, now: Date = new Date()): number {
  const days = new Set(daysOf(store));
  const d = new Date(now);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
