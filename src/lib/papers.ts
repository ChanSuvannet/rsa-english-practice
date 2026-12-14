// The practice papers are static HTML files in public/papers (unchanged from the first site),
// grouped by year in data/papers.json: the real past papers first, then each year, newest first.
import { readFileSync } from "node:fs";
import path from "node:path";
import list from "@data/papers.json";

export type Paper = { file: string; href: string; label: string; title: string; level: string; key: string; real: boolean };
export type PaperGroup = { slug: string; title: string; note: string; papers: Paper[] };

function readPaper(name: string): Paper {
  const file = `${name}.html`;
  const html = readFileSync(path.join(process.cwd(), "public", "papers", file), "utf8");
  const pageTitle = (html.match(/<title>(.*?)<\/title>/)?.[1] ?? file).split(" – ")[0];
  const key = html.match(/const KEY = "([^"]+)"/)?.[1] ?? "";
  const day = name.match(/day-(\d+)$/);
  const real = name.includes("past-paper");
  const level = real ? "Real past paper" : /Hard/.test(pageTitle) ? "Hard" : "Real-exam level";
  // Practice papers are shown as "Practice 1, 2, 3 …" (the files keep their original names and keys).
  const n = day ? parseInt(day[1], 10) : 0;
  const label = day ? `Practice ${n}` : (name.match(/\d{4}/)?.[0] ?? name);
  const title = day ? `Practice paper ${n}` : pageTitle;
  return { file, href: `/papers/${file}`, label, title, level, key, real };
}

export function getPaperGroups(): PaperGroup[] {
  const groups: PaperGroup[] = [];
  if (list.pastPapers.length) groups.push({ slug: "past-papers", title: "Real past papers", note: "Real RSA exams from earlier years, with a corrected answer key.", papers: list.pastPapers.map(readPaper) });
  for (const y of [...list.years].sort((a, b) => b.year - a.year)) {
    groups.push({ slug: String(y.year), title: String(y.year), note: `Practice papers written in ${y.year}, with up-to-date topics and words.`, papers: y.papers.map(readPaper) });
  }
  return groups;
}

/** One folder (a year, or the real past papers), or null. */
export function getPaperGroup(slug: string): PaperGroup | null {
  return getPaperGroups().find((g) => g.slug === slug) ?? null;
}

/** All papers, in display order. */
export function getPapers(): Paper[] {
  return getPaperGroups().flatMap((g) => g.papers);
}
