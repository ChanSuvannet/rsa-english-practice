// Course outline: how long a level takes and a week-by-week plan of its modules.
import type { Module, UnitKind } from "@/lib/progress/course";

export const LESSON_MINUTES: Record<UnitKind, number> = { vocab: 15, grammar: 30, reading: 25 };
export const WEEK_MINUTES = 5 * 45; // 45 minutes a day, 5 days a week

export type OutlineRow = { week: number; from: number; to: number };
export type Outline = { lessons: number; hours: number; weeks: number; plan: OutlineRow[] };

export function courseOutline(modules: Module[]): Outline {
  let total = 0;
  const plan: OutlineRow[] = [];
  let lessons = 0;
  for (const m of modules) {
    const week = Math.floor(total / WEEK_MINUTES) + 1;
    const last = plan.at(-1);
    if (last && last.week === week) last.to = m.n;
    else plan.push({ week, from: m.n, to: m.n });
    for (const u of m.units) { total += LESSON_MINUTES[u.kind]; lessons++; }
  }
  return { lessons, hours: Math.round(total / 60), weeks: Math.ceil(total / WEEK_MINUTES), plan };
}
