// Beside a year's papers or tests: how far you are, your best score, and what each one contains.
import { ProgressBar } from "@/components/ProgressBar";
import type { TestPart } from "@/lib/testParts";
import { TestParts } from "@/components/TestPaper";
import styles from "./home.module.css";

type Props = { taken: number; total: number; /** best score so far, null before the first test */ best: number | null; max: number; minutes: number; parts: TestPart[] };

export function SetSide({ taken, total, best, max, minutes, parts }: Props) {
  return (
    <aside className={styles.side} aria-label="Your progress">
      <h2>Your progress</h2>
      <p className={styles.sideNow}><b>{taken} of {total}</b> taken</p>
      <ProgressBar done={taken} total={total} label="Taken" />
      {best !== null && <p className={styles.sideBest}>Best score <b>{best} / {max}</b></p>}
      <h2>In each one</h2>
      <TestParts parts={parts} />
      <p className={styles.sideNote}>{max} questions in {minutes} minutes. The explanations open after you submit, so finish first and then learn from your mistakes.</p>
    </aside>
  );
}
