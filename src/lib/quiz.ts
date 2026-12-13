// Builds the 10-question quiz for a vocabulary set from its words, so the key is correct by construction.
import type { Question, Word } from "@/types/content";
import { seededRng, shuffle } from "./random";

export const QUIZ_SIZE = 10;
type Kind = "meaning-to-word" | "word-to-meaning" | "khmer-to-word";
const KINDS: Kind[] = ["meaning-to-word", "word-to-meaning", "khmer-to-word"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Three distractor words: same part of speech first, then any other word of the set. */
function distractors(target: Word, words: Word[], rng: () => number, field: "word" | "meaning"): Word[] {
  const others = words.filter((w) => w !== target && w[field] !== target[field]);
  const same = shuffle(others.filter((w) => w.pos === target.pos), rng);
  const rest = shuffle(others.filter((w) => w.pos !== target.pos), rng);
  const out: Word[] = [];
  for (const w of [...same, ...rest]) {
    if (out.length === 3) break;
    if (!out.some((o) => o[field] === w[field])) out.push(w);
  }
  return out;
}

export function makeSetQuiz(words: Word[], seed: number): Question[] {
  const rng = seededRng(seed * 7919 + 17);
  const targets = shuffle(words, rng).slice(0, Math.min(QUIZ_SIZE, words.length));
  const kinds = shuffle(targets.map((_, i) => KINDS[i % KINDS.length]), rng);
  return targets.map((w, i) => {
    const kind = kinds[i];
    const field = kind === "word-to-meaning" ? "meaning" : "word";
    const wrong = distractors(w, words, rng, field).map((d) => d[field]);
    const answer = Math.floor(rng() * 4) as 0 | 1 | 2 | 3;
    const options = [...wrong];
    options.splice(answer, 0, w[field]);
    const q =
      kind === "meaning-to-word" ? `Which word means “${esc(w.meaning)}”?`
      : kind === "word-to-meaning" ? `What does <b>${esc(w.word)}</b> (${esc(w.pos)}) mean?`
      : `Which English word means <span lang="km">${esc(w.km)}</span>?`;
    const why = `<b>${esc(w.word)}</b> (${esc(w.pos)}) = ${esc(w.meaning)} (<span lang="km">${esc(w.km)}</span>). Example: <i>${esc(w.example)}</i>`;
    return { q, options: options as Question["options"], answer, why };
  });
}
