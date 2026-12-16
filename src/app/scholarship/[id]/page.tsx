import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScholarshipTest, getScholarshipTests } from "@/lib/content";
import { ScholarshipRunner } from "../_components/ScholarshipRunner";
import { ReportLink } from "@/components/ReportLink";

type Params = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getScholarshipTests()).map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getScholarshipTest((await params).id);
  return { title: t ? t.title : "Not found" };
}

export default async function ScholarshipTestPage({ params }: Params) {
  const test = await getScholarshipTest((await params).id);
  if (!test) notFound();
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p style={{ marginTop: 20 }}><Link href="/scholarship">← All scholarship tests</Link></p>
      <h1 style={{ margin: "4px 0 12px" }}>{test.title}</h1>
      <ScholarshipRunner test={test} />
      <ReportLink title={test.title} />
    </main>
  );
}
