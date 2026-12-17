import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { TryQuestion, type SampleQuestion } from "@/app/_components/TryQuestion";
import { HomeRoad } from "@/app/_components/HomeRoad";

const qs: SampleQuestion[] = [
  { q: "She ______ here since 2020.", options: ["works", "has worked", "worked", "working"], answer: 1, why: "Since + a point in time needs the present perfect.", topic: "Present perfect", href: "/b1/grammar/present-perfect" },
  { q: "The meeting starts ______ 8 a.m.", options: ["in", "on", "at", "by"], answer: 2, why: "Clock times take at.", topic: "Prepositions", href: "/b1/grammar/prepositions" },
];

describe("Try a real question (home hero)", () => {
  it("marks a wrong answer, names the right one, explains, then moves on", () => {
    render(<TryQuestion questions={qs} />);
    const answers = screen.getByRole("group", { name: "Answers" });
    fireEvent.click(within(answers).getByRole("button", { name: /works$/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Not quite – the answer is B.");
    expect(screen.getByRole("status")).toHaveTextContent("Since + a point in time");
    fireEvent.click(screen.getByRole("button", { name: "Next question →" }));
    expect(screen.getByText("The meeting starts ______ 8 a.m.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("counts a right answer", () => {
    render(<TryQuestion questions={qs} />);
    fireEvent.click(screen.getByRole("button", { name: /has worked/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Correct! +10 XP");
    expect(screen.getByText(/1 right/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open this lesson" })).toHaveAttribute("href", "/b1/grammar/present-perfect");
  });
});

describe("Your road (home)", () => {
  it("pins the learner's level and labels every stop", () => {
    render(<HomeRoad stops={[
      { slug: "b1", id: "B1", name: "Intermediate", lessons: 105, status: "done", pct: 100 },
      { slug: "b2", id: "B2", name: "Upper-intermediate", lessons: 105, status: "now", pct: 12 },
      { slug: "c1", id: "C1", name: "Advanced", lessons: 105, status: "locked", pct: 0 },
      { slug: "c2", id: "C2", name: "Proficient", lessons: 0, status: "soon", pct: 0 },
    ]} />);
    expect(screen.getByText("You are here")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "B1 Intermediate: Passed ✓" })).toHaveAttribute("href", "/b1");
    expect(screen.getByRole("link", { name: "B2 Upper-intermediate: You are here" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "C1 Advanced: Locked" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /RSA exam/ })).toHaveAttribute("href", "#papers");
  });
});
