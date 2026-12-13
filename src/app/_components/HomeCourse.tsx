"use client";
import Link from "next/link";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { examStatus, isLevelOpen, levelProgress, nextUnit } from "@/lib/progress/course";
import { ProgressBar } from "@/components/ProgressBar";
import styles from "./home.module.css";

const TRACK = { vocab: "Word sets", grammar: "Grammar", reading: "Reading" } as const;

export function HomeCourse({ levels, store: injected }: { levels: LevelSummary[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const infos = levels.map((l) => l.info);
  const open = (slug: string) => (store ? isLevelOpen(store, infos, slug) : slug === infos[0]?.slug);
  // Continue: next unfinished unit in the highest open level that still has one
  const candidates = [...levels].filter((l) => open(l.info.slug)).reverse();
  let cont: { level: LevelSummary; unit: NonNullable<ReturnType<typeof nextUnit>> } | null = null;
  for (const l of candidates) {
    const u = store ? nextUnit(store, l.units) : l.units[0] ?? null;
    if (u) { cont = { level: l, unit: u }; break; }
  }
  const started = !!store && levels.some((l) => levelProgress(store, l.units).done > 0);
  const kind = cont ? { vocab: "Vocabulary", grammar: "Grammar", reading: "Reading" }[cont.unit.kind] : "";

  return (
    <>
      <div className={styles.go}>
        <div className={styles.goTxt}>
          <div className={styles.goLab}>{cont ? (started ? "Continue where you left off" : "Start the course") : "All available units done"}</div>
          <div className={styles.goWhat}>
            {cont ? `${cont.level.info.id} · ${kind} – ${cont.unit.title}` : "Great work! Take a level exam or a full practice paper while new units are added."}
          </div>
        </div>
        {cont ? (
          <Link className={styles.goBtn} href={cont.unit.href}>{started ? "Continue →" : "Start →"}</Link>
        ) : (
          <a className={styles.goBtn} href="#papers">Practice papers →</a>
        )}
      </div>

      <h2 id="course" className={styles.h2}>Course · B1 → C2</h2>
      <p className={styles.sub}>
        Each level teaches its words, grammar and reading skills, then ends with a level exam. Pass it with 70% to open the next level –
        or take any exam early to skip ahead.
      </p>
      <div className={styles.levels}>
        {levels.map((l) => {
          const isOpen = open(l.info.slug);
          const p = store ? levelProgress(store, l.units) : { vocab: [0, l.units.filter((u) => u.kind === "vocab").length], grammar: [0, l.topics.length], reading: [0, l.passages.length], done: 0, total: l.units.length };
          const ex = store ? examStatus(store, l.info.slug) : { taken: false, best: 0, passed: false, inProgress: false };
          const empty = l.units.length === 0;
          return (
            <Link key={l.info.slug} href={`/${l.info.slug}`} className={`${styles.level} ${isOpen ? "" : styles.locked}`}>
              <div className={styles.lvHead}>
                <span className={styles.badge}>{l.info.id}</span>
                <span className={styles.lvName}>{l.info.name}</span>
                <span className={styles.lvState}>{ex.passed ? "Passed ✓" : isOpen ? "" : "🔒 Locked"}</span>
              </div>
              {empty ? (
                <p className={styles.soon}>Coming soon</p>
              ) : (
                <ul className={styles.tracks}>
                  {(["vocab", "grammar", "reading"] as const).map((k) => (
                    <li key={k}>
                      <span>{TRACK[k]}</span>
                      <ProgressBar done={p[k][0]} total={p[k][1]} label={`${l.info.id} ${TRACK[k]}`} />
                      <b>{p[k][0]}/{p[k][1]}</b>
                    </li>
                  ))}
                </ul>
              )}
              <p className={styles.exam}>
                Level exam: {ex.passed ? "passed ✓" : ex.taken ? `best ${ex.best}` : ex.inProgress ? "in progress" : "not taken"}
                {!l.info.examReady && !empty ? " · preview" : ""}
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
