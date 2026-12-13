// Loads the course content from the JSON files in data/ (the content lives in the repo, no database).
// To add a level, add its four JSON files here.
import type { ExamBank, LevelBank, LevelInfo, LevelSlug, Passage, Topic, Word } from "@/types/content";
import levelsJson from "@data/levels.json";
import b1Words from "@data/levels/b1/vocabulary.json";
import b1Topics from "@data/levels/b1/grammar.json";
import b1Passages from "@data/levels/b1/reading.json";
import b1Exam from "@data/levels/b1/exam.json";
import b2Words from "@data/levels/b2/vocabulary.json";
import b2Topics from "@data/levels/b2/grammar.json";
import b2Passages from "@data/levels/b2/reading.json";
import b2Exam from "@data/levels/b2/exam.json";
import c1Words from "@data/levels/c1/vocabulary.json";
import c1Topics from "@data/levels/c1/grammar.json";
import c1Passages from "@data/levels/c1/reading.json";
import c1Exam from "@data/levels/c1/exam.json";
import c2Words from "@data/levels/c2/vocabulary.json";
import c2Topics from "@data/levels/c2/grammar.json";
import c2Passages from "@data/levels/c2/reading.json";
import c2Exam from "@data/levels/c2/exam.json";

const bank = (words: unknown, topics: unknown, passages: unknown, exam: unknown): LevelBank => ({
  words: words as Word[],
  topics: topics as Topic[],
  passages: passages as Passage[],
  exam: exam as ExamBank,
});

export const levels = levelsJson as LevelInfo[];
export const banks: Record<LevelSlug, LevelBank> = {
  b1: bank(b1Words, b1Topics, b1Passages, b1Exam),
  b2: bank(b2Words, b2Topics, b2Passages, b2Exam),
  c1: bank(c1Words, c1Topics, c1Passages, c1Exam),
  c2: bank(c2Words, c2Topics, c2Passages, c2Exam),
};
