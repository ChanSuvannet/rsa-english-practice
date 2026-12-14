import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getSet, getSets } from "@/lib/content";
import { levelSummary, moduleLabel, nextInOrder } from "@/lib/summary";
import { makeSetQuiz } from "@/lib/quiz";
import { vocabKey } from "@/lib/progress/keys";
import { VOCAB_PASS } from "@/lib/progress/course";
import { LessonShell } from "@/components/LessonShell";
import { Flashcards } from "@/components/Flashcards";
import { QuizStepper } from "@/components/QuizStepper";
import { ReportLink } from "@/components/ReportLink";
import { Goal, Intro } from "../../_components/Lesson";
import { LockNotice } from "../../_components/LockNotice";

type Params = { params: Promise<{ level: string; set: string }> };

export async function generateStaticParams() {
  const out: { level: string; set: string }[] = [];
  for (const l of await getLevels()) for (const s of await getSets(l.slug)) if (s.complete) out.push({ level: l.slug, set: String(s.n) });
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { level, set } = await params;
  return { title: `${level.toUpperCase()} Vocabulary part ${set}` };
}

export default async function SetPage({ params }: Params) {
  const p = await params;
  const level = await getLevel(p.level);
  const set = level ? await getSet(level.slug, Number(p.set)) : null;
  if (!level || !set || !set.complete) notFound();
  const [summary, levels] = await Promise.all([levelSummary(level), getLevels()]);
  const href = `/${level.slug}/vocabulary/${set.n}`;
  const next = nextInOrder(summary.units, href);
  const key = vocabKey(level.slug, set.n);
  const title = `Vocabulary part ${set.n}`;
  return (
    <main>
      <LessonShell
        courseHref={`/${level.slug}`} courseTitle={`${level.id} ${level.name}`} moduleLabel={moduleLabel(summary, href)}
        title={title} kindLabel="Words" storageKey={key} modules={summary.modules} currentHref={href}
        steps={[
          { label: "Flashcards", content: <><LockNotice level={level} levels={levels} /><Goal goal={`Learn these ${set.words.length} words, then score ${VOCAB_PASS}/10 or more in the quiz.`} goalKm="រៀនពាក្យទាំងនេះ ហើយធ្វើតេស្តឲ្យបាន ៧/១០ ឬច្រើនជាងនេះ។" /><Flashcards words={set.words} storageKey={key} /></> },
          { label: "Quiz", content: <><Intro>10 questions about the words in this set. Score {VOCAB_PASS}/10 or more to finish the lesson.</Intro><QuizStepper questions={makeSetQuiz(set.words, set.n)} storageKey={key} passScore={VOCAB_PASS} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} backHref={`/${level.slug}`} /><ReportLink title={`${level.id} ${title}`} /></> },
        ]}
      />
    </main>
  );
}
