import type { Metadata } from "next";
import { getTopics, getWords } from "@/lib/content";
import { buildPlacement } from "@/lib/placement";
import { PlacementTest } from "./_components/PlacementTest";

export const metadata: Metadata = { title: "Placement test – where should I start?" };

export default async function PlacementPage() {
  const [b1, b2] = await Promise.all(["b1", "b2"].map(async (s) => ({ words: await getWords(s), topics: await getTopics(s) })));
  return (
    <main className="narrow">
      <h1>Placement test</h1>
      <p className="muted">Not sure where to start? Answer 30 questions and we will tell you: start B1, or take an exam and move on.</p>
      <PlacementTest items={buildPlacement(b1, b2)} />
    </main>
  );
}
