// Top learners: who is listed, in which order, and what is shown about them.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import { buildLeaders, shortName, type LeaderRow } from "@/lib/leaders";
import { Leaderboard } from "@/components/Leaderboard";

const READY = ["b1", "b2", "c1", "c2"];
const row = (id: string, first: string, last: string, items: Record<string, unknown>, days = 10): LeaderRow => ({ id, firstName: first, lastName: last, daysActive: days, items });
const exam = (best: number, passedAt?: number) => ({ best, attempts: 1, passed: best >= 105, ...(passedAt ? { passedAt, passedPct: Math.round((best / 150) * 100) } : {}) });

describe("short names", () => {
  it("shows the first name and only the first letter of the family name", () => {
    expect(shortName("Dara", "Sok")).toBe("Dara S.");
    expect(shortName(" srey  mom ", "chan")).toBe("srey mom C.");
    expect(shortName("Dara", "")).toBe("Dara");
  });
  it("keeps a whole Khmer letter cluster", () => {
    expect(shortName("ដារ៉ា", "សុខ")).toBe("ដារ៉ា សុ.");
  });
});

describe("ranking", () => {
  it("ranks by XP, highest first, ten at most, and leaves out learners without XP", () => {
    const rows = Array.from({ length: 13 }, (_, i) => row(String(i + 1), `L${i + 1}`, "X", { "rsa-xp": { total: i * 100 } }));
    const { xp } = buildLeaders(rows, READY);
    expect(xp).toHaveLength(10);
    expect(xp[0]).toMatchObject({ rank: 1, name: "L13 X.", xp: 1200 });
    expect(xp.map((x) => x.xp)).toEqual([1200, 1100, 1000, 900, 800, 700, 600, 500, 400, 300]);
    expect(buildLeaders([row("1", "A", "B", { "rsa-xp": { total: 0 } })], READY).xp).toEqual([]);
  });

  it("gives equal scores the same rank", () => {
    const { xp } = buildLeaders([row("1", "A", "B", { "rsa-xp": { total: 50 } }), row("2", "C", "D", { "rsa-xp": { total: 50 } }), row("3", "E", "F", { "rsa-xp": { total: 20 } })], READY);
    expect(xp.map((x) => x.rank)).toEqual([1, 1, 3]);
  });

  it("ranks the best level-exam score in percent; at the same score the higher level comes first", () => {
    const { exams } = buildLeaders([
      row("1", "Dara", "Sok", { "rsa-b1-exam": exam(120) }),
      row("2", "Srey", "Chan", { "rsa-b1-exam": exam(90), "rsa-c1-exam": exam(135) }),
      row("3", "Vuthy", "Lim", { "rsa-b2-exam": exam(135) }),
      row("4", "New", "One", { "rsa-b1-exam": { draw: {}, answers: {} } }),
    ], READY);
    expect(exams.map((x) => [x.name, x.level, x.pct])).toEqual([["Srey C.", "C1", 90], ["Vuthy L.", "B2", 90], ["Dara S.", "B1", 80]]);
  });

  it("ranks certificates by the highest level, then by how many, then by the score", () => {
    const { certificates } = buildLeaders([
      row("1", "Dara", "Sok", { "rsa-b1-exam": exam(140, 1), "rsa-b2-exam": exam(130, 2) }),
      row("2", "Srey", "Chan", { "rsa-c1-exam": exam(110, 3) }),
      row("3", "Vuthy", "Lim", { "rsa-b2-exam": exam(145, 4) }),
      row("4", "Fail", "Ed", { "rsa-b1-exam": exam(80) }),
    ], READY);
    expect(certificates.map((x) => [x.name, x.levels])).toEqual([["Srey C.", ["C1"]], ["Dara S.", ["B1", "B2"]], ["Vuthy L.", ["B2"]]]);
  });

  it("ignores values a browser could not have earned", () => {
    const bad = buildLeaders([
      row("1", "Huge", "Xp", { "rsa-xp": { total: 9_999_999 } }, 1),
      row("2", "Text", "Xp", { "rsa-xp": { total: "500" }, "rsa-b1-exam": { best: 400, attempts: 1, passed: true } }),
      row("3", "Said", "Passed", { "rsa-b1-exam": { best: 40, attempts: 1, passed: true, passedAt: 5 } }),
      row("4", "Odd", "Shape", { "rsa-xp": null, "rsa-b1-exam": "x" }),
    ], READY);
    expect(bad.xp).toEqual([]);
    expect(bad.certificates).toEqual([]);
    expect(bad.exams.map((x) => x.name)).toEqual(["Said P."]);
  });

  it("does not count an exam that is still a preview", () => {
    const r = buildLeaders([row("1", "Dara", "Sok", { "rsa-c2-exam": exam(140, 1) })], ["b1"]);
    expect(r.exams).toEqual([]);
    expect(r.certificates).toEqual([]);
  });

  it("leaves out learners who hide their name, but still tells them their own place", () => {
    const rows = [row("1", "Dara", "Sok", { "rsa-xp": { total: 500 }, "rsa-leaderboard": { hide: true } }), row("2", "Srey", "Chan", { "rsa-xp": { total: 100 } })];
    expect(buildLeaders(rows, READY).xp.map((x) => x.name)).toEqual(["Srey C."]);
    const mine = buildLeaders(rows, READY, "2");
    expect(mine.xp[0].me).toBe(true);
    expect(mine.me).toEqual({ hidden: false, xp: 1, exams: null, certificates: null });
    expect(buildLeaders(rows, READY, "1").me).toMatchObject({ hidden: true, xp: null });
  });

  it("never returns ids, usernames or contact details", () => {
    const json = JSON.stringify(buildLeaders([row("77", "Dara", "Sokha", { "rsa-xp": { total: 500 } })], READY));
    expect(json).not.toContain("77");
    expect(json).not.toContain("Sokha");
  });
});

describe("Leaderboard", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = (body: unknown, ok = true) => vi.stubGlobal("fetch", vi.fn(async () => ({ ok, json: async () => body })));
  const data = {
    enabled: true,
    ...buildLeaders([
      row("1", "Dara", "Sok", { "rsa-xp": { total: 1600 }, "rsa-b1-exam": exam(120, 1) }),
      row("2", "Srey", "Chan", { "rsa-xp": { total: 900 }, "rsa-c1-exam": exam(135, 2) }),
    ], READY, "2"),
  };

  it("shows the three lists with names, scores and my own place", async () => {
    answer(data);
    render(<Leaderboard />);
    const xp = await screen.findByRole("region", { name: /most xp/i });
    expect(within(xp).getAllByRole("listitem")).toHaveLength(2);
    expect(within(xp).getByText("Dara S.")).toBeInTheDocument();
    expect(within(xp).getByText("1,600 XP")).toBeInTheDocument();
    expect(within(xp).getByText("You")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: /exam scores/i })).getByText("90%")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: /certificates/i })).getByText("C1")).toBeInTheDocument();
  });

  it("says so when nobody is listed yet", async () => {
    answer({ enabled: true, ...buildLeaders([], READY) });
    render(<Leaderboard />);
    expect((await screen.findAllByText(/be the first/i)).length).toBe(3);
  });

  it("shows a message, not an error page, when the list cannot be loaded", async () => {
    answer({}, false);
    render(<Leaderboard />);
    await waitFor(() => expect(screen.getByText(/could not load/i)).toBeInTheDocument());
  });
});
