// The winners' podium: gold in the middle, free places that invite learners, and the next goal.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Leaderboard } from "@/components/Leaderboard";

const person = (rank: number, name: string, xp: number, x = {}) => ({ rank, name, profile: `p${rank}`, xp, title: "Dedicated Learner", ...x });
const show = (xp: unknown[], me?: unknown, limit?: number) => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ enabled: true, xp, exams: [], certificates: [], ...(me ? { me } : {}) }) })));
  render(<Leaderboard limit={limit} />);
};
const five = [person(1, "Ana A", 900), person(2, "Bo B", 700), person(3, "Chan C", 500), person(4, "Dara D", 450, { me: true }), person(5, "Eng E", 100)];

describe("podium", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("puts places 1 to 3 on the podium in reading order and the others in a list", async () => {
    show(five);
    const xp = await screen.findByRole("region", { name: /most xp/i });
    const podium = within(xp).getByRole("list", { name: /podium/i });
    expect(within(podium).getAllByRole("link").map((a) => a.textContent)).toEqual(["Ana A", "Bo B", "Chan C"]);
    expect(within(podium).getByText(/gold, place/i)).toBeInTheDocument();
    expect(within(within(xp).getByRole("list", { name: /places 4 to 10/i })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows only the podium when three places are asked for", async () => {
    show(five, undefined, 3);
    const xp = await screen.findByRole("region", { name: /most xp/i });
    expect(within(xp).queryByText("Dara D")).toBeNull();
  });

  it("keeps free places visible and tells learners how to win one", async () => {
    show([person(1, "Ana A", 900)]);
    const xp = await screen.findByRole("region", { name: /most xp/i });
    expect(within(xp).getAllByRole("listitem")).toHaveLength(1);
    expect(within(xp).getByText(/2 places are free/i)).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: /certificates/i })).getByRole("link", { name: /take a level exam/i })).toHaveAttribute("href", "/b1/exam");
  });

  it("tells me what I need for the next place, or that I lead", async () => {
    show(five, { hidden: false, xp: 4, exams: null, certificates: null });
    expect(await screen.findByText(/51 XP more and you pass Chan C/)).toBeInTheDocument();
  });
  it("congratulates the leader", async () => {
    show([person(1, "Ana A", 900, { me: true }), person(2, "Bo B", 700)], { hidden: false, xp: 1, exams: null, certificates: null });
    expect(await screen.findByText(/you lead the XP list by 200 XP/i)).toBeInTheDocument();
  });
});
