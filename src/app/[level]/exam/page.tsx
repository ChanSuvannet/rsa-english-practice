import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExamBank, getLevel, getLevels, getPassages, getSets, getTopics } from "@/lib/content";
import { ReportLink } from "@/components/ReportLink";
import { ExamRunner, type ExamLinks } from "./_components/ExamRunner";

type Params = { params: Promise<{ level: string }> };

export async function generateStaticParams() {
  return (await getLevels()).map((l) => ({ level: l.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: `${(await params).level.toUpperCase()} Level exam` };
}

export default async function ExamPage({ params }: Params) {
  const level = await getLevel((await params).level);
  const bank = level ? await getExamBank(level.slug) : null;
  if (!level || !bank) notFound();
  const slug = level.slug;
  // Links for the "Review these" list after the exam
  const links: ExamLinks = { topics: {}, words: {}, skills: {} };
  for (const t of await getTopics(slug)) links.topics[t.id] = `/${slug}/grammar/${t.id}`;
  for (const s of await getSets(slug)) if (s.complete) for (const w of s.words) links.words[w.word.toLowerCase()] = `/${slug}/vocabulary/${s.n}`;
  for (const p of await getPassages(slug)) links.skills[p.skill] ??= `/${slug}/reading/${p.id}`;
  return (
    <main className="narrow">
      <p style={{ margin: "18px 0 6px" }}><Link href={`/${slug}`} style={{ fontWeight: 600, textDecoration: "none" }}>← {level.id} {level.name}</Link></p>
      <h1 style={{ fontSize: "clamp(1.7rem,5vw,2.3rem)", margin: "0 0 12px" }}>{level.id} level exam</h1>
      <ExamRunner level={level} bank={bank} links={links} />
      <ReportLink title={`${level.id} level exam`} />
    </main>
  );
}
