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

/** The teacher's lesson for a grammar topic. All strings may hold simple HTML. */
export type GrammarLesson = {
  idea: string; // the rule in one or two plain sentences
  uses: [string, string][]; // [when to use it, example sentence]
  signals?: string[]; // signal words (since, for, yet …)
  compare?: string; // one <table class="compare"> against the form learners confuse it with
  mistakes: [string, string, string][]; // [wrong, right, why]
  steps: string[]; // how to answer an exam question on this rule
  remember: string[]; // short summary points
};

export type Topic = {
  id: string;
  title: string;
  goal: string;
  goalKm: string;
  learn: string; // HTML: how to make it (the form, often a <table class="form">)
  lesson?: GrammarLesson;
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
  outcomes?: string[]; // "What you will be able to do" after the level
};

export type LevelBank = { words: Word[]; topics: Topic[]; passages: Passage[]; exam: ExamBank };
