"use client";
// Light / dark switch: the moon turns into the sun. Until the student chooses, the device's setting is used; the
// choice is remembered, and a small script in the page head applies it before the first paint (no flash).
// The picture follows the CSS (--moon in globals.css), so it is right even before this code runs.
import { useSyncExternalStore, type MouseEvent } from "react";
import { chooseTheme, currentTheme, watchTheme } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => "light" as const);
  const next = theme === "dark" ? "light" : "dark";
  const flip = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    chooseTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };
  return (
    <button type="button" className={styles.btn} onClick={flip} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <svg className={styles.pic} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <mask id="theme-bite"><rect width="24" height="24" fill="#fff" /><circle className={styles.bite} cx="14.4" cy="9.8" r="4.2" fill="#000" /></mask>
        <circle className={styles.disc} cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-bite)" />
        <g className={styles.rays} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </g>
      </svg>
    </button>
  );
}
