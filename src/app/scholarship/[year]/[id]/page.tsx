import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScholarshipTest, getScholarshipTests } from "@/lib/content";
import { ScholarshipRunner } from "../../_components/ScholarshipRunner";
import { ReportLink } from "@/components/ReportLink";

type Params = { params: Promise<{ year: string; id: string }> };

export async function generateStaticParams() {
  return (await getScholarshipTests()).map((t) => ({ year: String(t.year), id: t.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getScholarshipTest((await params).id);
  return { title: t ? `${t.title} (${t.year})` : "Not found" };
}

export default async function ScholarshipTestPage({ params }: Params) {
  const p = await params;
  const test = await getScholarshipTest(p.id);
  if (!test || String(test.year) !== p.year) notFound();
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p style={{ marginTop: 20 }}><Link href={`/scholarship/${test.year}`}>← {test.year} scholarship tests</Link></p>
      <h1 style={{ margin: "4px 0 12px" }}>{test.title}</h1>
      <ScholarshipRunner test={test} />
      <ReportLink title={`${test.title} (${test.year})`} />
    </main>
  );
}
