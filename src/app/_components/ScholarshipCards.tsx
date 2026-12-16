"use client";
// The scholarship practice tests as cards, each with its status on this device.
import Link from "next/link";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { SCHOLARSHIP_MINUTES, SCHOLARSHIP_SIZE, scholarshipKey, scholarshipStatus, type ScholarshipRecord } from "@/lib/scholarship";
import { Icon } from "@/components/Icon";
import styles from "./home.module.css";

export function ScholarshipCards({ tests, store: injected }: { tests: { id: string; title: string }[]; store?: ProgressStore }) {
  const store = useStore(injected);
  if (tests.length === 0) return <p className="muted">The scholarship tests are being written.</p>;
  return (
    <div className={styles.folders}>
      {tests.map((t) => {
        const status = scholarshipStatus(store?.get<ScholarshipRecord>(scholarshipKey(t.id)));
        return (
          <Link key={t.id} href={`/scholarship/${t.id}`} className={`${styles.folder} ${styles.folderSch} lift`}>
            <span className={styles.folderKind}><span className={styles.folderIco}><Icon name="trophy" size={16} /></span>Scholarship</span>
            <span className={styles.folderTitle}>{t.title}</span>
            <span className={styles.folderNote}>15 grammar · 15 vocabulary · 2 passages – hard</span>
            <span className={styles.folderFoot}><span>{SCHOLARSHIP_SIZE} questions · {SCHOLARSHIP_MINUTES} min</span><span>{status}</span></span>
          </Link>
        );
      })}
    </div>
  );
}
