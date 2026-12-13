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
    expect(groups.map((g) => [g.title, g.slug])).toEqual([["Real past papers", "past-papers"], ["2026", "2026"]]);
    expect(groups[0].papers[0]).toMatchObject({ key: "rsa-english-pastpaper-2016", href: "/papers/past-paper-2016.html" });
    expect(groups[1].papers.map((p) => p.key)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `rsa-english-day${n}`));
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
