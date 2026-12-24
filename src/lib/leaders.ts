// Top learners: turns the saved progress of all accounts into three short public lists.
// Progress is written by the learner's own browser, so every value is checked before it counts (src/lib/performance.ts).
// Only the full name and the public profile id leave the server; learners can hide themselves.
import { fullName } from "@/lib/name";
import { aboutLine } from "@/lib/profile";
import { checkedExam, checkedXp, field } from "@/lib/performance";
import { rankOf } from "@/lib/progress/xp";

export const LEADERS_SIZE = 10;
/** Progress key for "do not show my name in the Top 10": { hide: true }. */
export const LEADERBOARD_KEY = "rsa-leaderboard";

export type LeaderRow = { id: string; publicId: string; firstName: string; lastName: string; headline?: string; school?: string; daysActive: number; items: Record<string, unknown> };
type Place = { rank: number; name: string; profile: string; about?: string; me?: true };
export type XpLeader = Place & { xp: number; title: string };
export type ExamLeader = Place & { level: string; pct: number };
export type CertificateLeader = Place & { levels: string[]; pct: number };
export type MyPlace = { hidden: boolean; xp: number | null; exams: number | null; certificates: number | null };
export type Leaders = { xp: XpLeader[]; exams: ExamLeader[]; certificates: CertificateLeader[]; me?: MyPlace };

type Learner = { id: string; publicId: string; name: string; about: string; hidden: boolean; xp: number; exam: { order: number; level: string; pct: number } | null; passed: { order: number; level: string; pct: number }[] };

function read(row: LeaderRow, readySlugs: string[]): Learner {
  const exams = readySlugs.flatMap((slug, order) => { const e = checkedExam(row.items, slug); return e ? [{ order, level: slug.toUpperCase(), ...e }] : []; });
  return {
    id: row.id, publicId: row.publicId, name: fullName(row.firstName, row.lastName), about: aboutLine(row.headline, row.school),
    hidden: field(row.items[LEADERBOARD_KEY], "hide") === true,
    xp: checkedXp(row.items, row.daysActive),
    exam: [...exams].sort((a, b) => b.pct - a.pct || b.order - a.order)[0] ?? null,
    passed: exams.filter((e) => e.passed),
  };
}

/** Sort, give equal scores the same rank, and find my own place in the whole list. */
function rank<T extends object>(list: Learner[], compare: (a: Learner, b: Learner) => number, show: (l: Learner) => T, meId?: string) {
  const sorted = [...list].sort(compare);
  const places: number[] = [];
  sorted.forEach((l, i) => places.push(i > 0 && compare(sorted[i - 1], l) === 0 ? places[i - 1] : i + 1));
  const top = sorted.slice(0, LEADERS_SIZE).map((l, i) => ({ rank: places[i], name: l.name, profile: l.publicId, ...(l.about ? { about: l.about } : {}), ...(meId !== undefined && l.id === meId ? { me: true as const } : {}), ...show(l) }));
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
