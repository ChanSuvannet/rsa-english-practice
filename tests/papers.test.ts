// The 9 practice papers must stay byte-identical and keep their saved-progress keys.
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

  it.each(files)("%s is byte-identical to the published paper", (f) => {
    const before = execFileSync("git", ["show", `${ORIGINAL}:papers/${f}`], { cwd: ROOT });
    expect(readFileSync(path.join(DIR, f)).equals(before)).toBe(true);
  });

  it.each(files)("%s keeps its storage key", (f) => {
    const key = f === "past-paper-2016.html" ? "rsa-english-pastpaper-2016" : `rsa-english-day${parseInt(f.slice(4, 6), 10)}`;
    expect(readFileSync(path.join(DIR, f), "utf8")).toContain(`const KEY = "${key}"`);
  });

  it("still pass scripts/check.js", () => {
    const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "check.js"), path.join(DIR, "day-01.html")], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  });
});
