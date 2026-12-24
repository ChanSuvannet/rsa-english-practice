// Rules for the look of the whole site: text is never tiny, and level colours are easy to read.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve(__dirname, "..", "src");
const css = readdirSync(SRC, { recursive: true }).map(String).filter((f) => f.endsWith(".css"));
const globals = readFileSync(path.join(SRC, "app", "globals.css"), "utf8");

/** The values set in one block of globals.css, for example ":root {". */
function block(start: string): Record<string, string> {
  const from = globals.indexOf(start) + start.length;
  return Object.fromEntries([...globals.slice(from, globals.indexOf("}", from)).matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const light = block(":root {"), dark = { ...light, ...block(':root[data-theme="dark"] {') }, system = { ...light, ...block(':root:not([data-theme="light"]) {') };
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe("the look of the site", () => {
  it("has no text smaller than 12px", () => {
    // the certificate is one picture that is scaled as a whole
    const small = css.filter((f) => !f.includes("certificate")).flatMap((f) =>
      [...readFileSync(path.join(SRC, f), "utf8").matchAll(/font-size:\s*(\.\d+)rem/g)].filter((m) => Number(m[1]) < 0.75).map((m) => `${f}: ${m[1]}rem`));
    expect(small).toEqual([]);
  });

  it.each(["b1", "b2", "c1", "c2"])("%s: its colours are easy to read, light and dark", (lv) => {
    const own = block(`.lv-${lv} {`);
    expect(contrast(own["--lv-deep"], "#FFFFFF")).toBeGreaterThanOrEqual(4.5); // white letters on the level colour
    const name = own["--lv-text"].match(/var\((--[a-z-]+)\)/)![1];
    for (const theme of [light, dark, system]) for (const bg of ["--sheet", "--paper"]) expect(contrast(theme[name], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
