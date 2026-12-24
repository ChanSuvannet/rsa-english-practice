// The three parts of every test. No "use client" here: pages built on the server use it too.
import type { IconName } from "@/components/Icon";

export type TestPart = { icon: IconName; name: string; count: number; note: string };
export type TestFact = { icon: IconName; value: string; label: string };

export const testParts = (grammar: number, vocabulary: number, reading: number, notes: [string, string, string]): TestPart[] => [
  { icon: "grammar", name: "Grammar", count: grammar, note: notes[0] },
  { icon: "words", name: "Vocabulary", count: vocabulary, note: notes[1] },
  { icon: "reading", name: "Reading", count: reading, note: notes[2] },
];
