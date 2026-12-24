import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { LearnerProfile } from "./_components/LearnerProfile";

export const metadata: Metadata = { title: "Learner profile", robots: { index: false } };

export default async function LearnerPage() {
  const levels = await Promise.all((await getLevels()).map(async (l) => ({ level: l.id, name: l.name, lessons: (await levelSummary(l)).units.length })));
  return (
    <main className="narrow" style={{ paddingBottom: 48 }}>
      <p className="back"><Link href="/leaders">← Top learners</Link></p>
      <Suspense fallback={<p className="muted">Loading…</p>}><LearnerProfile levels={levels} /></Suspense>
    </main>
  );
}
