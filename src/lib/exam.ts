// Level exam engine: random draw from the exam bank, restore a saved draw, scoring and weak areas.
import type { ExamBank, Question } from "@/types/content";
import { shuffle } from "./random";
export { seededRng } from "./random";

export const EXAM_DRAW = { grammar: 60, vocabulary: 45, reading: 5 } as const; // 5 passages × 9 = 45
export const EXAM_SIZE = 150;
export const EXAM_MINUTES = 135;

export type Section = "grammar" | "vocabulary" | "reading";
export type ExamDraw = { grammar: string[]; vocabulary: string[]; reading: string[] };
export type ExamQuestion = {
  n: number; // 1…N in exam order
  key: string; // stable answer key: item id, or "<passageId>#<index>" for reading
  section: Section;
  tag: string; // topic id / word / reading skill
  question: Question;
  passage?: { id: string; title: string; passage: string }; // reading only
};

export function drawExam(bank: ExamBank, rng: () => number): ExamDraw {
  return {
    grammar: shuffle(bank.grammar.map((x) => x.id), rng).slice(0, EXAM_DRAW.grammar),
    vocabulary: shuffle(bank.vocabulary.map((x) => x.id), rng).slice(0, EXAM_DRAW.vocabulary),
    reading: shuffle(bank.reading.map((p) => p.id), rng).slice(0, EXAM_DRAW.reading),
  };
}

/** Turns saved ids back into questions. Ids no longer in the bank are skipped. */
export function resolveDraw(bank: ExamBank, saved: ExamDraw | null | undefined): ExamQuestion[] {
  // a saved draw comes from the browser and may be damaged: treat anything that is not a list as empty
  const list = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
  const draw = { grammar: list(saved?.grammar), vocabulary: list(saved?.vocabulary), reading: list(saved?.reading) };
  const out: Omit<ExamQuestion, "n">[] = [];
  for (const id of draw.grammar) {
    const x = bank.grammar.find((g) => g.id === id);
    if (x) out.push({ key: x.id, section: "grammar", tag: x.tag, question: x });
  }
  for (const id of draw.vocabulary) {
    const x = bank.vocabulary.find((v) => v.id === id);
    if (x) out.push({ key: x.id, section: "vocabulary", tag: x.tag, question: x });
  }
  for (const id of draw.reading) {
    const p = bank.reading.find((r) => r.id === id);
    if (p) p.questions.forEach((q, i) => out.push({ key: `${p.id}#${i}`, section: "reading", tag: p.skill, question: q, passage: { id: p.id, title: p.title, passage: p.passage } }));
  }
  return out.map((x, i) => ({ ...x, n: i + 1 }));
}

export type ExamResult = {
  total: number;
  max: number;
  bySection: Record<Section, [number, number]>;
  weak: Record<Section, string[]>; // tags of wrong or unanswered questions, most missed first
};

export function scoreExam(items: ExamQuestion[], answers: Record<string, number>): ExamResult {
  const bySection: ExamResult["bySection"] = { grammar: [0, 0], vocabulary: [0, 0], reading: [0, 0] };
  const missed: Record<Section, Map<string, number>> = { grammar: new Map(), vocabulary: new Map(), reading: new Map() };
  let total = 0;
  for (const it of items) {
    bySection[it.section][1]++;
    if (answers[it.key] === it.question.answer) { total++; bySection[it.section][0]++; }
    else missed[it.section].set(it.tag, (missed[it.section].get(it.tag) ?? 0) + 1);
  }
  const order = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  return { total, max: items.length, bySection, weak: { grammar: order(missed.grammar), vocabulary: order(missed.vocabulary), reading: order(missed.reading) } };
}

export const hasPassed = (r: ExamResult, passMark: number) => r.max > 0 && r.total / r.max >= passMark;
