// Placement test: 15 B1 and 15 B2 questions taken from the course itself, and the advice from the scores.
import type { LevelBank, Question } from "@/types/content";
import { makeSetQuiz } from "./quiz";

export const PLACEMENT_KEY = "rsa-placement";
export const PLACEMENT_PER_LEVEL = 15;
const GRAMMAR_TOPICS = [0, 1, 3, 4, 6, 7, 9, 10, 12, 13]; // 10 of the 15 topics, spread over the level
const SET_SIZE = 20;

export type PlacementItem = Question & { level: "b1" | "b2"; part: "grammar" | "vocabulary"; from: string };
export type PlacementRecord = { at: number; b1: number; b2: number; action: PlacementAction };
type Bank = Pick<LevelBank, "words" | "topics">;
export type PlacementAction = "start-b1" | "b1-exam" | "fast-track";

function levelItems(bank: Bank, level: "b1" | "b2"): PlacementItem[] {
  const grammar = GRAMMAR_TOPICS.filter((i) => bank.topics[i]).map((i, k) => {
    const t = bank.topics[i];
    const q = t.questions[(k * 7 + 3) % t.questions.length];
    return { ...q, level, part: "grammar" as const, from: t.id };
  });
  const sets = Math.floor(bank.words.length / SET_SIZE);
  const vocab = Array.from({ length: Math.min(5, sets) }, (_, k) => {
    const n = Math.floor((k * sets) / 5) + 1;
    const q = makeSetQuiz(bank.words.slice((n - 1) * SET_SIZE, n * SET_SIZE), n)[0];
    return { ...q, level, part: "vocabulary" as const, from: String(n) };
  });
  // two grammar, one vocabulary, …
  const out: PlacementItem[] = [];
  while (grammar.length || vocab.length) {
    out.push(...grammar.splice(0, 2));
    if (vocab.length) out.push(vocab.shift()!);
  }
  return out;
}

export function buildPlacement(b1: Bank, b2: Bank): PlacementItem[] {
  return [...levelItems(b1, "b1"), ...levelItems(b2, "b2")];
}

export function placementAdvice(b1: number, b2: number): { action: PlacementAction; title: string; text: string } {
  if (b1 < 11) return { action: "start-b1", title: "Start with B1", text: "Build a strong base first: the B1 course teaches the words, grammar and reading skills that the RSA exam tests most often." };
  if (b2 >= 12) return { action: "fast-track", title: "You are ready for the B2 exam", text: "You already know most of B1 and B2. Take the B1 exam to open B2, then the B2 exam. Use the lessons only for the topics you get wrong." };
  return { action: "b1-exam", title: "Take the B1 exam, then start B2", text: "You know most of B1. Pass the B1 exam (70%) to open B2, then follow the B2 course from Module 1." };
}
