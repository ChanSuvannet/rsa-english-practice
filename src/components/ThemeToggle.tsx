"use client";
// Light / dark switch. Until the student chooses, the system setting is used; the choice is
// remembered, and a small script in the page head applies it before the first paint (no flash).
import { useEffect, useState } from "react";

export const THEME_KEY = "rsa-theme";
type Theme = "light" | "dark";

/** Inline script for <head>: apply a saved theme before the page is painted. */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const current = (): Theme => {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme is only known in the browser
  useEffect(() => setTheme(current()), []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const flip = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* storage blocked: still switch for this visit */ }
    setTheme(next);
  };
  return (
    <button type="button" onClick={flip} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      style={{ background: "none", border: "1px solid var(--line)", borderRadius: 999, width: 36, height: 36, cursor: "pointer", fontSize: "1rem", color: "var(--ink)" }}>
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
