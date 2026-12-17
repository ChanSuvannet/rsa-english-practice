// "Your road to the RSA exam": the four levels and the exam as stops on a winding road. The part of the
// road already travelled is lit, and a pin shows where the learner is. On phones it becomes a vertical path.
import Link from "next/link";
import { Icon } from "@/components/Icon";
import styles from "./road.module.css";

export type RoadStop = { slug: string; id: string; name: string; lessons: number; status: "done" | "now" | "open" | "locked" | "soon"; pct: number };

// Stop positions on the stage, in % (x across, y down). The last one is the RSA exam.
const X = [9, 30, 51, 72, 91];
const Y = [60, 26, 58, 24, 44];

/** A smooth road through the stops (viewBox 1000 × 300), from the left edge to the right edge. */
function roadPath(points: [number, number][], from = 0, to = points.length - 1, edges = true) {
  const p = points.slice(from, to + 1);
  const start: [number, number] = edges && from === 0 ? [-20, p[0][1] + 30] : p[0];
  let d = `M${start[0]},${start[1]}`;
  const all = edges && from === 0 ? [start, ...p] : p;
  for (let k = 1; k < all.length; k++) {
    const [x0, y0] = all[k - 1], [x1, y1] = all[k];
    const dx = (x1 - x0) / 2;
    d += ` C${x0 + dx},${y0} ${x1 - dx},${y1} ${x1},${y1}`;
  }
  if (edges && to === points.length - 1) { const [x, y] = points[points.length - 1]; d += ` C${x + 40},${y} ${1000},${y - 20} ${1030},${y - 20}`; }
  return d;
}

const LABEL = { done: "Passed ✓", now: "You are here", open: "Open", locked: "Locked", soon: "Coming soon" } as const;

export function HomeRoad({ stops }: { stops: RoadStop[] }) {
  const points = [...stops.map((_, i) => [X[i] * 10, Y[i] * 3] as [number, number]), [X[4] * 10, Y[4] * 3] as [number, number]];
  const nowIndex = stops.findIndex((s) => s.status === "now");
  const lit = nowIndex > 0 ? nowIndex : stops.every((s) => s.status === "done") ? stops.length : 0;
  return (
    <section className={styles.road} aria-labelledby="road-title">
      <div className={styles.head}>
        <span className={styles.kicker}>Your road</span>
        <h2 id="road-title">From B1 to the RSA exam</h2>
        <p>Every level ends with an exam. Pass it with 70% and the road opens to the next level – or take any exam early to skip ahead.</p>
      </div>
      <div className={styles.stage}>
        <svg className={styles.svg} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          <path d={roadPath(points)} className={styles.bed} vectorEffect="non-scaling-stroke" />
          {lit > 0 && <path d={roadPath(points, 0, lit)} className={styles.lit} vectorEffect="non-scaling-stroke" />}
          <path d={roadPath(points)} className={styles.lane} vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className={styles.stops}>
          {stops.map((s, i) => (
            <li key={s.slug} className={`lv-${s.slug} ${styles.stop} ${styles[s.status]}`} style={{ left: `${X[i]}%`, top: `${Y[i]}%` }}>
              {s.status === "now" && <span className={styles.pin}>You are here</span>}
              <Link href={`/${s.slug}`} className={styles.badge} aria-label={`${s.id} ${s.name}: ${LABEL[s.status]}`}>
                {s.status === "done" ? <Icon name="check" size={22} /> : s.status === "locked" ? <Icon name="lock" size={18} /> : s.id}
              </Link>
              <span className={styles.label}>
                <b>{s.id} {s.name}</b>
                <small>{s.status === "soon" ? "Coming soon" : `${s.lessons} lessons${s.pct ? ` · ${s.pct}%` : ""}`}</small>
              </span>
            </li>
          ))}
          <li className={`${styles.stop} ${styles.goal}`} style={{ left: `${X[4]}%`, top: `${Y[4]}%` }}>
            <a href="#papers" className={styles.badge} aria-label="RSA exam: practise with the full papers"><Icon name="trophy" size={24} /></a>
            <span className={styles.label}><b>RSA exam</b><small>full practice papers</small></span>
          </li>
        </ol>
      </div>
    </section>
  );
}
