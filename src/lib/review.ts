// Mistake review: the questions a student answered wrong in their lessons (read from saved progress).
import type { Question } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import type { UnitKind } from "@/lib/progress/course";
import type { UnitRecord } from "@/lib/progress/keys";

export const REVIEW_KEY = "rsa-review"; // { fixed: { "<unit key>#<n>": the wrong option that was fixed } }

export type ReviewUnit = { key: string; kind: UnitKind; title: string; href: string; questions: Question[] };
export type Mistake = { id: string; unit: ReviewUnit; n: number; question: Question; chosen: number };
type ReviewRecord = { fixed?: Record<string, number> };

const fixedOf = (store: ProgressStore): Record<string, number> => {
  const f = store.get<ReviewRecord>(REVIEW_KEY)?.fixed;
  return f && typeof f === "object" ? f : {};
};

export function findMistakes(store: ProgressStore, units: ReviewUnit[]): Mistake[] {
  const fixed = fixedOf(store);
  const out: Mistake[] = [];
  for (const unit of units) {
    const answers = store.get<UnitRecord>(unit.key)?.answers;
    if (!answers || typeof answers !== "object") continue;
    unit.questions.forEach((question, i) => {
      const n = i + 1;
      const chosen = answers[n];
      const id = `${unit.key}#${n}`;
      if (typeof chosen === "number" && chosen !== question.answer && fixed[id] !== chosen) out.push({ id, unit, n, question, chosen });
    });
  }
  return out;
}

export function markFixed(store: ProgressStore, m: Mistake): void {
  store.set(REVIEW_KEY, { fixed: { ...fixedOf(store), [m.id]: m.chosen } });
}
