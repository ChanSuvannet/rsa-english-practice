import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getPassage, getPassages } from "@/lib/content";
import { levelSummary, moduleLabel, nextInOrder } from "@/lib/summary";
import { readingKey } from "@/lib/progress/keys";
import { LessonShell } from "@/components/LessonShell";
import { QuizStepper } from "@/components/QuizStepper";
import { ReportLink } from "@/components/ReportLink";
import { Examples, Goal, Intro, LearnBlock, ReadingSplit, Trap } from "../../_components/Lesson";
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
  const href = `/${level.slug}/reading/${x.id}`;
  const next = nextInOrder(summary.units, href);
  const key = readingKey(level.slug, x.id);
  return (
    <main>
      <LessonShell
        courseHref={`/${level.slug}`} courseTitle={`${level.id} ${level.name}`} moduleLabel={moduleLabel(summary, href)}
        title={`${x.skill}: ${x.title}`} kindLabel="Reading" storageKey={key} modules={summary.modules} currentHref={href}
        steps={[
          { label: "The skill", content: <><LockNotice level={level} levels={levels} /><Goal goal={x.goal} goalKm={x.goalKm} /><LearnBlock learn={x.learn} learnKm={x.learnKm} />{x.examples.length > 0 && <div style={{ marginTop: 14 }}><Examples examples={x.examples} /></div>}</> },
          { label: "Watch out", content: <><Intro>The traps to avoid when you answer this kind of question.</Intro><Trap html={x.trap} /></> },
          { label: "Read & answer", content: <><ReadingSplit passage={x.passage} words={x.words}><QuizStepper questions={x.questions} storageKey={key} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} backHref={`/${level.slug}`} /></ReadingSplit><ReportLink title={`${level.id} Reading: ${x.skill}`} /></> },
        ]}
      />
    </main>
  );
}
