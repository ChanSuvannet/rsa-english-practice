import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Word } from "@/types/content";
import { memoryStore } from "@/lib/progress/store";
import { testKey } from "@/lib/progress/keys";
import { TEST_TRACK, testHref, testProgress } from "@/lib/testprep";
import { getTestSet, getTestSets } from "@/lib/content";
import { TestWordsList } from "@/components/TestWordsList";
import { Flashcards } from "@/components/Flashcards";
import { GET as reviewData } from "@/app/[level]/review-data/route";

const SETS = [
  { n: 1, topic: "Education and study", topicKm: "ការអប់រំ", count: 20 },
  { n: 2, topic: "Work and careers", topicKm: "ការងារ", count: 20 },
  { n: 3, topic: "Health and fitness", topicKm: "សុខភាព", count: 20 },
];

describe("TOEFL & IELTS words: keys, links and progress", () => {
  it("has its own storage key and URL per level and set", () => {
    expect(testKey("b1", 3)).toBe("rsa-b1-toefl-3");
    expect(testHref("c2", 1)).toBe("/c2/toefl-ielts/1");
    expect(TEST_TRACK).toBe("TOEFL & IELTS words");
  });

  it("counts a set as done with a quiz best of 7/10 or more", () => {
    const store = memoryStore();
    store.set(testKey("b1", 1), { answers: {}, best: 8 });
    store.set(testKey("b1", 2), { answers: { 1: 0 }, best: 6 });
    expect(testProgress(store, "b1", SETS)).toEqual({ done: 1, total: 3 });
  });
});

describe("TOEFL & IELTS words: content", () => {
  it("numbers the sets from 1 and returns null for a set that does not exist", async () => {
    const sets = await getTestSets("b1");
    sets.forEach((s, i) => expect(s.n).toBe(i + 1));
    expect(await getTestSet("b1", 999)).toBeNull();
    expect(await getTestSets("nope")).toEqual([]);
  });
});

describe("TestWordsList", () => {
  it("lists each set with its topic, links to it, and shows done, started and next", () => {
    const store = memoryStore();
    store.set(testKey("b1", 1), { answers: { 1: 0 }, best: 9 });
    store.set(testKey("b1", 3), { answers: { 1: 0, 2: 1 } });
    render(<TestWordsList slug="b1" sets={SETS} store={store} />);
    expect(screen.getByRole("link", { name: /Set 1.*Education and study/ })).toHaveAttribute("href", "/b1/toefl-ielts/1");
    expect(screen.getByText("9/10")).toBeInTheDocument();
    expect(screen.getByText("2 answered")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
    expect(screen.getByText("1 of 3 sets done")).toBeInTheDocument();
  });

  it("says when the sets are still being written", () => {
    render(<TestWordsList slug="c1" sets={[]} store={memoryStore()} />);
    expect(screen.getByText(/being written/)).toBeInTheDocument();
  });
});

describe("Flashcards with collocations", () => {
  it("shows the useful phrases on the back of the card", () => {
    const words: Word[] = [
      { word: "curriculum", pos: "n.", meaning: "the subjects taught", km: "កម្មវិធីសិក្សា", example: "The curriculum changed.", collocation: "a national curriculum; revise the curriculum" },
      { word: "tuition", pos: "n.", meaning: "money paid for teaching", km: "ថ្លៃសិក្សា", example: "Tuition is free." },
    ];
    render(<Flashcards words={words} storageKey="rsa-b1-toefl-1" store={memoryStore()} />);
    fireEvent.click(screen.getByRole("button", { name: /Show meaning/ }));
    expect(screen.getByText("a national curriculum; revise the curriculum")).toBeInTheDocument();
  });
});

describe("review data", () => {
  it("includes the TOEFL & IELTS sets so their mistakes can be reviewed", async () => {
    const res = await reviewData(new Request("http://x/b1/review-data"), { params: Promise.resolve({ level: "b1" }) });
    const { units } = (await res.json()) as { units: { key: string; questions: unknown[] }[] };
    const sets = await getTestSets("b1");
    const test = units.filter((u) => u.key.startsWith("rsa-b1-toefl-"));
    expect(test).toHaveLength(sets.length);
    test.forEach((u) => expect(u.questions).toHaveLength(10));
  });
});
