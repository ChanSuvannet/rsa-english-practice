import styles from "./ProgressRing.module.css";

/** A round progress indicator showing a percentage. */
export function ProgressRing({ pct, size = 4.2, label }: { pct: number; size?: number; label: string }) {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <span className={styles.ring} style={{ ["--p" as string]: p, ["--s" as string]: `${size}rem` }} role="img" aria-label={`${label}: ${p}%`}>
      <span className={styles.in}>{p}%</span>
    </span>
  );
}
