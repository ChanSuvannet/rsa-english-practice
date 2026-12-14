import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getTopic, getTopics } from "@/lib/content";
import { levelSummary, moduleLabel, nextInOrder } from "@/lib/summary";
import { grammarKey } from "@/lib/progress/keys";
import { LessonShell } from "@/components/LessonShell";
import { QuizStepper } from "@/components/QuizStepper";
import { ReportLink } from "@/components/ReportLink";
import { Examples, Glossary, Goal, Intro, LearnBlock, Trap } from "../../_components/Lesson";
import { LockNotice } from "../../_components/LockNotice";
import { LessonCheck, LessonTeach } from "../../_components/GrammarLesson";

type Params = { params: Promise<{ level: string; topic: string }> };

export async function generateStaticParams() {
  const out: { level: string; topic: string }[] = [];
  for (const l of await getLevels()) for (const t of await getTopics(l.slug)) out.push({ level: l.slug, topic: t.id });
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await params;
  const t = await getTopic(p.level, p.topic);
  return { title: t ? `${t.title} – ${p.level.toUpperCase()} Grammar` : "Not found" };
}

export default async function TopicPage({ params }: Params) {
  const p = await params;
  const level = await getLevel(p.level);
  const topic = level ? await getTopic(level.slug, p.topic) : null;
  if (!level || !topic) notFound();
  const [summary, levels] = await Promise.all([levelSummary(level), getLevels()]);
  const href = `/${level.slug}/grammar/${topic.id}`;
  const next = nextInOrder(summary.units, href);
  const key = grammarKey(level.slug, topic.id);
  return (
    <main>
      <LessonShell
        courseHref={`/${level.slug}`} courseTitle={`${level.id} ${level.name}`} moduleLabel={moduleLabel(summary, href)}
        title={topic.title} kindLabel="Grammar" storageKey={key} modules={summary.modules} currentHref={href}
        steps={[
          { label: "Learn", content: <><LockNotice level={level} levels={levels} /><Goal goal={topic.goal} goalKm={topic.goalKm} />{topic.lesson ? <LessonTeach lesson={topic.lesson} form={topic.learn} learnKm={topic.learnKm} /> : <LearnBlock learn={topic.learn} learnKm={topic.learnKm} />}</> },
          { label: "Examples", content: <><Intro>Read each example and the note that explains the rule.</Intro><Examples examples={topic.examples} /></> },
          { label: "Watch out", content: topic.lesson
            ? <><Intro>Avoid these mistakes, then use the steps to answer exam questions.</Intro><LessonCheck lesson={topic.lesson} trap={topic.trap} /><Glossary words={topic.words} /></>
            : <><Intro>These are the traps the RSA exam uses for this rule.</Intro><Trap html={topic.trap} /><Glossary words={topic.words} /></> },
          { label: "Practice", content: <><QuizStepper questions={topic.questions} storageKey={key} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} backHref={`/${level.slug}`} /><ReportLink title={`${level.id} Grammar: ${topic.title}`} /></> },
        ]}
      />
    </main>
  );
}
