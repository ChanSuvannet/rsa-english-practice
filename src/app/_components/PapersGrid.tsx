"use client";
import Link from "next/link";
import type { Paper, PaperGroup } from "@/lib/papers";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import styles from "./home.module.css";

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
          <Link key={g.slug} href={`/practice/${g.slug}`} className={`${styles.folder} ${g.slug === "past-papers" ? styles.folderReal : ""}`}>
            <span className={styles.folderIco} aria-hidden="true">{g.slug === "past-papers" ? "★" : "📁"}</span>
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
