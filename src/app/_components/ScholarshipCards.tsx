"use client";
// Scholarship tests in year folders (home page and /scholarship) and one year's tests as a road.
import Link from "next/link";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { SCHOLARSHIP_MINUTES, SCHOLARSHIP_PARTS, SCHOLARSHIP_SIZE, scholarshipHref, scholarshipKey, scholarshipStatus, type ScholarshipRecord } from "@/lib/scholarship";
import { Icon } from "@/components/Icon";
import { testParts } from "@/lib/testParts";
import { SetSide } from "./SetSide";
import styles from "./home.module.css";

type TestRef = { id: string; title: string; year: number };

const rec = (store: ProgressStore | null | undefined, id: string) => store?.get<ScholarshipRecord>(scholarshipKey(id));
const taken = (r: ScholarshipRecord | null | undefined) => (r?.attempts ?? 0) > 0;

export function ScholarshipFolders({ years, store: injected }: { years: { year: number; tests: TestRef[] }[]; store?: ProgressStore }) {
  const store = useStore(injected);
  if (years.length === 0) return <p className="muted">The scholarship tests are being written.</p>;
  return (
    <div className={styles.folders}>
      {years.map((y) => (
        <Link key={y.year} href={`/scholarship/${y.year}`} className={`${styles.folder} ${styles.folderSch} lift`}>
          <span className={styles.folderKind}><span className={styles.folderIco}><Icon name="trophy" size={16} /></span>Scholarship set</span>
          <span className={styles.folderTitle}>{y.year}</span>
          <span className={styles.folderNote}>Hard scholarship tests for {y.year}, with up-to-date topics and words.</span>
          <span className={styles.folderFoot}>
            <span>{y.tests.length} test{y.tests.length === 1 ? "" : "s"}</span>
            <span>{y.tests.filter((t) => taken(rec(store, t.id))).length} taken</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ScholarshipRoad({ tests, store: injected }: { tests: TestRef[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const next = tests.find((t) => !taken(rec(store, t.id)));
  return (
    <ol className={styles.road}>
      {tests.map((t, i) => {
        const r = rec(store, t.id);
        const done = taken(r);
        const isNext = next?.id === t.id;
        return (
          <li key={t.id} className={`${styles.roadStop} ${done ? styles.roadDone : ""} ${isNext ? styles.roadNext : ""}`}>
            <span className={styles.roadNode} aria-hidden="true">{done ? "✓" : i + 1}</span>
            <Link className={styles.roadCard} href={scholarshipHref(t)}>
              <span className={styles.roadTop}><b>{t.title}</b>{isNext && <em>Next</em>}</span>
              <span className={styles.roadMeta}>15 grammar · 15 vocabulary · 2 passages · {SCHOLARSHIP_SIZE} questions · {SCHOLARSHIP_MINUTES} min</span>
              <span className={styles.roadStatus}>{scholarshipStatus(r)}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** One year's page: the road of tests with the learner's progress beside it. */
export function ScholarshipSet({ tests, store: injected }: { tests: TestRef[]; store?: ProgressStore }) {
  const store = useStore(injected);
  const done = tests.map((t) => rec(store, t.id)).filter(taken);
  return (
    <div className={styles.set}>
      <ScholarshipRoad tests={tests} store={injected} />
      <SetSide taken={done.length} total={tests.length} best={done.length ? Math.max(...done.map((r) => r?.best ?? 0)) : null}
        max={SCHOLARSHIP_SIZE} minutes={SCHOLARSHIP_MINUTES} parts={testParts(15, 15, 20, SCHOLARSHIP_PARTS)} />
    </div>
  );
}
