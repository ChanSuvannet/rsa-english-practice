// Shared server-rendered parts of a unit page (no browser code).
import Link from "next/link";
import type { Gloss, LevelInfo } from "@/types/content";
import { Html } from "@/components/Html";
import styles from "./unit.module.css";

export function UnitHeader({ level, track, title, goal, goalKm }: { level: LevelInfo; track: string; title: string; goal?: string; goalKm?: string }) {
  return (
    <>
      <p className={styles.crumb}><Link href={`/${level.slug}`}>← {level.id} {level.name}</Link> · {track}</p>
      <div className={styles.chips}><span className="chip dark">{level.id}</span><span className="chip">{track}</span></div>
      <h1 className={styles.h1}>{title}</h1>
      {goal && (
        <div className={styles.goal}>
          <span aria-hidden="true">🎯</span>
          <div><p><b>Goal:</b> {goal}</p>{goalKm && <p lang="km">{goalKm}</p>}</div>
        </div>
      )}
    </>
  );
}

export function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className={styles.section}>
      <h2><span className={styles.num}>{n}</span>{title}</h2>
      {children}
    </section>
  );
}

export function LearnBlock({ learn, learnKm, examples }: { learn: string; learnKm?: string; examples: [string, string][] }) {
  return (
    <div className="card">
      <Html html={learn} />
      {learnKm && (
        <details className={styles.km}>
          <summary>ពន្យល់ជាភាសាខ្មែរ · Khmer note</summary>
          <div lang="km"><Html html={learnKm} inline /></div>
        </details>
      )}
      {examples.length > 0 && (
        <div className={styles.ex}>
          {examples.map(([s, note], i) => (
            <div key={i} className={styles.exRow}><Html html={s} inline /><span>{note}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Trap({ html }: { html: string }) {
  return <div className={styles.trap}><Html html={html} /></div>;
}

export function Glossary({ words, open = false }: { words: Gloss[]; open?: boolean }) {
  return (
    <details className={styles.gloss} open={open}>
      <summary>{words.length} words with Khmer meaning</summary>
      <table>
        <thead><tr><th>Word</th><th>Meaning</th><th>Khmer</th></tr></thead>
        <tbody>{words.map(([w, m, km]) => <tr key={w}><td><b>{w}</b></td><td>{m}</td><td lang="km">{km}</td></tr>)}</tbody>
      </table>
    </details>
  );
}

export function Passage({ html }: { html: string }) {
  return <Html className={styles.passage} html={html} />;
}
