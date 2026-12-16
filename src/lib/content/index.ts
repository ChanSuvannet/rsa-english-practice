// Content repository: the only code pages use to get course content.
// Today the content is the JSON files in data/ (see ./files.ts). If the content ever moves to a
// database or an API, only this module changes – pages keep calling the same functions.
import type { ExamBank, LevelInfo, LevelSlug, Passage, ScholarshipTest, Topic, Word } from "@/types/content";
import { levels, banks, scholarship } from "./files";
import { scholarshipYears } from "@/lib/scholarship";

export const SET_SIZE = 20;
export type WordSet = { n: number; words: Word[]; complete: boolean };
export type TestSet = { n: number; topic: string; topicKm: string; words: Word[] };

const bankOf = async (slug: string) => (slug in banks ? banks[slug as LevelSlug] : null);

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

/** The level's TOEFL & IELTS word sets, numbered from 1 in file order. */
export async function getTestSets(slug: string): Promise<TestSet[]> {
  return ((await bankOf(slug))?.testWords ?? []).map((s, i) => ({ n: i + 1, topic: s.topic, topicKm: s.topicKm, words: s.words }));
}
export async function getTestSet(slug: string, n: number): Promise<TestSet | null> {
  return (await getTestSets(slug)).find((s) => s.n === n) ?? null;
}

/** The scholarship practice tests, in file order. */
export async function getScholarshipTests(): Promise<ScholarshipTest[]> {
  return scholarship;
}
export async function getScholarshipYears(): Promise<{ year: number; tests: ScholarshipTest[] }[]> {
  return scholarshipYears(scholarship);
}
export async function getScholarshipTest(id: string): Promise<ScholarshipTest | null> {
  return scholarship.find((t) => t.id === id) ?? null;
}
