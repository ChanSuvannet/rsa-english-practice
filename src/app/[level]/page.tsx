import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLevel, getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { CourseDashboard } from "./_components/CourseDashboard";
import { CourseOutline } from "./_components/CourseOutline";
import { TestWordsSection } from "./_components/TestWordsSection";

type Params = { params: Promise<{ level: string }> };

export async function generateStaticParams() {
  return (await getLevels()).map((l) => ({ level: l.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const level = await getLevel((await params).level);
  return { title: level ? `${level.id} ${level.name}` : "Not found" };
}

export default async function LevelPage({ params }: Params) {
  const level = await getLevel((await params).level);
  if (!level) notFound();
  const [summary, levels] = await Promise.all([levelSummary(level), getLevels()]);
  return (
    <main>
      <CourseDashboard summary={summary} levels={levels}>
        <CourseOutline levelId={level.id} outcomes={level.outcomes} modules={summary.modules} />
      </CourseDashboard>
      <TestWordsSection level={level} />
    </main>
  );
}
