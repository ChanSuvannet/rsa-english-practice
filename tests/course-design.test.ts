import { describe, it, expect } from "vitest";
import { banks } from "@/lib/content/files";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { buildPlacement, placementAdvice, PLACEMENT_PER_LEVEL } from "@/lib/placement";
import { courseOutline, LESSON_MINUTES, WEEK_MINUTES } from "@/lib/outline";
import { findMistakes, markFixed, REVIEW_KEY, type ReviewUnit } from "@/lib/review";

describe("placement test", () => {
  const items = buildPlacement(banks.b1, banks.b2);

  it("has 15 B1 then 15 B2 questions, 10 grammar and 5 vocabulary each, always the same", () => {
    expect(PLACEMENT_PER_LEVEL).toBe(15);
    expect(items).toHaveLength(30);
    expect(items.slice(0, 15).every((x) => x.level === "b1")).toBe(true);
    expect(items.slice(15).every((x) => x.level === "b2")).toBe(true);
    for (const lv of ["b1", "b2"] as const) {
      const mine = items.filter((x) => x.level === lv);
      expect(mine.filter((x) => x.part === "grammar")).toHaveLength(10);
      expect(mine.filter((x) => x.part === "vocabulary")).toHaveLength(5);
    }
    expect(buildPlacement(banks.b1, banks.b2)).toEqual(items);
    expect(new Set(items.map((x) => x.q)).size).toBe(30);
  });

  it("uses real course questions with a valid key", () => {
    const g = items.find((x) => x.part === "grammar")!;
    const topic = banks.b1.topics.find((t) => t.id === g.from)!;
    expect(topic.questions.some((q) => q.q === g.q && q.answer === g.answer)).toBe(true);
    items.forEach((x) => expect(x.options[x.answer]).toBeTruthy());
  });

  it("advises where to start from the two scores", () => {
    expect(placementAdvice(10, 15).action).toBe("start-b1");
    expect(placementAdvice(11, 8).action).toBe("b1-exam");
    expect(placementAdvice(13, 11).action).toBe("b1-exam");
    expect(placementAdvice(12, 12).action).toBe("fast-track");
    expect(placementAdvice(4, 2).title).toMatch(/B1/);
  });
});

describe("course outline", () => {
  const b1 = banks.b1;
  const sets = Array.from({ length: Math.ceil(b1.words.length / 20) }, (_, i) => ({ n: i + 1, complete: true }));
  const modules = buildModules("b1", sets, b1.topics, b1.passages);

  it("adds up lesson time and plans the modules week by week", () => {
    expect(LESSON_MINUTES).toEqual({ vocab: 15, grammar: 30, reading: 25 });
    expect(WEEK_MINUTES).toBe(5 * 45);
    const o = courseOutline(modules);
    const units = modules.flatMap((m) => m.units);
    const minutes = units.reduce((s, u) => s + LESSON_MINUTES[u.kind], 0);
    expect(o.lessons).toBe(units.length);
    expect(o.hours).toBe(Math.round(minutes / 60));
    expect(o.weeks).toBe(Math.ceil(minutes / WEEK_MINUTES));
    expect(o.plan[0]).toMatchObject({ week: 1, from: 1 });
    expect(o.plan.at(-1)!.to).toBe(modules.length);
    // every module appears in exactly one row, in order
    const covered = o.plan.flatMap((r) => Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from + i));
    expect(covered).toEqual(modules.map((m) => m.n));
  });

  it("is empty for a level without lessons", () => {
    expect(courseOutline([])).toEqual({ lessons: 0, hours: 0, weeks: 0, plan: [] });
  });
});

describe("mistake review", () => {
  const q = (answer: 0 | 1 | 2 | 3) => ({ q: `Q${answer}`, options: ["a", "b", "c", "d"] as [string, string, string, string], answer, why: "w" });
  const units: ReviewUnit[] = [
    { key: "rsa-b1-grammar-t", kind: "grammar", title: "T", href: "/b1/grammar/t", questions: [q(0), q(1), q(2)] },
    { key: "rsa-b1-reading-p", kind: "reading", title: "P", href: "/b1/reading/p", questions: [q(3)] },
  ];

  it("lists the questions answered wrong, with the answer the student chose", () => {
    const store = memoryStore({ "rsa-b1-grammar-t": { answers: { 1: 0, 2: 3, 3: 1 } }, "rsa-b1-reading-p": { answers: { 1: 0 } } });
    const m = findMistakes(store, units);
    expect(m.map((x) => [x.unit.key, x.n, x.chosen])).toEqual([["rsa-b1-grammar-t", 2, 3], ["rsa-b1-grammar-t", 3, 1], ["rsa-b1-reading-p", 1, 0]]);
  });

  it("hides a mistake once it is fixed, until the student makes a new mistake there", () => {
    const store = memoryStore({ "rsa-b1-grammar-t": { answers: { 2: 3 } } });
    const [m] = findMistakes(store, units);
    markFixed(store, m);
    expect(store.get(REVIEW_KEY)).toEqual({ fixed: { "rsa-b1-grammar-t#2": 3 } });
    expect(findMistakes(store, units)).toEqual([]);
    store.set("rsa-b1-grammar-t", { answers: { 2: 0 } });
    expect(findMistakes(store, units)).toHaveLength(1);
  });

  it("ignores damaged records", () => {
    const store = memoryStore({ "rsa-b1-grammar-t": { answers: "x" }, [REVIEW_KEY]: { fixed: 5 } });
    expect(findMistakes(store, units)).toEqual([]);
  });
});

describe("review data file", () => {
  it("serves every lesson of a level with its questions", async () => {
    const { GET } = await import("@/app/[level]/review-data/route");
    const res = await GET(new Request("http://x/b1/review-data"), { params: Promise.resolve({ level: "b1" }) });
    const { units } = (await res.json()) as { units: ReviewUnit[] };
    expect(units.find((u) => u.key === "rsa-b1-grammar-present-perfect")?.questions).toHaveLength(20);
    expect(units.find((u) => u.key === "rsa-b1-vocab-1")?.questions).toHaveLength(10);
    expect(units.filter((u) => u.kind === "reading")).toHaveLength(banks.b1.passages.length);
    expect(units.every((u) => u.questions.length > 0)).toBe(true);
  });
});

describe("level outcomes", () => {
  it("B1 and B2 say what the learner will be able to do", async () => {
    const { levels } = await import("@/lib/content/files");
    for (const slug of ["b1", "b2"]) expect(levels.find((l) => l.slug === slug)?.outcomes?.length).toBeGreaterThanOrEqual(5);
  });
});
