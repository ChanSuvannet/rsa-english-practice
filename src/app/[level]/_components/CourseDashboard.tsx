"use client";
// The course page of a level: header with progress and Continue, the syllabus of modules, the exam.
import Link from "next/link";
import type { LevelInfo } from "@/types/content";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { buildModules, examStatus, isUnitDone, levelProgress, nextUnit, type UnitRef } from "@/lib/progress/course";
import type { UnitRecord } from "@/lib/progress/keys";
import { ProgressBar } from "@/components/ProgressBar";
import { ProgressRing } from "@/components/ProgressRing";
import { LockNotice } from "./LockNotice";
import styles from "./dashboard.module.css";

const KIND = { vocab: { icon: "Aa", label: "Words" }, grammar: { icon: "G", label: "Grammar" }, reading: { icon: "R", label: "Reading" } } as const;

export function CourseDashboard({ summary, levels, store: injected }: { summary: LevelSummary; levels: LevelInfo[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const { info } = summary;
  const slug = info.slug;
  const modules = buildModules(slug, summary.sets, summary.topics, summary.passages);
  const units = modules.flatMap((m) => m.units);
  const p = store ? levelProgress(store, units) : { done: 0, total: units.length, vocab: [0, 0], grammar: [0, 0], reading: [0, 0] };
  const next = store ? nextUnit(store, units) : units[0] ?? null;
  const ex = store ? examStatus(store, slug) : null;
  const known = store ? summary.sets.reduce((s, x) => s + (store.get<UnitRecord>(`rsa-${slug}-vocab-${x.n}`)?.known?.length ?? 0), 0) : 0;
  const done = (u: UnitRef) => !!store && isUnitDone(store, u.kind, slug, u.id);
  const status = (u: UnitRef) => {
    if (!store) return "";
    const r = store.get<UnitRecord>(u.key);
    if (done(u)) return r?.best !== undefined ? `✓ ${r.best}` : "✓";
    const a = r?.answers ? Object.keys(r.answers).length : 0;
    return a ? `${a} answered` : "";
  };
  const currentModule = next ? modules.find((m) => m.units.includes(next))?.n : undefined;
  const soon = summary.sets.filter((s) => !s.complete);

  const chipLabel = (u: UnitRef, m: { units: UnitRef[] }) =>
    u.kind === "vocab" ? `Set ${u.id}` : u.kind === "grammar" ? "Grammar" : `Reading ${m.units.filter((x) => x.kind === "reading").indexOf(u) + 1}`;

  return (
    <div className={`lv-${slug}`}>
      <header className={styles.hero}>
        <div className={`wrap ${styles.heroIn}`}>
          <div className={styles.heroText}>
            <Link href="/#course" className={styles.crumb}>← All courses</Link>
            <div className={styles.titleRow}><span className={styles.badge}>{info.id}</span><h1>{info.name}</h1></div>
            <p>Follow the path: learn the words, grammar and reading skills of level {info.id}, one short lesson at a time – then pass the {info.id} exam to open the next level.</p>
            <div className={styles.cta}>
              {next ? <Link className={styles.go} href={next.href}>{p.done ? "Continue learning →" : "Start learning →"}</Link> : units.length ? <span className={styles.allDone}>All lessons done 🎉</span> : null}
              <Link className={styles.ghost} href={`/${slug}/exam`}>{info.id} exam</Link>
            </div>
            {next && <p className={styles.nextUp}>Next up: <b>{next.title}</b> · {KIND[next.kind].label}</p>}
          </div>
          <div className={styles.stats}>
            <ProgressRing pct={p.total ? (p.done / p.total) * 100 : 0} size={6.5} label={`${info.id} complete`} />
            <ul>
              <li><b>{p.done}</b> / {p.total} lessons</li>
              <li><b>{known}</b> words known</li>
              <li><b>{ex?.passed ? "Passed ✓" : ex?.taken ? `${ex.best}` : "–"}</b> exam</li>
            </ul>
          </div>
        </div>
      </header>

      <div className="wrap">
        <LockNotice level={info} levels={levels} store={store ?? undefined} />
        <h2 className={styles.h2}>Your learning path</h2>
        <p className={styles.legend}><span className={styles.k}>Aa</span> words <span className={styles.k}>G</span> grammar <span className={styles.k}>R</span> reading · tap a lesson to open it</p>
        {modules.length === 0 && <p className={styles.soon}>This course is coming soon.</p>}
        <ol className={styles.path}>
          {modules.map((m, i) => {
            const d = m.units.filter(done).length;
            const complete = d === m.units.length;
            const isCurrent = m.n === currentModule;
            return (
              <li key={m.n} className={`${styles.stop} ${i % 2 ? styles.right : styles.left} ${complete ? styles.stopDone : ""} ${isCurrent ? styles.stopNow : ""}`}>
                <span className={styles.node} aria-hidden="true">{complete ? "✓" : m.n}</span>
                <div className={styles.card}>
                  <div className={styles.cardHead}>
                    <span className={styles.modLabel}>Module {m.n}{isCurrent ? " · you are here" : ""}</span>
                    <span className={styles.modCount}>{d}/{m.units.length}</span>
                  </div>
                  <h3 className={styles.modTitle}>{m.title}</h3>
                  <ProgressBar done={d} total={m.units.length} label={`Module ${m.n}`} />
                  <div className={styles.chips}>
                    {m.units.map((u) => {
                      const st = status(u);
                      const isNext = next?.href === u.href;
                      return (
                        <Link key={u.href} href={u.href} title={`${u.title}${st ? ` – ${st}` : ""}`} aria-label={`${u.title} · ${KIND[u.kind].label}${st ? ` · ${st}` : ""}`}
                          className={`${styles.chip} ${styles[u.kind]} ${done(u) ? styles.chipDone : ""} ${isNext ? styles.chipNext : ""}`}>
                          <span className={styles.chipIco}>{done(u) ? "✓" : KIND[u.kind].icon}</span>{chipLabel(u, m)}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
          {modules.length > 0 && (
            <li className={`${styles.stop} ${modules.length % 2 ? styles.right : styles.left} ${styles.finish}`}>
              <span className={styles.node} aria-hidden="true">🏁</span>
              <div className={`${styles.card} ${styles.examCard}`}>
                <span className={styles.modLabel}>Finish line</span>
                <h3 className={styles.modTitle}>{info.id} level exam</h3>
                <p>150 questions (60 Grammar · 45 Vocabulary · 45 Reading), about 135 minutes. Pass with 70% to open the next level.</p>
                {!info.examReady && <p className={styles.preview}>Preview – not counted: the exam question bank is still being written, so a result will not open the next level yet.</p>}
                {ex && <p><b>{ex.passed ? "Passed ✓" : ex.inProgress ? "In progress" : ex.taken ? `Best score: ${ex.best}` : "Not taken yet"}</b></p>}
                <Link className={styles.go} href={`/${slug}/exam`}>{ex?.inProgress ? "Continue the exam →" : "Go to the exam →"}</Link>
              </div>
            </li>
          )}
        </ol>
        {soon.map((s) => (
          <div key={s.n} className={styles.soonRow}><span className={styles.k}>Aa</span><span>Word set {s.n}</span><span>Coming soon ({s.count ?? 0}/20 words)</span></div>
        ))}
      </div>
    </div>
  );
}
