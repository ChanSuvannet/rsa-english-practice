// Course rules: when a unit is done, what comes next, which levels are open.
import type { LevelInfo } from "@/types/content";
import type { ProgressStore } from "./store";
import { examKey, grammarKey, readingKey, vocabKey, type ExamRecord, type UnitRecord } from "./keys";

export type UnitKind = "vocab" | "grammar" | "reading";
export type UnitRef = { kind: UnitKind; id: string; title: string; href: string; key: string };

export const VOCAB_PASS = 7; // a vocabulary set is done with a quiz best of 7/10 or more

const keyFor = (kind: UnitKind, slug: string, id: string) =>
  kind === "vocab" ? vocabKey(slug, id) : kind === "grammar" ? grammarKey(slug, id) : readingKey(slug, id);

export function isUnitDone(store: ProgressStore, kind: UnitKind, slug: string, id: string): boolean {
  const r = store.get<UnitRecord>(keyFor(kind, slug, id));
  if (!r) return false;
  return kind === "vocab" ? (r.best ?? 0) >= VOCAB_PASS : r.done === true;
}

export type Module = { n: number; title: string; units: UnitRef[] };

/**
 * The course syllabus of a level: one module per grammar topic (or about 4 reading passages per
 * module when there are few topics). Complete word sets and reading passages are spread evenly
 * over the modules, earlier modules first: each module = its word sets, its grammar topic, its passages.
 */
export function buildModules(
  slug: string,
  sets: { n: number; complete?: boolean }[],
  topics: { id: string; title: string }[],
  passages: { id: string; title: string }[],
): Module[] {
  const v: UnitRef[] = sets.filter((s) => s.complete !== false).map((s) => ({ kind: "vocab", id: String(s.n), title: `Vocabulary part ${s.n}`, href: `/${slug}/vocabulary/${s.n}`, key: vocabKey(slug, s.n) }));
  const g: UnitRef[] = topics.map((t) => ({ kind: "grammar", id: t.id, title: t.title, href: `/${slug}/grammar/${t.id}`, key: grammarKey(slug, t.id) }));
  const r: UnitRef[] = passages.map((p) => ({ kind: "reading", id: p.id, title: p.title, href: `/${slug}/reading/${p.id}`, key: readingKey(slug, p.id) }));
  // One module per grammar topic; with few topics, about 4 reading passages per module.
  const count = Math.max(g.length, Math.ceil(r.length / 4), v.length ? 1 : 0);
  /** Split `list` over the modules: earlier modules get the extra items. */
  const spread = <T,>(list: T[]) => {
    const base = Math.floor(list.length / count), extra = list.length % count;
    const out: T[][] = [];
    let at = 0;
    for (let i = 0; i < count; i++) { const take = base + (i < extra ? 1 : 0); out.push(list.slice(at, at + take)); at += take; }
    return out;
  };
  const vs = count ? spread(v) : [], rs = count ? spread(r) : [];
  const modules: Module[] = [];
  for (let i = 0; i < count; i++) {
    const units = [...vs[i], ...(g[i] ? [g[i]] : []), ...rs[i]];
    modules.push({ n: i + 1, title: g[i]?.title ?? rs[i][0]?.title ?? `Vocabulary parts ${units[0]?.id ?? ""}`.trim(), units });
  }
  return modules;
}

/** All units of a level in course order (module by module). */
export function levelUnits(
  slug: string,
  sets: { n: number; complete?: boolean }[],
  topics: { id: string; title: string }[],
  passages: { id: string; title: string }[],
): UnitRef[] {
  return buildModules(slug, sets, topics, passages).flatMap((m) => m.units);
}

const slugOf = (u: UnitRef) => u.href.split("/")[1];
const done = (store: ProgressStore, u: UnitRef) => isUnitDone(store, u.kind, slugOf(u), u.id);

export function nextUnit(store: ProgressStore, units: UnitRef[]): UnitRef | null {
  return units.find((u) => !done(store, u)) ?? null;
}

export function levelProgress(store: ProgressStore, units: UnitRef[]) {
  const count = (k: UnitKind): [number, number] => {
    const list = units.filter((u) => u.kind === k);
    return [list.filter((u) => done(store, u)).length, list.length];
  };
  const vocab = count("vocab"), grammar = count("grammar"), reading = count("reading");
  return { vocab, grammar, reading, done: vocab[0] + grammar[0] + reading[0], total: units.length };
}

/** A level's exam counts only when the level's exam bank is ready (not preview). */
const passed = (store: ProgressStore, l: LevelInfo) => l.examReady && store.get<ExamRecord>(examKey(l.slug))?.passed === true;

export function isLevelOpen(store: ProgressStore, levels: LevelInfo[], slug: string): boolean {
  const target = levels.find((l) => l.slug === slug);
  if (!target) return false;
  if (target.order === 1) return true;
  const prev = levels.find((l) => l.order === target.order - 1);
  if (prev && passed(store, prev)) return true;
  return levels.some((l) => l.order >= target.order && passed(store, l));
}

export function examStatus(store: ProgressStore, slug: string) {
  const r = store.get<ExamRecord>(examKey(slug));
  return {
    taken: !!r && (r.attempts ?? 0) > 0,
    best: r?.best ?? 0,
    passed: r?.passed === true,
    inProgress: !!r?.draw && !r.submitted,
  };
}
