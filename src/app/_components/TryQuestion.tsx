"use client";
// Hero card: try a real course question before signing up – pick an answer, see why, try the next one.
import { useState } from "react";
import Link from "next/link";
import { Html } from "@/components/Html";
import styles from "./try.module.css";

export type SampleQuestion = { q: string; options: string[]; answer: number; why: string; topic: string; href: string };

export function TryQuestion({ questions }: { questions: SampleQuestion[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  if (!questions.length) return null;
  const q = questions[i];
  const right = picked === q.answer;

  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => { setPicked(null); setI((n) => (n + 1) % questions.length); };

  return (
    <div className={styles.wrap}>
      <span className={`${styles.float} ${styles.f1}`} aria-hidden="true"><b>ministry</b> ក្រសួង</span>
      <span className={`${styles.float} ${styles.f2}`} aria-hidden="true">✓ +10 XP</span>
      <section className={styles.card} aria-labelledby="try-title">
        <div className={styles.head}>
          <span id="try-title" className={styles.live}><i aria-hidden="true" /> Try a real question</span>
          <span className={styles.count}>{score > 0 ? `${score} right · ` : ""}{i + 1} / {questions.length}</span>
        </div>
        <p className={styles.topic}>B1 grammar · {q.topic}</p>
        <Html html={q.q} className={styles.q} />
        <div className={styles.options} role="group" aria-label="Answers">
          {q.options.map((o, k) => {
            const state = picked === null ? "" : k === q.answer ? styles.right : k === picked ? styles.wrong : styles.dim;
            return (
              <button key={k} type="button" className={`${styles.opt} ${state}`} onClick={() => pick(k)} aria-pressed={picked === k} disabled={picked !== null && k !== picked && k !== q.answer}>
                <span className={styles.letter}>{"ABCD"[k]}</span>
                <Html html={o} inline />
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className={`${styles.why} ${right ? styles.whyRight : styles.whyWrong}`} role="status">
            <b>{right ? "Correct! +10 XP" : `Not quite – the answer is ${"ABCD"[q.answer]}.`}</b>
            <Html html={q.why} className={styles.whyText} />
          </div>
        )}
        <div className={styles.foot}>
          {picked === null ? <span className={styles.hint}>Tap an answer</span> : <button type="button" className={styles.next} onClick={next}>Next question →</button>}
          <Link className={styles.lesson} href={q.href}>Open this lesson</Link>
        </div>
      </section>
    </div>
  );
}
