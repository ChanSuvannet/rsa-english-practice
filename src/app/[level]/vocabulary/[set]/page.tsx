import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getSet, getSets } from "@/lib/content";
import { levelSummary, nextInOrder } from "@/lib/summary";
import { makeSetQuiz } from "@/lib/quiz";
import { ReportLink } from "@/components/ReportLink";
import { UnitHeader } from "../../_components/Lesson";
import { LockNotice } from "../../_components/LockNotice";
import { VocabSet } from "../../_components/VocabSet";

type Params = { params: Promise<{ level: string; set: string }> };

export async function generateStaticParams() {
  const out: { level: string; set: string }[] = [];
  for (const l of await getLevels()) for (const s of await getSets(l.slug)) if (s.complete) out.push({ level: l.slug, set: String(s.n) });
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { level, set } = await params;
  return { title: `${level.toUpperCase()} Word set ${set}` };
}

export default async function SetPage({ params }: Params) {
  const p = await params;
  const level = await getLevel(p.level);
  const set = level ? await getSet(level.slug, Number(p.set)) : null;
  if (!level || !set || !set.complete) notFound();
  const [summary, levels] = await Promise.all([levelSummary(level), getLevels()]);
  const next = nextInOrder(summary.units, `/${level.slug}/vocabulary/${set.n}`);
  const title = `Word set ${set.n}`;
  return (
    <main className="narrow">
      <UnitHeader level={level} track="Vocabulary" title={title} goal={`Learn these 20 words, then score 7/10 or more in the quiz.`} goalKm="រៀនពាក្យទាំង ២០ នេះ ហើយធ្វើតេស្តឲ្យបាន ៧/១០ ឬច្រើនជាងនេះ។" />
      <LockNotice level={level} levels={levels} />
      <VocabSet slug={level.slug} n={set.n} words={set.words} quiz={makeSetQuiz(set.words, set.n)} nextHref={next?.href} nextLabel={next ? `Next: ${next.title} →` : undefined} />
      <ReportLink title={`${level.id} ${title}`} />
    </main>
  );
}
