// Examples in a lesson: bold and italic are shown as bold and italic, never as <b> codes.
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Examples } from "@/app/[level]/_components/Lesson";

const LEVELS = ["b1", "b2", "c1", "c2"];
const load = (lv: string, kind: string) => JSON.parse(readFileSync(`data/levels/${lv}/${kind}.json`, "utf8"));

describe("Examples", () => {
  it("shows bold and italic in the note under the sentence", () => {
    render(<Examples title="Examples" titleKm="ឧទាហរណ៍" examples={[["Offices will be closed.", "to <b>inform</b> – a simple fact"], ["It may save a life.", "to <b>persuade</b> – <i>should</i> + a strong reason"]]} />);
    expect(screen.getByRole("heading", { name: /Examples/ })).toBeInTheDocument();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("to inform – a simple fact");
    expect(within(items[0]).getByText("inform").tagName).toBe("B");
    expect(within(items[1]).getByText("should").tagName).toBe("I");
  });

  it("shows no codes in any lesson of any level", () => {
    let n = 0;
    for (const lv of LEVELS) for (const kind of ["grammar", "reading"]) for (const x of load(lv, kind)) {
      const { container, unmount } = render(<Examples examples={x.examples} />);
      expect(container.textContent, `${lv} ${kind} ${x.id}`).not.toMatch(/<\/?[a-z]+>|&[a-z]+;/i);
      unmount();
      n++;
    }
    expect(n).toBe(260);
  });
});

describe("fields that are printed as plain text", () => {
  it("never contain HTML codes, because learners would see them", () => {
    // These fields are shown with formatting. Everything else is printed exactly as it is written.
    const formatted = /\.(q|why|passage|learn|learnKm|trap)$|\.examples|\.lesson\.(idea|uses|compare|mistakes|steps|remember|signals)/;
    const bad: string[] = [];
    const visit = (v: unknown, at: string) => {
      if (typeof v === "string") { if (!formatted.test(at) && /<\/?[a-z][^>]*>|&[a-z]+;/i.test(v)) bad.push(`${at}: ${v.slice(0, 60)}`); }
      else if (Array.isArray(v)) v.forEach((x) => visit(x, at));
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) visit(x, `${at}.${k}`);
    };
    for (const lv of LEVELS) for (const kind of ["vocabulary", "grammar", "reading", "exam", "toefl-ielts"]) visit(load(lv, kind), `${lv}/${kind}`);
    visit(JSON.parse(readFileSync("data/scholarship.json", "utf8")), "scholarship");
    expect(bad).toEqual([]);
  });
});
