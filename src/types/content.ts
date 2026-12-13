// Content types. Pages get content only through src/lib/content, never from data/ directly.
export type LevelSlug = "b1" | "b2" | "c1" | "c2";

/** A word in a level's vocabulary bank. `example` must contain `word`. */
export type Word = { word: string; pos: string; meaning: string; km: string; example: string };

/** [word, simple meaning, Khmer] */
export type Gloss = [string, string, string];

export type Question = {
  q: string; // may contain simple HTML (u, i, b)
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string; // explanation, may contain simple HTML
};

export type Topic = {
  id: string;
  title: string;
  goal: string;
  goalKm: string;
  learn: string; // HTML
  learnKm?: string; // short Khmer note, 2–3 sentences max
  examples: [string, string][]; // [sentence HTML, note]
  trap: string; // HTML
  words: Gloss[];
  questions: Question[]; // exactly 20
};

export type Passage = {
  id: string;
  title: string;
  skill: string;
  goal: string;
  goalKm: string;
  learn: string; // HTML: how to use the skill
  learnKm?: string;
  examples: [string, string][];
  trap: string;
  passage: string; // HTML
  words: Gloss[];
  questions: Question[]; // 8–10
};

/** Exam items have stable ids (append only) and a tag: a topic id, a word, or a reading skill. */
export type ExamItem = Question & { id: string; tag: string };
export type ExamPassage = { id: string; title: string; skill: string; passage: string; questions: Question[] }; // 9 questions
export type ExamBank = { grammar: ExamItem[]; vocabulary: ExamItem[]; reading: ExamPassage[] };

export type LevelInfo = {
  id: "B1" | "B2" | "C1" | "C2";
  slug: LevelSlug;
  name: string;
  order: number;
  passMark: number; // 0.7
  examReady: boolean; // false = exam is "Preview – not counted"
};

export type LevelBank = { words: Word[]; topics: Topic[]; passages: Passage[]; exam: ExamBank };
