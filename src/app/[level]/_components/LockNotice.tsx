"use client";
import Link from "next/link";
import type { LevelInfo } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { isLevelOpen } from "@/lib/progress/course";

/** A banner shown on a locked level: contents can be looked at, but the student is pointed to the exam before. */
export function LockNotice({ level, levels, store: injected }: { level: LevelInfo; levels: LevelInfo[]; store?: ProgressStore }) {
  const store = useStore(injected);
  if (!store || isLevelOpen(store, levels, level.slug)) return null;
  const prev = levels.find((l) => l.order === level.order - 1);
  return (
    <div className="card" style={{ borderLeft: "4px solid var(--gold)", margin: "16px 0" }} role="note">
      <b>Locked.</b> <b>Pass the {prev?.id} exam to open {level.id}.</b>{" "}
      {prev && <Link href={`/${prev.slug}/exam`}>Go to the {prev.id} exam</Link>} – or take the{" "}
      <Link href={`/${level.slug}/exam`}>{level.id} exam</Link> now to skip ahead.
    </div>
  );
}
