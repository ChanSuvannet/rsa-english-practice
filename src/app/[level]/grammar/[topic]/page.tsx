import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getTopic, getTopics } from "@/lib/content";
import { levelSummary, nextInOrder } from "@/lib/summary";
import { grammarKey } from "@/lib/progress/keys";
import { PracticeList } from "@/components/PracticeList";
import { ReportLink } from "@/components/ReportLink";
import { Glossary, LearnBlock, Section, Trap, UnitHeader } from "../../_components/Lesson";
import { LockNotice } from "../../_components/LockNotice";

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
  const next = nextInOrder(summary.units, `/${level.slug}/grammar/${topic.id}`);
  let n = 0;
  return (
    <main className="narrow">
      <UnitHeader level={level} track="Grammar" title={topic.title} goal={topic.goal} goalKm={topic.goalKm} />
      <LockNotice level={level} levels={levels} />
      <Section n={++n} title="Learn"><LearnBlock learn={topic.learn} learnKm={topic.learnKm} examples={topic.examples} /></Section>
      <Section n={++n} title="Watch out in the exam"><Trap html={topic.trap} /></Section>
      {topic.words.length > 0 && <Section n={++n} title="Hard words"><Glossary words={topic.words} /></Section>}
      <Section n={++n} title="Practice">
        <PracticeList questions={topic.questions} storageKey={grammarKey(level.slug, topic.id)} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} backHref={`/${level.slug}`} />
      </Section>
      <ReportLink title={`${level.id} Grammar: ${topic.title}`} />
    </main>
  );
}
