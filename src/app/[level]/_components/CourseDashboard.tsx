"use client";
// The course page of a level: a course landing page – header, a sticky card with progress and Continue,
// what you will learn, the course content (one folding row per module) and the final exam.
import Link from "next/link";
import type { LevelInfo } from "@/types/content";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { buildModules, examStatus, isUnitDone, levelProgress, nextUnit, type UnitRef } from "@/lib/progress/course";
import type { UnitRecord } from "@/lib/progress/keys";
import { ProgressBar } from "@/components/ProgressBar";
import { CourseCover } from "@/components/CourseCover";
import { courseOutline, LESSON_MINUTES } from "@/lib/outline";
import { ProgressRing } from "@/components/ProgressRing";
import { LockNotice } from "./LockNotice";
import { Icon } from "@/components/Icon";
import styles from "./dashboard.module.css";

const COLUMN = { vocab: "Vocabulary", grammar: "Grammar", reading: "Reading" } as const;
const KIND = { vocab: { icon: "words", label: "Words" }, grammar: { icon: "grammar", label: "Grammar" }, reading: { icon: "reading", label: "Reading" } } as const;

export function CourseDashboard({ summary, levels, store: injected, children }: { summary: LevelSummary; levels: LevelInfo[]; store?: ProgressStore; children?: React.ReactNode }) {
  const store = useStore(injected);
  const { info } = summary;
  const slug = info.slug;
  const reward = levels.some((l) => l.order > info.order) ? "open the next level" : "finish the course";
  const modules = buildModules(slug, summary.sets, summary.topics, summary.passages);
  const units = modules.flatMap((m) => m.units);
  const p = store ? levelProgress(store, units) : { done: 0, total: units.length, vocab: [0, 0], grammar: [0, 0], reading: [0, 0] };
  const next = store ? nextUnit(store, units) : units[0] ?? null;
  const ex = store ? examStatus(store, slug) : null;
  const known = store ? summary.sets.reduce((s, x) => s + (store.get<UnitRecord>(`rsa-${slug}-vocab-${x.n}`)?.known?.length ?? 0), 0) : 0;
  const done = (u: UnitRef) => !!store && isUnitDone(store, u.kind, slug, u.id);
  const status = (u: UnitRef) => {
    if (!store) return "";
    const r = store.get<UnitRecord>(u.key);
    if (done(u)) return r?.best !== undefined ? `✓ ${r.best}` : "✓";
    const a = r?.answers ? Object.keys(r.answers).length : 0;
    return a ? `${a} answered` : "";
  };
  const currentModule = next ? modules.find((m) => m.units.includes(next))?.n : undefined;
  const soon = summary.sets.filter((s) => !s.complete);

  const total = (u: UnitRef) => u.kind === "vocab" ? 10 : u.kind === "grammar" ? summary.topics.find((t) => t.id === u.id)?.count ?? 20 : summary.passages.find((x) => x.id === u.id)?.count ?? 10;
  const rowStatus = (u: UnitRef, isNext: boolean) => {
    if (!store) return "";
    const r = store.get<UnitRecord>(u.key);
    if (done(u)) return `${r?.best ?? total(u)}/${total(u)}`;
    const a = r?.answers ? Object.keys(r.answers).length : 0;
    return a ? `${a} answered` : isNext ? "Next" : "";
  };
  // Reading parts are numbered through the whole level (Reading part 1 … 50)
  const readingNo = (u: UnitRef) => summary.passages.findIndex((x) => x.id === u.id) + 1;

  const outline = courseOutline(modules);
  const minutes = (list: UnitRef[]) => list.reduce((n, u) => n + LESSON_MINUTES[u.kind], 0);
  const time = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${m} min`);
  const words = summary.sets.reduce((s, x) => s + (x.count ?? 0), 0);
  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
  const openModule = currentModule ?? (p.done ? undefined : modules[0]?.n);

  return (
    <div className={`lv-${slug}`}>
      <header className={styles.hero}>
        <div className={`wrap ${styles.heroIn}`}>
          <nav className={styles.crumb} aria-label="Breadcrumb"><Link href="/#course">Courses</Link><span aria-hidden="true">›</span><span>{info.id} {info.name}</span></nav>
          <span className={styles.eyebrow}>Level {info.id} course · free</span>
          <div className={styles.titleRow}><h1>{info.name}</h1></div>
          <p className={styles.lead}>Learn the words, grammar and reading skills of level {info.id}, one short lesson at a time, with Khmer help and instant feedback – then pass the {info.id} exam to {reward}.</p>
          {units.length > 0 && (
            <ul className={styles.heroMeta}>
              <li><Icon name="review" size={16} />{modules.length} modules · {units.length} lessons</li>
              <li><Icon name="clock" size={16} />about {outline.hours} hours</li>
              <li><Icon name="calendar" size={16} />{outline.weeks} weeks at 45 min a day</li>
              <li><Icon name="exam" size={16} />Level exam</li>
            </ul>
          )}
        </div>
      </header>

      <div className={`wrap ${styles.layout}`}>
        <aside className={styles.side} aria-label="Your progress">
          <div className={styles.sideCard}>
            <CourseCover code={info.id} kicker={`Level ${info.id} course`} size="panel" />
            <div className={styles.sideBody}>
              <div className={styles.stats}>
                <ProgressRing pct={pct} size={4.6} label={`${info.id} complete`} />
                <ul>
                  <li><b>{p.done}</b> / {p.total} lessons</li>
                  <li><b>{known}</b> words known</li>
                  <li><b>{ex?.passed ? "Passed ✓" : ex?.taken ? `${ex.best}` : "–"}</b> exam</li>
                </ul>
              </div>
              {next ? <Link className={styles.go} href={next.href}>{p.done ? "Continue learning →" : "Start learning →"}</Link> : units.length ? <span className={styles.allDone}>All lessons done ✓</span> : null}
              <Link className={styles.ghost} href={`/${slug}/exam`}>{info.id} exam</Link>
              {ex?.passed && <Link className={styles.ghost} href={`/${slug}/certificate`}><Icon name="trophy" size={15} /> Your {info.id} certificate</Link>}
              {next && <p className={styles.nextUp}>Next up: <b>{next.title}</b> · {KIND[next.kind].label}</p>}
              {units.length > 0 && (
                <>
                  <h2 className={styles.incHead}>This course includes</h2>
                  <ul className={styles.includes}>
                    <li><Icon name="words" size={16} />{words.toLocaleString("en-US")} words with Khmer</li>
                    <li><Icon name="grammar" size={16} />{summary.topics.length} grammar lessons</li>
                    <li><Icon name="reading" size={16} />{summary.passages.length} reading passages</li>
                    <li><Icon name="exam" size={16} />150-question level exam</li>
                    <li><Icon name="trophy" size={16} />Certificate when you pass</li>
                    <li><Icon name="review" size={16} />Review of your mistakes</li>
                  </ul>
                </>
              )}
            </div>
          </div>
        </aside>

        <div className={styles.main}>
          {units.length > 0 && (
            <nav className={styles.sections} aria-label="On this page">
              <a href="#about">What you will learn</a>
              <a href="#content">Course content</a>
              <a href="#exam">Exam and certificate</a>
            </nav>
          )}
          <LockNotice level={info} levels={levels} store={store ?? undefined} />
          <div id="about" className={styles.anchor}>{children}</div>
          <div id="content" className={`${styles.contentHead} ${styles.anchor}`}>
            <h2 className={styles.h2}>Course content</h2>
            {units.length > 0 && <span className={styles.contentMeta}>{modules.length} modules · {units.length} lessons · about {outline.hours} h</span>}
          </div>
          <p className={styles.legend}><span className={`${styles.k} ${styles.vocab}`}><Icon name="words" size={14} /></span> words <span className={`${styles.k} ${styles.grammar}`}><Icon name="grammar" size={14} /></span> grammar <span className={`${styles.k} ${styles.reading}`}><Icon name="reading" size={14} /></span> reading · open a module, then tap a lesson</p>
          {modules.length === 0 && <p className={styles.soon}>This course is coming soon.</p>}
          <ol className={styles.path}>
            {modules.map((m) => {
              const d = m.units.filter(done).length;
              const complete = d === m.units.length;
              const isCurrent = m.n === currentModule;
              const cols = (["vocab", "grammar", "reading"] as const).map((k) => ({ k, units: m.units.filter((u) => u.kind === k) }));
              return (
                <li key={m.n} className={`${styles.stop} ${complete ? styles.stopDone : ""} ${isCurrent ? styles.stopNow : ""}`}>
                  <details className={styles.module} open={m.n === openModule}>
                    <summary className={styles.modSum}>
                      <span className={styles.node} aria-hidden="true">{complete ? "✓" : m.n}</span>
                      <span className={styles.modInfo}>
                        <span className={styles.modLabel}>Module {m.n}{isCurrent ? " · you are here" : ""}</span>
                        <h3 className={styles.modTitle}>{m.title}</h3>
                        <span className={styles.modMeta}>{m.units.length} lessons · {time(minutes(m.units))}</span>
                      </span>
                      <span className={styles.modRight}>
                        <span className={styles.modCount}>{d}/{m.units.length}</span>
                        <span className={styles.chev} aria-hidden="true" />
                      </span>
                    </summary>
                    <div className={styles.card} role="group" aria-label={`Module ${m.n}: ${m.title}`}>
                      <ProgressBar done={d} total={m.units.length} label={`Module ${m.n}`} />
                      <div className={styles.cols}>
                        {cols.map(({ k, units: list }) => (
                          <div key={k} className={`${styles.col} ${styles[k]}`}>
                            <h4 className={styles.colHead}>
                              <span className={styles.chipIco}><Icon name={KIND[k].icon} size={15} /></span>{COLUMN[k]}
                              <span className={styles.colCount}>{list.filter(done).length}/{list.length}</span>
                            </h4>
                            {list.length === 0 && <p className={styles.none}>–</p>}
                            {list.map((u) => {
                              const st = status(u);
                              const isNext = next?.href === u.href;
                              const label = u.kind === "reading" ? `Reading part ${readingNo(u)}` : u.kind === "grammar" ? "Grammar lesson" : u.title;
                              return (
                                <Link key={u.href} href={u.href} title={u.title} aria-label={`${label}${u.kind !== "vocab" ? `: ${u.title}` : ""}${st ? ` · ${st}` : ""}`}
                                  className={`${styles.row} ${done(u) ? styles.rowDone : ""} ${isNext ? styles.rowNext : ""}`}>
                                  <span className={styles.rowMark} aria-hidden="true">{done(u) ? "✓" : isNext ? "▶" : "○"}</span>
                                  <span className={styles.rowText}>
                                    <b>{label}</b>
                                    {u.kind !== "vocab" && <small>{u.title}</small>}
                                  </span>
                                  <span className={styles.rowStatus}>{rowStatus(u, isNext) || `${LESSON_MINUTES[u.kind]} min`}</span>
                                </Link>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
            {modules.length > 0 && (
              <li id="exam" className={`${styles.stop} ${styles.finish} ${styles.anchor}`}>
                <div className={`${styles.examCard}`}>
                  <span className={styles.examIco}><Icon name="trophy" size={26} /></span>
                  <div>
                    <span className={styles.modLabel}>Finish line</span>
                    <h3 className={styles.examTitle}>{info.id} level exam</h3>
                    <p>150 questions (60 Grammar · 45 Vocabulary · 45 Reading), about 135 minutes. Pass with 70% to {reward} and get your {info.id} certificate.</p>
                    {!info.examReady && <p className={styles.preview}>Preview – not counted: the exam question bank is still being written, so a result will not {reward} yet.</p>}
                    {ex && <p><b>{ex.passed ? "Passed ✓" : ex.inProgress ? "In progress" : ex.taken ? `Best score: ${ex.best}` : "Not taken yet"}</b></p>}
                    <Link className={styles.go} href={`/${slug}/exam`}>{ex?.inProgress ? "Continue the exam →" : "Go to the exam →"}</Link>
                    {" "}<Link className={styles.go} href={`/${slug}/certificate`}>{ex?.passed ? "Your certificate →" : "See the certificate →"}</Link>
                  </div>
                </div>
              </li>
            )}
          </ol>
          {soon.map((s) => (
            <div key={s.n} className={styles.soonRow}><span className={styles.k}><Icon name="words" size={14} /></span><span>Vocabulary part {s.n}</span><span>Coming soon ({s.count ?? 0}/20 words)</span></div>
          ))}
        </div>
      </div>
      {next && (
        <div className={styles.dock} role="region" aria-label="Your next lesson">
          <span className={styles.dockText}><small>{p.done ? `${pct}% done · next lesson` : "First lesson"}</small><b>{next.title}</b></span>
          <Link className={styles.dockGo} href={next.href} aria-label="Open the next lesson">{p.done ? "Go on" : "Begin"} →</Link>
        </div>
      )}
    </div>
  );
}
