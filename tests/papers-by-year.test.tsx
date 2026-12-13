import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { getPaperGroups } from "@/lib/papers";
import { PapersByYear } from "@/app/_components/PapersGrid";
import { memoryStore } from "@/lib/progress/store";

describe("practice papers grouped by year", () => {
  it("lists every paper file exactly once", () => {
    const files = readdirSync(path.join(__dirname, "..", "public", "papers")).filter((f) => f.endsWith(".html"));
    const listed = getPaperGroups().flatMap((g) => g.papers.map((p) => p.file));
    expect(listed.sort()).toEqual(files.sort());
  });

  it("puts the real past papers first, then the years newest first, keeping the saved-progress keys", () => {
    const groups = getPaperGroups();
    expect(groups.map((g) => g.title)).toEqual(["Real past papers", "2026"]);
    expect(groups[0].papers[0]).toMatchObject({ key: "rsa-english-pastpaper-2016", href: "/papers/past-paper-2016.html" });
    expect(groups[1].papers.map((p) => p.key)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `rsa-english-day${n}`));
  });

  it("shows a heading per year with its count and the saved scores", () => {
    render(<PapersByYear groups={getPaperGroups()} store={memoryStore({ "rsa-english-day2": { score: [70, 30, 20, 20] } })} />);
    expect(screen.getByRole("heading", { name: /2026/ })).toHaveTextContent("8 papers");
    expect(screen.getByRole("heading", { name: /Real past papers/ })).toBeInTheDocument();
    expect(screen.getByText("Score 70/100 · G 30 · V 20 · R 20")).toBeInTheDocument();
  });
});
