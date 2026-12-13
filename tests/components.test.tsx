import { describe, it, expect } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { PracticeList } from "@/components/PracticeList";
import { WordCard } from "@/components/WordCard";
import { ProgressBar } from "@/components/ProgressBar";
import { memoryStore, storageStore } from "@/lib/progress/store";
import type { UnitRecord } from "@/lib/progress/keys";
import type { Question } from "@/types/content";

const QS: Question[] = [
  { q: "One ______.", options: ["a", "b", "c", "d"], answer: 1, why: "Because b." },
  { q: "Two ______.", options: ["e", "f", "g", "h"], answer: 2, why: "Because g." },
  { q: "Three ______.", options: ["i", "j", "k", "l"], answer: 0, why: "Because i." },
];
const KEY = "rsa-b1-grammar-test";
const q = (n: number) => screen.getByRole("group", { name: `Question ${n}` }).parentElement as HTMLElement;
const pick = (n: number, label: string) => fireEvent.click(within(q(n)).getByRole("button", { name: new RegExp(`^${label}\\b`) }));

describe("PracticeList", () => {
  it("shows feedback right after a pick and locks that question", () => {
    const store = memoryStore();
    render(<PracticeList questions={QS} storageKey={KEY} store={store} />);
    pick(1, "B");
    expect(within(q(1)).getByText("Correct!")).toBeInTheDocument();
    expect(within(q(1)).getByText("Because b.")).toBeInTheDocument();
    within(q(1)).getAllByRole("button").forEach((b) => expect(b).toBeDisabled());
    pick(2, "A");
    expect(within(q(2)).getByText(/Not quite/)).toBeInTheDocument();
    expect(within(q(2)).getByText(/C – g/)).toBeInTheDocument();
  });

  it("saves answers and restores them after a remount", () => {
    const store = memoryStore();
    const { unmount } = render(<PracticeList questions={QS} storageKey={KEY} store={store} />);
    pick(1, "B");
    unmount();
    expect(store.get<UnitRecord>(KEY)?.answers).toEqual({ "1": 1 });
    render(<PracticeList questions={QS} storageKey={KEY} store={store} />);
    expect(within(q(1)).getByText("Correct!")).toBeInTheDocument();
    expect(screen.getByText("1 / 3 answered")).toBeInTheDocument();
  });

  it("records score, best and done when the last question is answered; Try again keeps best and done", () => {
    const store = memoryStore();
    render(<PracticeList questions={QS} storageKey={KEY} store={store} />);
    pick(1, "B"); pick(2, "C"); pick(3, "B");
    const rec = store.get<UnitRecord>(KEY)!;
    expect([rec.last, rec.best, rec.done]).toEqual([2, 2, true]);
    expect(screen.getByTestId("score")).toHaveTextContent("2 / 3");
    const retry = screen.getByRole("button", { name: "Try again" });
    fireEvent.click(retry);
    expect(store.get<UnitRecord>(KEY)?.answers).toEqual({ "1": 1, "2": 2, "3": 1 }); // first tap only arms
    fireEvent.click(screen.getByRole("button", { name: /Tap again/ }));
    const after = store.get<UnitRecord>(KEY)!;
    expect(after.answers).toEqual({});
    expect([after.best, after.done]).toEqual([2, true]);
  });

  it("with a pass score, done is set only when the score reaches it", () => {
    const store = memoryStore();
    render(<PracticeList questions={QS} storageKey={KEY} store={store} passScore={3} />);
    pick(1, "B"); pick(2, "C"); pick(3, "B");
    expect(store.get<UnitRecord>(KEY)?.done).toBe(false);
  });

  it("does not crash when storage throws", () => {
    const broken = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() {}, key() { return null; }, length: 0 } as unknown as Storage;
    render(<PracticeList questions={QS} storageKey={KEY} store={storageStore(broken)} />);
    pick(1, "B");
    expect(within(q(1)).getByText("Correct!")).toBeInTheDocument();
  });
});

describe("WordCard and ProgressBar", () => {
  it("shows the word with Khmer and highlights it in the example", () => {
    render(<WordCard word={{ word: "budget", pos: "n.", meaning: "money planned", km: "ថវិកា", example: "The health budget grew." }} known={false} onToggle={() => {}} />);
    expect(screen.getByText("ថវិកា")).toHaveAttribute("lang", "km");
    expect(screen.getByText("budget", { selector: "mark" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /I know this/ })).not.toBeChecked();
  });

  it("ProgressBar exposes its value", () => {
    render(<ProgressBar done={3} total={12} label="B1" />);
    expect(screen.getByRole("progressbar", { name: "B1" })).toHaveAttribute("aria-valuenow", "3");
  });
});

describe("vocabulary ticks and the quiz share one record", () => {
  it("answering a quiz question keeps 'I know this' ticks made after the page loaded", () => {
    const store = memoryStore({ [KEY]: { known: ["ministry"] } });
    render(<PracticeList questions={QS} storageKey={KEY} store={store} />);
    // the word cards tick a second word (written straight to the store, as VocabSet does)
    store.set(KEY, { ...store.get<UnitRecord>(KEY), known: ["ministry", "budget"] });
    pick(1, "B");
    expect(store.get<UnitRecord>(KEY)?.known).toEqual(["ministry", "budget"]);
  });
});
