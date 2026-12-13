// Old links must keep working: the first site served papers without ".html" (Vercel cleanUrls).
import { describe, it, expect } from "vitest";
import nextConfig from "../next.config";

type Rule = { source: string; destination: string; permanent?: boolean };
const match = (pattern: string, path: string) => {
  // supports ":name" and ":name(regex)" segments, enough for this config
  const re = new RegExp("^" + pattern.replace(/:(\w+)\(([^)]+)\)(\?)?/g, "(?<$1>$2)$3").replace(/:(\w+)(?![^(]*\))/g, "(?<$1>[^/]+)") + "$");
  const m = path.match(re);
  return m ? (m.groups ?? {}) : null;
};
const apply = (rules: Rule[], path: string) => {
  for (const r of rules) {
    const g = match(r.source, path);
    if (g) return r.destination.replace(/:(\w+)/g, (_, k) => g[k]);
  }
  return null;
};

describe("old URLs", () => {
  it("serve practice papers without .html", async () => {
    const rw = await nextConfig.rewrites!();
    const rules = (Array.isArray(rw) ? rw : rw.beforeFiles ?? []) as Rule[];
    expect(apply(rules, "/papers/day-01")).toBe("/papers/day-01.html");
    expect(apply(rules, "/papers/past-paper-2016")).toBe("/papers/past-paper-2016.html");
    expect(apply(rules, "/papers/day-01.html")).toBeNull();
  });

  it("redirect old lesson and index addresses", async () => {
    const rules = (await nextConfig.redirects!()) as Rule[];
    expect(apply(rules, "/lessons/b1-grammar-01")).toBe("/b1/grammar/present-perfect");
    expect(apply(rules, "/lessons/b1-grammar-01.html")).toBe("/b1/grammar/present-perfect");
    expect(apply(rules, "/lessons/b1-vocabulary-01")).toBe("/b1/vocabulary/1");
    expect(apply(rules, "/lessons/b1-reading-01")).toBe("/b1/reading/main-idea");
    expect(apply(rules, "/index.html")).toBe("/");
  });
});
