"use client";
import Link from "next/link";
import type { Paper, PaperGroup } from "@/lib/papers";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import styles from "./home.module.css";
import { Icon } from "@/components/Icon";

type PaperRecord = { score?: [number, number, number, number]; answers?: Record<string, number> };

function status(store: ProgressStore | null, key: string): { text: string; done: boolean } {
  const s = store?.get<PaperRecord>(key);
  if (s?.score) return { text: `Score ${s.score[0]}/100 · G ${s.score[1]} · V ${s.score[2]} · R ${s.score[3]}`, done: true };
  const n = s?.answers ? Object.keys(s.answers).length : 0;
  return { text: n ? `In progress: ${n}/100 answered` : "Not taken yet", done: false };
}

export function PapersGrid({ papers, store: injected }: { papers: Paper[]; store?: ProgressStore }) {
  const store = useStore(injected);
  return (
    <div className={styles.papers}>
      {papers.map((p) => {
        const st = status(store, p.key);
        return (
          <a key={p.file} className={`${styles.paper} ${st.done ? styles.paperDone : ""} ${p.real ? styles.real : ""}`} href={p.href} data-key={p.key}>
            <span className={styles.pd}>{p.label}</span>
            <span className={styles.pt}>{p.title}</span>
            <span className={styles.pl}>{p.level}</span>
            <span className={styles.ps}>{st.text}</span>
          </a>
        );
      })}
    </div>
  );
}

/** One folder card per year (and one for the real past papers), linking to its own page. */
export function PaperFolders({ groups, store: injected }: { groups: PaperGroup[]; store?: ProgressStore }) {
  const store = useStore(injected);
  return (
    <div className={styles.folders}>
      {groups.map((g) => {
        const taken = store ? g.papers.filter((p) => status(store, p.key).done).length : 0;
        return (
          <Link key={g.slug} href={`/practice/${g.slug}`} className={`${styles.folder} lift ${g.slug === "past-papers" ? styles.folderReal : ""}`}>
            <span className={styles.folderKind}><span className={styles.folderIco}><Icon name={g.slug === "past-papers" ? "star" : "folder"} size={16} /></span>{g.slug === "past-papers" ? "Real exam" : "Practice set"}</span>
            <span className={styles.folderTitle}>{g.title}</span>
            <span className={styles.folderNote}>{g.note}</span>
            <span className={styles.folderFoot}>
              <span>{g.papers.length} paper{g.papers.length === 1 ? "" : "s"}</span>
              <span>{taken} taken</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Papers of one folder as a road: each paper is a stop; taken papers show their score, the next one glows. */
export function PaperRoad({ papers, store: injected }: { papers: Paper[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const next = store ? papers.find((p) => !status(store, p.key).done) : papers[0];
  return (
    <ol className={styles.road}>
      {papers.map((p, i) => {
        const st = status(store, p.key);
        const isNext = next?.key === p.key;
        return (
          <li key={p.file} className={`${styles.roadStop} ${st.done ? styles.roadDone : ""} ${isNext ? styles.roadNext : ""}`}>
            <span className={styles.roadNode} aria-hidden="true">{st.done ? "✓" : i + 1}</span>
            <a className={styles.roadCard} href={p.href} data-key={p.key}>
              <span className={styles.roadTop}><b>{p.label}</b>{isNext && !st.done && <em>Next</em>}</span>
              {!/^Practice paper \d+$/i.test(p.title) && <span className={styles.roadTitle}>{p.title}</span>}
              <span className={styles.roadMeta}>{p.level} · 100 questions · 90 min</span>
              <span className={styles.roadStatus}>{st.text}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
