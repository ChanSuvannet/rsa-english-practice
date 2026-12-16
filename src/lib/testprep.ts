// The TOEFL & IELTS words track: themed word sets at every level, outside the RSA learning path.
import type { ProgressStore } from "@/lib/progress/store";
import { testKey, type UnitRecord } from "@/lib/progress/keys";
import { VOCAB_PASS } from "@/lib/progress/course";

export const TEST_TRACK = "TOEFL & IELTS words";
export const testHref = (slug: string, n: number) => `/${slug}/toefl-ielts/${n}`;

export const isTestDone = (store: ProgressStore, slug: string, n: number) => (store.get<UnitRecord>(testKey(slug, n))?.best ?? 0) >= VOCAB_PASS;

export function testProgress(store: ProgressStore, slug: string, sets: { n: number }[]): { done: number; total: number } {
  return { done: sets.filter((s) => isTestDone(store, slug, s.n)).length, total: sets.length };
}
