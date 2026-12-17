// "What you will be able to do" (a checklist, as on a course page) and the study plan with its weekly rows.
import type { Module } from "@/lib/progress/course";
import { courseOutline } from "@/lib/outline";
import { Icon } from "@/components/Icon";
import styles from "./outline.module.css";

export function CourseOutline({ levelId, outcomes, modules }: { levelId: string; outcomes?: string[]; modules: Module[] }) {
  const o = courseOutline(modules);
  if (!o.lessons) return null;
  return (
    <>
      {!!outcomes?.length && (
        <section className={styles.learn} aria-labelledby="can-do">
          <h2 id="can-do">What you will be able to do</h2>
          <ul className={styles.can}>{outcomes.map((x) => <li key={x}><Icon name="check" size={16} /><span>{x}</span></li>)}</ul>
        </section>
      )}
      <details className={styles.outline}>
        <summary>About this course · {o.lessons} lessons · about {o.hours} hours</summary>
        <h3 className={styles.h}>Study plan</h3>
        <p className={styles.time}>{o.lessons} lessons, about {o.hours} hours. At 45 minutes a day, 5 days a week, you finish {levelId} in about <b>{o.weeks} weeks</b> – then take the {levelId} exam.</p>
        <ol className={styles.weeks}>
          {o.plan.map((r) => (
            <li key={r.week}><span>Week {r.week}</span><span>{r.from === r.to ? `Module ${r.from}` : `Modules ${r.from}–${r.to}`}</span></li>
          ))}
          <li className={styles.exam}><span>After week {o.weeks}</span><span>{levelId} exam</span></li>
        </ol>
      </details>
    </>
  );
}
