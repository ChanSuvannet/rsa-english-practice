import { redirect } from "next/navigation";
import { getLevels } from "@/lib/content";

type Params = { params: Promise<{ level: string }> };

export async function generateStaticParams() {
  return (await getLevels()).map((l) => ({ level: l.slug }));
}

// The word sets are listed on the level page.
export default async function VocabularyIndex({ params }: Params) {
  redirect(`/${(await params).level}`);
}
