// The practice questions of a level, as a static JSON file for the "Review my mistakes" page.
import { getLevel, getLevels, getPassages, getSets, getTestSets, getTopics } from "@/lib/content";
import { testKey } from "@/lib/progress/keys";
import { testHref } from "@/lib/testprep";
import { levelSummary } from "@/lib/summary";
import { makeSetQuiz } from "@/lib/quiz";
import type { ReviewUnit } from "@/lib/review";
import type { Question } from "@/types/content";

export async function generateStaticParams() {
  return (await getLevels()).map((l) => ({ level: l.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ level: string }> }) {
  const level = await getLevel((await params).level);
  if (!level) return Response.json({ units: [] }, { status: 404 });
  const [summary, sets, topics, passages, testSets] = await Promise.all([levelSummary(level), getSets(level.slug), getTopics(level.slug), getPassages(level.slug), getTestSets(level.slug)]);
  const questionsOf = (kind: string, id: string): Question[] =>
    kind === "vocab" ? (() => { const s = sets.find((x) => String(x.n) === id); return s ? makeSetQuiz(s.words, s.n) : []; })()
    : kind === "grammar" ? topics.find((t) => t.id === id)?.questions ?? []
    : passages.find((p) => p.id === id)?.questions ?? [];
  const units: ReviewUnit[] = summary.units.map((u) => ({ key: u.key, kind: u.kind, title: u.title, href: u.href, questions: questionsOf(u.kind, u.id) }));
  for (const s of testSets) units.push({ key: testKey(level.slug, s.n), kind: "vocab", title: `TOEFL & IELTS set ${s.n} · ${s.topic}`, href: testHref(level.slug, s.n), questions: makeSetQuiz(s.words, 1000 + s.n) });
  return Response.json({ units });
}
