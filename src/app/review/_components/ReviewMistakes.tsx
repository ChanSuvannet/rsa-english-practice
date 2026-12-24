"use client";
// "Review my mistakes": every question the student answered wrong in a lesson, to try again.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { LevelSlug } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { recordAnswer } from "@/lib/progress/xp";
import { findMistakes, markFixed, type Mistake, type ReviewUnit } from "@/lib/review";
import { QuestionCard, LETTERS } from "@/components/QuestionCard";
import { Html } from "@/components/Html";
import { EmptyState } from "@/components/EmptyState";
import styles from "./review.module.css";

type LevelRef = { slug: LevelSlug; id: string; name: string };
type Loader = (slug: LevelSlug) => Promise<ReviewUnit[]>;
const fetchUnits: Loader = (slug) => fetch(`/${slug}/review-data`).then((r) => r.json()).then((d: { units: ReviewUnit[] }) => d.units);
const KIND = { vocab: "Vocabulary", grammar: "Grammar", reading: "Reading" } as const;

export function ReviewMistakes({ levels, load = fetchUnits, store: injected }: { levels: LevelRef[]; load?: Loader; store?: ProgressStore }) {
  const store = useStore(injected);
  const [found, setFound] = useState<{ level: LevelRef; mistakes: Mistake[] }[] | null>(null);

  useEffect(() => {
    if (!store) return;
    let live = true;
    const started = levels.filter((l) => store.keys(`rsa-${l.slug}-`).some((k) => !k.endsWith("-exam")));
    Promise.all(started.map(async (level) => ({ level, mistakes: findMistakes(store, await load(level.slug)) })))
      .then((r) => { if (live) setFound(r.filter((x) => x.mistakes.length)); })
      .catch(() => { if (live) setFound([]); });
    return () => { live = false; };
  }, [store, levels, load]);

  if (!found) return <p className={styles.note}>Loading your mistakes…</p>;
  const all = found.flatMap((f) => f.mistakes);
  if (!all.length) {
    return (
      <EmptyState icon="review" title="No mistakes to review" actions={[["Go to your course", "/#course"], ["Take a practice paper", "/#papers"]]}>
        <p>When you answer a question wrong in a lesson, it comes here. Try it again, and a right answer takes it off the list.</p>
        <p lang="km">សំណួរដែលអ្នកឆ្លើយខុស នឹងមកនៅទីនេះ។</p>
      </EmptyState>
    );
  }

  const count = (k: keyof typeof KIND) => all.filter((m) => m.unit.kind === k).length;
  let n = 0;
  return (
    <>
      <p className={styles.summary}><b>{all.length} mistakes to review</b>{(["grammar", "vocab", "reading"] as const).filter(count).map((k) => <span key={k}> · {count(k)} {KIND[k].toLowerCase()}</span>)}</p>
      {found.map(({ level, mistakes }) => (
        <section key={level.slug} aria-label={`${level.id} mistakes`}>
          <h2 className={styles.h2}>{level.id} {level.name}</h2>
          {groupByUnit(mistakes).map(([unit, ms]) => (
            <div key={unit.key} className={styles.unit}>
              <p className={styles.unitHead}><span className={styles.kind}>{KIND[unit.kind]}</span> <b>{unit.title}</b> <Link href={unit.href}>Open lesson</Link></p>
              {ms.map((m) => <MistakeCard key={m.id} m={m} n={++n} store={store} />)}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

function groupByUnit(ms: Mistake[]): [ReviewUnit, Mistake[]][] {
  const map = new Map<string, [ReviewUnit, Mistake[]]>();
  for (const m of ms) (map.get(m.unit.key) ?? map.set(m.unit.key, [m.unit, []]).get(m.unit.key)!)[1].push(m);
  return [...map.values()];
}

function MistakeCard({ m, n, store }: { m: Mistake; n: number; store: ProgressStore | null }) {
  const [picked, setPicked] = useState<number | undefined>(undefined);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(false);
  const yours = <p className={styles.yours}>{`You answered ${LETTERS[m.chosen]} – ${m.question.options[m.chosen].replace(/[.!?]+$/, "")}.`}</p>;

  if (m.unit.kind === "reading") {
    return (
      <div className={styles.card}>
        {shown ? <QuestionCard n={n} question={m.question} chosen={m.chosen} reveal locked onChoose={() => {}} /> : <p className={styles.q}><span className={styles.n}>{n}.</span> <Html html={m.question.q} inline /></p>}
        {yours}
        <div className={styles.row}>
          <Link className="btn" href={m.unit.href}>Re-read the passage</Link>
          {!shown && <button type="button" className="btn" onClick={() => setShown(true)}>Show the answer</button>}
          {shown && !done && <button type="button" className="btn primary" onClick={() => { if (store) markFixed(store, m); setDone(true); }}>Mark as reviewed</button>}
          {done && <span className={styles.ok}>Reviewed ✓</span>}
        </div>
      </div>
    );
  }

  const choose = (k: number) => {
    setPicked(k);
    if (!store) return;
    recordAnswer(store, k === m.question.answer);
    if (k === m.question.answer) markFixed(store, m);
  };
  return (
    <div className={styles.card}>
      {picked === undefined && <p className={styles.hint}>Try it again:</p>}
      <QuestionCard n={n} question={m.question} chosen={picked} reveal={picked !== undefined} locked={picked !== undefined} onChoose={choose} />
      {picked === undefined ? yours : picked !== m.question.answer && <div className={styles.row}><button type="button" className="btn" onClick={() => setPicked(undefined)}>Try again</button></div>}
    </div>
  );
}
