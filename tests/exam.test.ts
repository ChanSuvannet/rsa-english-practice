import { describe, it, expect } from "vitest";
import { drawExam, resolveDraw, scoreExam, seededRng, EXAM_SIZE } from "@/lib/exam";
import { banks } from "@/lib/content/files";
import type { ExamBank, Question } from "@/types/content";

const Q = (i: number): Question => ({ q: `q${i}`, options: ["a", "b", "c", "d"], answer: (i % 4) as 0 | 1 | 2 | 3, why: "w" });
const fullBank = (): ExamBank => ({
  grammar: Array.from({ length: 130 }, (_, i) => ({ ...Q(i), id: `g-${i}`, tag: `topic${i % 5}` })),
  vocabulary: Array.from({ length: 100 }, (_, i) => ({ ...Q(i), id: `v-${i}`, tag: `word${i}` })),
  reading: Array.from({ length: 12 }, (_, p) => ({ id: `r-${p}`, title: `P${p}`, skill: `skill${p % 3}`, passage: "<p>text</p>", questions: Array.from({ length: 9 }, (_, i) => Q(i)) })),
});

describe("exam draw", () => {
  it("draws 60 grammar, 45 vocabulary and 5 passages (150 questions) from a full bank", () => {
    const d = drawExam(fullBank(), seededRng(1));
    expect([d.grammar.length, d.vocabulary.length, d.reading.length]).toEqual([60, 45, 5]);
    const items = resolveDraw(fullBank(), d);
    expect(items).toHaveLength(EXAM_SIZE);
    expect(new Set(items.map((x) => x.key)).size).toBe(150);
    expect(items.map((x) => x.n)).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });

  it("uses whatever exists in a small (preview) bank", () => {
    const b1 = banks.b1.exam;
    const items = resolveDraw(b1, drawExam(b1, seededRng(2)));
    expect(items.filter((x) => x.section === "grammar")).toHaveLength(Math.min(60, b1.grammar.length));
    expect(items.filter((x) => x.section === "vocabulary")).toHaveLength(Math.min(45, b1.vocabulary.length));
    expect(new Set(items.filter((x) => x.section === "reading").map((x) => x.passage?.id)).size).toBe(Math.min(5, b1.reading.length));
  });

  it("different seeds give different draws", () => {
    expect(drawExam(fullBank(), seededRng(1)).grammar).not.toEqual(drawExam(fullBank(), seededRng(2)).grammar);
  });

  it("a saved draw restores exactly the same questions after a reload (JSON round trip)", () => {
    const bank = fullBank();
    const draw = drawExam(bank, seededRng(3));
    const saved = JSON.parse(JSON.stringify(draw));
    expect(resolveDraw(bank, saved).map((x) => x.key)).toEqual(resolveDraw(bank, draw).map((x) => x.key));
  });

  it("skips ids that are no longer in the bank instead of crashing", () => {
    const bank = fullBank();
    const items = resolveDraw(bank, { grammar: ["g-1", "gone"], vocabulary: [], reading: ["r-0", "gone"] });
    expect(items.map((x) => x.key)).toEqual(["g-1", ...Array.from({ length: 9 }, (_, i) => `r-0#${i}`)]);
  });
});

describe("exam scoring", () => {
  it("scores per section and lists weak tags, most missed first", () => {
    const bank = fullBank();
    const items = resolveDraw(bank, { grammar: ["g-0", "g-5", "g-1"], vocabulary: ["v-3"], reading: ["r-1"] });
    const answers: Record<string, number> = {};
    for (const it of items) answers[it.key] = it.question.answer; // all right…
    answers["g-0"] = (items[0].question.answer + 1) % 4; // …except g-0 (topic0)
    answers["g-5"] = (items[1].question.answer + 1) % 4; // …and g-5 (topic0)
    delete answers["v-3"]; // unanswered = wrong (word3)
    const r = scoreExam(items, answers);
    expect(r.total).toBe(10);
    expect(r.max).toBe(13);
    expect(r.bySection).toEqual({ grammar: [1, 3], vocabulary: [0, 1], reading: [9, 9] });
    expect(r.weak.grammar).toEqual(["topic0"]);
    expect(r.weak.vocabulary).toEqual(["word3"]);
    expect(r.weak.reading).toEqual([]);
  });
});

describe("pass mark", () => {
  it("passes at exactly 70% and never on an empty exam", async () => {
    const { hasPassed } = await import("@/lib/exam");
    const r = (total: number, max: number) => ({ total, max, bySection: { grammar: [0, 0], vocabulary: [0, 0], reading: [0, 0] }, weak: { grammar: [], vocabulary: [], reading: [] } }) as Parameters<typeof hasPassed>[0];
    expect(hasPassed(r(105, 150), 0.7)).toBe(true);
    expect(hasPassed(r(104, 150), 0.7)).toBe(false);
    expect(hasPassed(r(0, 0), 0.7)).toBe(false);
  });
});

describe("damaged saved exams", () => {
  it("a saved draw with missing lists does not crash", () => {
    const bank = fullBank();
    expect(() => resolveDraw(bank, { grammar: ["g-1"] } as unknown as Parameters<typeof resolveDraw>[1])).not.toThrow();
    expect(resolveDraw(bank, { grammar: ["g-1"] } as unknown as Parameters<typeof resolveDraw>[1]).map((x) => x.key)).toEqual(["g-1"]);
    expect(resolveDraw(bank, null as unknown as Parameters<typeof resolveDraw>[1])).toEqual([]);
  });
});
