import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { getPapers } from "@/lib/papers";
import { PapersGrid } from "@/app/_components/PapersGrid";
import { CourseDashboard } from "@/app/[level]/_components/CourseDashboard";
import { ExamRunner } from "@/app/[level]/exam/_components/ExamRunner";
import { HomeCourse } from "@/app/_components/HomeCourse";
import { memoryStore } from "@/lib/progress/store";
import { examKey, vocabKey, type ExamRecord } from "@/lib/progress/keys";
import { buildModules } from "@/lib/progress/course";
import type { ExamBank, LevelInfo } from "@/types/content";

const LV = (slug: LevelInfo["slug"], order: number, examReady = false): LevelInfo =>
  ({ id: slug.toUpperCase() as LevelInfo["id"], slug, name: `Level ${slug}`, order, passMark: 0.7, examReady });
const LEVELS = [LV("b1", 1), LV("b2", 2), LV("c1", 3), LV("c2", 4)];
const summary = (slug: LevelInfo["slug"], order: number) => {
  const sets = [{ n: 1, complete: true }, { n: 2, complete: false }];
  const topics = [{ id: "present-perfect", title: "Present perfect" }];
  const passages = [{ id: "main-idea", title: "Main idea" }];
  const modules = buildModules(slug, sets, topics, passages);
  return { info: LV(slug, order), sets, topics, passages, modules, units: modules.flatMap((m) => m.units) };
};

describe("practice papers on the home page", () => {
  it("lists every paper once, keeps the 9 original storage keys and shows saved scores", () => {
    const papers = getPapers();
    const keys = papers.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(expect.arrayContaining([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `rsa-english-day${n}`).concat("rsa-english-pastpaper-2016")));
    expect(keys).toEqual(expect.arrayContaining([1, 2, 3, 4, 5].map((n) => `rsa-english-2027-day${n}`)));
    expect(papers[0].href).toBe("/papers/past-paper-2016.html");
    const store = memoryStore({ "rsa-english-day1": { score: [82, 30, 25, 27] } });
    const { container } = render(<PapersGrid papers={papers} store={store} />);
    expect(container.querySelectorAll("[data-key]")).toHaveLength(papers.length);
    expect(screen.getByText("Score 82/100 · G 30 · V 25 · R 27")).toBeInTheDocument();
  });
});

describe("home course", () => {
  it("shows 4 levels and a Continue box pointing at the first unit", () => {
    render(<HomeCourse levels={[summary("b1", 1), summary("b2", 2), summary("c1", 3), summary("c2", 4)].map((s, i) => ({ ...s, info: LEVELS[i] }))} store={memoryStore()} />);
    for (const n of ["Level b1", "Level b2", "Level c1", "Level c2"]) expect(screen.getByRole("heading", { name: n })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start →" })).toHaveAttribute("href", "/b1/vocabulary/1");
  });
});

describe("course page (level dashboard)", () => {
  it("lists each module's lessons in three columns – Vocabulary, Grammar, Reading – with numbered parts", () => {
    render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore({ "rsa-b1-vocab-1": { best: 8, done: true } })} />);
    const card = screen.getByRole("group", { name: /Module 1/ });
    for (const h of ["Vocabulary", "Grammar", "Reading"]) expect(within(card).getByRole("heading", { name: new RegExp(`^${h}`) })).toBeInTheDocument();
    expect(within(card).getByRole("heading", { name: /^Vocabulary/ })).toHaveTextContent("1/1");
    expect(within(card).getByRole("link", { name: /Vocabulary part 1/ })).toHaveTextContent("8/10");
    expect(within(card).getByRole("link", { name: /Reading part 1/ })).toHaveTextContent("Main idea");
  });

  it("shows a Start learning button pointing at the first lesson and the module syllabus", () => {
    render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore()} />);
    expect(screen.getByRole("link", { name: /Start learning/ })).toHaveAttribute("href", "/b1/vocabulary/1");
    expect(screen.getByText(/^Module 1/)).toHaveTextContent("you are here");
  });

  it("has links to the parts of the page and keeps the next lesson at hand", () => {
    const { container } = render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore({ "rsa-b1-vocab-1": { best: 8, done: true } })} />);
    const links = within(screen.getByRole("navigation", { name: "On this page" })).getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(links).toEqual(["#about", "#content", "#exam"]);
    for (const h of links) expect(container.querySelector(h!)).not.toBeNull();
    const dock = screen.getByRole("region", { name: "Your next lesson" });
    expect(within(dock).getByRole("link")).toHaveAttribute("href", "/b1/grammar/present-perfect");
    expect(dock).toHaveTextContent("33% done");
  });

  it("says the exam opens the next level, but that the last level (C2) finishes the course", () => {
    const { unmount } = render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore()} />);
    expect(screen.getAllByText(/to open the next level/).length).toBeGreaterThan(0);
    unmount();
    render(<CourseDashboard summary={summary("c2", 4)} levels={LEVELS} store={memoryStore()} />);
    expect(screen.queryByText(/open the next level/)).toBeNull();
    expect(screen.getAllByText(/to finish the course/).length).toBeGreaterThan(0);
  });

  it("shows an incomplete word set as Coming soon, not a link", () => {
    render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore()} />);
    expect(screen.getByRole("link", { name: /Vocabulary part 1/ })).toHaveAttribute("href", "/b1/vocabulary/1");
    expect(screen.getByText("Vocabulary part 2").closest("a")).toBeNull();
    expect(screen.getByText(/Coming soon/)).toBeInTheDocument();
  });

  it("offers the level certificate once the level exam is passed", () => {
    render(<CourseDashboard summary={summary("b1", 1)} levels={LEVELS} store={memoryStore({ [examKey("b1")]: { submitted: true, passed: true } })} />);
    expect(screen.getAllByRole("link", { name: /certificate/i })[0]).toHaveAttribute("href", "/b1/certificate");
  });

  it("shows B2 as locked until the B1 exam is passed", () => {
    render(<CourseDashboard summary={summary("b2", 2)} levels={LEVELS} store={memoryStore({ [vocabKey("b1", 1)]: { best: 9 } })} />);
    expect(screen.getByText(/Pass the B1 exam to open B2/)).toBeInTheDocument();
  });
});

describe("exam in preview mode", () => {
  const bank: ExamBank = {
    grammar: [{ id: "g-001", tag: "present-perfect", q: "G1 ______.", options: ["a", "b", "c", "d"], answer: 0, why: "w" }],
    vocabulary: [{ id: "v-001", tag: "budget", q: "V1 ______.", options: ["e", "f", "g", "h"], answer: 1, why: "w" }],
    reading: [],
  };

  it("says Preview – not counted, and a perfect score does not mark the level as passed", () => {
    const store = memoryStore();
    render(<ExamRunner level={LV("b1", 1, false)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    expect(screen.getAllByText(/Preview – not counted/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    fireEvent.click(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[bank.grammar[0].answer]);
    fireEvent.click(within(screen.getByRole("group", { name: "Question 2" })).getAllByRole("button")[bank.vocabulary[0].answer]);
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    const rec = store.get<ExamRecord>(examKey("b1"))!;
    expect(rec.submitted).toBe(true);
    expect(rec.last).toBe(2);
    expect(rec.passed).not.toBe(true);
  });

  it("keeps the same draw and answers after a reload", () => {
    const store = memoryStore();
    const { unmount } = render(<ExamRunner level={LV("b1", 1)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    fireEvent.click(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[2]);
    unmount();
    render(<ExamRunner level={LV("b1", 1)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    expect(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[2]).toHaveAttribute("aria-pressed", "true");
  });

  it("a passed exam on a ready level is saved as passed", () => {
    const store = memoryStore();
    render(<ExamRunner level={LV("b1", 1, true)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    fireEvent.click(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[0]);
    fireEvent.click(within(screen.getByRole("group", { name: "Question 2" })).getAllByRole("button")[1]);
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    expect(store.get<ExamRecord>(examKey("b1"))?.passed).toBe(true);
    expect(screen.getByText(/B2 is now open/)).toBeInTheDocument();
  });

  it("passing the last level (C2) finishes the course and points to the full practice papers", () => {
    const store = memoryStore();
    render(<ExamRunner level={LV("c2", 4, true)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    expect(screen.queryByText(/certificate level/)).toBeNull();
    expect(screen.getByText(/Passing completes the course/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    fireEvent.click(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[0]);
    fireEvent.click(within(screen.getByRole("group", { name: "Question 2" })).getAllByRole("button")[1]);
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    expect(store.get<ExamRecord>(examKey("c2"))?.passed).toBe(true);
    expect(screen.getByText(/You have finished the course/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /practice papers/i })).toHaveAttribute("href", "/#papers");
  });
});

describe("rapid clicks", () => {
  it("keeps every exam answer when several are chosen before React re-renders", async () => {
    const { act } = await import("@testing-library/react");
    const bank: ExamBank = {
      grammar: [{ id: "g-001", tag: "t", q: "G1", options: ["a", "b", "c", "d"], answer: 0, why: "w" }, { id: "g-002", tag: "t", q: "G2", options: ["a", "b", "c", "d"], answer: 0, why: "w" }],
      vocabulary: [], reading: [],
    };
    const store = memoryStore();
    render(<ExamRunner level={LV("b1", 1)} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    const b1 = within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[0];
    const b2 = within(screen.getByRole("group", { name: "Question 2" })).getAllByRole("button")[1];
    act(() => { b1.click(); b2.click(); }); // two clicks in one batch
    expect(Object.keys(store.get<ExamRecord>(examKey("b1"))?.answers ?? {})).toHaveLength(2);
  });
});
