// The header menu: all places reachable on a phone, and it closes the way people expect.
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { SiteNav } from "@/components/SiteNav";
import { HideName } from "@/app/account/_components/HideName";
import { memoryStore } from "@/lib/progress/store";
import { LEADERBOARD_KEY } from "@/lib/leaders";

describe("SiteNav", () => {
  it("opens a menu with every part of the site and closes with Escape, the backdrop or a link", () => {
    render(<SiteNav />);
    const button = screen.getByRole("button", { name: /open the menu/i });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Menu" })).toBeNull();

    fireEvent.click(button);
    const menu = screen.getByRole("navigation", { name: "Menu" });
    const hrefs = within(menu).getAllByRole("link").map((a) => a.getAttribute("href"));
    for (const h of ["/b1", "/b2", "/c1", "/c2", "/#papers", "/#scholarship", "/toefl-ielts", "/leaders", "/review", "/placement", "/#desk"]) expect(hrefs).toContain(h);
    expect(screen.getByRole("button", { name: /close the menu/i })).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Menu" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /open the menu/i }));
    fireEvent.click(screen.getByTestId("menu-backdrop"));
    expect(screen.queryByRole("navigation", { name: "Menu" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /open the menu/i }));
    fireEvent.click(within(screen.getByRole("navigation", { name: "Menu" })).getByRole("link", { name: /top learners/i }));
    expect(screen.queryByRole("navigation", { name: "Menu" })).toBeNull();
  });
});

describe("hide my name from the Top 10", () => {
  it("saves the choice with the learner's progress", () => {
    const store = memoryStore();
    render(<HideName store={store} />);
    const box = screen.getByRole("checkbox", { name: /show my name in the top 10/i });
    expect(box).toBeChecked();
    fireEvent.click(box);
    expect(store.get(LEADERBOARD_KEY)).toEqual({ hide: true });
    fireEvent.click(box);
    expect(store.get(LEADERBOARD_KEY)).toEqual({ hide: false });
  });
});
