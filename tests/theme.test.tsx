import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeToggle, THEME_KEY } from "@/components/ThemeToggle";

describe("theme switch", () => {
  it("switches between light and dark and remembers the choice", () => {
    document.documentElement.removeAttribute("data-theme");
    render(<ThemeToggle />);
    const btn = screen.getByRole("button", { name: /dark mode/i });
    fireEvent.click(btn);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: /light mode/i }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });
});
