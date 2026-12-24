// Top learners: turns the saved progress of all accounts into three short public lists.
// Progress is written by the learner's own browser, so every value is checked here before it counts,
// and only a short name (first name + first letter of the family name) ever leaves the server.
import { EXAM_SIZE } from "@/lib/exam";
import { rankOf } from "@/lib/progress/xp";

export const LEADERS_SIZE = 10;
/** Progress key for "do not show my name in the Top 10": { hide: true }. */
export const LEADERBOARD_KEY = "rsa-leaderboard";
const PASS = Math.ceil(EXAM_SIZE * 0.7);
// 1,000 right answers a day is more than anyone does; the first part allows study before signing up.
const XP_BEFORE_ACCOUNT = 20_000;
const XP_PER_DAY = 10_000;

export type LeaderRow = { id: string; firstName: string; lastName: string; daysActive: number; items: Record<string, unknown> };
type Place = { rank: number; name: string; me?: true };
export type XpLeader = Place & { xp: number; title: string };
export type ExamLeader = Place & { level: string; pct: number };
export type CertificateLeader = Place & { levels: string[]; pct: number };
export type MyPlace = { hidden: boolean; xp: number | null; exams: number | null; certificates: number | null };
export type Leaders = { xp: XpLeader[]; exams: ExamLeader[]; certificates: CertificateLeader[]; me?: MyPlace };

const clean = (s: string) => s.trim().replace(/\s+/g, " ");
/** The first letter as a reader sees it (a Khmer consonant with its vowel signs stays whole). */
function initial(s: string): string {
  const first = [...new Intl.Segmenter("km", { granularity: "grapheme" }).segment(s)][0]?.segment ?? "";
  return first.toLocaleUpperCase();
}
export function shortName(firstName: string, lastName: string): string {
  const first = clean(firstName).slice(0, 30), last = clean(lastName);
  return last ? `${first} ${initial(last)}.` : first;
}

const field = (item: unknown, key: string): unknown => (item && typeof item === "object" ? (item as Record<string, unknown>)[key] : undefined);
const number = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) && x > 0 ? x : 0);

type Learner = { id: string; name: string; hidden: boolean; xp: number; exam: { order: number; level: string; pct: number } | null; passed: { order: number; level: string; pct: number }[] };

function read(row: LeaderRow, readySlugs: string[]): Learner {
  const total = number(field(row.items["rsa-xp"], "total"));
  const exams = readySlugs.map((slug, order) => ({ order, level: slug.toUpperCase(), item: row.items[`rsa-${slug}-exam`] }))
    .map(({ order, level, item }) => ({ order, level, best: number(field(item, "best")), passed: field(item, "passed") === true }))
    .filter((e) => e.best > 0 && e.best <= EXAM_SIZE)
    .map((e) => ({ ...e, pct: Math.round((e.best / EXAM_SIZE) * 100) }));
  const exam = [...exams].sort((a, b) => b.pct - a.pct || b.order - a.order)[0] ?? null;
  return {
    id: row.id,
    name: shortName(row.firstName, row.lastName),
    hidden: field(row.items[LEADERBOARD_KEY], "hide") === true,
    xp: total <= XP_BEFORE_ACCOUNT + XP_PER_DAY * Math.max(0, row.daysActive) ? Math.floor(total) : 0,
    exam,
    passed: exams.filter((e) => e.passed && e.best >= PASS),
  };
}

/** Sort, give equal scores the same rank, and find my own place in the whole list. */
function rank<T extends object>(list: Learner[], compare: (a: Learner, b: Learner) => number, show: (l: Learner) => T, meId?: string) {
  const sorted = [...list].sort(compare);
  const places: number[] = [];
  sorted.forEach((l, i) => places.push(i > 0 && compare(sorted[i - 1], l) === 0 ? places[i - 1] : i + 1));
  const top = sorted.slice(0, LEADERS_SIZE).map((l, i) => ({ rank: places[i], name: l.name, ...(meId !== undefined && l.id === meId ? { me: true as const } : {}), ...show(l) }));
  const mine = meId === undefined ? -1 : sorted.findIndex((l) => l.id === meId);
  return { top, mine: mine < 0 ? null : places[mine] };
}

export function buildLeaders(rows: LeaderRow[], readySlugs: string[], meId?: string): Leaders {
  const all = rows.map((r) => read(r, readySlugs));
  const shown = all.filter((l) => !l.hidden);
  const highest = (l: Learner) => Math.max(...l.passed.map((p) => p.order));
  const highestPct = (l: Learner) => l.passed.find((p) => p.order === highest(l))?.pct ?? 0;

  const xp = rank(shown.filter((l) => l.xp > 0), (a, b) => b.xp - a.xp, (l) => ({ xp: l.xp, title: rankOf(l.xp).rank.title }), meId);
  const exams = rank(shown.filter((l) => l.exam), (a, b) => b.exam!.pct - a.exam!.pct || b.exam!.order - a.exam!.order, (l) => ({ level: l.exam!.level, pct: l.exam!.pct }), meId);
  const certificates = rank(shown.filter((l) => l.passed.length), (a, b) => highest(b) - highest(a) || b.passed.length - a.passed.length || highestPct(b) - highestPct(a),
    (l) => ({ levels: l.passed.map((p) => p.level), pct: highestPct(l) }), meId);

  const me = meId === undefined ? undefined : all.find((l) => l.id === meId);
  return {
    xp: xp.top, exams: exams.top, certificates: certificates.top,
    ...(me ? { me: { hidden: me.hidden, xp: xp.mine, exams: exams.mine, certificates: certificates.mine } } : {}),
  };
}
