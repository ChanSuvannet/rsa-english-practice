import type { Metadata } from "next";
import { getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { ReviewMistakes } from "./_components/ReviewMistakes";

export const metadata: Metadata = { title: "Review my mistakes" };

export default async function ReviewPage() {
  const levels = await Promise.all((await getLevels()).map(levelSummary));
  const withLessons = levels.filter((l) => l.units.length).map((l) => ({ slug: l.info.slug, id: l.info.id, name: l.info.name }));
  return (
    <main className="wrap">
      <h1>Review my mistakes</h1>
      <p className="muted">Every question you answered wrong in a lesson. Try each one again – a right answer takes it off the list. Your progress stays on this device.</p>
      <ReviewMistakes levels={withLessons} />
    </main>
  );
}
