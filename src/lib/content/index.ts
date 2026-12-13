// Content repository: the only code that knows where course content lives.
// Today it reads the typed files in data/. To move content to a database later,
// re-implement these functions (same names and return types); pages do not change.
import { levels, banks } from "@data/levels";
import type { ExamBank, LevelInfo, LevelSlug, Passage, Topic, Word } from "@/types/content";

export const SET_SIZE = 20;
export type WordSet = { n: number; words: Word[]; complete: boolean };

const isSlug = (s: string): s is LevelSlug => s in banks;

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
  return [...levels].sort((a, b) => a.order - b.order);
}
export async function getLevel(slug: string): Promise<LevelInfo | null> {
  return levels.find((l) => l.slug === slug) ?? null;
}
export async function getWords(slug: string): Promise<Word[]> {
  return isSlug(slug) ? banks[slug].words : [];
}
export async function getSets(slug: string): Promise<WordSet[]> {
  return makeSets(await getWords(slug));
}
export async function getSet(slug: string, n: number): Promise<WordSet | null> {
  return (await getSets(slug)).find((s) => s.n === n) ?? null;
}
export async function getTopics(slug: string): Promise<Topic[]> {
  return isSlug(slug) ? banks[slug].topics : [];
}
export async function getTopic(slug: string, id: string): Promise<Topic | null> {
  return (await getTopics(slug)).find((t) => t.id === id) ?? null;
}
export async function getPassages(slug: string): Promise<Passage[]> {
  return isSlug(slug) ? banks[slug].passages : [];
}
export async function getPassage(slug: string, id: string): Promise<Passage | null> {
  return (await getPassages(slug)).find((p) => p.id === id) ?? null;
}
export async function getExamBank(slug: string): Promise<ExamBank | null> {
  return isSlug(slug) ? banks[slug].exam : null;
}
