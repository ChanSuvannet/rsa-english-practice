import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { LessonShell } from "@/components/LessonShell";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { grammarKey, vocabKey } from "@/lib/progress/keys";

const modules = buildModules("b1", [{ n: 1, complete: true }], [{ id: "present-perfect", title: "Present perfect" }], [{ id: "main-idea", title: "Main idea" }]);
const steps = [
  { label: "Learn", content: <p>Learn text</p> },
  { label: "Watch out", content: <p>Trap text</p> },
  { label: "Practice", content: <p>Questions here</p> },
];
const shell = (store = memoryStore()) => (
  <LessonShell courseHref="/b1" courseTitle="B1 Intermediate" moduleLabel="Module 1" title="Present perfect" kindLabel="Grammar"
    steps={steps} storageKey={grammarKey("b1", "present-perfect")} modules={modules} currentHref="/b1/grammar/present-perfect" store={store} />
);

describe("LessonShell", () => {
  it("shows one step at a time with Back / Next and a step bar", () => {
    render(shell());
    expect(screen.getByText("Learn text")).toBeInTheDocument();
    expect(screen.queryByText("Trap text")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next: Watch out/ }));
    expect(screen.getByText("Trap text")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Back/ }));
    expect(screen.getByText("Learn text")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Practice/ }));
    expect(screen.getByText("Questions here")).toBeInTheDocument();
  });

  it("remembers the step and does not touch other saved fields", () => {
    const store = memoryStore({ [grammarKey("b1", "present-perfect")]: { answers: { 1: 2 }, best: 5 } });
    const { unmount } = render(shell(store));
    fireEvent.click(screen.getByRole("tab", { name: /Watch out/ }));
    unmount();
    expect(store.get<{ step: number; best: number }>(grammarKey("b1", "present-perfect"))).toMatchObject({ step: 1, best: 5 });
    render(shell(store));
    expect(screen.getByText("Trap text")).toBeInTheDocument();
  });

  it("opens the syllabus with ticks for finished lessons and marks the current one", () => {
    render(shell(memoryStore({ [vocabKey("b1", 1)]: { best: 9 } })));
    fireEvent.click(screen.getByRole("button", { name: /Syllabus/ }));
    const panel = screen.getByRole("dialog", { name: /Syllabus/ });
    expect(within(panel).getByRole("link", { name: /Vocabulary part 1/ })).toHaveTextContent("✓");
    expect(within(panel).getByRole("link", { name: /Present perfect/ })).toHaveAttribute("aria-current", "page");
  });
});

describe("LessonShell course outline", () => {
  it("keeps the outline beside the lesson, with the course progress and the current lesson marked", () => {
    render(shell(memoryStore({ [vocabKey("b1", 1)]: { best: 9 } })));
    const outline = screen.getByRole("complementary", { name: "Course outline" });
    expect(within(outline).getByText("1 of 3 lessons done")).toBeInTheDocument();
    expect(within(outline).getByRole("link", { name: /Present perfect/ })).toHaveAttribute("aria-current", "page");
    expect(within(outline).getByText("1/3")).toBeInTheDocument();
  });

  it("links to the previous and the next lesson", () => {
    render(shell());
    const around = screen.getByRole("navigation", { name: /previous and next lesson/i });
    expect(within(around).getByRole("link", { name: /Previous lesson/ })).toHaveAttribute("href", "/b1/vocabulary/1");
    expect(within(around).getByRole("link", { name: /Next lesson/ })).toHaveAttribute("href", "/b1/reading/main-idea");
  });

  it("closes the syllabus drawer with Escape", () => {
    render(shell());
    fireEvent.click(screen.getByRole("button", { name: /Syllabus/ }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
