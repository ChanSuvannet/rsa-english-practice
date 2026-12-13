import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLevel, getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { LevelView } from "./_components/LevelView";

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
    <main className="wrap">
      <p style={{ margin: "18px 0 6px" }}><Link href="/#course" style={{ fontWeight: 600, textDecoration: "none" }}>← Course</Link></p>
      <h1 style={{ fontSize: "clamp(1.7rem,5vw,2.4rem)", margin: "0 0 4px" }}>{level.id} · {level.name}</h1>
      <p className="muted" style={{ margin: 0 }}>Learn the words, grammar and reading skills of this level, then pass the level exam.</p>
      <LevelView summary={summary} levels={levels} />
    </main>
  );
}
