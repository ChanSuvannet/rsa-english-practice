"use client";
// Home page course area: a "Continue learning" card and one course card per level.
import Link from "next/link";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { buildModules, examStatus, isLevelOpen, levelProgress, nextUnit } from "@/lib/progress/course";
import { ProgressRing } from "@/components/ProgressRing";
import { Icon } from "@/components/Icon";
import styles from "./home.module.css";

const KIND = { vocab: "Words", grammar: "Grammar", reading: "Reading" } as const;
const KIND_ICON = { vocab: "words", grammar: "grammar", reading: "reading" } as const;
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

      {children && <p className="eyebrow">01 · Your study desk</p>}
      {children}

      <p className="eyebrow">02 · Choose your course</p>
      <h2 id="course" className={styles.h2}>Courses</h2>
      <p className={styles.sub}>Four levels, B1 to C2. Each course has short lessons in words, grammar and reading, and ends with a level exam: pass it with 70% to open the next course – or take any exam early to skip ahead.</p>
      <div className={styles.levels}>
        {withUnits.map((l) => {
          const isOpen = open(l.info.slug);
          const p = store ? levelProgress(store, l.units) : { done: 0, total: l.units.length };
          const ex = store ? examStatus(store, l.info.slug) : { passed: false, taken: false, best: 0, inProgress: false };
          const modules = buildModules(l.info.slug, l.sets, l.topics, l.passages).length;
          const empty = l.units.length === 0;
          const words = l.sets.reduce((s, x) => s + (x.count ?? 0), 0);
          return (
            <Link key={l.info.slug} href={`/${l.info.slug}`} className={`lv-${l.info.slug} ${styles.level} lift ${isOpen ? "" : styles.locked}`}>
              <div className={styles.lvHead} data-code={l.info.id}>
                <span className={styles.badge}>{l.info.id}</span>
                {empty ? <span className={styles.tag}>Coming soon</span> : ex.passed ? <span className={`${styles.tag} ${styles.tagOk}`}>Passed ✓</span> : !isOpen ? <span className={styles.tag}><Icon name="lock" size={12} /> Locked</span> : null}
              </div>
              <div className={styles.lvBody}>
                <h3 className={styles.lvName}>{l.info.name}</h3>
                <p className={styles.blurb}>{BLURB[l.info.id]}</p>
                {!empty && (
                  <ul className={styles.tracks}>
                    <li><Icon name="words" size={15} />{words} words</li>
                    <li><Icon name="grammar" size={15} />{l.topics.length} topics</li>
                    <li><Icon name="reading" size={15} />{l.passages.length} texts</li>
                  </ul>
                )}
                <div className={styles.lvFoot}>
                  {!empty && <ProgressRing pct={p.total ? (p.done / p.total) * 100 : 0} size={3.2} label={`${l.info.id} progress`} />}
                  <span className={styles.lvMeta}>{empty ? "Lessons are being written" : `${modules} module${modules === 1 ? "" : "s"} · ${p.total} lessons`}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
