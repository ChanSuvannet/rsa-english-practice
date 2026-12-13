// Server-side: everything a page needs to describe a level (titles, units, order).
import { getSets, getTopics, getPassages } from "@/lib/content";
import { levelUnits, type UnitRef } from "@/lib/progress/course";
import type { LevelInfo } from "@/types/content";

export type LevelSummary = {
  info: LevelInfo;
  sets: { n: number; complete: boolean; count?: number }[];
  topics: { id: string; title: string }[];
  passages: { id: string; title: string; skill?: string }[];
  units: UnitRef[];
};

export async function levelSummary(info: LevelInfo): Promise<LevelSummary> {
  const sets = (await getSets(info.slug)).map((s) => ({ n: s.n, complete: s.complete, count: s.words.length }));
  const topics = (await getTopics(info.slug)).map((t) => ({ id: t.id, title: t.title }));
  const passages = (await getPassages(info.slug)).map((p) => ({ id: p.id, title: p.title, skill: p.skill }));
  return { info, sets, topics, passages, units: levelUnits(info.slug, sets, topics, passages) };
}

/** The unit after `href` in the suggested order, if any. */
export function nextInOrder(units: UnitRef[], href: string): UnitRef | null {
  const i = units.findIndex((u) => u.href === href);
  return i >= 0 ? (units[i + 1] ?? null) : null;
}
