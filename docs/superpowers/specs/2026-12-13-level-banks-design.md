# Full levels on Next.js: word, grammar and reading banks + level exams — design

Date: 2026-12-13 · Status: draft for approval · Replaces the "12 lessons per level" part of
`2026-12-13-b1-c2-course-design.md`. Still applies from that document: home page look and
palette, progress in the browser only, short-Khmer rule, owner-only commits.

## 1. Why
12 short lessons per level are not enough to move a student from B1 to B2. The owner wants each
level to teach **everything** at that level – hundreds of words, every grammar point, many reading
texts – and then a **level exam** the student must pass before the next level opens. Content
lives in data files in the repo; pages are generated from them. The owner asked to rebuild the
site on a framework for easier development, in TypeScript like their other projects, and chose
**Next.js**.
The owner's goal is a **real learning course**. Content will move to a database later (or a free
hosted data store), and progress may later move to accounts. This version keeps everything in
the repo but is built so that move is a swap of one layer, not a rewrite.

## 2. Goals
- Next.js (App Router) + TypeScript site, deployed on Vercel, data in typed files in the repo.
- Per level (B1, B2, C1, C2), three banks the pages are built from:
  - **Vocabulary:** ~800 words for B1, learned in **sets of 20** (word cards → quiz).
  - **Grammar:** ~15 topics, each with rule, exam trap and **20 practice questions**.
  - **Reading:** **50 passages** (owner request: 5 per reading skill × 10 skills), each teaching
    one reading skill with **8–10 questions**.
- A **level exam**: 150 questions drawn at random from a separate exam bank
  (60 Grammar · 45 Vocabulary · 45 Reading = 5 passages × 9). Pass = 70% (105). Passing unlocks
  the next level. Failing lists weak words/topics/skills; retake any time with a new draw.
- The level exam is open from the start, so a strong student can test out of a level.
- Built **one level at a time** (B1 first), released in batches; each batch is checked,
  reviewed and pushed live automatically.
- The 9 practice papers keep working at the same URLs with the same saved progress.

## 3. Non-goals
- No accounts, database or syncing between devices **in this version** (progress stays in the
  browser). The code is shaped so a database and accounts can be added later (§6).
- Locks are guidance only; clearing browser data gets around them.
- No rewrite of the practice papers' pages or answers.
- No copying of copyrighted word lists (Oxford 3000/5000, Cambridge EVP). We write our own list.

## 4. Anti-goals
- Wrong answer keys, or two defensible answers in one question.
- Wrong or garbled Khmer.
- Saved progress silently lost when content is added (ids must be stable).
- Pages or components that read data files or `localStorage` directly (that would make the
  later move to a database a rewrite).

## 5. Approaches considered
- **Framework (owner's choice):** Next.js (chosen) · Angular (closest to NestJS style, heavier
  for content) · Astro (fastest, less familiar) · no framework (current, less structured).
- **Data shape:** bank files per level with generated pages (chosen) vs. one file per lesson
  (≈80 files per level, hard to keep 800 words free of duplicates).

## 6. Architecture
- Next.js App Router, TypeScript strict, normal Next.js build on Vercel (not `output: "export"`,
  which would block adding a database or API routes later). Today every page is statically
  generated (`generateStaticParams`), so nothing runs on a server. `vercel.json` sets
  `"framework": "nextjs"` so the existing Vercel project (created as "Other") builds it.
- **Content repository** (`src/lib/content/`): the only code that knows where content lives.
  Async functions with typed results, e.g. `getLevels()`, `getWords(level)`, `getSet(level, n)`,
  `getTopic(level, id)`, `getPassage(level, id)`, `getExamBank(level)`. Today one implementation
  reads `data/levels/*`; later a database implementation (e.g. Supabase or Neon Postgres, both
  have free tiers) replaces it without touching pages.
- **Progress store** (`src/lib/progress/`): an interface `ProgressStore` (`get(key)`, `set(key,
  value)`, `list(prefix)`, `remove(key)`) with a `localStorage` implementation today; an account-
  backed implementation can be added later. All progress logic (done, unlock, continue) works on
  this interface.
- Styling: global CSS with the current palette and light/dark variables + CSS Modules per
  component. Fonts via `next/font` (Literata, Public Sans, Noto Sans Khmer).
- Every storage access is guarded (blocked or corrupt storage = empty progress, no crash).
- Tests: Vitest (unit + data validation) and React Testing Library (component behaviour, jsdom).
  `npm test` replaces `check_lesson.js`; `npm run build` must succeed before any push.

```
src/
  app/                          routes (folder = URL)
    page.tsx                    /                 home: levels + practice papers
    [level]/page.tsx            /b1               level home: tracks, exam, lock
    [level]/vocabulary/page.tsx /b1/vocabulary    list of sets
    [level]/vocabulary/[set]/   /b1/vocabulary/3  word cards + generated quiz
    [level]/grammar/[topic]/    /b1/grammar/present-perfect
    [level]/reading/[passage]/  /b1/reading/main-idea
    [level]/exam/page.tsx       /b1/exam
  components/                   Question, QuestionList, WordCard, ProgressBar, LevelCard…
  lib/
    content/                    content repository (file implementation today)
    progress/                   ProgressStore interface + localStorage store + done/unlock/continue
    quiz.ts                     vocabulary quiz generation (seeded, deterministic per set)
    exam.ts                     random draw, scoring, weak-area report
  types/content.ts              Word, Topic, Passage, Question, ExamBank types
data/levels/b1/
  vocabulary.ts  grammar.ts  reading.ts  exam.ts
data/levels.ts                  level list: id, name, order, pass mark (0.7), ready flags
public/papers/                  the 9 existing paper pages, unchanged (same URLs)
scripts/                        new_day.py, check.js, (paths updated to public/papers)
tests/                          Vitest: lib, data validation, components
```

## 7. Content types (`src/types/content.ts`)
```ts
type Word     = { word: string; pos: string; meaning: string; km: string; example: string };
type Question = { q: string; options: [string, string, string, string]; answer: 0|1|2|3; why: string };
type Topic    = { id: string; title: string; goal: string; goalKm: string; learn: string;
                  learnKm?: string; examples: [string, string][]; trap: string;
                  words: [string, string, string][]; questions: Question[] };   // 20
type Passage  = { id: string; title: string; skill: string; learn: string; passage: string;
                  words: [string, string, string][]; questions: Question[] };   // 8–10
type ExamBank = { grammar: (Question & { tag: string })[];        // tag = topic id
                  vocabulary: (Question & { tag: string })[];     // tag = word
                  reading: { id: string; passage: string; skill: string; questions: Question[] }[] }; // 9 each
```
`learn`, `trap`, `passage`, `q` and `why` may contain simple HTML (b, i, u, p, ul, table),
written by the authors in this repo.

## 8. Vocabulary
- **Sets are fixed chunks of 20 in file order.** Words are only **appended**; published words
  are never reordered or removed (progress is keyed by set number). A last set with fewer than
  20 words shows as "Coming soon".
- Set page: word cards (word, part of speech, meaning, Khmer, example) with "I know this" ticks,
  then a **10-question quiz generated from the set** (key correct by construction):
  meaning → word · word → meaning · Khmer → word. Distractors come from the same set, same part
  of speech where possible, otherwise any other word in the set. The draw is seeded by set
  number, so the quiz is the same on every visit until "Try again".
- Set done = quiz finished with ≥ 7/10 (best score kept).
- B1 topics (≈50–70 words each): government & public service · the office & daily work ·
  education · health · economy & money · numbers, trends & time · transport & travel ·
  environment & agriculture · communication & technology · law & society · people & feelings ·
  general academic words.

## 9. Grammar
- Topic page = today's lesson design (goal, learn + Khmer note, trap, words, practice with
  instant feedback), with 20 questions. Done = all 20 answered.
- B1 topics (15): present simple vs continuous · past simple vs continuous · present perfect vs
  past simple · future forms · subject–verb agreement · articles · countable/uncountable and
  quantifiers · comparatives & superlatives · modal verbs · gerund or infinitive (basic) ·
  first & second conditionals · passive (present/past simple) · relative clauses ·
  prepositions of time & place · linking words.

## 10. Reading
- Passage page = today's reading lesson design. Done = all questions answered.
- 15 B1 passages (250–400 words, civil service / Cambodia / ASEAN), skills cycling through:
  main idea · finding details · words from context · reference words · writer's purpose ·
  true / not stated · order of events · summary matching · best ending · simple inference.

## 11. Level exam
- Draw: 60 grammar + 45 vocabulary at random; 5 reading passages at random with their 9
  questions each. The draw (by question ids) is saved, so a reload keeps the same exam until
  submit. Exam questions have stable ids; exam items are only appended or corrected, never
  renumbered.
- Like the papers: answer, submit, score per section, explanations. Optional 135-minute clock
  (shown, not enforced; overtime shown).
- Pass ≥ 70%: "B2 unlocked". Fail: the grammar topics, words and reading skills missed most,
  linked to their units; retake = new draw.
- **Preview mode:** until a level's exam bank reaches 120 grammar / 90 vocabulary /
  10 passages, `data/levels.ts` marks the exam `ready: false`: the page works with what exists,
  says "Preview – not counted", and a result never unlocks anything. Minimum counts are
  enforced by the tests only once `ready: true`.

## 12. Locks and progress (`localStorage`)
- Keys: `rsa-b1-vocab-<set>` `{answers, best, done, known}` · `rsa-b1-grammar-<topicId>` ·
  `rsa-b1-reading-<passageId>` · `rsa-b1-exam` `{draw, answers, submitted, best, passed, attempts}`.
- A level is open if it is B1, or the exam of the level before it is passed, or this level's
  own exam or any higher exam is passed (testing out opens everything below it).
- Locked level: contents shown greyed with "Pass the B1 exam to open B2"; its exam can still be
  taken.
- Paper keys unchanged: `rsa-english-dayN`, `rsa-english-pastpaper-2016`.

## 13. Home and level pages
- Home: same look as the live page. Hero, "Continue" box (next unfinished unit in the highest
  open level), 4 level cards (progress per track, e.g. Vocabulary 6/40 sets · Grammar 3/15 ·
  Reading 2/15; exam status; lock), then Practice papers (unchanged cards and keys), footer.
- Level page `/b1`: three track columns listing sets/topics/passages with ✓ and scores, exam card.
- Every unit page has a "Report a mistake" link to GitHub Issues (prefilled title with the page).

## 14. Moving what is live now
- `b1-grammar-01` → grammar topic `present-perfect` (10 → 20 questions).
- `b1-vocabulary-01` words → first entries of `vocabulary.ts` (+2 words = set 1); its 10
  hand-written questions become exam-bank vocabulary items.
- `b1-reading-01` → reading passage `main-idea`.
- `vercel.json` redirects: `/lessons/b1-grammar-01` → `/b1/grammar/present-perfect`,
  `/lessons/b1-vocabulary-01` → `/b1/vocabulary/1`, `/lessons/b1-reading-01` → `/b1/reading/main-idea`.
  Old `rsa-lesson-*` progress is not migrated (live only for hours).
- Removed: `lessons/`, `data/lessons/`, `data/course.json`, `template/lesson-*`, `template/index.template.html`,
  `template/course-lib.js`, `scripts/new_lesson.py`, `scripts/check_lesson.js`, `scripts/build_index.py`,
  root `index.html`, old `tests/*.test.js` (replaced by Vitest tests).
- Papers move to `public/papers/` with identical files; `new_day.py`/`check.js` paths updated.

## 15. Quality checks (`npm test`, must pass before every push)
- Data: no duplicate words (case-insensitive) across all levels; every example contains its word;
  every field non-empty; topics exactly 20 questions, passages 8–10, exam passages exactly 9;
  4 distinct non-empty options; answer 0–3; no letter above 35% within a topic/passage/exam
  section; ids unique; exam tags point to a real topic id / word / skill; when `ready: true`,
  exam minimums met.
- Logic: progress (corrupt/blocked storage), unlock rules, quiz generation (key correct, 4 distinct
  options, deterministic), exam draw (sizes, no duplicates, saved draw restored), scoring, weak areas.
- `npm run build` succeeds (static export).
- Every content batch: Claude re-reads every answer key; then a **fresh AI reviewer** checks keys
  and Khmer; fixes; then push (owner asked for automatic push after checks).

## 16. Release plan
1. **Engine:** Next.js app, all pages, migration of the 3 live units, exam in preview mode,
   papers moved, redirects, tests, CLAUDE.md/AGENTS.md/README rewritten with repeatable tasks:
   "add B1 vocabulary batch", "add grammar topic", "add reading passage", "add exam items",
   "make Day N". → push.
2. Vocabulary batches of 100–200 words → push each.
3. Grammar topics in batches of 3–5 → push each.
4. Reading passages in batches of 3–5 → push each.
5. Exam bank to full size → `ready: true` → push. B1 complete.
Then B2, C1, C2 the same way. This plan document covers step 1; steps 2–5 follow the
repeatable tasks it adds to CLAUDE.md.

## 17. Owner decisions so far
- Next.js framework; data in code for now, database later (real learning course); automatic push after checks; commits authored by the owner
  only; 70% pass mark; exam open from the start; one level at a time.

## 18. Calls made by Claude (owner may change)
- The batch reviewer is a fresh AI agent, not a person, so pushes stay automatic. Khmer
  appears as single-word meanings (every word) and short notes only; the "Report a mistake"
  link lets teachers and students flag errors.
- Exam shows "Preview – not counted" until its bank is full (§11).
- Testing out of a higher level opens all levels below it (§12).
- The 18 migrated words get 2 more to make set 1 complete.

## 19. Left to the builder
Visual details within the current style, flashcard interaction, UI wording, exact word choice
within each topic (B1 level, RSA-relevant), exam result layout, component breakdown.
