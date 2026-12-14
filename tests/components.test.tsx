import { describe, it, expect } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { QuizStepper } from "@/components/QuizStepper";
import { Flashcards } from "@/components/Flashcards";
import { WordCard } from "@/components/WordCard";
import { ProgressBar } from "@/components/ProgressBar";
import { memoryStore, storageStore } from "@/lib/progress/store";
import type { UnitRecord } from "@/lib/progress/keys";
import type { Question, Word } from "@/types/content";

const QS: Question[] = [
  { q: "One ______.", options: ["a", "b", "c", "d"], answer: 1, why: "Because b." },
  { q: "Two ______.", options: ["e", "f", "g", "h"], answer: 2, why: "Because g." },
  { q: "Three ______.", options: ["i", "j", "k", "l"], answer: 0, why: "Because i." },
];
const KEY = "rsa-b1-grammar-test";
const opt = (label: string) => within(screen.getByRole("group", { name: /^Question/ })).getByRole("button", { name: new RegExp(`^${label}\\b`) });
const check = () => fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
const next = () => fireEvent.click(screen.getByRole("button", { name: /Next question|See your result/ }));
const answer = (label: string) => { fireEvent.click(opt(label)); check(); };

describe("QuizStepper", () => {
  it("shows one question at a time; Check gives feedback and locks it; Next moves on", () => {
    render(<QuizStepper questions={QS} storageKey={KEY} store={memoryStore()} />);
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
    answer("B");
    expect(screen.getByText("Correct!")).toBeInTheDocument();
    expect(screen.getByText("Because b.")).toBeInTheDocument();
    expect(opt("A")).toBeDisabled();
    next();
    expect(screen.getByText("Question 2 of 3")).toBeInTheDocument();
    answer("A");
    expect(screen.getByText(/Not quite/)).toBeInTheDocument();
    expect(screen.getByText(/C – g/)).toBeInTheDocument();
  });

  it("saves answers in the same format as before and resumes at the first unanswered question", () => {
    const store = memoryStore();
    const { unmount } = render(<QuizStepper questions={QS} storageKey={KEY} store={store} />);
    answer("B");
    unmount();
    expect(store.get<UnitRecord>(KEY)?.answers).toEqual({ "1": 1 });
    render(<QuizStepper questions={QS} storageKey={KEY} store={store} />);
    expect(screen.getByText("Question 2 of 3")).toBeInTheDocument();
  });

  it("dots jump to a question", () => {
    render(<QuizStepper questions={QS} storageKey={KEY} store={memoryStore()} />);
    fireEvent.click(screen.getByRole("button", { name: "Go to question 3" }));
    expect(screen.getByText("Question 3 of 3")).toBeInTheDocument();
  });

  it("shows the result after the last question; Try again keeps best and done", () => {
    const store = memoryStore();
    render(<QuizStepper questions={QS} storageKey={KEY} store={store} />);
    answer("B"); next(); answer("C"); next(); answer("B"); next();
    const rec = store.get<UnitRecord>(KEY)!;
    expect([rec.last, rec.best, rec.done]).toEqual([2, 2, true]);
    expect(screen.getByTestId("score")).toHaveTextContent("2 / 3");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(screen.getByRole("button", { name: /Tap again/ }));
    const after = store.get<UnitRecord>(KEY)!;
    expect(after.answers).toEqual({});
    expect([after.best, after.done]).toEqual([2, true]);
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
  });

  it("with a pass score, done is set only when the score reaches it", () => {
    const store = memoryStore();
    render(<QuizStepper questions={QS} storageKey={KEY} store={store} passScore={3} />);
    answer("B"); next(); answer("C"); next(); answer("B");
    expect(store.get<UnitRecord>(KEY)?.done).toBe(false);
  });

  it("keeps vocabulary ticks written by another part of the page", () => {
    const store = memoryStore({ [KEY]: { known: ["ministry"] } });
    render(<QuizStepper questions={QS} storageKey={KEY} store={store} />);
    store.set(KEY, { ...store.get<UnitRecord>(KEY), known: ["ministry", "budget"] });
    answer("B");
    expect(store.get<UnitRecord>(KEY)?.known).toEqual(["ministry", "budget"]);
  });

  it("does not crash when storage throws", () => {
    const broken = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() {}, key() { return null; }, length: 0 } as unknown as Storage;
    render(<QuizStepper questions={QS} storageKey={KEY} store={storageStore(broken)} />);
    answer("B");
    expect(screen.getByText("Correct!")).toBeInTheDocument();
  });
});

const WORDS: Word[] = [
  { word: "budget", pos: "n.", meaning: "money planned", km: "ថវិកា", example: "The health budget grew." },
  { word: "approve", pos: "v.", meaning: "officially agree", km: "អនុម័ត", example: "They approve the plan." },
];

describe("Flashcards", () => {
  it("flips a card, marks it known, and moves to the next word", () => {
    const store = memoryStore();
    render(<Flashcards words={WORDS} storageKey="rsa-b1-vocab-1" store={store} />);
    expect(screen.getByText("Card 1 of 2")).toBeInTheDocument();
    expect(screen.queryByText("money planned")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Show meaning/ }));
    expect(screen.getByText("money planned")).toBeInTheDocument();
    expect(screen.getByText("ថវិកា")).toHaveAttribute("lang", "km");
    fireEvent.click(screen.getByRole("button", { name: "I know it" }));
    expect(store.get<UnitRecord>("rsa-b1-vocab-1")?.known).toEqual(["budget"]);
    expect(screen.getByText("Card 2 of 2")).toBeInTheDocument();
  });
});

describe("WordCard and ProgressBar", () => {
  it("shows the word with Khmer and highlights it in the example", () => {
    render(<WordCard word={WORDS[0]} known={false} onToggle={() => {}} />);
    expect(screen.getByText("ថវិកា")).toHaveAttribute("lang", "km");
    expect(screen.getByText("budget", { selector: "mark" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /I know this/ })).not.toBeChecked();
  });

  it("ProgressBar exposes its value", () => {
    render(<ProgressBar done={3} total={12} label="B1" />);
    expect(screen.getByRole("progressbar", { name: "B1" })).toHaveAttribute("aria-valuenow", "3");
  });
});

describe("streak and lesson result", () => {
  it("answering a question records today's activity", async () => {
    const { ACTIVITY_KEY, dayKey } = await import("@/lib/progress/streak");
    const store = memoryStore();
    render(<QuizStepper questions={QS} storageKey={KEY} store={store} />);
    answer("B");
    expect(store.get<{ days: string[] }>(ACTIVITY_KEY)?.days).toEqual([dayKey(new Date())]);
  });

  it("shows the result and XP earned when the lesson is completed", () => {
    render(<QuizStepper questions={QS} storageKey={KEY} store={memoryStore()} />);
    answer("B"); next(); answer("C"); next(); answer("A"); next();
    expect(screen.getByText("Lesson complete ✓")).toBeInTheDocument();
    expect(screen.getByText(/You earned/)).toHaveTextContent("You earned 30 XP in this lesson.");
    expect(screen.queryByTestId("confetti")).toBeNull();
  });
});
