// The light / dark theme: the saved choice, and changing it. This file must stay usable on the server
// (no "use client" line): the page head needs the text of the script. The functions run in the browser only.
// The practice papers do the same in public/paper-look.js.
export const THEME_KEY = "rsa-theme";
export type Theme = "light" | "dark";

/** Inline script for <head>: apply a saved theme before the page is painted. */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const CHANGED = "rsa-theme-changed"; // sent when the theme on this page has changed
const DARK = "(prefers-color-scheme: dark)";
const isTheme = (v: unknown): v is Theme => v === "light" || v === "dark";
const matches = (query: string) => window.matchMedia?.(query).matches ?? false;

/** The theme on the screen: the learner's choice, or the device's setting. */
export function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  return isTheme(chosen) ? chosen : matches(DARK) ? "dark" : "light";
}

/** Gives the phone's browser bar the colour of the header. */
function paintBrowserBar() {
  const colour = getComputedStyle(document.documentElement).getPropertyValue("--sheet").trim();
  if (colour) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", colour));
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  paintBrowserBar();
  window.dispatchEvent(new Event(CHANGED));
}

/** Changes the theme and remembers it. With `from`, the new colours open as a circle from that point. */
export function chooseTheme(theme: Theme, from?: { x: number; y: number }) {
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked: still switch for this visit */ }
  if (!from || !document.startViewTransition || matches("(prefers-reduced-motion: reduce)")) return apply(theme);
  const root = document.documentElement;
  root.style.setProperty("--from-x", `${from.x}px`);
  root.style.setProperty("--from-y", `${from.y}px`);
  root.style.setProperty("--reach", `${Math.ceil(Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y)))}px`);
  root.dataset.switching = "";
  const change = document.startViewTransition(() => apply(theme));
  change.ready.catch(() => { /* the browser skipped the animation: the theme has changed anyway */ });
  change.finished.finally(() => { delete root.dataset.switching; });
}

/** Calls `onChange` after every change: the button, another tab, or the device (until the learner chooses). */
export function watchTheme(onChange: () => void) {
  const device = window.matchMedia?.(DARK);
  const fromDevice = () => { paintBrowserBar(); onChange(); };
  const fromTab = (e: StorageEvent) => { if (e.key === THEME_KEY && isTheme(e.newValue)) apply(e.newValue); };
  paintBrowserBar();
  device?.addEventListener("change", fromDevice);
  window.addEventListener("storage", fromTab);
  window.addEventListener(CHANGED, onChange);
  return () => {
    device?.removeEventListener("change", fromDevice);
    window.removeEventListener("storage", fromTab);
    window.removeEventListener(CHANGED, onChange);
  };
}
