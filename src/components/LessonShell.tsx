"use client";
// The lesson player: one step at a time (Learn → … → Practice), a step bar, Back/Next and a
// syllabus drawer. The current step is remembered in the unit's saved record (field `step`).
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import type { UnitRecord } from "@/lib/progress/keys";
import { isUnitDone, type Module } from "@/lib/progress/course";
import { ProgressBar } from "./ProgressBar";
import styles from "./LessonShell.module.css";

export type LessonStep = { label: string; content: ReactNode };
type Props = {
  courseHref: string;
  courseTitle: string;
  moduleLabel: string;
  title: string;
  kindLabel: string;
  steps: LessonStep[];
  storageKey: string;
  modules: Module[];
  currentHref: string;
  store?: ProgressStore;
};

const ICON = { vocab: "Aa", grammar: "G", reading: "R" } as const;

export function LessonShell({ courseHref, courseTitle, moduleLabel, title, kindLabel, steps, storageKey, modules, currentHref, store: injected }: Props) {
  const store = useStore(injected);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!store) return;
    const s = store.get<UnitRecord>(storageKey)?.step;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resume at the saved step once the store exists
    if (typeof s === "number" && s >= 0 && s < steps.length) setStep(s);
  }, [store, storageKey, steps.length]);

  const go = (i: number) => {
    const s = Math.max(0, Math.min(steps.length - 1, i));
    setStep(s);
    store?.set(storageKey, { ...(store.get<UnitRecord>(storageKey) ?? {}), step: s });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={`${styles.shell} lv-${courseHref.replace(/^\//, "").split("/")[0]}`}>
      <div className={styles.bar}>
        <div className={`wrap ${styles.barIn}`}>
          <Link className={styles.back} href={courseHref}>← {courseTitle}</Link>
          <span className={styles.meta}>{moduleLabel} · {kindLabel}</span>
          <button type="button" className={styles.sylBtn} onClick={() => setOpen(true)} aria-haspopup="dialog">☰ Syllabus</button>
        </div>
      </div>

      <div className={`wrap ${styles.body}`}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.tabs} role="tablist" aria-label="Lesson steps">
          {steps.map((s, i) => (
            <button key={s.label} type="button" role="tab" aria-selected={i === step} className={`${styles.tab} ${i === step ? styles.on : ""} ${i < step ? styles.past : ""}`} onClick={() => go(i)}>
              <span className={styles.num}>{i < step ? "✓" : i + 1}</span>{s.label}
            </button>
          ))}
        </div>
        <ProgressBar done={step + 1} total={steps.length} label="Lesson progress" />

        <section role="tabpanel" aria-label={steps[step].label} className={styles.panel}>{steps[step].content}</section>

        <div className={styles.nav}>
          {step > 0 ? <button type="button" className="btn" onClick={() => go(step - 1)}>← Back</button> : <span />}
          {step < steps.length - 1 && (
            <button type="button" className="btn primary" onClick={() => go(step + 1)}>Next: {steps[step + 1].label} →</button>
          )}
        </div>
      </div>

      {open && (
        <div className={styles.overlay} onClick={() => setOpen(false)}>
          <div className={styles.drawer} role="dialog" aria-modal="true" aria-label="Syllabus" onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerHead}>
              <b>Syllabus · {courseTitle}</b>
              <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Close the syllabus">✕</button>
            </div>
            {modules.map((m) => (
              <div key={m.n} className={styles.mod}>
                <p className={styles.modTitle}>Module {m.n} · {m.title}</p>
                {m.units.map((u) => {
                  const done = store ? isUnitDone(store, u.kind, u.href.split("/")[1], u.id) : false;
                  const here = u.href === currentHref;
                  return (
                    <Link key={u.href} href={u.href} className={`${styles.unit} ${here ? styles.here : ""}`} aria-current={here ? "page" : undefined} onClick={() => setOpen(false)}>
                      <span className={`${styles.ico} ${done ? styles.icoDone : ""}`}>{done ? "✓" : ICON[u.kind]}</span>
                      <span>{u.title}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
