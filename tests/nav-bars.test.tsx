// The bars at the top: the main menu shows where you are, the lesson bar shows the module, the lesson number
// and arrows to the lessons around it, and the course page marks the section being read.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { SiteNav } from "@/components/SiteNav";
import { LessonShell } from "@/components/LessonShell";
import { SectionLinks } from "@/app/[level]/_components/SectionLinks";
import { activeSection } from "@/lib/nav";
import { memoryStore } from "@/lib/progress/store";
import { buildModules } from "@/lib/progress/course";
import { grammarKey, vocabKey } from "@/lib/progress/keys";

const at = vi.hoisted(() => ({ path: "/" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => at.path }));
beforeEach(() => { at.path = "/"; });

describe("where am I? (main menu)", () => {
  it("knows which part of the site an address belongs to", () => {
    const cases: [string | null, string | null][] = [
      ["/", null], [null, null], ["/b1", "Courses"], ["/c2/reading/x", "Courses"], ["/toefl-ielts", "Courses"], ["/placement", "Courses"],
      ["/practice/2027", "Papers"], ["/scholarship/2027/s-11", "Scholarship"], ["/leaders", "Top learners"], ["/learner", "Top learners"], ["/review", "Review"],
      ["/b1x", null], ["/reviews", null], ["/account", null],
    ];
    for (const [path, name] of cases) expect([path, activeSection(path)]).toEqual([path, name]);
  });

  it("marks the current part in the row and in the phone menu", () => {
    at.path = "/leaders";
    render(<SiteNav />);
    const row = screen.getByRole("navigation", { name: "Main" });
    expect(within(row).getByRole("link", { name: "Top learners" })).toHaveAttribute("aria-current", "page");
    expect(within(row).getAllByRole("link").filter((a) => a.hasAttribute("aria-current"))).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /open the menu/i }));
    expect(within(screen.getByRole("navigation", { name: "Menu" })).getByRole("link", { name: /top learners/i })).toHaveAttribute("aria-current", "page");
  });

  it("marks the level in the phone menu inside a lesson", () => {
    at.path = "/b2/grammar/x";
    render(<SiteNav />);
    expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByRole("button", { name: /open the menu/i }));
    expect(within(screen.getByRole("navigation", { name: "Menu" })).getByRole("link", { name: "B2" })).toHaveAttribute("aria-current", "true");
  });
});

const modules = buildModules("b1", [{ n: 1, complete: true }], [{ id: "present-perfect", title: "Present perfect" }], [{ id: "main-idea", title: "Main idea" }]);
const lesson = (href: string) => (
  <LessonShell courseHref="/b1" courseTitle="B1 Intermediate" moduleLabel="Module 2 · Past simple or past continuous?" title="T" kindLabel="Reading"
    steps={[{ label: "Learn", content: <p>Text</p> }]} storageKey={grammarKey("b1", "present-perfect")} modules={modules} currentHref={href} store={memoryStore({ [vocabKey("b1", 1)]: { best: 9 } })} />
);

describe("lesson bar", () => {
  it("shows the way back, the module, the kind and the lesson number", () => {
    render(lesson("/b1/grammar/present-perfect"));
    const bar = screen.getByRole("navigation", { name: "Lesson" });
    expect(within(bar).getByRole("link", { name: "Back to the course: B1 Intermediate" })).toHaveAttribute("href", "/b1");
    expect(within(bar).getByText("Module 2")).toBeInTheDocument();
    expect(within(bar).getByText("Past simple or past continuous?")).toBeInTheDocument();
    expect(within(bar).getByText("Reading")).toBeInTheDocument();
    expect(within(bar).getByText(/^Lesson/)).toHaveTextContent("Lesson 2 of 3");
  });

  it("has arrows to the lessons around it, and none where there is no lesson", () => {
    const { unmount } = render(lesson("/b1/grammar/present-perfect"));
    let bar = screen.getByRole("navigation", { name: "Lesson" });
    expect(within(bar).getByRole("link", { name: /^Previous: Vocabulary part 1/ })).toHaveAttribute("href", "/b1/vocabulary/1");
    expect(within(bar).getByRole("link", { name: /^Next: Main idea/ })).toHaveAttribute("href", "/b1/reading/main-idea");
    unmount();
    render(lesson("/b1/reading/main-idea"));
    bar = screen.getByRole("navigation", { name: "Lesson" });
    expect(within(bar).queryByRole("link", { name: /^Next:/ })).toBeNull();
  });
});

describe("section links on the course page", () => {
  it("marks the section being read", () => {
    const top: Record<string, number> = { about: 300, content: 900, exam: 2000 };
    render(<><SectionLinks sections={[["about", "What you will learn"], ["content", "Course content"], ["exam", "Exam and certificate"]]} />{Object.keys(top).map((id) => <div key={id} id={id} />)}</>);
    for (const id of Object.keys(top)) document.getElementById(id)!.getBoundingClientRect = () => ({ top: top[id] }) as DOMRect;
    const now = () => screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "location").map((a) => a.textContent);
    fireEvent.scroll(window);
    expect(now()).toEqual(["What you will learn"]);
    top.about = -500; top.content = 100;
    fireEvent.scroll(window);
    expect(now()).toEqual(["Course content"]);
    top.content = -900; top.exam = 120;
    fireEvent.scroll(window);
    expect(now()).toEqual(["Exam and certificate"]);
  });
});
