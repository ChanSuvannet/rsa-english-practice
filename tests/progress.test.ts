import { describe, it, expect } from "vitest";
import { memoryStore, storageStore, localStore } from "@/lib/progress/store";
import { vocabKey, grammarKey, readingKey, examKey } from "@/lib/progress/keys";
import { isUnitDone, isLevelOpen, levelUnits, levelProgress, nextUnit, examStatus } from "@/lib/progress/course";
import type { LevelInfo } from "@/types/content";

const L = (slug: LevelInfo["slug"], order: number, examReady = true): LevelInfo =>
  ({ id: slug.toUpperCase() as LevelInfo["id"], slug, name: slug, order, passMark: 0.7, examReady });
const LEVELS = [L("b1", 1), L("b2", 2), L("c1", 3), L("c2", 4)];
const units = levelUnits("b1", [{ n: 1 }, { n: 2 }], [{ id: "present-perfect", title: "PP" }, { id: "articles", title: "Art" }], [{ id: "main-idea", title: "Main" }]);

describe("keys", () => {
  it("follow the agreed names", () => {
    expect([vocabKey("b1", 3), grammarKey("b1", "present-perfect"), readingKey("b2", "main-idea"), examKey("c1")])
      .toEqual(["rsa-b1-vocab-3", "rsa-b1-grammar-present-perfect", "rsa-b2-reading-main-idea", "rsa-c1-exam"]);
  });
});

describe("store", () => {
  it("returns null for corrupt JSON instead of throwing", () => {
    expect(memoryStore({ "rsa-b1-vocab-1": "{bad" }).get("rsa-b1-vocab-1")).toBeNull();
  });

  it("survives a storage that throws on every call (private mode)", () => {
    const broken = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); }, key() { throw new Error("x"); }, get length(): number { throw new Error("x"); }, clear() {} } as unknown as Storage;
    const s = storageStore(broken);
    expect(s.get("a")).toBeNull();
    expect(() => s.set("a", { x: 1 })).not.toThrow();
    expect(() => s.remove("a")).not.toThrow();
    expect(s.keys("rsa-")).toEqual([]);
  });

  it("localStore round-trips values and lists keys by prefix", () => {
    const s = localStore();
    s.set("rsa-b1-vocab-1", { best: 8 });
    s.set("other", 1);
    expect(s.get<{ best: number }>("rsa-b1-vocab-1")?.best).toBe(8);
    expect(s.keys("rsa-b1-")).toEqual(["rsa-b1-vocab-1"]);
  });
});

describe("course rules", () => {
  it("a vocabulary set is done only with a best score of 7 or more", () => {
    const s = memoryStore({ [vocabKey("b1", 1)]: { best: 6 }, [vocabKey("b1", 2)]: { best: 7 } });
    expect(isUnitDone(s, "vocab", "b1", "1")).toBe(false);
    expect(isUnitDone(s, "vocab", "b1", "2")).toBe(true);
  });

  it("a grammar topic or passage is done when marked done", () => {
    const s = memoryStore({ [grammarKey("b1", "present-perfect")]: { done: true }, [readingKey("b1", "main-idea")]: { done: false } });
    expect(isUnitDone(s, "grammar", "b1", "present-perfect")).toBe(true);
    expect(isUnitDone(s, "reading", "b1", "main-idea")).toBe(false);
  });

  it("B1 is always open; B2 opens only when the B1 exam is passed", () => {
    expect(isLevelOpen(memoryStore(), LEVELS, "b1")).toBe(true);
    expect(isLevelOpen(memoryStore(), LEVELS, "b2")).toBe(false);
    expect(isLevelOpen(memoryStore({ [examKey("b1")]: { passed: true } }), LEVELS, "b2")).toBe(true);
    expect(isLevelOpen(memoryStore({ [examKey("b1")]: { passed: true } }), LEVELS, "c1")).toBe(false);
  });

  it("passing a higher exam opens that level and every level below it (test-out)", () => {
    const s = memoryStore({ [examKey("c1")]: { passed: true } });
    expect(["b1", "b2", "c1", "c2"].map((x) => isLevelOpen(s, LEVELS, x))).toEqual([true, true, true, true]);
    const s2 = memoryStore({ [examKey("b2")]: { passed: true } });
    expect(["b1", "b2", "c1", "c2"].map((x) => isLevelOpen(s2, LEVELS, x))).toEqual([true, true, true, false]);
  });

  it("an exam passed while the level was in preview (not ready) unlocks nothing", () => {
    const levels = [L("b1", 1, false), L("b2", 2), L("c1", 3), L("c2", 4)];
    expect(isLevelOpen(memoryStore({ [examKey("b1")]: { passed: true } }), levels, "b2")).toBe(false);
  });

  it("orders units set1, topic1, passage1, set2, topic2 … with links", () => {
    expect(units.map((u) => u.href)).toEqual(["/b1/vocabulary/1", "/b1/grammar/present-perfect", "/b1/reading/main-idea", "/b1/vocabulary/2", "/b1/grammar/articles"]);
  });

  it("nextUnit skips done units and is null when all are done", () => {
    const s = memoryStore({ [vocabKey("b1", 1)]: { best: 9 }, [grammarKey("b1", "present-perfect")]: { done: true } });
    expect(nextUnit(s, units)?.href).toBe("/b1/reading/main-idea");
    const all = memoryStore(Object.fromEntries(units.map((u) => [u.key, u.kind === "vocab" ? { best: 10 } : { done: true }])));
    expect(nextUnit(all, units)).toBeNull();
  });

  it("levelProgress counts done units per track", () => {
    const s = memoryStore({ [vocabKey("b1", 1)]: { best: 9 }, [grammarKey("b1", "articles")]: { done: true } });
    expect(levelProgress(s, units)).toEqual({ vocab: [1, 2], grammar: [1, 2], reading: [0, 1], done: 2, total: 5 });
  });

  it("examStatus reports not taken / best / passed", () => {
    expect(examStatus(memoryStore(), "b1")).toEqual({ taken: false, best: 0, passed: false, inProgress: false });
    expect(examStatus(memoryStore({ [examKey("b1")]: { best: 92, attempts: 1, answers: {} } }), "b1")).toEqual({ taken: true, best: 92, passed: false, inProgress: false });
  });
});
