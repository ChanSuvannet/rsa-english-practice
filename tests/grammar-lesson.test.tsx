import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LessonTeach, LessonCheck } from "@/app/[level]/_components/GrammarLesson";
import type { GrammarLesson } from "@/types/content";

const lesson: GrammarLesson = {
  idea: "Use the <b>present perfect</b> when the past matters now.",
  uses: [["Experience", "Sophea <b>has worked</b> in two ministries."], ["Result now", "The director <b>has signed</b> the letter."]],
  signals: ["since", "for", "already"],
  compare: '<table class="compare"><thead><tr><th></th><th>Present perfect</th><th>Past simple</th></tr></thead><tbody><tr><td>Time</td><td>up to now</td><td>finished</td></tr></tbody></table>',
  mistakes: [["I have finished it yesterday.", "I finished it yesterday.", "yesterday is finished time"]],
  steps: ["Find the time word.", "Check the form."],
  remember: ["Finished time → past simple.", "has/have + V3."],
};

describe("grammar lesson parts", () => {
  it("teaches the big idea, the form, the uses, signal words and a comparison", () => {
    render(<LessonTeach lesson={lesson} form='<table class="form"><tbody><tr><td>I/you/we/they</td><td>have + V3</td></tr></tbody></table>' learnKm="ពន្យល់" />);
    expect(screen.getByRole("region", { name: "The big idea" })).toHaveTextContent("present perfect");
    expect(screen.getByRole("region", { name: "How to make it" })).toHaveTextContent("have + V3");
    const uses = screen.getByRole("region", { name: "When to use it" });
    expect(within(uses).getAllByRole("listitem")).toHaveLength(2);
    expect(uses).toHaveTextContent("Sophea has worked in two ministries.");
    expect(within(screen.getByRole("region", { name: "Signal words" })).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["since", "for", "already"]);
    expect(screen.getByRole("region", { name: "Compare" })).toHaveTextContent("Past simple");
    expect(screen.getByText("ពន្យល់")).toBeInTheDocument();
  });

  it("shows common mistakes as wrong → right with the reason, exam steps and a summary", () => {
    render(<LessonCheck lesson={lesson} trap='<p><b class="t">Trap:</b> "for" with a date</p>' />);
    expect(screen.getByRole("region", { name: "Exam traps" })).toHaveTextContent('"for" with a date');
    const m = screen.getByRole("region", { name: "Common mistakes" });
    expect(m).toHaveTextContent("I have finished it yesterday.");
    expect(m).toHaveTextContent("I finished it yesterday.");
    expect(m).toHaveTextContent("yesterday is finished time");
    expect(within(screen.getByRole("region", { name: "How to answer exam questions" })).getAllByRole("listitem")).toHaveLength(2);
    expect(within(screen.getByRole("region", { name: "Remember" })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("leaves out optional parts that a lesson does not have", () => {
    render(<LessonTeach lesson={{ ...lesson, signals: [], compare: undefined }} form="<p>x</p>" />);
    expect(screen.queryByRole("region", { name: "Signal words" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Compare" })).toBeNull();
  });
});
