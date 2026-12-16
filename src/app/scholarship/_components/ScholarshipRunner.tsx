"use client";
// A scholarship practice test: 50 fixed questions, marked only after you submit, with a band and explanations.
import { useEffect, useMemo, useState } from "react";
import type { ScholarshipTest } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { scoreExam, type ExamQuestion, type Section } from "@/lib/exam";
import { SCHOLARSHIP_MINUTES, scholarshipBand, scholarshipKey, scholarshipQuestions, type ScholarshipRecord } from "@/lib/scholarship";
import { QuestionCard } from "@/components/QuestionCard";
import { Html } from "@/components/Html";
import styles from "../../[level]/exam/_components/exam.module.css";

const SECTION: Record<Section, string> = { grammar: "Grammar", vocabulary: "Vocabulary", reading: "Reading" };

export function ScholarshipRunner({ test, store: injected }: { test: ScholarshipTest; store?: ProgressStore }) {
  const store = useStore(injected);
  const key = scholarshipKey(test.id);
  const [rec, setRec] = useState<ScholarshipRecord>({});
  const [armed, setArmed] = useState(false);
  const [now, setNow] = useState(0); // browser clock only

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the saved test once the store exists
    if (store) setRec(store.get<ScholarshipRecord>(key) ?? {});
  }, [store, key]);
  const running = !!rec.startedAt && !rec.submitted;
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [running]);

  const items = useMemo(() => scholarshipQuestions(test), [test]);
  const answers = rec.answers && typeof rec.answers === "object" ? rec.answers : {};
  const result = rec.submitted ? scoreExam(items, answers) : null;

  const update = (fn: (r: ScholarshipRecord) => ScholarshipRecord) =>
    setRec((prev) => { const next = fn(prev); store?.set(key, next); return next; });
  const start = () => { update((r) => ({ ...r, answers: {}, submitted: false, startedAt: Date.now(), submittedAt: undefined })); window.scrollTo?.({ top: 0 }); };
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
    update((p) => ({ ...p, submitted: true, submittedAt: Date.now(), last: r.total, best: Math.max(p.best ?? 0, r.total), attempts: (p.attempts ?? 0) + 1 }));
    window.scrollTo?.({ top: 0 });
  };

  if (!store) return null;

  if (!running && !result) {
    return (
      <div className={styles.intro}>
        <p>{items.length} hard questions: 15 grammar (B1 to C1), 15 vocabulary and 2 academic reading passages with 10 questions each. Every option looks possible – read carefully. You see your answers marked only after you submit.</p>
        <ul>
          <li>Time: about {SCHOLARSHIP_MINUTES} minutes (the clock is a guide, not a limit).</li>
          <li>80% or more is a strong, scholarship-ready result.</li>
          <li>Your answers are saved as you go – you can close the page and come back.</li>
        </ul>
        {typeof rec.best === "number" && <p>Your best so far: <b>{rec.best} / {items.length}</b></p>}
        {items.length === 0 ? <p><b>This test is being written.</b></p> : <button type="button" className="btn primary" onClick={start}>Start the test</button>}
      </div>
    );
  }

  if (result) {
    const band = scholarshipBand(result.total, result.max);
    return (
      <>
        <div className={styles.result}>
          <div className={styles.big}>{result.total}<span> / {result.max}</span></div>
          <p className={styles.pct}>{result.max ? Math.round((result.total / result.max) * 100) : 0}%</p>
          <p className={band.good ? styles.pass : styles.fail}>{band.label}</p>
          <p className="muted">{band.note}</p>
          <div className={styles.secs}>
            {(Object.keys(SECTION) as Section[]).map((s) => <div key={s}>{SECTION[s]}<b>{result.bySection[s][0]} / {result.bySection[s][1]}</b></div>)}
          </div>
          {(["grammar", "vocabulary", "reading"] as Section[]).some((s) => result.weak[s].length) && (
            <div className={styles.weak}>
              <h3>Missed areas</h3>
              {(["grammar", "vocabulary", "reading"] as Section[]).filter((s) => result.weak[s].length).map((s) => (
                <p key={s}><b>{SECTION[s]}:</b> {result.weak[s].slice(0, 10).join(", ")}</p>
              ))}
            </div>
          )}
          <button type="button" className="btn primary" onClick={start}>Take the test again</button>
        </div>
        <h2 className={styles.h2}>Your answers, with explanations</h2>
        <Questions items={items} answers={answers} reveal onChoose={() => {}} />
      </>
    );
  }

  const elapsed = now ? Math.max(0, Math.floor((now - (rec.startedAt ?? now)) / 1000)) : 0;
  const left = SCHOLARSHIP_MINUTES * 60 - elapsed;
  const mm = Math.floor(Math.abs(left) / 60), ss = Math.abs(left) % 60;
  const submitLabel = armed ? `${unanswered} unanswered – tap again to submit` : "Submit answers";
  return (
    <>
      <div className={styles.bar}>
        <span className={`${styles.clock} ${left < 300 ? styles.low : ""}`} title="Time remaining (a guide, not a limit)">{left < 0 ? "+" : ""}{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</span>
        <span className="muted">{items.length - unanswered} / {items.length} answered</span>
        <span style={{ flex: 1 }} />
        <button type="button" className={`btn ${armed ? "armed" : "primary"}`} onClick={submit}>{submitLabel}</button>
      </div>
      <Questions items={items} answers={answers} reveal={false} onChoose={choose} />
      <div style={{ marginTop: 24 }}>
        <button type="button" className={`btn ${armed ? "armed" : "primary"}`} onClick={submit}>{submitLabel}</button>
      </div>
    </>
  );
}

function Questions({ items, answers, reveal, onChoose }: { items: ExamQuestion[]; answers: Record<string, number>; reveal: boolean; onChoose: (q: ExamQuestion, k: number) => void }) {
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
