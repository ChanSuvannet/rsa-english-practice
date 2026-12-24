// The course outline beside a lesson can be closed, so the lesson gets the full width. The choice is remembered.
import { readFileSync } from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { LessonShell } from "@/components/LessonShell";
import { OUTLINE_KEY, outlineBootScript } from "@/lib/outlinePanel";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { grammarKey } from "@/lib/progress/keys";
import { isSyncedKey } from "@/lib/sync";

const modules = buildModules("b1", [{ n: 1, complete: true }], [{ id: "present-perfect", title: "Present perfect" }], []);
const shell = () => (
  <LessonShell courseHref="/b1" courseTitle="B1 Intermediate" moduleLabel="Module 1" title="Present perfect" kindLabel="Grammar"
    steps={[{ label: "Learn", content: <p>Learn text</p> }]} storageKey={grammarKey("b1", "present-perfect")} modules={modules} currentHref="/b1/grammar/present-perfect" store={memoryStore()} />
);
const root = document.documentElement;
const boot = () => new Function(outlineBootScript)();

describe("closing the course outline", () => {
  afterEach(() => { localStorage.clear(); delete root.dataset.outline; });

  it("closes, moves the focus to the button that opens it again, and remembers it", () => {
    render(shell());
    const outline = screen.getByRole("complementary", { name: "Course outline" });
    fireEvent.click(within(outline).getByRole("button", { name: /close the lesson list/i }));
    expect(root.dataset.outline).toBe("closed");
    expect(localStorage.getItem(OUTLINE_KEY)).toBe("closed");
    const show = screen.getByRole("button", { name: /show lessons/i });
    expect(show).toHaveFocus();
    fireEvent.click(show);
    expect(root.dataset.outline).toBeUndefined();
    expect(localStorage.getItem(OUTLINE_KEY)).toBeNull();
    expect(within(outline).getByRole("button", { name: /close the lesson list/i })).toHaveFocus();
  });

  it("stays closed on the next page, before anything is painted", () => {
    boot();
    expect(root.dataset.outline).toBeUndefined();
    localStorage.setItem(OUTLINE_KEY, "closed");
    boot();
    expect(root.dataset.outline).toBe("closed");
  });

  it("takes the start-up scripts from normal files: from a browser-only file the server gets a function, not the text", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    const from = [...layout.matchAll(/import \{[^}]*BootScript[^}]*\} from "@\/([^"]+)"/g)].map((m) => m[1]);
    expect(from).toHaveLength(2);
    for (const f of from) expect(readFileSync(`src/${f}.ts`, "utf8")).not.toMatch(/^"use client"/m);
  });

  it("is a choice for this device only: it is not sent to the account", () => {
    expect(isSyncedKey(OUTLINE_KEY)).toBe(false);
  });
});
