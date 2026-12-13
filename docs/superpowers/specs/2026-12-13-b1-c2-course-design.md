# B1 → C2 English course + new home page — design

Date: 2026-12-13 · Status: draft for approval

## 1. Why
The site today has only full practice papers (100 questions, 90 minutes). A student who is
still at B1 gets 40/100, sees the explanations, and has nowhere to *learn* the rules first.
The owner wants an online-course part that teaches, step by step from B1 to C2, the English
the RSA exam tests, in the exam's 3 sections (Grammar, Vocabulary, Reading). The practice
papers stay as they are and become the "test yourself" part.

## 2. Goals
- A course: 4 levels (B1, B2, C1, C2) × 3 tracks (Grammar, Vocabulary, Reading),
  about 12 lessons per level (48 in total, written over time).
- Each lesson takes 15–20 minutes and teaches one thing, with Khmer support and exam-style practice.
- A restyled home page with two areas: **Course** (with progress) and **Practice papers**.
- Progress (lessons done, scores, where to continue) is saved in the student's own browser
  (`localStorage`), as the papers do today. No accounts, no database, no server.
- First delivery: the course framework, the new home page, and **3 sample B1 lessons**
  (one per track) with real content. The rest of B1, then B2–C2, come later.
- Another agent can add a lesson by following `CLAUDE.md`, like "make Day N" today.

## 3. Non-goals
- No login, no syncing between devices, no teacher dashboard.
- No change to the practice papers' pages, questions, answers or saved-progress keys.
- No placement test in this version (the student picks a level; B1 is suggested).
- No locking: every lesson can be opened at any time; the course only *suggests* the order.

## 4. Anti-goals (failure even if it "works")
- A wrong answer key in a lesson.
- Students losing saved paper progress (keys `rsa-english-dayN`, `rsa-english-pastpaper-2016` must not change).
- A build step on Vercel, a framework, or anything that stops the site being plain files.
- Khmer that is wrong or machine-garbled.

## 5. Constraints
- Static files only; Vercel serves them as they are (`vercel.json` has `cleanUrls`).
- Must work well on a phone (most students) and in light/dark mode.
- Same fonts and colour palette as the papers (Literata, Public Sans, Noto Sans Khmer; ink/mark/gold), so the site feels like one product.
- `template/head.html` and `template/tail.html` (paper template) are not edited.
- Commits are authored by the owner only (no Claude co-author line).

## 6. Approaches considered
1. **Lessons built like the papers (chosen).** One data file per lesson
   (`data/lessons/b1-grammar-01.js`) + a shared lesson template → a script writes
   `lessons/b1-grammar-01.html`. Same pattern as the papers, no build on Vercel,
   easy for an agent to repeat, each page works on its own.
2. One `lesson.html?id=…` page that fetches the data. Fewer files, but a second pattern
   next to the papers, and a failed fetch on a weak connection leaves an empty page.
3. A framework (Next.js / Astro). Adds a Vercel build step and rewrites the project; too
   much for ~48 lessons.

The owner left the technical choice to Claude; option 1 was stated and not objected to.

## 7. The course outline — `data/course.json`
The single source of truth for what the course contains, including lessons not written yet
(shown as "Coming soon"). Each entry: `id`, `level`, `track`, `n`, `title`.
Lesson ids: `b1-grammar-01`, `b1-vocabulary-01`, `b1-reading-01`, …

Per level: Grammar 5, Vocabulary 4, Reading 3 = 12 lessons.

| Level | Grammar | Vocabulary | Reading |
|---|---|---|---|
| **B1** | 1 Present perfect vs past simple · 2 Subject–verb agreement · 3 Articles & countable nouns · 4 Comparatives & superlatives · 5 Modal verbs | 1 Government & public service · 2 The office & daily work · 3 Health & education · 4 Numbers, trends & time | 1 Finding the main idea · 2 Finding details fast · 3 Guessing words from context |
| **B2** | 1 Passive voice · 2 Conditionals 0–3 · 3 Relative clauses · 4 Gerund or infinitive · 5 Reported speech | 1 Economy & budget · 2 Law & justice · 3 Environment & climate · 4 Common collocations | 1 Reference words (it, this, which) · 2 Matching summaries to paragraphs · 3 Inference |
| **C1** | 1 Inversion after negative words · 2 Participle clauses · 3 Subjunctive & formal "should" · 4 Parallel structure · 5 Noun clauses | 1 Public administration & policy · 2 ASEAN & international relations · 3 Academic word list · 4 Formal phrasal verbs | 1 Author's purpose & tone · 2 Choosing the best ending · 3 Matching paragraph headings |
| **C2** | 1 Reduced clauses · 2 Mixed conditionals · 3 Cleft sentences · 4 Word-order traps · 5 Error-spotting strategy | 1 Precise synonyms & nuance · 2 Register: formal vs informal · 3 Advanced collocations · 4 Word formation | 1 Long dense texts under time · 2 Full reading section strategy · 3 Review: mixed exam reading |

The topics after B1 are a plan, not a promise: whoever writes a level may adjust titles
in `course.json` before writing the lessons.

## 8. What a lesson contains — `data/lessons/<id>.js`
Only data, no page code (like `data/day-NN.js`). One object:

```js
const LESSON = {
  id: "b1-grammar-01", level: "B1", track: "Grammar", n: 1,
  title: "Present perfect or past simple?",
  goal: "Choose between ‘has done’ and ‘did’ in exam sentences.",   // one line
  goalKm: "…",                                                       // Khmer of the goal
  learn: `…html…`,       // the rule, short, simple English
  learnKm: `…`,          // optional: a short Khmer note, 2–3 sentences max (see §14)
  examples: [["The ministry has issued new rules.", "result now – present perfect"], …], // 4–6
  trap: `…html…`,        // "Watch out": the trap the RSA exam uses for this point
  passage: `…html…`,     // Reading lessons only (and optional for Vocabulary)
  words: [["issue", "to officially give out", "ចេញ"], …],          // hard words / word list
  qs: [ [text, [4 options], correctIndex, explanation], … ]  // exactly 10
};
```

- **Grammar:** rule + examples + trap, then 10 TOEFL-Structure-style questions on that point.
- **Vocabulary:** `words` is the lesson itself (15–20 words on the topic, meaning + Khmer
  + one example each in `examples`), then 10 questions (synonym, collocation, gap-fill).
- **Reading:** `learn` teaches one skill, a short passage (250–400 words at the level),
  then 10 questions using that skill.
- Topics of sentences and passages: civil service, Cambodia, ASEAN (as in the papers).
- Correct answers spread across A–D. Every explanation says *why* in plain English.

## 9. Lesson page
Built from `template/lesson-head.html` + data + `template/lesson-tail.html` by
`scripts/new_lesson.py <id>` → `lessons/<id>.html`. Sections, in order:

```
← Course · B1 · Grammar · Lesson 1 of 5
Present perfect or past simple?
🎯 Goal  (English + Khmer)
1 Learn        rule; "Show in Khmer" toggle; examples table
2 Watch out    the exam trap (gold side bar, like paper explanations)
3 Words        hard words with Khmer (collapsed for Grammar, open for Vocabulary)
4 Practice     10 questions; the answer and explanation show right after each pick
5 Result       7/10 · "Lesson done ✓" · [Try again] [Next lesson →]
```

- Practice gives **instant feedback** per question (unlike papers, which mark on submit):
  pick → right/wrong colour + explanation; the choice is then fixed until "Try again".
- A lesson counts as **done** when all 10 questions are answered. The best score is kept.
- Mobile first; same palette, fonts, dark mode as the papers.

## 10. Progress in the browser
- Lesson key: `rsa-lesson-<id>` → `{answers:{1:2,…}, done:true, best:8, last:8, at:<time>}`.
- Paper keys are untouched; the home page reads both kinds.
- "Continue" on the home page = the first not-done lesson in course order (B1 Grammar 1,
  B1 Grammar 2 … then Vocabulary, then Reading, then B2…). If nothing started: "Start B1".
- The home page states plainly: "Your progress is saved on this device and browser only."
- "Reset course progress" button on the home page (two-tap confirm, like papers) clears
  only `rsa-lesson-*` keys.

## 11. New home page
Generated by `scripts/build_index.py` from `data/course.json`, `lessons/`, and `papers/`,
using a restyled `template/index.template.html`.

```
RSA English Practice                          (short intro line, EN + Khmer)
Prepare for the RSA senior civil servant entrance exam – step by step.

[ ▶ Continue: B1 · Grammar 2 – Subject–verb agreement ]   3 of 48 lessons done

COURSE  B1 → C2
┌ B1 Intermediate ─────────────── 3/12 ██░░░░ ┐  (expanded: current level)
│ Grammar     ✓1  2  3  4  5                   │  each lesson: title, ✓/score, or "Coming soon"
│ Vocabulary  ✓1  2  3  4                      │
│ Reading     ✓1  2  3                         │
└──────────────────────────────────────────────┘
┌ B2 Upper-intermediate ───────── 0/12 ─────── ┐  (collapsed)
┌ C1 Advanced ─────────────────── 0/12 ─────── ┐
┌ C2 Proficient ───────────────── 0/12 ─────── ┘

PRACTICE PAPERS  full exam · 100 questions · 90 minutes
[2016 real paper] [Day 1 82/100] [Day 2 …] …      (existing cards, same keys)

Footer: open source on GitHub · progress saved on this device only
```

- Levels are `<details>` blocks; the level with the "Continue" lesson is open.
- Lessons not yet written (in `course.json` but no file) are shown greyed, "Coming soon", not links.

## 12. Tools and checks
- `scripts/new_lesson.py <id>` builds one lesson page.
- `scripts/check_lesson.js lessons/<id>.html` must print OK: the data parses; id/level/track
  match `course.json`; exactly 10 questions; 4 options each; answer index 0–3; every question
  has an explanation; Reading lessons have a passage; every `words` row has 3 parts;
  no answer letter used more than 4 times.
- `scripts/build_index.py` (rewritten) builds the home page from course + lessons + papers.
- `CLAUDE.md`/`AGENTS.md` get a new task section "make lesson <id>" mirroring "make Day N".

## 13. First delivery
1. `data/course.json` (all 48 entries).
2. Lesson template, `new_lesson.py`, `check_lesson.js`.
3. Three real B1 lessons: `b1-grammar-01` (present perfect vs past simple),
   `b1-vocabulary-01` (government & public service), `b1-reading-01` (finding the main idea).
4. New home page + `build_index.py`.
5. `CLAUDE.md`/`AGENTS.md` and `README.md` updated.
6. All checks pass, answer keys re-read, then commit and push (owner decision, §14).

## 14. Owner decisions (2026-12-13)

- **Push:** when the work is built and checked, Claude commits and pushes to `main`
  (live on Vercel). `make lesson <id>` in CLAUDE.md ends with commit + push, like "make Day N".
- **Khmer:** no Khmer reviewer was named, so Khmer stays short and low-risk: word meanings
  in `words`, `goalKm` (one line), and an optional short Khmer note (`learnKm`, at most
  2–3 sentences). The rule itself is taught in simple English. No `explanationKm` per question.
  `check_lesson.js` does not require `learnKm`.

## 15. Calls made by Claude (owner may change)

- "Continue" and "Next lesson" skip lessons that are not written yet.
- In Vocabulary lessons, `examples` has one example sentence per word in `words`.
- A lesson stays "done" after "Try again"; the best score is kept.
- The home page footer links to <https://github.com/ChanSuvannet/rsa-english-practice>.

## 16. Left to the builder
Exact visual details (spacing, icons, colours within the existing palette), wording of
UI labels, the "Show in Khmer" interaction, and how the result box looks.
