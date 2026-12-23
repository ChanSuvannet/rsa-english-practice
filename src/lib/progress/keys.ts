// Storage keys. Never change these: students' saved progress is stored under them.
export const vocabKey = (slug: string, set: number | string) => `rsa-${slug}-vocab-${set}`;
export const grammarKey = (slug: string, topicId: string) => `rsa-${slug}-grammar-${topicId}`;
export const readingKey = (slug: string, passageId: string) => `rsa-${slug}-reading-${passageId}`;
export const examKey = (slug: string) => `rsa-${slug}-exam`;
export const testKey = (slug: string, set: number | string) => `rsa-${slug}-toefl-${set}`;

/** Saved state of one practice unit (vocabulary set quiz, grammar topic, reading passage). */
export type UnitRecord = {
  answers?: Record<string, number>;
  best?: number;
  last?: number;
  done?: boolean;
  at?: number;
  known?: string[]; // vocabulary: words ticked "I know this"
  step?: number; // lesson player: the step the student was on
};

/** Saved state of a level exam. `draw` holds question ids; see src/lib/exam.ts. */
export type ExamRecord = {
  draw?: { grammar: string[]; vocabulary: string[]; reading: string[] };
  answers?: Record<string, number>;
  startedAt?: number;
  submitted?: boolean;
  submittedAt?: number;
  last?: number;
  best?: number;
  passed?: boolean;
  passedAt?: number; // when the exam was first passed (shown on the certificate)
  passedPct?: number; // the score of that pass, in %
  attempts?: number;
};
