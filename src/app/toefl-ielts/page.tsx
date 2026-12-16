import type { Metadata } from "next";
import Link from "next/link";
import { getLevels, getTestSets } from "@/lib/content";
import { TestWordsList } from "@/components/TestWordsList";

export const metadata: Metadata = { title: "TOEFL & IELTS words" };

const BAND: Record<string, string> = { B1: "IELTS 4.5–5.5", B2: "IELTS 5.5–6.5 · TOEFL 70–90", C1: "IELTS 6.5–7.5 · TOEFL 90–110", C2: "IELTS 7.5–9 · TOEFL 110+" };

export default async function TestWordsPage() {
  const levels = await Promise.all((await getLevels()).map(async (l) => ({
    info: l,
    sets: (await getTestSets(l.slug)).map((s) => ({ n: s.n, topic: s.topic, topicKm: s.topicKm, count: s.words.length })),
  })));
  const total = levels.reduce((n, l) => n + l.sets.reduce((m, s) => m + s.count, 0), 0);
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p className="eyebrow" style={{ marginTop: 28 }}>Extra · for international exams</p>
      <h1 style={{ margin: "0 0 6px" }}>TOEFL &amp; IELTS words</h1>
      <p className="muted" style={{ maxWidth: "72ch", margin: "0 0 8px" }}>
        {total} words for TOEFL iBT and IELTS Academic, from B1 to C2, in themed sets of 20: the topics of lectures and reading texts, the language of essays and of graph descriptions. Each word has its Khmer meaning, useful phrases and an example. Each set ends with a 10-question quiz.
      </p>
      <p className="muted" style={{ margin: "0 0 8px" }} lang="km">ពាក្យសម្រាប់ប្រឡង TOEFL និង IELTS ពីកម្រិត B1 ដល់ C2។</p>
      {levels.map(({ info, sets }) => (
        <section key={info.slug} id={info.slug} className={`lv-${info.slug}`} style={{ marginTop: 32 }}>
          <h2 style={{ margin: "0 0 2px" }}>{info.id} {info.name}</h2>
          <p className="muted" style={{ margin: "0 0 12px" }}>{BAND[info.id]} · <Link href={`/${info.slug}`}>open the {info.id} course</Link></p>
          <TestWordsList slug={info.slug} sets={sets} />
        </section>
      ))}
    </main>
  );
}
