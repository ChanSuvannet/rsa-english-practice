import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getTestSet, getTestSets } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { makeSetQuiz } from "@/lib/quiz";
import { testKey } from "@/lib/progress/keys";
import { VOCAB_PASS } from "@/lib/progress/course";
import { TEST_TRACK, testHref } from "@/lib/testprep";
import { LessonShell } from "@/components/LessonShell";
import { Flashcards } from "@/components/Flashcards";
import { QuizStepper } from "@/components/QuizStepper";
import { ReportLink } from "@/components/ReportLink";
import { Goal, Intro } from "../../_components/Lesson";

type Params = { params: Promise<{ level: string; set: string }> };

export async function generateStaticParams() {
  const out: { level: string; set: string }[] = [];
  for (const l of await getLevels()) for (const s of await getTestSets(l.slug)) out.push({ level: l.slug, set: String(s.n) });
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { level, set } = await params;
  return { title: `${level.toUpperCase()} TOEFL & IELTS words – set ${set}` };
}

export default async function TestSetPage({ params }: Params) {
  const p = await params;
  const level = await getLevel(p.level);
  const set = level ? await getTestSet(level.slug, Number(p.set)) : null;
  if (!level || !set) notFound();
  const [summary, sets] = await Promise.all([levelSummary(level), getTestSets(level.slug)]);
  const href = testHref(level.slug, set.n);
  const next = sets.find((s) => s.n === set.n + 1);
  const key = testKey(level.slug, set.n);
  return (
    <main>
      <LessonShell
        courseHref={`/${level.slug}`} courseTitle={`${level.id} ${level.name}`} moduleLabel={`${TEST_TRACK} · set ${set.n} of ${sets.length}`}
        title={set.topic} kindLabel="TOEFL & IELTS" storageKey={key} modules={summary.modules} currentHref={href}
        steps={[
          { label: "Flashcards", content: <><Goal goal={`Learn ${set.words.length} ${level.id} words for TOEFL and IELTS on “${set.topic}”, with the phrases they are used in. Then score ${VOCAB_PASS}/10 or more in the quiz.`} goalKm={`រៀនពាក្យសម្រាប់ TOEFL និង IELTS ប្រធានបទ «${set.topicKm}» ហើយធ្វើតេស្តឲ្យបាន ៧/១០ ឬច្រើនជាងនេះ។`} /><Flashcards words={set.words} storageKey={key} /></> },
          { label: "Quiz", content: <><Intro>10 questions about the words in this set. Score {VOCAB_PASS}/10 or more to finish it.</Intro><QuizStepper questions={makeSetQuiz(set.words, 1000 + set.n)} storageKey={key} passScore={VOCAB_PASS} nextHref={next ? testHref(level.slug, next.n) : `/${level.slug}#toefl-ielts`} nextLabel={next ? `Next: ${next.topic} →` : "Back to the TOEFL & IELTS sets →"} backHref={`/${level.slug}#toefl-ielts`} /><ReportLink title={`${level.id} ${TEST_TRACK} set ${set.n}`} /></> },
        ]}
      />
    </main>
  );
}
