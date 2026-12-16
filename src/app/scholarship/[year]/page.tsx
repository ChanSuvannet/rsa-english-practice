import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScholarshipYears } from "@/lib/content";
import { ScholarshipRoad } from "@/app/_components/ScholarshipCards";

type Params = { params: Promise<{ year: string }> };

export async function generateStaticParams() {
  return (await getScholarshipYears()).map((y) => ({ year: String(y.year) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: `${(await params).year} scholarship tests` };
}

export default async function ScholarshipYearPage({ params }: Params) {
  const year = (await params).year;
  const group = (await getScholarshipYears()).find((y) => String(y.year) === year);
  if (!group) notFound();
  const tests = group.tests.map((t) => ({ id: t.id, title: t.title, year: t.year }));
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p style={{ margin: "18px 0 6px" }}><Link href="/#scholarship" style={{ fontWeight: 700, textDecoration: "none" }}>← All scholarship tests</Link></p>
      <h1 style={{ fontSize: "clamp(1.8rem,5vw,2.5rem)", margin: "0 0 4px" }}>{group.year} scholarship tests</h1>
      <p className="muted" style={{ margin: "0 0 20px" }}>Hard tests written in {group.year}: {tests.length} test{tests.length === 1 ? "" : "s"} · 50 questions in about 60 minutes each (15 grammar B1–C1, 15 vocabulary, 2 passages × 10).</p>
      <ScholarshipRoad tests={tests} />
    </main>
  );
}
