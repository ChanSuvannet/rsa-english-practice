// Scholarship practice tests: 50 hard questions (15 grammar, 15 vocabulary, 2 passages × 10), fixed order.
import type { ScholarshipTest } from "@/types/content";
import type { ExamQuestion } from "@/lib/exam";

export const SCHOLARSHIP_SIZE = 50;
export const SCHOLARSHIP_MINUTES = 60;
/** What each part of a test is: grammar, vocabulary, reading. */
export const SCHOLARSHIP_PARTS: [string, string, string] = ["From B1 to C1, five of each level", "Academic and formal words", "Two academic passages, 10 questions each"];
export const scholarshipKey = (id: string) => `rsa-scholarship-${id}`;
export const scholarshipHref = (t: { id: string; year: number }) => `/scholarship/${t.year}/${t.id}`;

/** Tests grouped in year folders, newest year first; tests keep their file order inside a year. */
export function scholarshipYears<T extends { year: number }>(tests: T[]): { year: number; tests: T[] }[] {
  const years = [...new Set(tests.map((t) => t.year))].sort((a, b) => b - a);
  return years.map((year) => ({ year, tests: tests.filter((t) => t.year === year) }));
}

export type ScholarshipRecord = {
  answers?: Record<string, number>;
  submitted?: boolean;
  startedAt?: number;
  submittedAt?: number;
  last?: number;
  best?: number;
  attempts?: number;
};

export function scholarshipQuestions(test: ScholarshipTest): ExamQuestion[] {
  const out: Omit<ExamQuestion, "n">[] = [];
  for (const x of test.grammar) out.push({ key: x.id, section: "grammar", tag: x.tag, question: x });
  for (const x of test.vocabulary) out.push({ key: x.id, section: "vocabulary", tag: x.tag, question: x });
  for (const p of test.reading) p.questions.forEach((q, i) => out.push({ key: `${p.id}#${i}`, section: "reading", tag: p.skill, question: q, passage: { id: p.id, title: p.title, passage: p.passage } }));
  return out.map((x, i) => ({ ...x, n: i + 1 }));
}

export function scholarshipBand(total: number, max: number): { label: string; note: string; good: boolean } {
  const pct = max ? total / max : 0;
  if (pct >= 0.8) return { label: "Scholarship-ready", note: "A strong result: you are at the level most scholarship English tests ask for.", good: true };
  if (pct >= 0.6) return { label: "Nearly there", note: "A good base. Review the explanations below and work on the areas you missed.", good: true };
  return { label: "Keep practising", note: "Work through the B2 and C1 lessons and the TOEFL & IELTS words, then try again.", good: false };
}

export function scholarshipStatus(rec: ScholarshipRecord | null | undefined): string {
  if (!rec) return "Not taken yet";
  if (typeof rec.best === "number" && (rec.attempts ?? 0) > 0) return `Best ${rec.best} / ${SCHOLARSHIP_SIZE}`;
  if (rec.answers && Object.keys(rec.answers).length) return "In progress";
  return "Not taken yet";
}
