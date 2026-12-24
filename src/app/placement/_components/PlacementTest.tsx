"use client";
// The placement test: 30 questions, no timer, then advice on where to start.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { PLACEMENT_KEY, PLACEMENT_PER_LEVEL, placementAdvice, type PlacementAction, type PlacementItem, type PlacementRecord } from "@/lib/placement";
import { QuestionCard } from "@/components/QuestionCard";
import { ProgressBar } from "@/components/ProgressBar";
import { TestBar } from "@/components/TestPaper";
import styles from "./placement.module.css";

const NEXT: Record<PlacementAction, [string, string][]> = {
  "start-b1": [["Start B1 →", "/b1"]],
  "b1-exam": [["Take the B1 exam →", "/b1/exam"], ["See the B2 course", "/b2"]],
  "fast-track": [["Take the B1 exam →", "/b1/exam"], ["Then the B2 exam", "/b2/exam"]],
};

export function PlacementTest({ items, store: injected }: { items: PlacementItem[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<PlacementRecord | null>(null);
  const [checked, setChecked] = useState(false);
  const [armed, setArmed] = useState(false); // pressed "See my level" with empty questions: ask again

  useEffect(() => {
    if (!store) return;
    const r = store.get<PlacementRecord>(PLACEMENT_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the saved result once the store exists
    if (r && typeof r.b1 === "number" && typeof r.b2 === "number") setResult(r);
  }, [store]);

  const answered = Object.keys(answers).length;
  const score = (lv: "b1" | "b2") => items.reduce((s, q, i) => s + (q.level === lv && answers[i + 1] === q.answer ? 1 : 0), 0);

  const submit = () => {
    if (answered < items.length && !armed) { setArmed(true); return; }
    setArmed(false);
    const b1 = score("b1"), b2 = score("b2");
    const rec: PlacementRecord = { at: Date.now(), b1, b2, action: placementAdvice(b1, b2).action };
    store?.set(PLACEMENT_KEY, rec);
    setResult(rec);
    setChecked(true);
    window.scrollTo?.({ top: 0 });
  };
  const again = () => { setAnswers({}); setResult(null); setChecked(false); };

  if (result) {
    const advice = placementAdvice(result.b1, result.b2);
    return (
      <>
        <section className={styles.result} aria-labelledby="advice">
          <p className={styles.kicker}>Your result</p>
          <h2 id="advice">{advice.title}</h2>
          <p>{advice.text}</p>
          <div className={styles.scores}>
            {(["b1", "b2"] as const).map((lv) => (
              <div key={lv}>
                <p className={styles.scoreLabel}>{lv.toUpperCase()}: {result[lv]} / {PLACEMENT_PER_LEVEL}</p>
                <ProgressBar done={result[lv]} total={PLACEMENT_PER_LEVEL} label={`${lv.toUpperCase()} score`} />
              </div>
            ))}
          </div>
          <div className={styles.row}>
            {NEXT[result.action].map(([label, href], i) => <Link key={href} className={i ? "btn" : "btn primary"} href={href}>{label}</Link>)}
            <button type="button" className="btn" onClick={again}>Take the test again</button>
          </div>
        </section>
        {checked && (
          <section aria-label="Your answers" className={styles.list}>
            <h2 className={styles.h2}>Your answers</h2>
            {items.map((q, i) => <QuestionCard key={i} n={i + 1} question={q} chosen={answers[i + 1]} reveal locked onChoose={() => {}} />)}
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <div className={styles.intro}>
        <p><b>{items.length} questions · about 15 minutes · no timer.</b> The first half is B1, the second half is B2. Answer every question; if you do not know, choose your best guess.</p>
      </div>
      <section aria-label="Placement questions" className={styles.list}>
        {items.map((q, i) => (
          <div key={i}>
            {i === 0 && <h2 className={styles.h2}>Part 1 · B1</h2>}
            {i === PLACEMENT_PER_LEVEL && <h2 className={styles.h2}>Part 2 · B2</h2>}
            <QuestionCard n={i + 1} question={q} chosen={answers[i + 1]} reveal={false} locked={false} onChoose={(k) => { setArmed(false); setAnswers((a) => ({ ...a, [i + 1]: k })); }} />
          </div>
        ))}
      </section>
      <TestBar
        place="bottom" groups={(["b1", "b2"] as const).map((lv, k) => ({ title: `Part ${k + 1} · ${lv.toUpperCase()}`, items: items.map((q, i) => ({ n: i + 1, level: q.level, answered: answers[i + 1] !== undefined })).filter((q) => q.level === lv) }))}
        submitLabel={armed ? `${items.length - answered} empty – tap again` : "See my level"} armed={armed} disabled={answered === 0} onSubmit={submit}
      />
    </>
  );
}
