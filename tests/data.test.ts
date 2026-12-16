// Content rules from the design (§15). Every level's banks must pass these before a push.
import { describe, it, expect } from "vitest";
import { levels, banks, scholarship } from "@/lib/content/files";
import type { Question } from "@/types/content";

const MIN = { grammar: 120, vocabulary: 90, reading: 10 };
const text = (s: string) => s.replace(/<[^>]+>/g, "").toLowerCase();

function checkQuestions(where: string, qs: Question[], errors: string[]) {
  const count = [0, 0, 0, 0];
  qs.forEach((q, i) => {
    const at = `${where} Q${i + 1}`;
    if (!q.q?.trim()) errors.push(`${at}: no question text`);
    if (!q.why?.trim()) errors.push(`${at}: no explanation`);
    if (q.options.length !== 4 || q.options.some((o) => !o?.trim())) errors.push(`${at}: needs 4 non-empty options`);
    if (new Set(q.options.map((o) => text(o).trim())).size !== q.options.length) errors.push(`${at}: options are not distinct`);
    if (![0, 1, 2, 3].includes(q.answer)) errors.push(`${at}: answer must be 0-3`);
    else count[q.answer]++;
  });
  const max = Math.max(...count);
  if (qs.length >= 4 && max / qs.length > 0.35) errors.push(`${where}: answer letter ${"ABCD"[count.indexOf(max)]} used ${max}/${qs.length} times (max 35%)`);
}

describe.each(levels)("$id content", (level) => {
  const bank = banks[level.slug];

  it("vocabulary words are complete and each example contains its word", () => {
    const errors: string[] = [];
    bank.words.forEach((w, i) => {
      for (const k of ["word", "pos", "meaning", "km", "example"] as const) if (!w[k]?.trim()) errors.push(`word ${i + 1} (${w.word}): missing ${k}`);
      if (w.example && !text(w.example).includes(w.word.toLowerCase())) errors.push(`word ${i + 1} (${w.word}): example does not contain the word`);
    });
    expect(errors).toEqual([]);
  });

  it("grammar topics have unique ids, all parts, and exactly 20 good questions", () => {
    const errors: string[] = [];
    const ids = bank.topics.map((t) => t.id);
    if (new Set(ids).size !== ids.length) errors.push("duplicate topic ids");
    bank.topics.forEach((t) => {
      for (const k of ["id", "title", "goal", "goalKm", "learn", "trap"] as const) if (!t[k]?.trim()) errors.push(`${t.id}: missing ${k}`);
      if (t.questions.length !== 20) errors.push(`${t.id}: ${t.questions.length} questions, expected 20`);
      t.words.forEach((g, i) => { if (g.length !== 3 || g.some((x) => !x?.trim())) errors.push(`${t.id}: word row ${i + 1} incomplete`); });
      checkQuestions(t.id, t.questions, errors);
    });
    expect(errors).toEqual([]);
  });

  it("grammar lessons have every teaching part, in the right sizes", () => {
    const errors: string[] = [];
    bank.topics.forEach((t) => {
      if (level.slug === "b1" || level.slug === "b2") { if (!t.lesson) errors.push(`${t.id}: no teacher's lesson`); }
      const l = t.lesson;
      if (!l) return;
      if (!l.idea?.trim()) errors.push(`${t.id}: lesson has no big idea`);
      if (l.uses.length < 3 || l.uses.length > 6 || l.uses.some((u) => u.length !== 2 || u.some((x) => !x?.trim()))) errors.push(`${t.id}: lesson needs 3-6 complete uses`);
      if ((l.signals?.length ?? 0) > 12) errors.push(`${t.id}: more than 12 signal words`);
      if (l.compare && !/^<table class="compare">/.test(l.compare)) errors.push(`${t.id}: compare must be one <table class="compare">`);
      if (l.mistakes.length < 4 || l.mistakes.length > 6 || l.mistakes.some((m) => m.length !== 3 || m.some((x) => !x?.trim()) || m[0] === m[1])) errors.push(`${t.id}: lesson needs 4-6 complete mistakes (wrong ≠ right)`);
      if (l.steps.length < 3 || l.steps.length > 5) errors.push(`${t.id}: lesson needs 3-5 exam steps`);
      if (l.remember.length < 3 || l.remember.length > 5) errors.push(`${t.id}: lesson needs 3-5 remember points`);
    });
    expect(errors).toEqual([]);
  });

  it("reading passages have unique ids, a passage, and 8-10 good questions", () => {
    const errors: string[] = [];
    const ids = bank.passages.map((p) => p.id);
    if (new Set(ids).size !== ids.length) errors.push("duplicate passage ids");
    bank.passages.forEach((p) => {
      for (const k of ["id", "title", "skill", "goal", "goalKm", "learn", "trap", "passage"] as const) if (!p[k]?.trim()) errors.push(`${p.id}: missing ${k}`);
      if (p.questions.length < 8 || p.questions.length > 10) errors.push(`${p.id}: ${p.questions.length} questions, expected 8-10`);
      checkQuestions(p.id, p.questions, errors);
    });
    expect(errors).toEqual([]);
  });

  it("exam items have unique ids, real tags and good questions", () => {
    const errors: string[] = [];
    const { grammar, vocabulary, reading } = bank.exam;
    const ids = [...grammar, ...vocabulary].map((x) => x.id).concat(reading.map((p) => p.id));
    if (new Set(ids).size !== ids.length) errors.push("duplicate exam ids");
    const topicIds = new Set(bank.topics.map((t) => t.id));
    const wordSet = new Set(bank.words.map((w) => w.word.toLowerCase()));
    const skills = new Set(bank.passages.map((p) => p.skill));
    grammar.forEach((x) => { if (!topicIds.has(x.tag)) errors.push(`${x.id}: tag "${x.tag}" is not a grammar topic`); });
    vocabulary.forEach((x) => { if (!wordSet.has(x.tag.toLowerCase())) errors.push(`${x.id}: tag "${x.tag}" is not a word in the bank`); });
    reading.forEach((p) => {
      if (!skills.has(p.skill)) errors.push(`${p.id}: skill "${p.skill}" is not taught in any passage`);
      if (p.questions.length !== 9) errors.push(`${p.id}: ${p.questions.length} questions, expected 9`);
      checkQuestions(p.id, p.questions, errors);
    });
    checkQuestions("exam grammar", grammar, errors);
    checkQuestions("exam vocabulary", vocabulary, errors);
    if (level.examReady) {
      if (grammar.length < MIN.grammar) errors.push(`examReady but only ${grammar.length} grammar items`);
      if (vocabulary.length < MIN.vocabulary) errors.push(`examReady but only ${vocabulary.length} vocabulary items`);
      if (reading.length < MIN.reading) errors.push(`examReady but only ${reading.length} reading passages`);
    }
    expect(errors).toEqual([]);
  });
});

describe("across all levels", () => {
  it("no word appears twice (case-insensitive)", () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    for (const l of levels) for (const w of [...banks[l.slug].words, ...banks[l.slug].testWords.flatMap((s) => s.words)]) {
      const k = w.word.toLowerCase();
      if (seen.has(k)) dup.push(`${w.word} (${seen.get(k)} and ${l.id})`); else seen.set(k, l.id);
    }
    expect(dup).toEqual([]);
  });

  it("TOEFL & IELTS word sets have a topic, 20 complete words, phrases, and an example with the word", () => {
    const errors: string[] = [];
    for (const l of levels) banks[l.slug].testWords.forEach((s, i) => {
      const at = `${l.id} TOEFL & IELTS set ${i + 1}`;
      if (!s.topic?.trim() || !/[\u1780-\u17FF]/.test(s.topicKm ?? "")) errors.push(`${at}: needs a topic and a Khmer topic`);
      if (s.words.length !== 20) errors.push(`${at}: needs 20 words (has ${s.words.length})`);
      const meanings = new Set<string>();
      s.words.forEach((w) => {
        for (const k of ["word", "pos", "meaning", "km", "example", "collocation"] as const) if (!w[k]?.trim()) errors.push(`${at} ${w.word}: missing ${k}`);
        if (w.example && !text(w.example).includes(w.word.toLowerCase())) errors.push(`${at} ${w.word}: example does not contain the word`);
        if (meanings.has(w.meaning)) errors.push(`${at} ${w.word}: same meaning as another word (the quiz needs distinct options)`);
        meanings.add(w.meaning);
      });
    });
    expect(errors).toEqual([]);
  });
});

describe("scholarship tests", () => {
  it("have unique ids and 15 grammar (5 B1, 5 B2, 5 C1), 15 vocabulary and 2 passages × 10 good questions", () => {
    const errors: string[] = [];
    const ids = new Set<string>();
    scholarship.forEach((t) => {
      if (ids.has(t.id)) errors.push(`${t.id}: duplicate test id`);
      if (!Number.isInteger(t.year) || t.year < 2026) errors.push(`${t.id}: needs a year (2026 or later)`);
      ids.add(t.id);
      const itemIds = [...t.grammar, ...t.vocabulary].map((x) => x.id).concat(t.reading.map((p) => p.id));
      if (new Set(itemIds).size !== itemIds.length) errors.push(`${t.id}: duplicate item ids`);
      if (t.grammar.length !== 15) errors.push(`${t.id}: needs 15 grammar items`);
      for (const L of ["B1", "B2", "C1"]) if (t.grammar.filter((x) => x.level === L).length !== 5) errors.push(`${t.id}: needs 5 ${L} grammar items`);
      if (t.vocabulary.length !== 15) errors.push(`${t.id}: needs 15 vocabulary items`);
      if (t.reading.length !== 2) errors.push(`${t.id}: needs 2 passages`);
      [...t.grammar, ...t.vocabulary].forEach((x) => { if (!x.tag?.trim()) errors.push(`${x.id}: no tag`); });
      checkQuestions(`${t.id} grammar`, t.grammar, errors);
      checkQuestions(`${t.id} vocabulary`, t.vocabulary, errors);
      t.reading.forEach((p) => {
        if (p.questions.length !== 10) errors.push(`${p.id}: needs 10 questions`);
        if (!p.passage.includes('<span class="pn">[1]</span>')) errors.push(`${p.id}: paragraphs must be numbered`);
        checkQuestions(p.id, p.questions, errors);
      });
    });
    expect(errors).toEqual([]);
  });
});
