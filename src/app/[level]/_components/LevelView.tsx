"use client";
import Link from "next/link";
import type { LevelInfo } from "@/types/content";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { examStatus, isUnitDone, levelProgress, type UnitKind } from "@/lib/progress/course";
import { vocabKey, grammarKey, readingKey, type UnitRecord } from "@/lib/progress/keys";
import { ProgressBar } from "@/components/ProgressBar";
import { LockNotice } from "./LockNotice";
import styles from "./level.module.css";

export function LevelView({ summary, levels, store: injected }: { summary: LevelSummary; levels: LevelInfo[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const { info } = summary;
  const slug = info.slug;
  const p = store ? levelProgress(store, summary.units) : null;
  const ex = store ? examStatus(store, slug) : null;

  const status = (kind: UnitKind, id: string, key: string) => {
    if (!store) return "";
    const r = store.get<UnitRecord>(key);
    if (isUnitDone(store, kind, slug, id)) return `✓ ${r?.best ?? ""}`.trim();
    if (r?.answers && Object.keys(r.answers).length) return `${Object.keys(r.answers).length} answered`;
    return "";
  };
  const row = (kind: UnitKind, id: string, title: string, href: string, key: string, n: number) => {
    const st = status(kind, id, key);
    return (
      <Link key={href} href={href} className={`${styles.row} ${st.startsWith("✓") ? styles.done : ""}`}>
        <span className={styles.no}>{st.startsWith("✓") ? "✓" : n}</span>
        <span className={styles.tt}>{title}</span>
        <span className={styles.st}>{st}</span>
      </Link>
    );
  };

  return (
    <>
      <LockNotice level={info} levels={levels} store={store ?? undefined} />
      {p && <div className={styles.total}><ProgressBar done={p.done} total={p.total} label={`${info.id} progress`} /> <b>{p.done} / {p.total} units done</b></div>}
      <div className={styles.cols}>
        <section>
          <h2>Vocabulary</h2>
          <p className={styles.hint}>Sets of 20 words. Done = 7/10 or more in the set quiz.</p>
          {summary.sets.length === 0 && <p className={styles.soon}>Coming soon</p>}
          {summary.sets.map((s) =>
            s.complete ? row("vocab", String(s.n), `Word set ${s.n}`, `/${slug}/vocabulary/${s.n}`, vocabKey(slug, s.n), s.n) : (
              <div key={s.n} className={`${styles.row} ${styles.soonRow}`}>
                <span className={styles.no}>{s.n}</span><span className={styles.tt}>Word set {s.n}</span><span className={styles.st}>Coming soon ({s.count ?? 0}/20 words)</span>
              </div>
            ))}
        </section>
        <section>
          <h2>Grammar</h2>
          <p className={styles.hint}>Rule, exam trap and 20 practice questions.</p>
          {summary.topics.length === 0 && <p className={styles.soon}>Coming soon</p>}
          {summary.topics.map((t, i) => row("grammar", t.id, t.title, `/${slug}/grammar/${t.id}`, grammarKey(slug, t.id), i + 1))}
        </section>
        <section>
          <h2>Reading</h2>
          <p className={styles.hint}>One reading skill per passage.</p>
          {summary.passages.length === 0 && <p className={styles.soon}>Coming soon</p>}
          {summary.passages.map((x, i) => row("reading", x.id, `${x.skill ? `${x.skill}: ` : ""}${x.title}`, `/${slug}/reading/${x.id}`, readingKey(slug, x.id), i + 1))}
        </section>
      </div>
      <div className={styles.examCard}>
        <div>
          <h2>{info.id} level exam</h2>
          <p>150 questions (60 Grammar · 45 Vocabulary · 45 Reading), about 135 minutes. Pass with 70% to open the next level.</p>
          {!info.examReady && <p className={styles.preview}>Preview – not counted: the exam question bank is still being written, so a result will not open the next level yet.</p>}
          {ex && <p><b>{ex.passed ? "Passed ✓" : ex.inProgress ? "In progress" : ex.taken ? `Best score: ${ex.best}` : "Not taken yet"}</b></p>}
        </div>
        <Link className="btn primary" href={`/${slug}/exam`}>{ex?.inProgress ? "Continue the exam →" : "Go to the exam →"}</Link>
      </div>
    </>
  );
}
