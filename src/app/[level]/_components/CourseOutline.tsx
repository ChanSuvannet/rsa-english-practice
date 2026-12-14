// "About this course": what the learner will be able to do, the time it takes and a weekly plan.
import type { Module } from "@/lib/progress/course";
import { courseOutline } from "@/lib/outline";
import styles from "./outline.module.css";

export function CourseOutline({ levelId, outcomes, modules }: { levelId: string; outcomes?: string[]; modules: Module[] }) {
  const o = courseOutline(modules);
  if (!o.lessons) return null;
  return (
    <details className={styles.outline} open>
      <summary>About this course · {o.lessons} lessons · about {o.hours} hours</summary>
      <div className={styles.grid}>
        {!!outcomes?.length && (
          <section aria-labelledby="can-do">
            <h3 id="can-do" className={styles.h}>What you will be able to do</h3>
            <ul className={styles.can}>{outcomes.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        <section aria-labelledby="plan">
          <h3 id="plan" className={styles.h}>Study plan</h3>
          <p className={styles.time}>{o.lessons} lessons, about {o.hours} hours. At 45 minutes a day, 5 days a week, you finish {levelId} in about <b>{o.weeks} weeks</b> – then take the {levelId} exam.</p>
          <ol className={styles.weeks}>
            {o.plan.map((r) => (
              <li key={r.week}><span>Week {r.week}</span><span>{r.from === r.to ? `Module ${r.from}` : `Modules ${r.from}–${r.to}`}</span></li>
            ))}
            <li className={styles.exam}><span>After week {o.weeks}</span><span>{levelId} exam</span></li>
          </ol>
        </section>
      </div>
    </details>
  );
}
