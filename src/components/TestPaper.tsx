"use client";
// The shared parts of every test (level exam, scholarship test, placement test): the start screen, the bar that
// stays on screen with the clock and the question finder, the questions, and the marked answers.
import { useId, useState } from "react";
import type { ExamQuestion, Section } from "@/lib/exam";
import type { TestFact, TestPart } from "@/lib/testParts";
import { Icon } from "./Icon";
import { QuestionCard } from "./QuestionCard";
import { Html } from "./Html";
import styles from "./TestPaper.module.css";

const SECTION: Record<Section, string> = { grammar: "Grammar", vocabulary: "Vocabulary", reading: "Reading" };
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export type QuestionGroup = { title: string; items: { n: number; answered: boolean }[] };

/** The questions of a test in groups for the question finder. */
export const questionGroups = (items: ExamQuestion[], answers: Record<string, number>): QuestionGroup[] =>
  (Object.keys(SECTION) as Section[])
    .map((s) => ({ title: SECTION[s], items: items.filter((q) => q.section === s).map((q) => ({ n: q.n, answered: answers[q.key] !== undefined })) }))
    .filter((g) => g.items.length);

export function TestFacts({ facts }: { facts: TestFact[] }) {
  return (
    <ul className={styles.facts} aria-label="Test facts">
      {facts.map((f) => <li key={f.label}><Icon name={f.icon} size={18} /><b>{f.value}</b><span>{f.label}</span></li>)}
    </ul>
  );
}

export function TestParts({ parts }: { parts: TestPart[] }) {
  return (
    <ul className={styles.parts} aria-label="Parts of the test">
      {parts.map((p) => (
        <li key={p.name}>
          <span className={styles.partIco}><Icon name={p.icon} size={18} /></span>
          <b>{p.name}</b><span className={styles.partCount}>{plural(p.count, "question")}</span><small>{p.note}</small>
        </li>
      ))}
    </ul>
  );
}

/** What the learner sees before a test starts. The children are the start button and any message. */
export function TestIntro({ facts, parts, notes, children }: { facts: TestFact[]; parts: TestPart[]; notes: string[]; children: React.ReactNode }) {
  return (
    <section className={styles.intro}>
      <TestFacts facts={facts} />
      <h2 className={styles.introHead}>What is in the test</h2>
      <TestParts parts={parts} />
      <div className={styles.start}>{children}</div>
      <ul className={styles.notes}>{notes.map((t) => <li key={t}><Icon name="check" size={16} /><span>{t}</span></li>)}</ul>
    </section>
  );
}

type BarProps = {
  /** seconds left, and from how many seconds the clock turns red; no clock when left out */
  clock?: { left: number; low: number };
  groups: QuestionGroup[];
  submitLabel: React.ReactNode;
  /** the learner pressed submit with empty questions: ask again */
  armed: boolean;
  disabled?: boolean;
  onSubmit: () => void;
  place?: "top" | "bottom";
};

export function TestBar({ clock, groups, submitLabel, armed, disabled, onSubmit, place = "top" }: BarProps) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const all = groups.flatMap((g) => g.items);
  const empty = all.filter((q) => !q.answered);
  const done = all.length - empty.length;

  const goTo = (n: number) => {
    setOpen(false);
    const el = document.getElementById(`q${n}`);
    el?.scrollIntoView({ block: "start" });
    el?.querySelector("button")?.focus({ preventScroll: true });
  };
  // The next empty question below the one on screen; after the last one, start again from the top.
  const nextEmpty = () => {
    const below = empty.find((q) => (document.getElementById(`q${q.n}`)?.getBoundingClientRect().top ?? 0) > 190);
    const q = below ?? empty[0];
    if (q) goTo(q.n);
  };
  const mm = Math.floor(Math.abs(clock?.left ?? 0) / 60), ss = Math.abs(clock?.left ?? 0) % 60;

  return (
    <div className={`${styles.bar} ${place === "bottom" ? styles.bottom : ""}`}>
      {clock && (
        <span className={`${styles.clock} ${clock.left < clock.low ? styles.low : ""}`} title="Time remaining (a guide, not a limit)">
          {clock.left < 0 ? "+" : ""}{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </span>
      )}
      <span className={styles.count}>{done} / {all.length} answered</span>
      <span className={styles.sp} />
      {armed && empty.length > 0 && <button type="button" className={`btn ${styles.small}`} onClick={nextEmpty}>Show empty question</button>}
      <button type="button" className={`btn ${styles.small} ${styles.find}`} aria-label="Find a question" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
        <span className={styles.dots} aria-hidden="true" /><span className={styles.wide}>Questions</span>
      </button>
      <button type="button" className={`btn ${styles.small} ${armed ? "armed" : "primary"}`} disabled={disabled} onClick={onSubmit}>{submitLabel}</button>
      <span className={styles.line} aria-hidden="true"><i style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} /></span>
      {open && (
        <div id={panel} className={styles.panel} role="region" aria-label="All questions" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
          <p className={styles.hint}><span>Tap a number to go to that question.</span> {empty.length > 0 && <button type="button" className={`btn ${styles.small}`} onClick={nextEmpty}>Next empty question →</button>}</p>
          {groups.map((g) => (
            <div key={g.title}>
              <p className={styles.group}>{g.title} <span>{g.items.filter((q) => q.answered).length} / {g.items.length}</span></p>
              <div className={styles.nums}>
                {g.items.map((q) => (
                  <button key={q.n} type="button" className={q.answered ? styles.full : ""} aria-label={`Question ${q.n}, ${q.answered ? "answered" : "empty"}`} onClick={() => goTo(q.n)}>{q.n}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TestQuestions({ items, answers, reveal, onChoose }: { items: ExamQuestion[]; answers: Record<string, number>; reveal: boolean; onChoose: (q: ExamQuestion, k: number) => void }) {
  return (
    <div className={styles.questions}>
      {items.map((q, i) => {
        const newSection = i === 0 || items[i - 1].section !== q.section;
        const newPassage = q.passage && (i === 0 || items[i - 1].passage?.id !== q.passage.id);
        return (
          <div key={q.key}>
            {newSection && <h2 className={styles.h2}>{SECTION[q.section]}</h2>}
            {newPassage && q.passage && <Html className={styles.passage} html={q.passage.passage} />}
            <QuestionCard n={q.n} question={q.question} chosen={answers[q.key]} reveal={reveal} locked={reveal} onChoose={(k) => onChoose(q, k)} />
          </div>
        );
      })}
    </div>
  );
}

/** After the test: every question marked, or only the mistakes. */
export function TestAnswers({ items, answers, title }: { items: ExamQuestion[]; answers: Record<string, number>; title: string }) {
  const [only, setOnly] = useState(false);
  const wrong = items.filter((q) => answers[q.key] !== q.question.answer);
  return (
    <>
      <div className={styles.answersHead}>
        <h2>{title}</h2>
        {wrong.length > 0 && (
          <div className={styles.pick} role="group" aria-label="Which questions to show">
            <button type="button" aria-pressed={!only} onClick={() => setOnly(false)}>All questions ({items.length})</button>
            <button type="button" aria-pressed={only} onClick={() => setOnly(true)}>Only mistakes ({wrong.length})</button>
          </div>
        )}
      </div>
      <TestQuestions items={only ? wrong : items} answers={answers} reveal onChoose={() => {}} />
    </>
  );
}
