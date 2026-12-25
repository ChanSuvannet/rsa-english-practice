// Rules for the look of the whole site: text is never tiny, and level colours are easy to read.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve(__dirname, "..", "src");
const css = readdirSync(SRC, { recursive: true }).map(String).filter((f) => f.endsWith(".css"));
const globals = readFileSync(path.join(SRC, "app", "globals.css"), "utf8");

/** The values set in one block of a stylesheet (globals.css), for example ":root {". */
function block(start: string, sheet = globals): Record<string, string> {
  const from = sheet.indexOf(start) + start.length;
  return Object.fromEntries([...sheet.slice(from, sheet.indexOf("}", from)).matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const light = block(":root {"), dark = { ...light, ...block(':root[data-theme="dark"] {') }, system = { ...light, ...block(':root:not([data-theme="light"]) {') };
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const themes = [["light", light], ["dark", dark]] as const;
const WORDS = ["--ink", "--pencil", "--mark", "--wrong", "--gold", "--accent", "--jade-ink", "--sky-ink", "--saffron-ink", "--lotus-ink", "--vocab-ink", "--grammar-ink", "--reading-ink"];
const SURFACES = ["--paper", "--sheet", "--accent-soft", "--mark-soft", "--wrong-soft", "--gold-soft"];
const FILLS = ["--accent-fill", "--mark-fill", "--wrong-fill"];

describe("colours for long reading", () => {
  it.each(themes)("%s: words are easy to read on every surface", (_, t) => {
    const weak = WORDS.flatMap((w) => SURFACES.map((s) => `${w} on ${s}: ${contrast(t[w], t[s]).toFixed(1)}`)).filter((x) => Number(x.split(": ")[1]) < 4.5);
    expect(weak).toEqual([]);
  });

  it.each(themes)("%s: the main text is clear but does not glare", (_, t) => {
    for (const s of ["--paper", "--sheet"]) {
      expect(contrast(t["--ink"], t[s])).toBeGreaterThanOrEqual(10);
      expect(contrast(t["--ink"], t[s])).toBeLessThanOrEqual(14);
      expect(["#FFFFFF", "#000000"]).not.toContain(t[s].toUpperCase());
    }
  });

  it.each(themes)("%s: notes and explanations are strong enough to study from", (_, t) => {
    expect(contrast(t["--pencil"], t["--sheet"])).toBeGreaterThanOrEqual(7);
    for (const s of SURFACES) expect(contrast(t["--pencil"], t[s])).toBeGreaterThanOrEqual(6);
  });

  it.each(themes)("%s: solid colours carry readable letters and stand out from a card", (_, t) => {
    for (const f of FILLS) {
      expect(contrast(t["--on-fill"], t[f])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t[f], t["--sheet"])).toBeGreaterThanOrEqual(3);
    }
  });

  it("dark is the same when it is chosen and when the device asks for it", () => expect(system).toEqual(dark));

  it("the practice papers use the colours of the site", () => {
    const look = readFileSync(path.join(SRC, "..", "public", "paper-look.css"), "utf8");
    for (const [start, t] of [[":root{", light], [':root[data-theme="dark"]{', dark], [':root:not([data-theme="light"]){', dark]] as const) {
      const own = Object.entries(block(start, look));
      expect(own.length).toBeGreaterThan(15);
      for (const [name, value] of own) expect(`${name}: ${value}`).toBe(`${name}: ${t[name]}`);
    }
  });

  it("letters on a solid colour always use a -fill colour, which stays readable in dark mode", () => {
    const bad = css.flatMap((f) => [...readFileSync(path.join(SRC, f), "utf8").matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => /background: var\(--(accent|mark|wrong)\)/.test(m[2]) && /(^|[\s;])color:/.test(m[2])).map((m) => `${f}: ${m[1].trim()}`));
    expect(bad).toEqual([]);
  });
});

describe("long reading on lesson and test pages", () => {
  const file = (...p: string[]) => readFileSync(path.join(SRC, ...p), "utf8");
  const rule = (text: string, selector: string) => text.slice(text.indexOf(`${selector} {`)).split("}")[0];

  it("loads the normal weight of the reading font: without it the browser shows whole passages in semi-bold", () => {
    const literata = file("app", "layout.tsx").match(/Literata\(\{([^}]*)\}\)/)![1];
    expect(!literata.includes("weight:") || /"400"|"variable"/.test(literata)).toBe(true);
  });

  it("shows every passage in the shared reading size: at least 17px, with open lines", () => {
    const sizes = [...globals.matchAll(/--read: ([\d.]+)rem; --read-line: ([\d.]+);/g)];
    expect(sizes).toHaveLength(2); // computers, and phones
    for (const [, size, line] of sizes) {
      expect(Number(size)).toBeGreaterThanOrEqual(1.0625);
      expect(Number(line)).toBeGreaterThanOrEqual(1.7);
    }
    for (const css of [file("app", "[level]", "_components", "unit.module.css"), file("components", "TestPaper.module.css")]) {
      expect(rule(css, ".passage")).toContain("font-size: var(--read); line-height: var(--read-line);");
      expect(rule(css, ".passage")).toContain("font-weight: 400;");
    }
    const paper = file("..", "public", "paper-look.css");
    expect(paper).toContain(".passage{padding:24px 32px;font-size:var(--read);line-height:var(--read-line)}");
    expect([...paper.matchAll(/--read:\s*([\d.]+)rem;\s*--read-line:\s*([\d.]+)/g)].map((m) => [m[1], m[2]])).toEqual(sizes.map((m) => [m[1], m[2]])); // the same sizes as the site
  });

  it("keeps every test in the narrow column, so a line of a passage is about 75 letters, not 105", () => {
    for (const page of [["[level]", "exam"], ["scholarship", "[year]", "[id]"], ["placement"], ["review"]])
      expect(file("app", ...page, "page.tsx")).toContain('<main className="narrow"');
  });

  it("never makes the explanations smaller than normal text", () => {
    const small = [["app/[level]/_components/unit.module.css", ".exNote"], ["app/[level]/_components/grammar.module.css", ".why"], ["components/QuestionCard.module.css", ".fb"], ["components/WordCard.module.css", ".ex"]]
      .filter(([f, sel]) => Number(rule(file(...f.split("/")), sel).match(/font-size: ([\d.]+)rem/)?.[1] ?? 1) < 1);
    expect(small).toEqual([]);
  });
});

describe("the look of the site", () => {
  it("has no text smaller than 12px", () => {
    // the certificate is one picture that is scaled as a whole
    const small = css.filter((f) => !f.includes("certificate")).flatMap((f) =>
      [...readFileSync(path.join(SRC, f), "utf8").matchAll(/font-size:\s*(\.\d+)rem/g)].filter((m) => Number(m[1]) < 0.75).map((m) => `${f}: ${m[1]}rem`));
    expect(small).toEqual([]);
  });

  it("the certificate is paper, and is printed: it has the same colours in light and dark mode", () => {
    const cert = block(".cert {", readFileSync(path.join(SRC, "app", "[level]", "certificate", "_components", "certificate.module.css"), "utf8"));
    for (const name of ["--jade", "--sky", "--saffron", "--lotus", "--wrong"]) expect(`${name}: ${cert[name]}`).toBe(`${name}: ${light[name]}`);
  });

  it.each(["b1", "b2", "c1", "c2"])("%s: its colours are easy to read, light and dark", (lv) => {
    const own = block(`.lv-${lv} {`);
    expect(contrast(own["--lv-deep"], "#FFFFFF")).toBeGreaterThanOrEqual(4.5); // white letters on the level colour
    const name = own["--lv-text"].match(/var\((--[a-z-]+)\)/)![1];
    for (const theme of [light, dark, system]) for (const bg of ["--sheet", "--paper"]) expect(contrast(theme[name], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
