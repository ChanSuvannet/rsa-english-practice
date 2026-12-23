"use client";
// Level exam: random draw (saved), deferred marking like the real exam, result with weak areas.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ExamBank, LevelInfo } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { examKey, type ExamRecord } from "@/lib/progress/keys";
import { drawExam, resolveDraw, scoreExam, hasPassed, seededRng, EXAM_MINUTES, type ExamQuestion, type Section } from "@/lib/exam";
import { QuestionCard } from "@/components/QuestionCard";
import { Html } from "@/components/Html";
import styles from "./exam.module.css";

export type ExamLinks = { topics: Record<string, string>; words: Record<string, string>; skills: Record<string, string> };
type Props = { level: LevelInfo; bank: ExamBank; links: ExamLinks; store?: ProgressStore };

const NEXT: Record<string, string> = { B1: "B2", B2: "C1", C1: "C2" };
const SECTION: Record<Section, string> = { grammar: "Grammar", vocabulary: "Vocabulary", reading: "Reading" };

export function ExamRunner({ level, bank, links, store: injected }: Props) {
  const store = useStore(injected);
  const key = examKey(level.slug);
  const [rec, setRec] = useState<ExamRecord>({});
  const [armed, setArmed] = useState(false);
  const [now, setNow] = useState(0); // set in the browser only (build-time prerender must not read the clock)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the saved exam once the store exists
    if (store) setRec(store.get<ExamRecord>(key) ?? {});
  }, [store, key]);
  const running = !!rec.draw && !rec.submitted;
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [running]);

  const items = useMemo(() => (rec.draw ? resolveDraw(bank, rec.draw) : []), [bank, rec.draw]);
  const answers = rec.answers ?? {};
  const result = rec.submitted ? scoreExam(items, answers) : null;

  // Always build on the latest saved state, so answers chosen quickly one after another are all kept.
  const update = (fn: (r: ExamRecord) => ExamRecord) =>
    setRec((prev) => { const next = fn(prev); store?.set(key, next); return next; });
  const save = (next: ExamRecord) => update(() => next);
  const start = () => {
    const draw = drawExam(bank, seededRng(Date.now() % 2147483647));
    save({ ...rec, draw, answers: {}, submitted: false, startedAt: Date.now(), submittedAt: undefined });
    window.scrollTo({ top: 0 });
  };
  const choose = (q: ExamQuestion, k: number) => update((r) => {
    const a = { ...(r.answers ?? {}) };
    if (a[q.key] === k) delete a[q.key]; else a[q.key] = k;
    return { ...r, answers: a };
  });
  const unanswered = items.filter((q) => answers[q.key] === undefined).length;
  const submit = () => {
    if (unanswered > 0 && !armed) { setArmed(true); setTimeout(() => setArmed(false), 4000); return; }
    setArmed(false);
    const r = scoreExam(items, answers);
    const passedNow = level.examReady && hasPassed(r, level.passMark);
    const now = Date.now();
    const firstPass = passedNow && !rec.passed ? { passedAt: now, passedPct: Math.round((r.total / Math.max(1, r.max)) * 100) } : {};
    save({ ...rec, ...firstPass, submitted: true, submittedAt: now, last: r.total, best: Math.max(rec.best ?? 0, r.total), passed: rec.passed === true || passedNow, attempts: (rec.attempts ?? 0) + 1 });
    window.scrollTo({ top: 0 });
  };

  const preview = !level.examReady && (
    <p className={styles.preview}>Preview – not counted: the {level.id} exam question bank is still being written, so a result will not open {NEXT[level.id] ?? "the next level"} yet.</p>
  );

  if (!store) return null;

  if (!running && !rec.submitted) {
    const size = Math.min(60, bank.grammar.length) + Math.min(45, bank.vocabulary.length) + bank.reading.slice(0, 5).reduce((s, p) => s + p.questions.length, 0);
    return (
      <div className={styles.intro}>
        <p>{size} questions drawn at random: Grammar, Vocabulary and Reading, like the real RSA exam. You see your answers marked only after you submit.</p>
        <ul>
          <li>Time: about {EXAM_MINUTES} minutes for 150 questions (the clock is a guide, not a limit).</li>
          <li>Pass mark: 70%. {NEXT[level.id] ? `Passing opens ${NEXT[level.id]}.` : "Passing completes the course."}</li>
          <li>Your answers are saved as you go – you can close the page and come back.</li>
        </ul>
        {preview}
        {size === 0 ? <p><b>No exam questions yet – coming soon.</b></p> : <button type="button" className="btn primary" onClick={start}>Start the exam</button>}
      </div>
    );
  }

  if (result) {
    const pct = result.max ? Math.round((result.total / result.max) * 100) : 0;
    const need = Math.ceil(result.max * level.passMark);
    const passedNow = level.examReady && hasPassed(result, level.passMark);
    const weakLinks = (s: Section) => result.weak[s].slice(0, 8).map((t) => {
      const href = s === "grammar" ? links.topics[t] : s === "vocabulary" ? links.words[t.toLowerCase()] : links.skills[t];
      return href ? <Link key={t} href={href}>{t}</Link> : <span key={t}>{t}</span>;
    });
    return (
      <>
        <div className={styles.result}>
          <div className={styles.big}>{result.total}<span> / {result.max}</span></div>
          <p className={styles.pct}>{pct}%</p>
          {!level.examReady ? preview : passedNow || rec.passed ? (
            <p className={styles.pass}>
              You passed the {level.id} exam.{" "}
              {NEXT[level.id] ? `${NEXT[level.id]} is now open.` : <>You have finished the course – now take the full <Link href="/#papers">RSA practice papers</Link>.</>}
              {" "}<Link className={styles.certLink} href={`/${level.slug}/certificate`}>Get your certificate →</Link>
            </p>
          ) : (
            <p className={styles.fail}>Not yet – you need {need} / {result.max} to pass. Review the areas below, then try again.</p>
          )}
          <div className={styles.secs}>
            {(Object.keys(SECTION) as Section[]).map((s) => <div key={s}>{SECTION[s]}<b>{result.bySection[s][0]} / {result.bySection[s][1]}</b></div>)}
          </div>
          {(["grammar", "vocabulary", "reading"] as Section[]).some((s) => result.weak[s].length) && (
            <div className={styles.weak}>
              <h3>Review these</h3>
              {(["grammar", "vocabulary", "reading"] as Section[]).filter((s) => result.weak[s].length).map((s) => (
                <p key={s}><b>{SECTION[s]}:</b> {weakLinks(s).map((el, i) => <span key={i}>{i ? ", " : ""}{el}</span>)}</p>
              ))}
            </div>
          )}
          <button type="button" className="btn primary" onClick={start}>Start a new exam</button>
        </div>
        <h2 className={styles.h2}>Your answers</h2>
        <ExamQuestions items={items} answers={answers} reveal onChoose={() => {}} />
      </>
    );
  }

  const elapsed = now ? Math.max(0, Math.floor((now - (rec.startedAt ?? now)) / 1000)) : 0;
  const left = EXAM_MINUTES * 60 - elapsed;
  const mm = Math.floor(Math.abs(left) / 60), ss = Math.abs(left) % 60;
  return (
    <>
      {preview}
      <div className={styles.bar}>
        <span className={`${styles.clock} ${left < 600 ? styles.low : ""}`} title="Time remaining (a guide, not a limit)">{left < 0 ? "+" : ""}{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</span>
        <span className="muted">{items.length - unanswered} / {items.length} answered</span>
        <span style={{ flex: 1 }} />
        <button type="button" className={`btn ${armed ? "armed" : "primary"}`} onClick={submit}>{armed ? `${unanswered} unanswered – tap again to submit` : "Submit answers"}</button>
      </div>
      <ExamQuestions items={items} answers={answers} reveal={false} onChoose={choose} />
      <div style={{ marginTop: 24 }}>
        <button type="button" className={`btn ${armed ? "armed" : "primary"}`} onClick={submit}>{armed ? `${unanswered} unanswered – tap again to submit` : "Submit answers"}</button>
      </div>
    </>
  );
}

function ExamQuestions({ items, answers, reveal, onChoose }: { items: ExamQuestion[]; answers: Record<string, number>; reveal: boolean; onChoose: (q: ExamQuestion, k: number) => void }) {
  return (
    <div>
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
