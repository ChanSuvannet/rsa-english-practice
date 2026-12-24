// A learner's results in numbers, from their saved progress. Written by their browser, so each value is checked.
import { EXAM_SIZE } from "@/lib/exam";
import { VOCAB_PASS } from "@/lib/progress/course";
import { rankOf } from "@/lib/progress/xp";
import { SCHOLARSHIP_SIZE } from "@/lib/scholarship";

// 1,000 right answers a day is more than anyone does; the first part allows study before signing up.
const XP_BEFORE_ACCOUNT = 20_000;
const XP_PER_DAY = 10_000;
export const EXAM_PASS = Math.ceil(EXAM_SIZE * 0.7);

export type Items = Record<string, unknown>;
export const field = (item: unknown, key: string): unknown => (item && typeof item === "object" ? (item as Record<string, unknown>)[key] : undefined);
export const number = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) && x > 0 ? x : 0);

export function checkedXp(items: Items, daysActive: number): number {
  const total = number(field(items["rsa-xp"], "total"));
  return total <= XP_BEFORE_ACCOUNT + XP_PER_DAY * Math.max(0, daysActive) ? Math.floor(total) : 0;
}
/** The best score in a level exam, or null when it was not taken (or cannot be true). */
export function checkedExam(items: Items, slug: string): { pct: number; passed: boolean } | null {
  const item = items[`rsa-${slug}-exam`], best = number(field(item, "best"));
  if (!best || best > EXAM_SIZE) return null;
  return { pct: Math.round((best / EXAM_SIZE) * 100), passed: field(item, "passed") === true && best >= EXAM_PASS };
}

export type Performance = {
  xp: number; title: string; titleKm: string; words: number; certificates: string[];
  levels: { level: string; lessons: number; exam: number | null; passed: boolean }[];
  papers: { taken: number; best: number | null };
  scholarship: { taken: number; best: number | null }; // best in %
};

export function buildPerformance(items: Items, readySlugs: string[], daysActive: number): Performance {
  const entries = Object.entries(items);
  const xp = checkedXp(items, daysActive), rank = rankOf(xp).rank;
  const levels = readySlugs.map((slug) => {
    const unit = new RegExp(`^rsa-${slug}-(vocab|grammar|reading)-`);
    const lessons = entries.filter(([k, v]) => { const kind = k.match(unit)?.[1]; return kind === "vocab" ? number(field(v, "best")) >= VOCAB_PASS : kind ? field(v, "done") === true : false; }).length;
    const exam = checkedExam(items, slug);
    return { level: slug.toUpperCase(), lessons, exam: exam?.pct ?? null, passed: exam?.passed ?? false };
  });
  const words = entries.filter(([k]) => /^rsa-[bc][12]-vocab-\d+$/.test(k)).reduce((n, [, v]) => { const known = field(v, "known"); return n + (Array.isArray(known) ? Math.min(20, known.length) : 0); }, 0);
  const results = (key: RegExp, score: (v: unknown) => unknown, max: number) => {
    const list = entries.filter(([k]) => key.test(k)).map(([, v]) => number(score(v))).filter((n) => n > 0 && n <= max);
    return { taken: list.length, best: list.length ? Math.round((Math.max(...list) / max) * 100) : null };
  };
  return {
    xp, title: rank.title, titleKm: rank.km, words, levels, certificates: levels.filter((l) => l.passed).map((l) => l.level),
    papers: results(/^rsa-english-(\d{4}-)?(day\d+|pastpaper-\d+)$|^rsa-english-pastpaper-\d+$/, (v) => { const s = field(v, "score"); return Array.isArray(s) ? s[0] : 0; }, 100),
    scholarship: results(/^rsa-scholarship-s-\d+$/, (v) => field(v, "best"), SCHOLARSHIP_SIZE),
  };
}
