"use client";
// The lesson player: one step at a time (Learn → … → Practice), a step bar and Back/Next. The course
// outline stays beside the lesson on wide screens (it can be closed for a full-width lesson) and opens as
// a drawer on small ones.
// The current step is remembered in the unit's saved record (field `step`).
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import type { UnitRecord } from "@/lib/progress/keys";
import { isUnitDone, type Module } from "@/lib/progress/course";
import { setOutlineClosed } from "@/lib/outlinePanel";
import { Icon } from "./Icon";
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

const KIND = { vocab: "words", grammar: "grammar", reading: "reading" } as const;
const ICON = { vocab: "Aa", grammar: "G", reading: "R" } as const;

/** The course outline: modules that fold, with a tick on every finished lesson. */
function Outline({ modules, currentHref, store, onPick }: { modules: Module[]; currentHref: string; store: ProgressStore | null; onPick?: () => void }) {
  const isDone = (u: Module["units"][number]) => (store ? isUnitDone(store, u.kind, u.href.split("/")[1], u.id) : false);
  return (
    <>
      {modules.map((m) => {
        const done = m.units.filter(isDone).length;
        const current = m.units.some((u) => u.href === currentHref);
        return (
          <details key={m.n} className={styles.mod} open={current}>
            <summary className={styles.modHead}>
              <span className={styles.modTitle}><small>Module {m.n}</small>{m.title}</span>
              <span className={`${styles.modCount} ${done === m.units.length ? styles.modFull : ""}`}>{done}/{m.units.length}</span>
            </summary>
            {m.units.map((u) => {
              const ok = isDone(u);
              const here = u.href === currentHref;
              return (
                <Link key={u.href} href={u.href} className={`${styles.unit} ${here ? styles.here : ""}`} aria-current={here ? "page" : undefined} onClick={onPick}>
                  <span className={`${styles.ico} ${ok ? styles.icoDone : ""}`}>{ok ? "✓" : ICON[u.kind]}</span>
                  <span>{u.title}</span>
                </Link>
              );
            })}
          </details>
        );
      })}
    </>
  );
}

export function LessonShell({ courseHref, courseTitle, moduleLabel, title, kindLabel, steps, storageKey, modules, currentHref, store: injected }: Props) {
  const store = useStore(injected);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const side = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const showBtn = useRef<HTMLButtonElement>(null);
  const units = modules.flatMap((m) => m.units);
  const at = units.findIndex((u) => u.href === currentHref);
  const before = at > 0 ? units[at - 1] : null;
  const after = at >= 0 ? units[at + 1] ?? null : null;
  const finished = store ? units.filter((u) => isUnitDone(store, u.kind, u.href.split("/")[1], u.id)).length : 0;

  // "Module 2 · Past simple or past continuous?" is shown on two lines; "B1 Intermediate" as a badge and a name.
  const [part, ...rest] = moduleLabel.split(" · ");
  const about = rest.join(" · ") || part;
  const [level, ...name] = courseTitle.split(" ");

  // Keep the current lesson (outline) and the current step (phone step bar) in view, without moving the page.
  const showCurrent = () => {
    const box = side.current, here = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && here) box.scrollTop = Math.max(0, here.offsetTop - box.clientHeight / 3);
  };
  useEffect(showCurrent, [currentHref]);
  useEffect(() => {
    const bar = tabs.current, on = bar?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (bar && on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.clientWidth) / 2;
  }, [step]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!store) return;
    const s = store.get<UnitRecord>(storageKey)?.step;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resume at the saved step once the store exists
    if (typeof s === "number" && s >= 0 && s < steps.length) setStep(s);
  }, [store, storageKey, steps.length]);

  // Which of the two buttons is visible comes from the CSS (html[data-outline]), so nothing flashes on load.
  const closeOutline = () => { setOutlineClosed(true); showBtn.current?.focus(); };
  const showOutline = () => { setOutlineClosed(false); showCurrent(); closeBtn.current?.focus({ preventScroll: true }); };

  const go = (i: number) => {
    const s = Math.max(0, Math.min(steps.length - 1, i));
    setStep(s);
    store?.set(storageKey, { ...(store.get<UnitRecord>(storageKey) ?? {}), step: s });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={`${styles.shell} lv-${courseHref.replace(/^\//, "").split("/")[0]}`}>
      <nav className={styles.bar} aria-label="Lesson">
        <div className={styles.barIn}>
          <button ref={showBtn} type="button" className={styles.showBtn} onClick={showOutline}>☰ Show lessons</button>
          <Link className={styles.back} href={courseHref} aria-label={`Back to the course: ${courseTitle}`}>
            <span className={styles.arrow} aria-hidden="true">←</span><span className={styles.badge}>{level}</span><span className={styles.course}>{name.join(" ")}</span>
          </Link>
          <span className={styles.crumb}>
            {rest.length > 0 && <small>{part}</small>}
            <span>{about.charAt(0).toUpperCase() + about.slice(1)}</span>
          </span>
          <span className={styles.kind}><Icon name={KIND[units[at]?.kind ?? "vocab"]} size={16} /><span>{kindLabel}</span></span>
          {at >= 0 && <span className={styles.count}>Lesson <b>{at + 1}</b> of {units.length}</span>}
          {(before || after) && (
            <span className={styles.arrows}>
              {before ? <Link href={before.href} aria-label={`Previous: ${before.title}`} title={`Previous: ${before.title}`}>‹</Link> : <span aria-hidden="true">‹</span>}
              {after ? <Link href={after.href} aria-label={`Next: ${after.title}`} title={`Next: ${after.title}`}>›</Link> : <span aria-hidden="true">›</span>}
            </span>
          )}
          <button type="button" className={styles.sylBtn} onClick={() => setOpen(true)} aria-haspopup="dialog">☰ Syllabus</button>
        </div>
        <span className={styles.track} aria-hidden="true"><i style={{ width: `${(100 * finished) / Math.max(1, units.length)}%` }} /></span>
      </nav>

      <div className={styles.frame}>
      <aside ref={side} className={styles.side} aria-label="Course outline">
        <div className={styles.sideHead}>
          <div className={styles.sideTop}>
            <b>{courseTitle}</b>
            <button ref={closeBtn} type="button" className={styles.closeSide} onClick={closeOutline} aria-label="Close the lesson list" title="Close the list and focus on the lesson">✕ Close</button>
          </div>
          <span>{finished} of {units.length} lessons done</span>
          <ProgressBar done={finished} total={Math.max(1, units.length)} label="Course progress" />
        </div>
        <Outline modules={modules} currentHref={currentHref} store={store} />
      </aside>
      <div className={styles.body}>
        <h1 className={styles.title}>{title}</h1>
        <div ref={tabs} className={styles.tabs} role="tablist" aria-label="Lesson steps">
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
        {(before || after) && (
          <nav className={styles.around} aria-label="Previous and next lesson">
            {before ? <Link href={before.href}><small>← Previous lesson</small>{before.title}</Link> : <span />}
            {after ? <Link href={after.href} className={styles.after}><small>Next lesson →</small>{after.title}</Link> : <span />}
          </nav>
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
            <Outline modules={modules} currentHref={currentHref} store={store} onPick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
