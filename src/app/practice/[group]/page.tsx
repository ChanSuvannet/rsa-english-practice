import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPaperGroup, getPaperGroups } from "@/lib/papers";
import { PapersGrid } from "@/app/_components/PapersGrid";

type Params = { params: Promise<{ group: string }> };

export async function generateStaticParams() {
  return getPaperGroups().map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = getPaperGroup((await params).group);
  return { title: g ? (g.slug === "past-papers" ? "Real past papers" : `${g.title} practice papers`) : "Not found" };
}

export default async function PaperGroupPage({ params }: Params) {
  const g = getPaperGroup((await params).group);
  if (!g) notFound();
  return (
    <main className="wrap">
      <p style={{ margin: "18px 0 6px" }}><Link href="/#papers" style={{ fontWeight: 700, textDecoration: "none" }}>← All practice papers</Link></p>
      <h1 style={{ fontSize: "clamp(1.8rem,5vw,2.5rem)", margin: "0 0 4px" }}>{g.slug === "past-papers" ? "Real past papers" : `${g.title} practice papers`}</h1>
      <p className="muted" style={{ margin: "0 0 20px" }}>{g.note} {g.papers.length} paper{g.papers.length === 1 ? "" : "s"} · 100 questions in 90 minutes each.</p>
      <PapersGrid papers={g.papers} />
    </main>
  );
}
