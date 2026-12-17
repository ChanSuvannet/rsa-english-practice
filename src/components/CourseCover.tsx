// The cover art of a level course: the level's colour, quiet arcs and dots, and the level code.
// Drawn in CSS/SVG (no images), so it is sharp, light and works in both themes.
import { Icon } from "@/components/Icon";
import styles from "./CourseCover.module.css";

export function CourseCover({ code, kicker, locked = false, size = "card" }: { code: string; kicker: string; locked?: boolean; size?: "card" | "panel" }) {
  return (
    <div className={`${styles.cover} ${size === "panel" ? styles.panel : ""} ${locked ? styles.locked : ""}`} aria-hidden="true">
      <svg className={styles.art} viewBox="0 0 320 180" preserveAspectRatio="xMaxYMax slice">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="300" cy="190" r="60" />
          <circle cx="300" cy="190" r="95" />
          <circle cx="300" cy="190" r="130" />
          <circle cx="300" cy="190" r="165" />
        </g>
        <g fill="currentColor">
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={176 + (i % 6) * 14} cy={22 + Math.floor(i / 6) * 14} r="1.8" />)}
        </g>
      </svg>
      <span className={styles.kicker}>{kicker}</span>
      <span className={styles.code}>{code}</span>
      {locked && <span className={styles.lock}><Icon name="lock" size={14} /> Locked</span>}
    </div>
  );
}
