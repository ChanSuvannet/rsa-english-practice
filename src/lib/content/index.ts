// Content repository: the only code pages use to get course content.
// The content comes from MongoDB when MONGODB_URI is set, otherwise from the files in data/
// (see ./source.ts). Results are cached, so pages are still built as static HTML.
import type { ExamBank, LevelInfo, LevelSlug, Passage, Topic, Word } from "@/types/content";
import { loadWithFallback, pickSource, type Content } from "./source";

export const SET_SIZE = 20;
export type WordSet = { n: number; words: Word[]; complete: boolean };

async function content(): Promise<Content> {
  "use cache";
  return loadWithFallback(pickSource(process.env.MONGODB_URI));
}
const bankOf = async (slug: string) => {
  const { banks } = await content();
  return slug in banks ? banks[slug as LevelSlug] : null;
};

/** Split a word list into fixed sets of 20 in order; a short last set is not complete. */
export function makeSets(words: Word[]): WordSet[] {
  const sets: WordSet[] = [];
  for (let i = 0; i < words.length; i += SET_SIZE) {
    const chunk = words.slice(i, i + SET_SIZE);
    sets.push({ n: sets.length + 1, words: chunk, complete: chunk.length === SET_SIZE });
  }
  return sets;
}

export async function getLevels(): Promise<LevelInfo[]> {
  return [...(await content()).levels].sort((a, b) => a.order - b.order);
}
export async function getLevel(slug: string): Promise<LevelInfo | null> {
  return (await getLevels()).find((l) => l.slug === slug) ?? null;
}
export async function getWords(slug: string): Promise<Word[]> {
  return (await bankOf(slug))?.words ?? [];
}
export async function getSets(slug: string): Promise<WordSet[]> {
  return makeSets(await getWords(slug));
}
export async function getSet(slug: string, n: number): Promise<WordSet | null> {
  return (await getSets(slug)).find((s) => s.n === n) ?? null;
}
export async function getTopics(slug: string): Promise<Topic[]> {
  return (await bankOf(slug))?.topics ?? [];
}
export async function getTopic(slug: string, id: string): Promise<Topic | null> {
  return (await getTopics(slug)).find((t) => t.id === id) ?? null;
}
export async function getPassages(slug: string): Promise<Passage[]> {
  return (await bankOf(slug))?.passages ?? [];
}
export async function getPassage(slug: string, id: string): Promise<Passage | null> {
  return (await getPassages(slug)).find((p) => p.id === id) ?? null;
}
export async function getExamBank(slug: string): Promise<ExamBank | null> {
  return (await bankOf(slug))?.exam ?? null;
}
