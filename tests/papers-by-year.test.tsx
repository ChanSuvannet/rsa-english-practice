import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import path from "node:path";
import { render, screen, within } from "@testing-library/react";
import { getPaperGroups, getPaperGroup } from "@/lib/papers";
import { PaperFolders, PapersGrid } from "@/app/_components/PapersGrid";
import { memoryStore } from "@/lib/progress/store";

describe("practice papers grouped by year", () => {
  it("lists every paper file exactly once", () => {
    const files = readdirSync(path.join(__dirname, "..", "public", "papers")).filter((f) => f.endsWith(".html"));
    const listed = getPaperGroups().flatMap((g) => g.papers.map((p) => p.file));
    expect(listed.sort()).toEqual(files.sort());
  });

  it("puts the real past papers first, then the years newest first, keeping the saved-progress keys", () => {
    const groups = getPaperGroups();
    expect(groups.map((g) => [g.title, g.slug])).toEqual([["Real past papers", "past-papers"], ["2027", "2027"], ["2026", "2026"]]);
    expect(groups[0].papers[0]).toMatchObject({ key: "rsa-english-pastpaper-2016", href: "/papers/past-paper-2016.html" });
    expect(groups[1].papers.map((p) => p.key)).toEqual([1, 2, 3, 4, 5].map((n) => `rsa-english-2027-day${n}`));
    expect(groups[2].papers.map((p) => p.key)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `rsa-english-day${n}`));
    expect(groups[1].note).toMatch(/^Practice papers for 2027/);
    expect(getPaperGroup("2026")?.papers).toHaveLength(8);
    expect(getPaperGroup("1999")).toBeNull();
  });

  it("shows one folder per group, linking to its page, with how many papers are taken", () => {
    render(<PaperFolders groups={getPaperGroups()} store={memoryStore({ "rsa-english-day2": { score: [70, 30, 20, 20] } })} />);
    const y2026 = screen.getByRole("link", { name: /2026/ });
    expect(y2026).toHaveAttribute("href", "/practice/2026");
    expect(within(y2026).getByText("8 papers")).toBeInTheDocument();
    expect(within(y2026).getByText("1 taken")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Real past papers/ })).toHaveAttribute("href", "/practice/past-papers");
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAccessibleName(/Real past papers/);
  });

  it("the folder page grid shows the saved scores", () => {
    render(<PapersGrid papers={getPaperGroup("2026")!.papers} store={memoryStore({ "rsa-english-day2": { score: [70, 30, 20, 20] } })} />);
    expect(screen.getByText("Score 70/100 · G 30 · V 20 · R 20")).toBeInTheDocument();
  });
});

describe("papers as a road", () => {
  it("names papers Practice 1, 2, 3 … (not Day 1) and keeps the real past paper's name", () => {
    const [past, y2027, y2026] = getPaperGroups();
    expect(y2027.papers.map((p) => p.label)).toEqual([1, 2, 3, 4, 5].map((n) => `Practice ${n}`));
    expect(y2026.papers.map((p) => p.label)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Practice ${n}`));
    expect(y2026.papers[0].title).toBe("Practice paper 1");
    expect(y2026.papers[2].level).toBe("Hard");
    expect(past.papers[0].label).toBe("2016");
  });

  it("shows each paper as a stop on a road: done with its score, and the next one marked", async () => {
    const { PaperRoad } = await import("@/app/_components/PapersGrid");
    render(<PaperRoad papers={getPaperGroup("2026")!.papers} store={memoryStore({ "rsa-english-day1": { score: [81, 30, 25, 26] } })} />);
    const first = screen.getByRole("link", { name: /Practice 1/ });
    expect(first).toHaveAttribute("href", "/papers/day-01.html");
    expect(first).toHaveTextContent("81/100");
    expect(screen.getByRole("link", { name: /Practice 2/ })).toHaveTextContent(/Next/);
    expect(screen.queryByText(/Day 1/)).toBeNull();
  });
});
