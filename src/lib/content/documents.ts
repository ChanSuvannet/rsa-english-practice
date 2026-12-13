// How course content is stored in MongoDB: one collection per kind of content.
// Every document carries its level and its position (`order`), which keeps the file order
// (vocabulary sets are fixed chunks of 20 words in this order).
import type { ExamItem, ExamPassage, LevelBank, LevelInfo, LevelSlug, Passage, Topic, Word } from "@/types/content";

export const COLLECTIONS = ["levels", "words", "topics", "passages", "exam_items", "exam_passages"] as const;

type Placed<T> = T & { level: LevelSlug; order: number };
export type ContentDocuments = {
  levels: LevelInfo[];
  words: Placed<Word>[];
  topics: Placed<Topic>[];
  passages: Placed<Passage>[];
  exam_items: Placed<ExamItem & { section: "grammar" | "vocabulary" }>[];
  exam_passages: Placed<ExamPassage>[];
};
export type Content = { levels: LevelInfo[]; banks: Record<LevelSlug, LevelBank> };

export function toDocuments(levels: LevelInfo[], banks: Record<LevelSlug, LevelBank>): ContentDocuments {
  const docs: ContentDocuments = { levels: levels.map((l) => ({ ...l })), words: [], topics: [], passages: [], exam_items: [], exam_passages: [] };
  for (const { slug: level } of levels) {
    const b = banks[level];
    b.words.forEach((w, order) => docs.words.push({ ...w, level, order }));
    b.topics.forEach((t, order) => docs.topics.push({ ...t, level, order }));
    b.passages.forEach((p, order) => docs.passages.push({ ...p, level, order }));
    b.exam.grammar.forEach((x, order) => docs.exam_items.push({ ...x, section: "grammar", level, order }));
    b.exam.vocabulary.forEach((x, order) => docs.exam_items.push({ ...x, section: "vocabulary", level, order }));
    b.exam.reading.forEach((p, order) => docs.exam_passages.push({ ...p, level, order }));
  }
  return docs;
}

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;
function strip<T extends object>(doc: T, ...keys: string[]) {
  const out = { ...doc } as Record<string, unknown>;
  for (const k of ["_id", ...keys]) delete out[k];
  return out;
}

export function fromDocuments(docs: ContentDocuments): Content {
  const levels = [...docs.levels].sort(byOrder).map((l) => strip(l) as LevelInfo);
  const banks = {} as Record<LevelSlug, LevelBank>;
  for (const { slug } of levels) {
    const mine = <T extends { level: LevelSlug; order: number }>(list: T[]) => list.filter((d) => d.level === slug).sort(byOrder);
    banks[slug] = {
      words: mine(docs.words).map((d) => strip(d, "level", "order") as Word),
      topics: mine(docs.topics).map((d) => strip(d, "level", "order") as Topic),
      passages: mine(docs.passages).map((d) => strip(d, "level", "order") as Passage),
      exam: {
        grammar: mine(docs.exam_items.filter((d) => d.section === "grammar")).map((d) => strip(d, "level", "order", "section") as ExamItem),
        vocabulary: mine(docs.exam_items.filter((d) => d.section === "vocabulary")).map((d) => strip(d, "level", "order", "section") as ExamItem),
        reading: mine(docs.exam_passages).map((d) => strip(d, "level", "order") as ExamPassage),
      },
    };
  }
  return { levels, banks };
}
