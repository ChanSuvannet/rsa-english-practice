// The practice papers share one look file, so their questions never have to change when the look does.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
// @ts-expect-error -- jsdom comes without types
import { JSDOM } from "jsdom";

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "public", "papers");
const LINE = '<link rel="stylesheet" href="/paper-look.css"><script src="/paper-look.js"></script>\n';
const read = (...p: string[]) => readFileSync(path.join(ROOT, ...p), "utf8");
const all = readdirSync(DIR).filter((f) => f.endsWith(".html"));

function open(name: string, { phone = true, saved = {} as Record<string, string> } = {}) {
  const html = read("public", "papers", `${name}.html`).replace('<script src="/paper-look.js"></script>', `<script>${read("public", "paper-look.js")}</script>`);
  const dom = new JSDOM(html, {
    url: `https://rsa.test/papers/${name}`, runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w: Window & typeof globalThis) {
      w.matchMedia = ((m: string) => ({ matches: m.includes("max-width") ? phone : !phone, addEventListener() {} })) as unknown as typeof w.matchMedia;
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = function () { this.setAttribute("data-shown", "yes"); };
      for (const [k, v] of Object.entries(saved)) w.localStorage.setItem(k, v);
    },
  });
  return dom.window.document as Document;
}
const loaded = (d: Document) => new Promise<void>((r) => (d.readyState === "loading" ? d.addEventListener("DOMContentLoaded", () => setTimeout(r, 0)) : setTimeout(r, 0)));

describe("the shared look of the practice papers", () => {
  it.each([...all.map((f) => ["public/papers/" + f]), ["template/head.html"]])("%s loads it once", (f) => {
    expect(read(f).split(LINE)).toHaveLength(2);
  });

  it("uses the light or dark choice made on the site", () => {
    expect(open("2027-day-01", { saved: { "rsa-theme": "dark" } }).documentElement.dataset.theme).toBe("dark");
    expect(open("2027-day-01").documentElement.dataset.theme).toBeUndefined();
  });

  it("switches between light and dark, and remembers it for the site", async () => {
    const d = open("2027-day-01", { saved: { "rsa-theme": "light" } });
    await loaded(d);
    const button = d.querySelector(".look-theme") as HTMLElement;
    expect(button.getAttribute("aria-label")).toBe("Switch to dark mode");
    button.click();
    expect(d.documentElement.dataset.theme).toBe("dark");
    expect(d.defaultView!.localStorage.getItem("rsa-theme")).toBe("dark");
    expect(button.getAttribute("aria-label")).toBe("Switch to light mode");
  });

  it.each([["2027-day-01", "/practice/2027", "2027 practice papers"], ["day-03", "/practice/2026", "2026 practice papers"], ["past-paper-2016", "/practice/past-papers", "Real past papers"]])("%s links back to its own folder", async (name, href, text) => {
    const d = open(name);
    await loaded(d);
    const a = d.querySelector(".home-link")!;
    expect(a.getAttribute("href")).toBe(href);
    expect(a.textContent).toBe(`← ${text}`);
  });

  it("closes the answer sheet on a phone after a number is tapped, and keeps it open on a computer", async () => {
    for (const phone of [true, false]) {
      const d = open("2027-day-01", { phone });
      await loaded(d);
      const aside = d.getElementById("aside")!;
      aside.classList.remove("closed");
      d.getElementById("c12")!.click();
      expect(aside.classList.contains("closed")).toBe(phone);
    }
  });

  it("shows the next empty question", async () => {
    const d = open("2027-day-01");
    await loaded(d);
    (d.querySelector("#q1 .opt") as HTMLElement).click();
    (d.getElementById("nextEmpty") as HTMLElement).click();
    expect(d.getElementById("q2")!.dataset.shown).toBe("yes");
  });

  it("has a line that fills as questions are answered", async () => {
    const d = open("2027-day-01");
    await loaded(d);
    (d.querySelector("#q1 .opt") as HTMLElement).click();
    (d.querySelector("#q2 .opt") as HTMLElement).click();
    await new Promise((r) => setTimeout(r, 0));
    expect((d.querySelector(".look-line i") as HTMLElement).style.width).toBe("2%");
  });
});
