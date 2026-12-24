// The 9 practice papers must stay byte-identical (except for the line that loads the shared look) and keep their saved-progress keys.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "public", "papers");
const ORIGINAL = "5efdbb7"; // first published commit, where papers/ lived at the root

const files = ["day-01", "day-02", "day-03", "day-04", "day-05", "day-06", "day-07", "day-08", "past-paper-2016"].map((f) => `${f}.html`);

describe("practice papers", () => {
  it("are all in public/papers (new days may be added)", () => {
    expect(readdirSync(DIR)).toEqual(expect.arrayContaining(files));
  });

  // Only the visible name changed ("Day N" → "Practice N", owner request); questions, answers and keys must not.
  const rename = (s: string) => s
    .replace(/<title>Example Exam Day (\d+)/, "<title>Practice Paper $1")
    .replace(/<div class="day">Day (\d+)<small>of 30/, '<div class="day">Practice $1<small>2026');
  // One line in the head loads the shared look (public/paper-look.css and .js), see tests/paper-look.test.ts.
  const LOOK = '<link rel="stylesheet" href="/paper-look.css"><script src="/paper-look.js"></script>\n';
  it.each(files)("%s is identical to the published paper except for its name and look", (f) => {
    const before = rename(execFileSync("git", ["show", `${ORIGINAL}:papers/${f}`], { cwd: ROOT }).toString("utf8"));
    expect(readFileSync(path.join(DIR, f), "utf8").replace(LOOK, "")).toBe(before);
  });

  it.each(files)("%s keeps its storage key", (f) => {
    const key = f === "past-paper-2016.html" ? "rsa-english-pastpaper-2016" : `rsa-english-day${parseInt(f.slice(4, 6), 10)}`;
    expect(readFileSync(path.join(DIR, f), "utf8")).toContain(`const KEY = "${key}"`);
  });

  it.each(["day-01.html", ...readdirSync(DIR).filter((f) => /^20\d\d-day-\d+\.html$/.test(f))])("%s passes scripts/check.js", (f) => {
    const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "check.js"), path.join(DIR, f)], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  });
});
