// Server-side: everything a page needs to describe a level (titles, units, order).
import { getSets, getTopics, getPassages } from "@/lib/content";
import { buildModules, type Module, type UnitRef } from "@/lib/progress/course";
import type { LevelInfo } from "@/types/content";

export type LevelSummary = {
  info: LevelInfo;
  sets: { n: number; complete: boolean; count?: number }[];
  topics: { id: string; title: string; count?: number }[];
  passages: { id: string; title: string; skill?: string; count?: number }[];
  modules: Module[];
  units: UnitRef[];
};

export async function levelSummary(info: LevelInfo): Promise<LevelSummary> {
  const sets = (await getSets(info.slug)).map((s) => ({ n: s.n, complete: s.complete, count: s.words.length }));
  const topics = (await getTopics(info.slug)).map((t) => ({ id: t.id, title: t.title, count: t.questions.length }));
  const passages = (await getPassages(info.slug)).map((p) => ({ id: p.id, title: p.title, skill: p.skill, count: p.questions.length }));
  const modules = buildModules(info.slug, sets, topics, passages);
  return { info, sets, topics, passages, modules, units: modules.flatMap((m) => m.units) };
}

/** The unit after `href` in the suggested order, if any. */
export function nextInOrder(units: UnitRef[], href: string): UnitRef | null {
  const i = units.findIndex((u) => u.href === href);
  return i >= 0 ? (units[i + 1] ?? null) : null;
}

/** "Module 3 · Articles" for the unit at `href`. */
export function moduleLabel(summary: LevelSummary, href: string): string {
  const m = summary.modules.find((x) => x.units.some((u) => u.href === href));
  return m ? `Module ${m.n} · ${m.title}` : summary.info.id;
}
