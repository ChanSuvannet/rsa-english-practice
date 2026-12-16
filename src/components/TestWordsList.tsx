"use client";
// The TOEFL & IELTS word sets of one level, with each set's status on this device.
import Link from "next/link";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { testKey, type UnitRecord } from "@/lib/progress/keys";
import { isTestDone, testHref } from "@/lib/testprep";
import { Icon } from "@/components/Icon";
import styles from "./TestWordsList.module.css";

export type TestSetRef = { n: number; topic: string; topicKm: string; count: number };

export function TestWordsList({ slug, sets, store: injected }: { slug: string; sets: TestSetRef[]; store?: ProgressStore }) {
  const store = useStore(injected);
  if (sets.length === 0) return <p className={styles.empty}>These word sets are being written.</p>;
  const done = (n: number) => (store ? isTestDone(store, slug, n) : false);
  const next = sets.find((s) => !done(s.n))?.n;
  const doneCount = sets.filter((s) => done(s.n)).length;
  return (
    <div>
      <p className={styles.count}>{doneCount} of {sets.length} sets done</p>
      <ol className={styles.list}>
        {sets.map((s) => {
          const r = store?.get<UnitRecord>(testKey(slug, s.n));
          const answered = r?.answers ? Object.keys(r.answers).length : 0;
          const isDone = done(s.n);
          return (
            <li key={s.n}>
              <Link href={testHref(slug, s.n)} className={`${styles.row} ${isDone ? styles.done : ""} ${s.n === next ? styles.next : ""}`}>
                <span className={styles.ico}>{isDone ? <Icon name="check" size={15} /> : s.n}</span>
                <span className={styles.txt}>
                  <b>Set {s.n} · {s.topic}</b>
                  <small lang="km">{s.topicKm} · {s.count} words</small>
                </span>
                {isDone ? <span className={styles.score}>{r?.best ?? 0}/10</span>
                  : answered > 0 ? <span className={styles.meta}>{answered} answered</span>
                  : s.n === next ? <span className={styles.nextTag}>Next</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
