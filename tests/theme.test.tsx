import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_KEY } from "@/lib/theme";

/** A device that prefers dark or light; `change` is what happens when the device switches by itself. */
function device({ dark = false, calm = false } = {}) {
  const state = { dark, listeners: new Set<() => void>() };
  vi.stubGlobal("matchMedia", (q: string) => ({
    get matches() { return q.includes("reduced-motion") ? calm : state.dark; },
    addEventListener: (_: string, f: () => void) => state.listeners.add(f),
    removeEventListener: (_: string, f: () => void) => state.listeners.delete(f),
  }));
  return { change(next: boolean) { state.dark = next; state.listeners.forEach((f) => f()); } };
}
const root = document.documentElement;

beforeEach(() => { root.removeAttribute("data-theme"); localStorage.clear(); });
afterEach(() => { vi.unstubAllGlobals(); Reflect.deleteProperty(document, "startViewTransition"); document.head.innerHTML = ""; });

describe("theme switch", () => {
  it("switches between light and dark and remembers the choice", () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: /dark mode/i }));
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: /light mode/i }));
    expect(root.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });

  it("follows the device while it is open, until the learner chooses", () => {
    const d = device({ dark: false });
    render(<ThemeToggle />);
    act(() => d.change(true));
    fireEvent.click(screen.getByRole("button", { name: /light mode/i }));
    expect(root.dataset.theme).toBe("light");
    act(() => d.change(false));
    act(() => d.change(true));
    expect(screen.getByRole("button", { name: /dark mode/i })).toBeInTheDocument();
  });

  it("follows a choice made in another tab", () => {
    render(<ThemeToggle />);
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: THEME_KEY, newValue: "dark" })); });
    expect(root.dataset.theme).toBe("dark");
    expect(screen.getByRole("button", { name: /light mode/i })).toBeInTheDocument();
  });

  it("gives the phone's browser bar the colour of the header", () => {
    document.head.innerHTML = '<style>:root{--sheet:#FFFDF8} :root[data-theme="dark"]{--sheet:#1B212C}</style><meta name="theme-color" content="#000000">';
    render(<ThemeToggle />);
    const bar = () => document.querySelector('meta[name="theme-color"]')!.getAttribute("content");
    expect(bar()).toBe("#FFFDF8");
    fireEvent.click(screen.getByRole("button"));
    expect(bar()).toBe("#1B212C");
  });

  it("opens the new colours with an animation, but not for people who ask for less movement", () => {
    const start = vi.fn((update: () => void) => { update(); return { ready: Promise.resolve(), finished: Promise.resolve() }; });
    Object.assign(document, { startViewTransition: start });
    device({ calm: true });
    const calm = render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button"));
    expect(root.dataset.theme).toBe("dark");
    expect(start).not.toHaveBeenCalled();
    calm.unmount();
    device({ calm: false });
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button"));
    expect(root.dataset.theme).toBe("light");
    expect(start).toHaveBeenCalledTimes(1);
  });
});
