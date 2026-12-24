import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { StudyDesk, type DailyWord } from "@/app/_components/StudyDesk";
import { QuizStepper } from "@/components/QuizStepper";
import { StreakPill } from "@/components/StreakPill";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { XP_KEY, readXp, setDailyGoal, PROFILE_KEY } from "@/lib/progress/xp";
import { vocabKey } from "@/lib/progress/keys";
import type { LevelInfo, Question } from "@/types/content";

const LV = (slug: LevelInfo["slug"], order: number): LevelInfo =>
  ({ id: slug.toUpperCase() as LevelInfo["id"], slug, name: `Level ${slug}`, order, passMark: 0.7, examReady: true });
const summary = (slug: LevelInfo["slug"], order: number) => {
  const sets = [{ n: 1, complete: true }, { n: 2, complete: true }];
  const topics = [{ id: "present-perfect", title: "Present perfect" }];
  const passages = [{ id: "main-idea", title: "Main idea" }];
  const modules = buildModules(slug, sets, topics, passages);
  return { info: LV(slug, order), sets, topics, passages, modules, units: modules.flatMap((m) => m.units) };
};
const LEVELS = [summary("b1", 1), summary("b2", 2)];
const WORDS: DailyWord[] = [
  { word: "budget", pos: "noun", meaning: "a plan for spending money", km: "ថវិកា", example: "The budget was approved.", href: "/b1/vocabulary/1" },
  { word: "policy", pos: "noun", meaning: "a plan of action", km: "គោលនយោបាយ", example: "A new policy started.", href: "/b1/vocabulary/2" },
];
const NOW = new Date("2026-12-14T19:00:00");

describe("study desk on the home page", () => {
  it("greets the student, shows today's goal, rank and the week", () => {
    render(<StudyDesk levels={LEVELS} words={WORDS} store={memoryStore()} now={NOW} />);
    expect(screen.getByRole("heading", { name: /Good evening/ })).toBeInTheDocument();
    expect(screen.getByText("0 / 20")).toBeInTheDocument();
    expect(screen.getByText("New Learner")).toBeInTheDocument();
    expect(screen.getByText(/100 XP to Active Learner/)).toBeInTheDocument();
    expect(screen.getAllByTestId("week-day")).toHaveLength(7);
  });

  it("lets the student choose a daily goal", () => {
    const store = memoryStore();
    render(<StudyDesk levels={LEVELS} words={WORDS} store={store} now={NOW} />);
    fireEvent.click(screen.getByRole("button", { name: /40 a day/ }));
    expect(screen.getByText("0 / 40")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /40 a day/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("uses the student's name and counts down to the exam date", () => {
    const store = memoryStore({ [PROFILE_KEY]: { name: "Dara", examDate: "2026-12-24" } });
    render(<StudyDesk levels={LEVELS} words={WORDS} store={store} now={NOW} />);
    expect(screen.getByRole("heading", { name: /Good evening, Dara/ })).toBeInTheDocument();
    expect(screen.getByTestId("days-left")).toHaveTextContent("10");
    expect(screen.getByText(/lessons a day/)).toBeInTheDocument();
  });

  it("saves a name typed by the student", () => {
    const store = memoryStore();
    render(<StudyDesk levels={LEVELS} words={WORDS} store={store} now={NOW} />);
    fireEvent.click(screen.getByRole("button", { name: /Add your name/ }));
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Sophea" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("heading", { name: /Sophea/ })).toBeInTheDocument();
    expect(store.get<{ name: string }>(PROFILE_KEY)?.name).toBe("Sophea");
  });

  it("shows a word of the day with its Khmer hidden until tapped", () => {
    render(<StudyDesk levels={LEVELS} words={WORDS} store={memoryStore()} now={NOW} />);
    const card = screen.getByRole("region", { name: "Word of the day" });
    expect(within(card).queryByText(/ថវិកា|គោលនយោបាយ/)).toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: /Show Khmer/ }));
    expect(within(card).getByText(/ថវិកា|គោលនយោបាយ/)).toBeInTheDocument();
  });

  it("shows earned milestones and marks new ones only once", () => {
    const store = memoryStore({
      [XP_KEY]: { total: 50, perfect: 1, days: {} },
      [vocabKey("b1", 1)]: { best: 9, done: true },
    });
    const { unmount } = render(<StudyDesk levels={LEVELS} words={WORDS} store={store} now={NOW} />);
    const badges = screen.getByRole("region", { name: "Milestones" });
    expect(within(badges).queryByText("Unstoppable")).toBeNull(); // only earned + the next 3 at first
    fireEvent.click(within(badges).getByRole("button", { name: "Show all 12" }));
    expect(within(badges).getByText("First step").closest("li")).toHaveAttribute("data-earned", "true");
    expect(within(badges).getByText("Perfectionist").closest("li")).toHaveAttribute("data-earned", "true");
    expect(within(badges).getByText("Unstoppable").closest("li")).toHaveAttribute("data-earned", "false");
    expect(within(badges).getAllByText("New")).toHaveLength(2);
    unmount();
    render(<StudyDesk levels={LEVELS} words={WORDS} store={store} now={NOW} />);
    expect(within(screen.getByRole("region", { name: "Milestones" })).queryAllByText("New")).toHaveLength(0);
  });
});

const QS: Question[] = [
  { q: "One ______.", options: ["a", "b", "c", "d"], answer: 1, why: "Because b." },
  { q: "Two ______.", options: ["e", "f", "g", "h"], answer: 2, why: "Because g." },
];
const opt = (label: string) => within(screen.getByRole("group", { name: /^Question/ })).getByRole("button", { name: new RegExp(`^${label}\\b`) });
const answer = (label: string) => { fireEvent.click(opt(label)); fireEvent.click(screen.getByRole("button", { name: "Check answer" })); };

describe("XP while practising", () => {
  it("gives +10 XP for a right answer and +2 XP for a wrong one", () => {
    const store = memoryStore();
    render(<QuizStepper questions={QS} storageKey="rsa-b1-grammar-x" store={store} />);
    answer("B");
    expect(screen.getByText("+10 XP")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next question/ }));
    answer("A");
    expect(screen.getByText("+2 XP")).toBeInTheDocument();
    expect(readXp(store).total).toBe(12);
  });

  it("announces the daily goal when it is reached and counts a perfect lesson", () => {
    const store = memoryStore();
    setDailyGoal(store, 10);
    store.set(XP_KEY, { total: 0, perfect: 0, days: {} });
    // 9 answers already today
    const today = new Date();
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    store.set(XP_KEY, { total: 90, perfect: 0, days: { [key]: { answered: 9, correct: 9 } } });
    render(<QuizStepper questions={QS} storageKey="rsa-b1-grammar-y" store={store} />);
    answer("B");
    expect(screen.getByText(/Daily goal reached/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next question/ }));
    answer("C");
    expect(readXp(store).perfect).toBe(1);
  });

  it("shows streak and XP in the header pill", () => {
    render(<StreakPill store={memoryStore({ [XP_KEY]: { total: 120, perfect: 0, days: {} } })} />);
    expect(screen.getByRole("link", { name: /120 XP/ })).toHaveAttribute("href", "/#desk");
  });
});
