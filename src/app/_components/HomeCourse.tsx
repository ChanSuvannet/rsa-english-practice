"use client";
// Home page course area: a "Continue learning" card and one course card per level.
import Link from "next/link";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { buildModules, examStatus, isLevelOpen, levelProgress, nextUnit } from "@/lib/progress/course";
import { courseOutline } from "@/lib/outline";
import { CourseCover } from "@/components/CourseCover";
import { HomeRoad, type RoadStop } from "./HomeRoad";
import { Icon, type IconName } from "@/components/Icon";
import styles from "./home.module.css";

const KIND = { vocab: "Words", grammar: "Grammar", reading: "Reading" } as const;
const KIND_ICON = { vocab: "words", grammar: "grammar", reading: "reading" } as const;
const HOW: [IconName, string, string][] = [
  ["words", "Learn", "Short lessons: flashcards, a teacher's grammar lesson, a reading text – with Khmer help."],
  ["target", "Practise", "Quiz questions in the real exam style, with an explanation for every answer."],
  ["review", "Review", "Every mistake goes to your review list until you get it right."],
  ["trophy", "Pass", "Take the level exam: 70% opens the next level. Then the full practice papers."],
];
const BLURB: Record<string, string> = {
  B1: "Everyday public-service English: core words, the main tenses and finding the main idea.",
  B2: "Longer texts and trickier grammar: passives, conditionals, inference.",
  C1: "Formal English for policy and administration: inversion, participle clauses, tone.",
  C2: "Exam-level precision: nuance, register and fast reading of dense texts.",
};

export function HomeCourse({ levels, store: injected, children }: { levels: LevelSummary[]; store?: ProgressStore; children?: React.ReactNode }) {
  const store = useStore(injected);
  const infos = levels.map((l) => l.info);
  const open = (slug: string) => (store ? isLevelOpen(store, infos, slug) : slug === infos[0]?.slug);
  const withUnits = levels.map((l) => ({ ...l, units: buildModules(l.info.slug, l.sets, l.topics, l.passages).flatMap((m) => m.units) }));
  let cont: { level: (typeof withUnits)[number]; unit: NonNullable<ReturnType<typeof nextUnit>> } | null = null;
  for (const l of [...withUnits].filter((x) => open(x.info.slug)).reverse()) {
    const u = store ? nextUnit(store, l.units) : l.units[0] ?? null;
    if (u) { cont = { level: l, unit: u }; break; }
  }
  const started = !!store && withUnits.some((l) => levelProgress(store, l.units).done > 0);
  // "You are here" is the level of the Continue card.
  const stops: RoadStop[] = withUnits.map((l) => {
    const p = store ? levelProgress(store, l.units) : { done: 0, total: l.units.length };
    const passed = !!store && examStatus(store, l.info.slug).passed;
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    const status: RoadStop["status"] = !l.units.length ? "soon" : passed ? "done" : cont?.level.info.slug === l.info.slug ? "now" : open(l.info.slug) ? "open" : "locked";
    return { slug: l.info.slug, id: l.info.id, name: l.info.name, lessons: l.units.length, status, pct };
  });

  return (
    <>
      <div className={`lv-${cont?.level.info.slug ?? "b1"} ${styles.go}`}>
        <span className={styles.goIco}><Icon name={cont ? KIND_ICON[cont.unit.kind] : "trophy"} size={24} /></span>
        <div className={styles.goTxt}>
          <div className={styles.goLab}>{cont ? (started ? "Continue learning" : "Start the course") : "All available lessons done"}</div>
          <div className={styles.goWhat}>{cont ? cont.unit.title : "Great work! Take a level exam or a practice paper while new lessons are added."}</div>
          {cont && <div className={styles.goSub}>{cont.level.info.id} {cont.level.info.name} · {KIND[cont.unit.kind]}</div>}
        </div>
        {cont ? <Link className={styles.goBtn} href={cont.unit.href}>{started ? "Continue →" : "Start →"}</Link> : <a className={styles.goBtn} href="#papers">Practice papers →</a>}
      </div>

      <p className="eyebrow">01 · Choose your course</p>
      <h2 id="course" className={styles.h2}>Courses</h2>
      <p className={styles.sub}>Four levels, B1 to C2. Each course has short lessons in words, grammar and reading, and ends with a level exam: pass it with 70% to open the next course – or take any exam early to skip ahead.</p>
      <div className={styles.levels}>
        {withUnits.map((l) => {
          const isOpen = open(l.info.slug);
          const p = store ? levelProgress(store, l.units) : { done: 0, total: l.units.length };
          const ex = store ? examStatus(store, l.info.slug) : { passed: false, taken: false, best: 0, inProgress: false };
          const mods = buildModules(l.info.slug, l.sets, l.topics, l.passages);
          const { hours } = courseOutline(mods);
          const empty = l.units.length === 0;
          const words = l.sets.reduce((s, x) => s + (x.count ?? 0), 0);
          const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
          const action = empty ? "Coming soon" : ex.passed ? "Review course" : !isOpen ? "Preview course" : p.done ? "Continue" : "Start course";
          return (
            <Link key={l.info.slug} href={`/${l.info.slug}`} className={`lv-${l.info.slug} ${styles.level} lift ${isOpen ? "" : styles.locked}`}>
              <CourseCover code={l.info.id} kicker={`Level ${l.info.id} course`} locked={!isOpen && !empty} />
              <div className={styles.lvBody}>
                <div className={styles.lvTags}>
                  {empty ? <span className={styles.tag}>Coming soon</span> : ex.passed ? <span className={`${styles.tag} ${styles.tagOk}`}>Passed ✓</span> : p.done ? <span className={`${styles.tag} ${styles.tagGo}`}>In progress</span> : <span className={styles.tag}>Free</span>}
                </div>
                <h3 className={styles.lvName}>{l.info.name}</h3>
                <p className={styles.blurb}>{BLURB[l.info.id]}</p>
                {!empty && (
                  <ul className={styles.meta}>
                    <li><Icon name="review" size={14} />{p.total} lessons</li>
                    <li><Icon name="clock" size={14} />{hours} h</li>
                    <li><Icon name="words" size={14} />{words} words</li>
                    <li><Icon name="exam" size={14} />Level exam</li>
                  </ul>
                )}
                {!empty && (
                  <div className={styles.lvProgress}>
                    <span className={styles.bar}><i style={{ width: `${pct}%` }} /></span>
                    <span>{pct}%</span>
                  </div>
                )}
                <span className={styles.lvAction}>{action}{!empty && " →"}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <HomeRoad stops={stops} />

      <ol className={styles.how} aria-label="How the course works">
        {HOW.map(([icon, title, text], i) => (
          <li key={title}>
            <span className={styles.howIco}><Icon name={icon} size={20} /></span>
            <span className={styles.howNo}>Step {i + 1}</span>
            <b>{title}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      {children && <p className="eyebrow">02 · Your study desk</p>}
      {children}
    </>
  );
}
