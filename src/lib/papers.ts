// The practice papers are static HTML files in public/papers (unchanged from the first site).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type Paper = { file: string; href: string; label: string; title: string; level: string; key: string; real: boolean };

export function getPapers(): Paper[] {
  const dir = path.join(process.cwd(), "public", "papers");
  const papers = readdirSync(dir).filter((f) => f.endsWith(".html")).map((file) => {
    const html = readFileSync(path.join(dir, file), "utf8");
    const title = (html.match(/<title>(.*?)<\/title>/)?.[1] ?? file).split(" – ")[0];
    const key = html.match(/const KEY = "([^"]+)"/)?.[1] ?? "";
    const day = file.match(/day-(\d+)/);
    const real = file.includes("past-paper");
    const level = real ? "Real past paper" : /Hard/.test(title) ? "Hard" : "Real-exam level";
    return { file, href: `/papers/${file}`, label: day ? `Day ${parseInt(day[1], 10)}` : (file.match(/\d{4}/)?.[0] ?? file), title, level, key, real };
  });
  return papers.sort((a, b) => Number(b.real) - Number(a.real) || a.file.localeCompare(b.file, undefined, { numeric: true }));
}
