import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLevel, getLevels, getPassages, getSets, getTopics } from "@/lib/content";
import { CertificateView } from "./_components/CertificateView";

type Params = { params: Promise<{ level: string }> };

export async function generateStaticParams() {
  return (await getLevels()).map((l) => ({ level: l.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: `${(await params).level.toUpperCase()} certificate` };
}

export default async function CertificatePage({ params }: Params) {
  const level = await getLevel((await params).level);
  if (!level) notFound();
  const counts = {
    words: (await getSets(level.slug)).filter((s) => s.complete).reduce((n, s) => n + s.words.length, 0),
    topics: (await getTopics(level.slug)).length,
    passages: (await getPassages(level.slug)).length,
  };
  return (
    <main className="wrap cert-page">
      <p className="no-print" style={{ margin: "18px 0 6px" }}>
        <Link href={`/${level.slug}`} style={{ fontWeight: 600, textDecoration: "none" }}>← {level.id} {level.name}</Link>
      </p>
      <h1 className="no-print" style={{ fontSize: "clamp(1.7rem,5vw,2.3rem)", margin: "0 0 4px" }}>{level.id} certificate</h1>
      <CertificateView level={level} counts={counts} />
    </main>
  );
}
