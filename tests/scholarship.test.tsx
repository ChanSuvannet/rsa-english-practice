import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Question, ScholarshipTest } from "@/types/content";
import { memoryStore } from "@/lib/progress/store";
import { SCHOLARSHIP_MINUTES, SCHOLARSHIP_SIZE, scholarshipBand, scholarshipHref, scholarshipKey, scholarshipQuestions, scholarshipYears, type ScholarshipRecord } from "@/lib/scholarship";
import { getScholarshipTest, getScholarshipTests, getScholarshipYears } from "@/lib/content";
import { ScholarshipRunner } from "@/app/scholarship/_components/ScholarshipRunner";
import { ScholarshipFolders, ScholarshipRoad } from "@/app/_components/ScholarshipCards";

const q = (s: string): Question => ({ q: `${s} ______`, options: ["right", "wrong 1", "wrong 2", "wrong 3"], answer: 0, why: `Because ${s}.` });
const TEST: ScholarshipTest = {
  id: "s-01", title: "Scholarship test 1", year: 2026,
  grammar: Array.from({ length: 15 }, (_, i) => ({ ...q(`g${i + 1}`), id: `s-01-g${String(i + 1).padStart(2, "0")}`, tag: `point-${i + 1}`, level: i < 5 ? "B1" : i < 10 ? "B2" : "C1" })),
  vocabulary: Array.from({ length: 15 }, (_, i) => ({ ...q(`v${i + 1}`), id: `s-01-v${String(i + 1).padStart(2, "0")}`, tag: `word${i + 1}` })),
  reading: [1, 2].map((n) => ({ id: `s-01-r${n}`, title: `Passage ${n}`, skill: "Inference", passage: `<h3>Passage ${n}</h3><p><span class="pn">[1]</span> Text ${n}.</p>`, questions: Array.from({ length: 10 }, (_, i) => q(`r${n}-${i + 1}`)) })),
};

describe("scholarship test helpers", () => {
  it("has 50 questions in order: grammar, vocabulary, then the two passages", () => {
    const items = scholarshipQuestions(TEST);
    expect(SCHOLARSHIP_SIZE).toBe(50);
    expect(items).toHaveLength(50);
    expect(items.map((x) => x.section).filter((s, i, a) => s !== a[i - 1])).toEqual(["grammar", "vocabulary", "reading"]);
    expect(items[0]).toMatchObject({ n: 1, key: "s-01-g01" });
    expect(items[49]).toMatchObject({ n: 50, key: "s-01-r2#9" });
    expect(scholarshipKey("s-01")).toBe("rsa-scholarship-s-01");
    expect(SCHOLARSHIP_MINUTES).toBe(60);
  });

  it("gives a band for the score", () => {
    expect(scholarshipBand(40, 50).label).toBe("Scholarship-ready");
    expect(scholarshipBand(30, 50).label).toBe("Nearly there");
    expect(scholarshipBand(29, 50).label).toBe("Keep practising");
  });

  it("loads the tests from the content layer", async () => {
    const tests = await getScholarshipTests();
    for (const t of tests) expect(await getScholarshipTest(t.id)).toEqual(t);
    expect(await getScholarshipTest("s-99")).toBeNull();
  });
});

describe("ScholarshipRunner", () => {
  it("runs the test: start, answer, submit, see the score and band, and save it", () => {
    const store = memoryStore();
    render(<ScholarshipRunner test={TEST} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: "Start the test" }));
    expect(screen.getByText("0 / 50 answered")).toBeInTheDocument();
    // answer the first grammar question right
    fireEvent.click(screen.getAllByRole("button", { name: /right/ })[0]);
    expect(screen.getByText("1 / 50 answered")).toBeInTheDocument();
    const submit = screen.getAllByRole("button", { name: "Submit answers" })[0];
    fireEvent.click(submit);
    fireEvent.click(screen.getAllByRole("button", { name: /tap again to submit/ })[0]);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Keep practising")).toBeInTheDocument();
    const rec = store.get<ScholarshipRecord>(scholarshipKey("s-01"));
    expect(rec).toMatchObject({ submitted: true, last: 1, best: 1, attempts: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Take the test again" }));
    expect(screen.getByText("0 / 50 answered")).toBeInTheDocument();
    expect(store.get<ScholarshipRecord>(scholarshipKey("s-01"))?.best).toBe(1);
  });
});

describe("scholarship tests grouped by year", () => {
  it("groups the tests by year, newest year first, and links each test inside its year", async () => {
    const years = scholarshipYears([{ id: "s-01", year: 2026 }, { id: "s-05", year: 2027 }, { id: "s-02", year: 2026 }]);
    expect(years.map((y) => [y.year, y.tests.map((t) => t.id)])).toEqual([[2027, ["s-05"]], [2026, ["s-01", "s-02"]]]);
    expect(scholarshipHref({ id: "s-01", year: 2026 })).toBe("/scholarship/2026/s-01");
    const live = await getScholarshipYears();
    expect(live.reduce((n, y) => n + y.tests.length, 0)).toBe((await getScholarshipTests()).length);
  });

  it("shows one folder per year with its number of tests and how many are taken", () => {
    const store = memoryStore();
    store.set(scholarshipKey("s-02"), { submitted: true, best: 41, last: 38, attempts: 2 });
    const tests = [{ id: "s-01", title: "Scholarship test 1", year: 2026 }, { id: "s-02", title: "Scholarship test 2", year: 2026 }];
    render(<ScholarshipFolders years={[{ year: 2026, tests }]} store={store} />);
    expect(screen.getByRole("link", { name: /2026/ })).toHaveAttribute("href", "/scholarship/2026");
    expect(screen.getByText("2 tests")).toBeInTheDocument();
    expect(screen.getByText("1 taken")).toBeInTheDocument();
  });

  it("shows a year's tests as a road with each test's status and the next one", () => {
    const store = memoryStore();
    store.set(scholarshipKey("s-01"), { submitted: true, best: 41, last: 38, attempts: 2 });
    const tests = [{ id: "s-01", title: "Scholarship test 1", year: 2026 }, { id: "s-02", title: "Scholarship test 2", year: 2026 }];
    render(<ScholarshipRoad tests={tests} store={store} />);
    expect(screen.getByRole("link", { name: /Scholarship test 1/ })).toHaveAttribute("href", "/scholarship/2026/s-01");
    expect(screen.getByText("Best 41 / 50")).toBeInTheDocument();
    expect(screen.getByText("Not taken yet")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
  });
});
