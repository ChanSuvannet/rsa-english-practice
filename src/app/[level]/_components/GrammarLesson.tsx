// The teacher's grammar lesson: Learn step (LessonTeach) and Watch out step (LessonCheck).
import type { GrammarLesson } from "@/types/content";
import { Html } from "@/components/Html";
import styles from "./grammar.module.css";

function Part({ title, tone, children }: { title: string; tone?: "idea" | "warn" | "sum"; children: React.ReactNode }) {
  const id = `gl-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={`${styles.part} ${tone ? styles[tone] : ""}`}>
      <h3 id={id} className={styles.h}>{title}</h3>
      {children}
    </section>
  );
}

export function LessonTeach({ lesson, form, learnKm }: { lesson: GrammarLesson; form: string; learnKm?: string }) {
  return (
    <div className={styles.lesson}>
      <Part title="The big idea" tone="idea"><Html className={styles.idea} html={lesson.idea} /></Part>
      <Part title="How to make it"><Html html={form} /></Part>
      <Part title="When to use it">
        <ol className={styles.uses}>
          {lesson.uses.map(([use, ex], i) => (
            <li key={i}><Html className={styles.useLabel} html={use} /><Html className={styles.useEx} html={ex} /></li>
          ))}
        </ol>
      </Part>
      {!!lesson.signals?.length && (
        <Part title="Signal words">
          <ul className={styles.chips}>{lesson.signals.map((s) => <li key={s}>{s}</li>)}</ul>
        </Part>
      )}
      {lesson.compare && <Part title="Compare"><Html className={styles.compare} html={lesson.compare} /></Part>}
      {learnKm && (
        <details className={styles.km}>
          <summary>ពន្យល់ជាភាសាខ្មែរ · Khmer note</summary>
          <div lang="km"><Html html={learnKm} inline /></div>
        </details>
      )}
    </div>
  );
}

export function LessonCheck({ lesson, trap }: { lesson: GrammarLesson; trap?: string }) {
  return (
    <div className={styles.lesson}>
      <Part title="Common mistakes" tone="warn">
        <ul className={styles.mistakes}>
          {lesson.mistakes.map(([wrong, right, why], i) => (
            <li key={i}>
              <p className={styles.wrong}><span className={styles.no} aria-label="Wrong">✗</span> <Html html={wrong} inline /></p>
              <p className={styles.right}><span className={styles.yes} aria-label="Right">✓</span> <Html html={right} inline /></p>
              <p className={styles.why}><Html html={why} inline /></p>
            </li>
          ))}
        </ul>
      </Part>
      {trap && <Part title="Exam traps" tone="warn"><Html html={trap} /></Part>}
      <Part title="How to answer exam questions">
        <ol className={styles.steps}>{lesson.steps.map((s, i) => <li key={i}><Html html={s} inline /></li>)}</ol>
      </Part>
      <Part title="Remember" tone="sum">
        <ul className={styles.remember}>{lesson.remember.map((s, i) => <li key={i}><Html html={s} inline /></li>)}</ul>
      </Part>
    </div>
  );
}
