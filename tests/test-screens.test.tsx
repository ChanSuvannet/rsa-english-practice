// The start screen, the question finder and the results of exams, scholarship tests and the placement test.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import type { ExamBank, LevelInfo, Question, ScholarshipTest } from "@/types/content";
import { banks } from "@/lib/content/files";
import { memoryStore } from "@/lib/progress/store";
import { buildPlacement, PLACEMENT_KEY } from "@/lib/placement";
import { scholarshipKey } from "@/lib/scholarship";
import { ExamRunner } from "@/app/[level]/exam/_components/ExamRunner";
import { ScholarshipRunner } from "@/app/scholarship/_components/ScholarshipRunner";
import { PlacementTest } from "@/app/placement/_components/PlacementTest";

const B1: LevelInfo = { id: "B1", slug: "b1", name: "Intermediate", order: 1, passMark: 0.7, examReady: true } as LevelInfo;
const q = (s: string, answer: 0 | 1 | 2 | 3 = 0): Question => ({ q: `${s} ______`, options: ["one", "two", "three", "four"], answer, why: `Because ${s}.` });
const LINKS = { topics: {}, words: {}, skills: {} };
const SMALL: ExamBank = {
  grammar: [1, 2, 3].map((n) => ({ ...q(`G${n}`), id: `g-00${n}`, tag: "t" })),
  vocabulary: [{ ...q("V1"), id: "v-001", tag: "budget" }], reading: [],
};
const choose = (n: number, k: number) => fireEvent.click(within(screen.getByRole("group", { name: `Question ${n}` })).getAllByRole("button")[k]);
const scrolled: string[] = [];

beforeEach(() => {
  scrolled.length = 0;
  Element.prototype.scrollIntoView = vi.fn(function (this: Element) { scrolled.push(this.id); });
});

describe("start screens", () => {
  it("shows the parts of the level exam, the time and the pass mark before it starts", () => {
    render(<ExamRunner level={B1} bank={banks.b1.exam} links={LINKS} store={memoryStore()} />);
    const parts = within(screen.getByRole("list", { name: "Parts of the test" })).getAllByRole("listitem");
    expect(parts.map((p) => p.textContent)).toEqual([expect.stringMatching(/^Grammar60 questions/), expect.stringMatching(/^Vocabulary45 questions/), expect.stringMatching(/^Reading45 questions/)]);
    const facts = screen.getByRole("list", { name: "Test facts" }).textContent;
    expect(facts).toMatch(/150questions/);
    expect(facts).toMatch(/135minutes/);
    expect(facts).toMatch(/70%to pass/);
  });

  it("shows the parts of a scholarship test and the best score so far", () => {
    const test: ScholarshipTest = { id: "s-01", title: "T", year: 2026, grammar: SMALL.grammar.map((g) => ({ ...g, level: "B1" as const })), vocabulary: SMALL.vocabulary, reading: [] };
    render(<ScholarshipRunner test={test} store={memoryStore({ [scholarshipKey("s-01")]: { best: 3 } })} />);
    expect(screen.getByRole("list", { name: "Parts of the test" }).textContent).toMatch(/Grammar3 questions.*Vocabulary1 question(?!s)/);
    expect(screen.getByText(/Your best so far/).textContent).toBe("Your best so far: 3 / 4");
  });
});

describe("finding a question during a test", () => {
  const start = () => {
    render(<ExamRunner level={B1} bank={SMALL} links={LINKS} store={memoryStore()} />);
    fireEvent.click(screen.getByRole("button", { name: "Start the exam" }));
  };

  it("lists every question, says which are answered, and jumps to the one you tap", () => {
    start();
    choose(1, 0);
    const finder = screen.getByRole("button", { name: "Find a question" });
    expect(finder).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(finder);
    const panel = screen.getByRole("region", { name: "All questions" });
    expect(within(panel).getByRole("button", { name: "Question 1, answered" })).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole("button", { name: "Question 4, empty" }));
    expect(scrolled).toEqual(["q4"]);
    expect(screen.queryByRole("region", { name: "All questions" })).toBeNull();
  });

  it("closes with the Escape key", () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: "Find a question" }));
    fireEvent.keyDown(screen.getByRole("region", { name: "All questions" }), { key: "Escape" });
    expect(screen.queryByRole("region", { name: "All questions" })).toBeNull();
  });

  it("takes you to an empty question when you submit too early", () => {
    start();
    choose(1, 0);
    expect(screen.queryByRole("button", { name: "Show empty question" })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Show empty question" }));
    expect(scrolled).toEqual(["q2"]);
  });
});

describe("results", () => {
  it("can show only the mistakes", () => {
    const store = memoryStore();
    render(<ExamRunner level={B1} bank={SMALL} links={LINKS} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: "Start the exam" }));
    [0, 0, 1, 0].forEach((k, i) => choose(i + 1, k));
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    expect(screen.getByRole("button", { name: "All questions (4)" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Only mistakes (1)" }));
    expect(screen.getByRole("group", { name: "Question 3" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Question 1" })).toBeNull();
  });
});

describe("placement test", () => {
  it("does not mark empty questions as wrong without asking first", () => {
    const items = buildPlacement(banks.b1, banks.b2);
    const store = memoryStore();
    render(<PlacementTest items={items} store={store} />);
    choose(1, items[0].answer);
    fireEvent.click(screen.getByRole("button", { name: "See my level" }));
    expect(store.get(PLACEMENT_KEY)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show empty question" }));
    expect(scrolled).toEqual(["q2"]);
    fireEvent.click(screen.getByRole("button", { name: /29 empty – tap again/ }));
    expect(store.get(PLACEMENT_KEY)).toMatchObject({ b1: 1, b2: 0 });
  });
});
