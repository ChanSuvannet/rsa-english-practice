import { describe, it, expect } from "vitest";
import { makeSetQuiz } from "@/lib/quiz";
import type { Word } from "@/types/content";

const POS = ["n.", "v.", "adj."];
const set = (): Word[] => Array.from({ length: 20 }, (_, i) => ({
  word: `word${i}`, pos: i < 3 ? "adv." : POS[i % 3], meaning: `meaning ${i}`, km: `ខ្មែរ${i}`, example: `word${i} in a sentence`,
}));
const strip = (s: string) => s.replace(/<[^>]+>/g, "");

describe("vocabulary set quiz", () => {
  it("has 10 questions with 4 distinct options each", () => {
    const qs = makeSetQuiz(set(), 1);
    expect(qs).toHaveLength(10);
    for (const q of qs) expect(new Set(q.options).size).toBe(4);
  });

  it("always marks the right answer for the word being asked", () => {
    const words = set();
    for (const q of makeSetQuiz(words, 7)) {
      const right = q.options[q.answer];
      const w = words.find((x) => right === x.word || right === x.meaning)!;
      expect(w, q.q).toBeDefined();
      const asked = strip(q.q);
      expect(asked.includes(w.meaning) || asked.includes(w.word) || asked.includes(w.km)).toBe(true);
    }
  });

  it("uses all three question kinds", () => {
    const kinds = makeSetQuiz(set(), 3).map((q) => (/means/.test(q.q) && /lang="km"/.test(q.q) ? "km" : /What does/.test(q.q) ? "meaning" : "word"));
    expect(new Set(kinds)).toEqual(new Set(["km", "meaning", "word"]));
  });

  it("gives the same quiz for the same seed and a different one for another seed", () => {
    expect(makeSetQuiz(set(), 5)).toEqual(makeSetQuiz(set(), 5));
    expect(makeSetQuiz(set(), 5)).not.toEqual(makeSetQuiz(set(), 6));
  });

  it("asks about 10 different words", () => {
    const words = set();
    const asked = makeSetQuiz(words, 9).map((q) => q.options[q.answer]);
    const ids = asked.map((a) => words.findIndex((w) => w.word === a || w.meaning === a));
    expect(new Set(ids).size).toBe(10);
  });

  it("spreads the right answer over A–D", () => {
    const counts = [0, 0, 0, 0];
    for (let seed = 1; seed <= 20; seed++) for (const q of makeSetQuiz(set(), seed)) counts[q.answer]++;
    expect(Math.min(...counts)).toBeGreaterThan(20);
  });
});
