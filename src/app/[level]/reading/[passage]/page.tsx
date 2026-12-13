import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getPassage, getPassages } from "@/lib/content";
import { levelSummary, nextInOrder } from "@/lib/summary";
import { readingKey } from "@/lib/progress/keys";
import { PracticeList } from "@/components/PracticeList";
import { ReportLink } from "@/components/ReportLink";
import { Glossary, LearnBlock, Passage, Section, Trap, UnitHeader } from "../../_components/Lesson";
import { LockNotice } from "../../_components/LockNotice";

type Params = { params: Promise<{ level: string; passage: string }> };

export async function generateStaticParams() {
  const out: { level: string; passage: string }[] = [];
  for (const l of await getLevels()) for (const x of await getPassages(l.slug)) out.push({ level: l.slug, passage: x.id });
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await params;
  const x = await getPassage(p.level, p.passage);
  return { title: x ? `${x.skill} – ${p.level.toUpperCase()} Reading` : "Not found" };
}

export default async function PassagePage({ params }: Params) {
  const p = await params;
  const level = await getLevel(p.level);
  const x = level ? await getPassage(level.slug, p.passage) : null;
  if (!level || !x) notFound();
  const [summary, levels] = await Promise.all([levelSummary(level), getLevels()]);
  const next = nextInOrder(summary.units, `/${level.slug}/reading/${x.id}`);
  let n = 0;
  return (
    <main className="narrow">
      <UnitHeader level={level} track="Reading" title={x.skill} goal={x.goal} goalKm={x.goalKm} />
      <LockNotice level={level} levels={levels} />
      <Section n={++n} title="Learn the skill"><LearnBlock learn={x.learn} learnKm={x.learnKm} examples={x.examples} /></Section>
      <Section n={++n} title="Watch out in the exam"><Trap html={x.trap} /></Section>
      {x.words.length > 0 && <Section n={++n} title="Hard words"><Glossary words={x.words} /></Section>}
      <Section n={++n} title="Read and answer">
        <Passage html={x.passage} />
        <PracticeList questions={x.questions} storageKey={readingKey(level.slug, x.id)} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} backHref={`/${level.slug}`} />
      </Section>
      <ReportLink title={`${level.id} Reading: ${x.skill}`} />
    </main>
  );
}
