// Server-rendered building blocks of lesson steps (no browser code).
import type { Gloss } from "@/types/content";
import { Html } from "@/components/Html";
import { Icon } from "@/components/Icon";
import styles from "./unit.module.css";

export function Goal({ goal, goalKm }: { goal: string; goalKm?: string }) {
  return (
    <div className={styles.goal}>
      <div><p><b>Goal:</b> {goal}</p>{goalKm && <p lang="km">{goalKm}</p>}</div>
    </div>
  );
}

export function LearnBlock({ learn, learnKm }: { learn: string; learnKm?: string }) {
  return (
    <div className={`card ${styles.learn}`}>
      <Html html={learn} />
      {learnKm && (
        <details className={styles.km}>
          <summary>ពន្យល់ជាភាសាខ្មែរ · Khmer note</summary>
          <div lang="km"><Html html={learnKm} inline /></div>
        </details>
      )}
    </div>
  );
}

/** Example cards: a sentence, and under it the note that says what it shows. Both may hold <b> and <i>. */
export function Examples({ examples, title, titleKm }: { examples: [string, string][]; title?: string; titleKm?: string }) {
  return (
    <>
      {title && <h2 className={styles.exTitle}>{title} {titleKm && <span lang="km">{titleKm}</span>}</h2>}
      <ol className={styles.exList}>
        {examples.map(([s, note], i) => (
          <li key={i} className={styles.exCard}>
            <div className={styles.exTop}>
              <span className={styles.exNum} aria-hidden="true">{i + 1}</span>
              <Html className={styles.exSentence} html={s} />
            </div>
            <div className={styles.exNote}><span className={styles.exBulb}><Icon name="bulb" size={18} /></span><Html html={note} inline /></div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Trap({ html }: { html: string }) {
  return <div className={styles.trap}><Html html={html} /></div>;
}

export function Glossary({ words, open = false }: { words: Gloss[]; open?: boolean }) {
  if (!words.length) return null;
  return (
    <details className={styles.gloss} open={open}>
      <summary>Hard words with Khmer meaning ({words.length})</summary>
      <table>
        <thead><tr><th>Word</th><th>Meaning</th><th>Khmer</th></tr></thead>
        <tbody>{words.map(([w, m, km]) => <tr key={w}><td><b>{w}</b></td><td>{m}</td><td lang="km">{km}</td></tr>)}</tbody>
      </table>
    </details>
  );
}

/** Reading: the passage and the questions side by side on wide screens. */
export function ReadingSplit({ passage, words, children }: { passage: string; words: Gloss[]; children: React.ReactNode }) {
  return (
    <div className={styles.split}>
      <div className={styles.splitText}>
        <Html className={styles.passage} html={passage} />
        <Glossary words={words} />
      </div>
      <div className={styles.splitQs}>{children}</div>
    </div>
  );
}

export function Intro({ children }: { children: React.ReactNode }) {
  return <p className={styles.intro}>{children}</p>;
}
