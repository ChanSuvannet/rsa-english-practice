"use client";
// A scholarship practice test: 50 fixed questions, marked only after you submit, with a band and explanations.
import { useEffect, useMemo, useState } from "react";
import type { ScholarshipTest } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { scoreExam, type ExamQuestion, type Section } from "@/lib/exam";
import { SCHOLARSHIP_MINUTES, SCHOLARSHIP_PARTS, scholarshipBand, scholarshipKey, scholarshipQuestions, type ScholarshipRecord } from "@/lib/scholarship";
import { testParts } from "@/lib/testParts";
import { questionGroups, TestAnswers, TestBar, TestIntro, TestQuestions } from "@/components/TestPaper";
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
      <TestIntro
        facts={[
          { icon: "exam", value: String(items.length), label: "hard questions" },
          { icon: "clock", value: String(SCHOLARSHIP_MINUTES), label: "minutes" },
          { icon: "trophy", value: "80%", label: "scholarship-ready" },
        ]}
        parts={testParts(test.grammar.length, test.vocabulary.length, test.reading.reduce((n, p) => n + p.questions.length, 0), SCHOLARSHIP_PARTS)}
        notes={[
          "Every option looks possible, so read carefully.",
          "The clock is a guide, not a limit. You see your answers marked only after you submit.",
          "Your answers are saved as you go – you can close the page and come back.",
        ]}
      >
        {typeof rec.best === "number" && <p>Your best so far: <b>{rec.best} / {items.length}</b></p>}
        {items.length === 0 ? <p><b>This test is being written.</b></p> : <button type="button" className="btn primary" onClick={start}>Start the test</button>}
      </TestIntro>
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
        <TestAnswers items={items} answers={answers} title="Your answers, with explanations" />
      </>
    );
  }

  const elapsed = now ? Math.max(0, Math.floor((now - (rec.startedAt ?? now)) / 1000)) : 0;
  const submitLabel = armed ? `${unanswered} unanswered – tap again to submit` : <>Submit<span className={styles.wide}> answers</span></>;
  return (
    <>
      <TestBar clock={{ left: SCHOLARSHIP_MINUTES * 60 - elapsed, low: 300 }} groups={questionGroups(items, answers)} submitLabel={submitLabel} armed={armed} onSubmit={submit} />
      <TestQuestions items={items} answers={answers} reveal={false} onChoose={choose} />
      <div style={{ marginTop: 24 }}>
        <button type="button" className={`btn ${armed ? "armed" : "primary"}`} onClick={submit}>{armed ? `${unanswered} unanswered – tap again to submit` : "Submit answers"}</button>
      </div>
    </>
  );
}
