import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { banks } from "@/lib/content/files";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { buildPlacement, PLACEMENT_KEY } from "@/lib/placement";
import { REVIEW_KEY, type ReviewUnit } from "@/lib/review";
import { PlacementTest } from "@/app/placement/_components/PlacementTest";
import { ReviewMistakes } from "@/app/review/_components/ReviewMistakes";
import { CourseOutline } from "@/app/[level]/_components/CourseOutline";

const choose = (n: number, k: number) => fireEvent.click(within(screen.getByRole("group", { name: `Question ${n}` })).getAllByRole("button")[k]);

describe("placement test page", () => {
  const items = buildPlacement(banks.b1, banks.b2);

  it("scores both levels, gives advice with a next step, and saves the result", () => {
    const store = memoryStore();
    render(<PlacementTest items={items} store={store} />);
    expect(screen.getByText("0 / 30 answered")).toBeInTheDocument();
    items.forEach((q, i) => choose(i + 1, q.answer));
    fireEvent.click(screen.getByRole("button", { name: "See my level" }));
    expect(screen.getByRole("heading", { name: "You are ready for the B2 exam" })).toBeInTheDocument();
    expect(screen.getByText("B1: 15 / 15")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Take the B1 exam →" })).toHaveAttribute("href", "/b1/exam");
    expect(store.get(PLACEMENT_KEY)).toMatchObject({ b1: 15, b2: 15, action: "fast-track" });
  });

  it("shows the saved result when the student comes back, and can start again", () => {
    const store = memoryStore({ [PLACEMENT_KEY]: { at: 1, b1: 6, b2: 3, action: "start-b1" } });
    render(<PlacementTest items={items} store={store} />);
    expect(screen.getByRole("heading", { name: "Start with B1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start B1 →" })).toHaveAttribute("href", "/b1");
    fireEvent.click(screen.getByRole("button", { name: "Take the test again" }));
    expect(screen.getByText("0 / 30 answered")).toBeInTheDocument();
  });
});

describe("review my mistakes page", () => {
  const q = (answer: 0 | 1 | 2 | 3, text: string) => ({ q: text, options: ["one", "two", "three", "four"] as [string, string, string, string], answer, why: `because ${text}` });
  const units: ReviewUnit[] = [
    { key: "rsa-b1-grammar-t", kind: "grammar", title: "Articles", href: "/b1/grammar/t", questions: [q(1, "Grammar Q")] },
    { key: "rsa-b1-reading-p", kind: "reading", title: "The new clinic", href: "/b1/reading/p", questions: [q(2, "Reading Q")] },
  ];
  const levels = [{ slug: "b1" as const, id: "B1", name: "Intermediate" }];

  it("lists mistakes; a right retry fixes a grammar mistake", async () => {
    const store = memoryStore({ "rsa-b1-grammar-t": { answers: { 1: 0 } }, "rsa-b1-reading-p": { answers: { 1: 3 } } });
    render(<ReviewMistakes levels={levels} store={store} load={async () => units} />);
    expect(await screen.findByText("2 mistakes to review")).toBeInTheDocument();
    expect(screen.getByText("Grammar Q")).toBeInTheDocument();
    expect(screen.getByText(/You answered A – one/)).toBeInTheDocument();
    choose(1, 1);
    expect(screen.getByText("Correct!")).toBeInTheDocument();
    expect(store.get(REVIEW_KEY)).toEqual({ fixed: { "rsa-b1-grammar-t#1": 0 } });
    expect(screen.getByRole("link", { name: "Re-read the passage" })).toHaveAttribute("href", "/b1/reading/p");
  });

  it("says so when there is nothing to review", async () => {
    render(<ReviewMistakes levels={levels} store={memoryStore()} load={async () => units} />);
    await waitFor(() => expect(screen.getByText(/No mistakes to review/)).toBeInTheDocument());
  });
});

describe("course outline", () => {
  it("shows what the learner will be able to do, the time it takes and a weekly plan", () => {
    const b1 = banks.b1;
    const sets = Array.from({ length: 40 }, (_, i) => ({ n: i + 1, complete: true }));
    const modules = buildModules("b1", sets, b1.topics, b1.passages);
    render(<CourseOutline levelId="B1" outcomes={["Use the present perfect correctly."]} modules={modules} />);
    expect(screen.getByRole("heading", { name: "What you will be able to do" })).toBeInTheDocument();
    expect(screen.getByText("Use the present perfect correctly.")).toBeInTheDocument();
    expect(screen.getByText(/^About this course · \d+ lessons · about \d+ hours$/)).toBeInTheDocument();
    expect(screen.getAllByText(/^Week \d+$/).length).toBeGreaterThan(3);
  });
});
