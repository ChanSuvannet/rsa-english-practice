// The TOEFL & IELTS words section under a level's learning path.
import type { LevelInfo } from "@/types/content";
import { getTestSets } from "@/lib/content";
import { TestWordsList } from "@/components/TestWordsList";

const BAND: Record<string, string> = { B1: "IELTS 4.5–5.5 · TOEFL everyday and campus topics", B2: "IELTS 5.5–6.5 · TOEFL 70–90", C1: "IELTS 6.5–7.5 · TOEFL 90–110", C2: "IELTS 7.5–9 · TOEFL 110+" };

export async function TestWordsSection({ level }: { level: LevelInfo }) {
  const sets = (await getTestSets(level.slug)).map((s) => ({ n: s.n, topic: s.topic, topicKm: s.topicKm, count: s.words.length }));
  return (
    <section id="toefl-ielts" className={`wrap lv-${level.slug}`} style={{ paddingTop: 8, paddingBottom: 48 }}>
      <p className="eyebrow">Extra · for international exams</p>
      <h2 style={{ margin: "0 0 4px" }}>TOEFL &amp; IELTS words</h2>
      <p className="muted" style={{ margin: "0 0 16px", maxWidth: "72ch" }}>
        {sets.length ? `${sets.length * 20} ${level.id} words` : `${level.id} words`} for TOEFL and IELTS – the topics of lectures, reading texts, essays and graphs ({BAND[level.id] ?? "international exams"}). Each set has flashcards with useful phrases and a 10-question quiz. These sets are extra: they do not change your RSA course progress.
      </p>
      <TestWordsList slug={level.slug} sets={sets} />
    </section>
  );
}
