"use client";
// Practice questions with instant feedback; progress saved through the ProgressStore.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/types/content";
import { localStore, type ProgressStore } from "@/lib/progress/store";
import type { UnitRecord } from "@/lib/progress/keys";
import { QuestionCard } from "./QuestionCard";
import { ProgressBar } from "./ProgressBar";
import styles from "./PracticeList.module.css";

/** Time of an answer; only called from click handlers. */
const timestamp = () => Date.now();

type Props = {
  questions: Question[];
  storageKey: string;
  /** score needed for the unit to count as done (0 = finishing is enough) */
  passScore?: number;
  nextHref?: string;
  nextLabel?: string;
  backHref?: string;
  store?: ProgressStore;
};

export function PracticeList({ questions, storageKey, passScore = 0, nextHref, nextLabel, backHref, store }: Props) {
  const storeRef = useRef<ProgressStore | null>(store ?? null);
  const [rec, setRec] = useState<UnitRecord>({ answers: {} });
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!storeRef.current) storeRef.current = localStore();
    const r = storeRef.current.get<UnitRecord>(storageKey);
    setRec(r ? { ...r, answers: r.answers && typeof r.answers === "object" ? r.answers : {} } : { answers: {} });
  }, [storageKey]);

  const answers: Record<string, number> = rec.answers ?? {};
  const answered = questions.filter((_, i) => answers[i + 1] !== undefined).length;
  const score = questions.reduce((s, q, i) => s + (answers[i + 1] === q.answer ? 1 : 0), 0);
  const finished = answered === questions.length;

  // Write only the fields this component owns on top of what is stored now, so fields written by
  // other parts of the page (e.g. the vocabulary "known" ticks) are never overwritten.
  const persist = (next: UnitRecord) => {
    const cur = storeRef.current?.get<UnitRecord>(storageKey) ?? {};
    const { answers, best, last, done, at } = next;
    storeRef.current?.set(storageKey, { ...cur, answers, best, last, done, at });
  };
  const save = (next: UnitRecord) => {
    setRec(next);
    persist(next);
  };

  // Built on the latest state, so quick clicks on several questions are all kept.
  const choose = (i: number, k: number) =>
    setRec((prev) => {
      const prevAnswers: Record<string, number> = prev.answers ?? {};
      if (prevAnswers[i + 1] !== undefined) return prev;
      const nextAnswers: Record<string, number> = { ...prevAnswers, [i + 1]: k };
      const next: UnitRecord = { ...prev, answers: nextAnswers };
      if (questions.every((_, j) => nextAnswers[j + 1] !== undefined)) {
        const sc = questions.reduce((s, q, j) => s + (nextAnswers[j + 1] === q.answer ? 1 : 0), 0);
        next.last = sc;
        next.best = Math.max(prev.best ?? 0, sc);
        next.done = prev.done === true || sc >= passScore;
        next.at = timestamp();
      }
      persist(next);
      return next;
    });

  const retry = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 4000);
      return;
    }
    setArmed(false);
    save({ ...rec, answers: {} });
    document.getElementById("practice")?.scrollIntoView();
  };

  const msg = score / questions.length >= 0.9 ? "Excellent! You are ready for the next unit."
    : score / questions.length >= 0.7 ? "Good work. Read the explanations for the ones you missed, then move on."
    : "Read the lesson again, then try once more.";

  return (
    <div id="practice">
      <div className={styles.pbar}>
        <span>{answered} / {questions.length} answered</span>
        <ProgressBar done={answered} total={questions.length} label="Answered" />
        {answered > 0 && <b className={styles.live}>{score} / {questions.length}</b>}
      </div>
      {questions.map((q, i) => (
        <QuestionCard key={i} n={i + 1} question={q} chosen={answers[i + 1]} reveal={answers[i + 1] !== undefined} locked={answers[i + 1] !== undefined} onChoose={(k) => choose(i, k)} />
      ))}
      {finished && (
        <div className={styles.result} role="status">
          <div className={styles.big} data-testid="score">{score} / {questions.length}</div>
          <p>
            {rec.done ? <b>Done ✓</b> : <b>Not done yet – you need {passScore} / {questions.length}.</b>} · Best score: {rec.best ?? score} / {questions.length}
          </p>
          <p>{msg}</p>
          <div className={styles.row}>
            <button type="button" className={`btn ${armed ? "armed" : ""}`} onClick={retry}>
              {armed ? "Tap again to clear your answers" : "Try again"}
            </button>
            {nextHref ? <Link className="btn primary" href={nextHref}>{nextLabel ?? "Next →"}</Link>
              : backHref ? <Link className="btn primary" href={backHref}>Back to the level</Link> : null}
          </div>
        </div>
      )}
    </div>
  );
}
