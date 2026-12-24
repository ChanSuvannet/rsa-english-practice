import { describe, it, expect } from "vitest";
import { getLevels, getLevel, getSets, getSet, getTopic, getTopics, getPassage, getExamBank, makeSets } from "@/lib/content";
import type { Word } from "@/types/content";

const fake = (n: number): Word[] => Array.from({ length: n }, (_, i) => ({ word: `w${i}`, pos: "n.", meaning: "m", km: "ក", example: `w${i} here` }));

describe("content repository", () => {
  it("lists the four levels in order", async () => {
    expect((await getLevels()).map((l) => l.slug)).toEqual(["b1", "b2", "c1", "c2"]);
    expect((await getLevel("b1"))?.id).toBe("B1");
    expect(await getLevel("x1")).toBeNull();
  });

  it("splits B1 words into sets of 20, starting at 1", async () => {
    const sets = await getSets("b1");
    expect(sets[0]).toMatchObject({ n: 1, complete: true });
    expect(sets[0].words).toHaveLength(20);
    expect((await getSet("b1", 1))?.words[0].word).toBe("ministry");
    expect(await getSet("b1", 99)).toBeNull();
  });

  it("marks a last set with fewer than 20 words as not complete", () => {
    const sets = makeSets(fake(25));
    expect(sets.map((s) => [s.n, s.words.length, s.complete])).toEqual([[1, 20, true], [2, 5, false]]);
  });

  it("finds grammar topics and reading passages by id", async () => {
    expect((await getTopic("b1", "present-perfect"))?.questions).toHaveLength(20);
    expect(await getTopic("b1", "nope")).toBeNull();
    expect((await getTopics("b1")).map((t) => t.id)).toContain("present-perfect");
    expect((await getPassage("b1", "main-idea"))?.questions.length).toBe(10);
    expect((await getPassage("c2", "main-idea"))?.questions.length).toBe(10);
    expect(await getPassage("c2", "nope")).toBeNull();
  });

  it("returns a full exam bank for every level", async () => {
    for (const l of await getLevels()) {
      const bank = await getExamBank(l.slug);
      expect(bank?.grammar.length, l.id).toBeGreaterThanOrEqual(120);
      expect(bank?.vocabulary.length, l.id).toBeGreaterThanOrEqual(90);
      expect(bank?.reading.length, l.id).toBeGreaterThanOrEqual(10);
    }
  });
});
