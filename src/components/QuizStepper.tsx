"use client";
// Practice questions one at a time: choose → Check → feedback → Next. Saves the same record
// format as before ({answers: {1: k, …}, best, last, done, at}) so existing progress keeps working.
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Question } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import type { UnitRecord } from "@/lib/progress/keys";
import { QuestionCard } from "./QuestionCard";
import { Confetti } from "./Confetti";
import { recordAnswer, recordPerfect } from "@/lib/progress/xp";
import styles from "./QuizStepper.module.css";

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

const timestamp = () => Date.now(); // only called from click handlers
const PRAISE = ["Great job!", "Excellent!", "Well done!", "Spot on!", "You've got it!", "Brilliant!"];
const COMFORT = ["Good try – read why below.", "Nearly! The explanation will help.", "Mistakes help you learn.", "Keep going – read the explanation."];
const pick = (xs: string[]) => xs[Math.floor(Math.random() * xs.length)]; // only called from click handlers
type Feedback = { gained: number; text: string; combo: number; goal: number | null };

export function QuizStepper({ questions, storageKey, passScore = 0, nextHref, nextLabel, backHref, store: injected }: Props) {
  const store = useStore(injected);
  const [rec, setRec] = useState<UnitRecord>({ answers: {} });
  const [cur, setCur] = useState(0);
  const [pending, setPending] = useState<number | undefined>(undefined);
  const [showResult, setShowResult] = useState(false);
  const [armed, setArmed] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [combo, setCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const n = questions.length;

  useEffect(() => {
    if (!store) return;
    const r = store.get<UnitRecord>(storageKey);
    const answers = r?.answers && typeof r.answers === "object" ? r.answers : {};
    const first = questions.findIndex((_, i) => answers[i + 1] === undefined);
    /* eslint-disable react-hooks/set-state-in-effect -- load saved progress once the store exists */
    setRec({ ...(r ?? {}), answers });
    setCur(first === -1 ? 0 : first);
    setShowResult(first === -1 && n > 0);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [store, storageKey, questions, n]);

  const answers: Record<string, number> = rec.answers ?? {};
  const answered = questions.filter((_, i) => answers[i + 1] !== undefined).length;
  const score = questions.reduce((s, q, i) => s + (answers[i + 1] === q.answer ? 1 : 0), 0);

  // Write only the fields this component owns, on top of what is stored now.
  const persist = (next: UnitRecord) => {
    const curStored = store?.get<UnitRecord>(storageKey) ?? {};
    const { answers: a, best, last, done, at } = next;
    store?.set(storageKey, { ...curStored, answers: a, best, last, done, at });
  };

  const checkAnswer = () => {
    if (pending === undefined) return;
    const k = pending;
    setPending(undefined);
    // celebrate when this answer completes the lesson for the first time
    const after: Record<string, number> = { ...answers, [cur + 1]: k };
    const completes = questions.every((_, j) => after[j + 1] !== undefined);
    const finalScore = completes ? questions.reduce((s, q, j) => s + (after[j + 1] === q.answer ? 1 : 0), 0) : 0;
    if (!rec.done && completes && finalScore >= passScore) setCelebrate(true);
    const right = k === questions[cur].answer;
    const nextCombo = right ? combo + 1 : 0;
    setCombo(nextCombo);
    if (store && answers[cur + 1] === undefined) {
      const res = recordAnswer(store, right);
      if (completes && finalScore === n && (rec.best ?? 0) < n) recordPerfect(store);
      if (res.goalJustMet) setCelebrate(true);
      setSessionXp((x) => x + res.gained);
      setFeedback({ gained: res.gained, text: pick(right ? PRAISE : COMFORT), combo: nextCombo, goal: res.goalJustMet ? res.goal : null });
      window.dispatchEvent(new Event("rsa-activity"));
    }
    setRec((prev) => {
      const prevAnswers: Record<string, number> = prev.answers ?? {};
      if (prevAnswers[cur + 1] !== undefined) return prev;
      const nextAnswers: Record<string, number> = { ...prevAnswers, [cur + 1]: k };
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
  };

  const goNext = () => {
    const after = questions.findIndex((_, i) => i > cur && answers[i + 1] === undefined);
    const any = questions.findIndex((_, i) => answers[i + 1] === undefined);
    if (after !== -1) setCur(after);
    else if (any !== -1) setCur(any);
    else setShowResult(true);
    setPending(undefined);
    setFeedback(null);
  };

  const retry = () => {
    if (!armed) { setArmed(true); setTimeout(() => setArmed(false), 4000); return; }
    setArmed(false);
    const next = { ...rec, answers: {} };
    setRec(next);
    persist(next);
    setCur(0);
    setShowResult(false);
  };

  if (!n) return null;
  const burst = celebrate ? <Confetti key="c" /> : null;

  if (showResult) {
    const pct = score / n;
    const msg = pct >= 0.9 ? "Excellent! You are ready for the next lesson." : pct >= 0.7 ? "Good work. Review the ones you missed, then move on." : "Go back over the lesson, then try once more.";
    return (
      <div className={styles.result} role="status">
        {burst}
        <div className={styles.ring} style={{ ["--p" as string]: `${Math.round(pct * 100)}` }}>
          <span className={styles.big} data-testid="score">{score} / {n}</span>
        </div>
        <p className={styles.state}>{rec.done ? "Lesson complete ✓" : `Not complete yet – you need ${passScore} / ${n}.`}</p>
        <p className="muted">Best score: {rec.best ?? score} / {n}. {msg}</p>
        {sessionXp > 0 && <p className={styles.earned}>⚡ You earned <b>{sessionXp} XP</b> in this lesson.</p>}
        <div className={styles.dots} aria-label="Your answers">
          {questions.map((q, i) => (
            <button key={i} type="button" className={`${styles.dot} ${answers[i + 1] === q.answer ? styles.ok : styles.no}`} aria-label={`Review question ${i + 1}`} onClick={() => { setShowResult(false); setCur(i); }}>{i + 1}</button>
          ))}
        </div>
        <div className={styles.row}>
          <button type="button" className={`btn ${armed ? "armed" : ""}`} onClick={retry}>{armed ? "Tap again to clear your answers" : "Try again"}</button>
          {nextHref ? <Link className="btn primary" href={nextHref}>{nextLabel ?? "Next lesson →"}</Link>
            : backHref ? <Link className="btn primary" href={backHref}>Back to the course</Link> : null}
        </div>
      </div>
    );
  }

  const q = questions[cur];
  const saved = answers[cur + 1];
  const isAnswered = saved !== undefined;
  const allDone = answered === n;
  return (
    <div className={styles.quiz}>
      {burst}
      <div className={styles.head}>
        <span className={styles.count}>Question {cur + 1} of {n}</span>
        <span className="muted">{answered} answered · {score} correct</span>
      </div>
      <div className={styles.dots}>
        {questions.map((qq, i) => {
          const a = answers[i + 1];
          const cls = a === undefined ? "" : a === qq.answer ? styles.ok : styles.no;
          return <button key={i} type="button" className={`${styles.dot} ${cls} ${i === cur ? styles.cur : ""}`} aria-label={`Go to question ${i + 1}`} aria-current={i === cur ? "step" : undefined} onClick={() => { setCur(i); setPending(undefined); }}>{i + 1}</button>;
        })}
      </div>
      <QuestionCard n={cur + 1} question={q} chosen={isAnswered ? saved : pending} reveal={isAnswered} locked={isAnswered} onChoose={(k) => setPending(k)} />
      {feedback && isAnswered && (
        <div className={`${styles.toast} ${feedback.gained > 2 ? styles.toastOk : styles.toastNo}`} role="status">
          <span className={styles.xp}>+{feedback.gained} XP</span>
          <span>{feedback.text}</span>
          {feedback.combo >= 3 && <span className={styles.combo}>🔥 {feedback.combo} in a row!</span>}
          {feedback.goal !== null && <span className={styles.goal}>🎯 Daily goal reached – {feedback.goal} questions today!</span>}
        </div>
      )}
      <div className={styles.actions}>
        {isAnswered ? (
          <button type="button" className="btn primary" onClick={goNext}>{allDone ? "See your result →" : "Next question →"}</button>
        ) : (
          <button type="button" className="btn primary" disabled={pending === undefined} onClick={checkAnswer}>Check answer</button>
        )}
      </div>
    </div>
  );
}
