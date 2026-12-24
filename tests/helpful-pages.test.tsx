// Pages with nothing to show yet still say what to do next; year pages show your progress.
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { memoryStore } from "@/lib/progress/store";
import { getPaperGroup } from "@/lib/papers";
import { scholarshipKey } from "@/lib/scholarship";
import NotFound from "@/app/not-found";
import { ReviewMistakes } from "@/app/review/_components/ReviewMistakes";
import { ProfileView } from "@/app/learner/_components/ProfileView";
import { PaperSet } from "@/app/_components/PapersGrid";
import { ScholarshipSet } from "@/app/_components/ScholarshipCards";

const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));

describe("pages with nothing to show", () => {
  it("the 'not found' page offers the main places", () => {
    render(<NotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(hrefs()).toEqual(["/", "/#course", "/#papers", "/placement"]);
  });

  it("an empty review list says how it fills and where to go", async () => {
    render(<ReviewMistakes levels={[]} store={memoryStore()} load={async () => []} />);
    expect(await screen.findByRole("heading", { name: "No mistakes to review" })).toBeInTheDocument();
    expect(hrefs()).toEqual(["/#course", "/#papers"]);
  });

  it("a missing profile has a page title and a way on", () => {
    render(<ProfileView data={{ learner: null }} levels={[]} />);
    expect(screen.getByRole("heading", { level: 1, name: "Profile not found" })).toBeInTheDocument();
    expect(hrefs()).toEqual(["/leaders"]);
  });
});

describe("year pages", () => {
  it("a paper folder shows how many papers you took and your best score", () => {
    const { papers } = getPaperGroup("2026")!;
    render(<PaperSet papers={papers} store={memoryStore({ [papers[0].key]: { score: [61, 25, 16, 20] }, [papers[2].key]: { score: [74, 30, 22, 22] } })} />);
    const side = screen.getByRole("complementary", { name: "Your progress" });
    expect(side.textContent).toMatch(/2 of 8 taken/);
    expect(side.textContent).toMatch(/Best score 74 \/ 100/);
    expect(side.textContent).toMatch(/Grammar40 questions.*Vocabulary30 questions.*Reading30 questions/);
  });

  it("a scholarship folder does the same, with no best score before the first test", () => {
    const tests = [1, 2].map((n) => ({ id: `s-0${n}`, title: `Scholarship test ${n}`, year: 2026 }));
    const { unmount } = render(<ScholarshipSet tests={tests} store={memoryStore()} />);
    expect(screen.getByRole("complementary", { name: "Your progress" }).textContent).toMatch(/0 of 2 taken/);
    expect(screen.queryByText(/Best score/)).toBeNull();
    unmount();
    render(<ScholarshipSet tests={tests} store={memoryStore({ [scholarshipKey("s-02")]: { submitted: true, best: 41, attempts: 1 } })} />);
    expect(screen.getByRole("complementary", { name: "Your progress" }).textContent).toMatch(/1 of 2 taken.*Best score 41 \/ 50/);
  });
});
