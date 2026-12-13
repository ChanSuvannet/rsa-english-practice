# Next.js Engine (Levels, Banks, Exam) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the site on Next.js with level banks (vocabulary sets, grammar topics, reading passages), a level exam in preview mode, locks and browser progress, keeping the 9 papers working — release step 1 of the spec.

**Architecture:** Next.js 16 App Router + TypeScript strict. Pages are statically generated from typed data files through a content repository (`src/lib/content`); progress goes through a `ProgressStore` interface (`src/lib/progress`) backed by `localStorage`. Papers are untouched static files under `public/papers`.

**Tech Stack:** next@16.5, react@19.3, TypeScript, CSS Modules + global CSS, vitest@5 + @testing-library/react@16 + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-13-level-banks-design.md`

## Global Constraints

- No `output: "export"`; every page statically generated (`generateStaticParams`, no dynamic server data). `vercel.json`: `"framework": "nextjs"`.
- Pages/components never import `data/` or touch `localStorage` directly — only via `src/lib/content` and `src/lib/progress`.
- Paper files byte-identical, served at `/papers/<file>.html`; keys `rsa-english-dayN`, `rsa-english-pastpaper-2016` unchanged.
- Storage keys exactly: `rsa-<lv>-vocab-<set>`, `rsa-<lv>-grammar-<topicId>`, `rsa-<lv>-reading-<passageId>`, `rsa-<lv>-exam` (lv lower-case, e.g. `b1`).
- Sets = fixed chunks of 20 words in file order; set numbers start at 1.
- Exam: 60 grammar + 45 vocabulary + 5 passages × 9; pass ≥ 70%; minimums 120/90/10 enforced only when `ready: true`; B1 `ready: false` in this plan.
- Vocabulary set done = quiz best ≥ 7/10; grammar topic done = all 20 answered; passage done = all answered.
- Palette/fonts and light/dark variables copied from the live `template/index.template.html` and `template/lesson-head.html`.
- Footer: "Your progress is saved on this device and browser only." + GitHub link `https://github.com/ChanSuvannet/rsa-english-practice`; every unit page has a "Report a mistake" link to `…/issues/new?title=<encoded page title>`.
- Commits authored by the owner only, no AI co-author line. Push only after `npm test` and `npm run build` pass.

## Review Focus

- Corrupt or blocked `localStorage` → every page renders with empty progress. Test in Task 3 (`ProgressStore` with throwing storage and `"{bad"` values).
- A level whose last vocabulary set has < 20 words → that set shows "Coming soon", is not a link, and is not counted. Test in Task 2 (`getSets`) and Task 6 (vocabulary list page).
- Exam reload mid-attempt → the same saved draw and answers come back. Test in Task 4 (`restoreDraw`).
- Exam with `ready: false` → result never sets `passed` / never unlocks. Test in Task 4 and Task 3.
- 360 px phone width and dark mode on every new page → no horizontal scroll, readable text. Manual headless check in Task 7.

---

### Task 1: Next.js scaffold, papers moved, old site removed

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (placeholder), `tests/papers.test.ts`
- Move: `papers/*` → `public/papers/*`
- Modify: `vercel.json`, `.gitignore` (`.next/`, `node_modules/`, `next-env.d.ts`), `scripts/new_day.py`, `scripts/check.js` (paths → `public/papers`)
- Delete: `index.html`, `lessons/`, `data/lessons/`, `data/course.json`, `template/lesson-*.html`, `template/index.template.html`, `template/course-lib.js`, `scripts/new_lesson.py`, `scripts/check_lesson.js`, `scripts/build_index.py`, `tests/*.test.js`

**Interfaces:**
- Produces: `npm test` (vitest run), `npm run build`, `npm run dev`; CSS variables `--paper --sheet --ink --pencil --line --mark --mark-soft --wrong --wrong-soft --gold --gold-soft --hero` and fonts `--serif --sans --km` in `globals.css`.

- [ ] **Step 1:** Create the Next.js app in place (TypeScript, App Router, `src/`, ESLint, no Tailwind); add vitest, @vitejs/plugin-react, jsdom, @testing-library/react, @testing-library/jest-dom.
- [ ] **Step 2: Failing test** `tests/papers.test.ts`: the 9 files in `public/papers/` are byte-identical to `git show HEAD:papers/<file>`; each contains its `const KEY = "rsa-english-…"`; `node scripts/check.js public/papers/day-01.html` exits 0.
- [ ] **Step 3:** Run `npm test` → FAIL (papers not moved).
- [ ] **Step 4:** `git mv papers public/papers`; update script paths; `vercel.json` = `{"framework":"nextjs","redirects":[ /lessons/b1-grammar-01 → /b1/grammar/present-perfect, /lessons/b1-vocabulary-01 → /b1/vocabulary/1, /lessons/b1-reading-01 → /b1/reading/main-idea ]}` (permanent: false); delete old files; layout with fonts + footer; globals.css palette.
- [ ] **Step 5:** `npm test` → PASS; `npm run build` → success.
- [ ] **Step 6: Commit** `Move to Next.js: scaffold and papers`.

### Task 2: Content types, B1 data migration, content repository, data validation

**Files:**
- Create: `src/types/content.ts`, `data/levels.ts`, `data/levels/b1/{vocabulary,grammar,reading,exam}.ts`, `data/levels/{b2,c1,c2}/*.ts` (empty banks), `src/lib/content/index.ts`, `tests/content.test.ts`, `tests/data.test.ts`

**Interfaces:**
- Produces types (spec §7) plus `LevelInfo = {id:"B1"|"B2"|"C1"|"C2"; slug:"b1"|"b2"|"c1"|"c2"; name:string; order:number; passMark:0.7; examReady:boolean}`; exam items carry `id: string` (`g-001`, `v-001`, `r-01`).
- Produces `src/lib/content`: `getLevels(): Promise<LevelInfo[]>`, `getLevel(slug)`, `getWords(slug): Promise<Word[]>`, `getSets(slug): Promise<{n:number; words:Word[]; complete:boolean}[]>`, `getSet(slug, n)`, `getTopics(slug)`, `getTopic(slug, id)`, `getPassages(slug)`, `getPassage(slug, id)`, `getExamBank(slug)`. Return `null` for unknown ids.

- [ ] **Step 1: Failing tests** `tests/content.test.ts`: `getSets("b1")` → first set has 20 words and `complete: true`; a bank of 25 words → 2 sets, second `complete:false`; `getTopic("b1","present-perfect").questions.length === 20`; `getPassage("b1","main-idea")` exists; `getTopic("b1","nope") === null`.
- [ ] **Step 2: Failing tests** `tests/data.test.ts` — every rule in spec §15 "Data" over all levels (duplicates case-insensitive, example contains word (case-insensitive, word stem allowed for verbs: match `word.split(" ")[0]` prefix), non-empty fields, 20 per topic, 8–10 per passage, exam passages exactly 9, 4 distinct options, answer 0–3, no letter > 35% per topic/passage/exam section, unique ids, exam tags resolve, minimums only when `examReady`).
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Write data: vocabulary = the 18 words of `b1-vocabulary-01` (from git history) + 2 new (`fee`, `licence`) with examples; grammar topic `present-perfect` = existing 10 questions + 10 new; reading passage `main-idea` = existing; exam bank = the 10 vocabulary questions (tags = words) + 10 new grammar items tagged `present-perfect` + 0 passages; `data/levels.ts` B1 `examReady:false`, B2–C2 empty. Implement the repository.
- [ ] **Step 5:** Run → PASS. Re-read the 10 new grammar + 10 exam grammar keys.
- [ ] **Step 6: Commit** `Content types, B1 data and content repository`.

### Task 3: Progress store and course logic

**Files:**
- Create: `src/lib/progress/store.ts`, `src/lib/progress/keys.ts`, `src/lib/progress/course.ts`, `tests/progress.test.ts`

**Interfaces:**
- Produces `interface ProgressStore { get<T>(key:string): T|null; set(key:string, v:unknown): void; remove(key:string): void; keys(prefix:string): string[] }`; `localStore(): ProgressStore` (falls back to in-memory when storage throws; corrupt JSON → null); `memoryStore(seed?)` for tests.
- Produces keys: `vocabKey(slug,n)`, `grammarKey(slug,id)`, `readingKey(slug,id)`, `examKey(slug)`.
- Produces `course.ts`: `isUnitDone(store, kind:"vocab"|"grammar"|"reading", slug, idOrN): boolean`; `levelProgress(store, slug, units:{sets:number; topics:string[]; passages:string[]}) → {vocab:[done,total], grammar:[…], reading:[…]}`; `isLevelOpen(store, levels:LevelInfo[], slug): boolean` (spec §12 incl. test-out); `nextUnit(store, slug, units) → {kind, id, href}|null` (order: vocabulary sets, then grammar, then reading, interleaved by index: set1, topic1, passage1, set2, …).

- [ ] **Step 1: Failing tests:** corrupt JSON → null; throwing storage → reads null, writes no throw; vocab done only when best ≥ 7; B2 closed until B1 exam `passed:true`; passing C1 exam opens B2 and C1; an exam result with `passed` set while level `examReady:false` is ignored (`isLevelOpen` checks `examReady` of the passed level); `nextUnit` order and skip-done; incomplete set not counted in totals.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `Progress store and course logic`.

### Task 4: Vocabulary quiz generation and exam engine

**Files:**
- Create: `src/lib/quiz.ts`, `src/lib/exam.ts`, `tests/quiz.test.ts`, `tests/exam.test.ts`

**Interfaces:**
- Produces `makeSetQuiz(words: Word[], seed: number): Question[]` — 10 questions, mix of meaning→word, word→meaning, Khmer→word; 4 distinct options; correct answer at a seeded position; deterministic for the same seed.
- Produces `drawExam(bank: ExamBank, rng: () => number): ExamDraw` where `ExamDraw = {grammar:string[]; vocabulary:string[]; reading:string[]}` (ids; sizes min(60,n), min(45,n), min(5,n)); `resolveDraw(bank, draw) → ExamItem[]` (flat, numbered 1…N, each `{section, id, tag, question}`); `scoreExam(items, answers) → {total, max, bySection, weak:{grammar:string[]; vocabulary:string[]; reading:string[]}}` (weak = tags of wrong answers, most frequent first); `seededRng(seed:number)`.

- [ ] **Step 1: Failing tests:** quiz key is the right word/meaning for every question; options distinct; same seed → same quiz; works with a set of 20 where only 3 words share a part of speech; exam sizes with a full fake bank (150 total) and with the small B1 bank; no duplicate ids; `resolveDraw` after JSON round-trip gives the same items (reload case); scoring and weak tags.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `Vocabulary quiz and exam engine`.

### Task 5: UI components

**Files:**
- Create: `src/components/{QuestionCard,PracticeList,WordCard,ProgressBar,ReportLink,Html}.tsx` + `.module.css`, `tests/components.test.tsx`

**Interfaces:**
- Produces `<PracticeList questions={Question[]} storageKey={string} doneWhen={(s)=>boolean} />` (client): instant feedback, choice locked once picked, saves `{answers, best, last, done, at}` via `localStore()`, shows result + "Try again" (two-tap) when all answered; `<QuestionCard>` used by it and by the exam (mode `"instant" | "deferred"`); `<WordCard word={Word} known={boolean} onToggle />`; `<ProgressBar done total />`; `<ReportLink title />`; `<Html html={string} />` (renders trusted repo HTML).

- [ ] **Step 1: Failing tests (RTL):** clicking an option shows "Correct!"/the right answer and disables that question; answers persist to a `memoryStore` and are restored on remount; "Try again" keeps `best` and `done`; a throwing store does not crash render.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (PracticeList accepts an optional `store` prop for tests; default `localStore()`). **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `UI components`.

### Task 6: Pages

**Files:**
- Create: `src/app/page.tsx` (replace placeholder), `src/app/[level]/page.tsx`, `src/app/[level]/vocabulary/page.tsx`, `src/app/[level]/vocabulary/[set]/page.tsx`, `src/app/[level]/grammar/[topic]/page.tsx`, `src/app/[level]/reading/[passage]/page.tsx`, `src/app/[level]/exam/page.tsx`, client parts under `src/app/**/_components/`, `tests/pages.test.tsx`

**Interfaces:**
- Consumes everything above. Each dynamic route exports `generateStaticParams` from the content repository and `dynamicParams = false`; unknown params → `notFound()`.
- Home: hero (EN + Khmer line from live page), Continue box (`nextUnit` in the highest open level), 4 level cards (track progress, exam status, lock), Practice papers grid (cards link `/papers/<file>.html`, same `data-key`s, same score text logic as live page), footer.
- Level page: 3 columns (sets / topics / passages with ✓ and scores; incomplete set = "Coming soon"), exam card ("Preview – not counted" when `examReady:false`), lock banner.
- Exam page: draw on first visit (saved), deferred marking, submit with two-tap when unanswered remain, optional clock, result with per-section scores, pass/fail, weak-area links; never sets `passed` when `examReady:false`.

- [ ] **Step 1: Failing tests (RTL, server components rendered via their client parts with test data):** home lists 4 levels and 9 paper cards with the exact `data-key`s; level page shows set 2 as "Coming soon" when it has < 20 words; exam in preview shows "Preview – not counted" and after submit does not write `passed:true`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement pages. **Step 4:** `npm test` → PASS; `npm run build` → success, and the build output lists `/b1`, `/b1/vocabulary/1`, `/b1/grammar/present-perfect`, `/b1/reading/main-idea`, `/b1/exam` as static.
- [ ] **Step 5: Commit** `Level, unit and exam pages`.

### Task 7: Docs, verification, push

**Files:**
- Modify: `CLAUDE.md` = `AGENTS.md` (rewrite for the new layout), `README.md`

- [ ] **Step 1:** CLAUDE.md/AGENTS.md: folder layout; tasks "add vocabulary batch (append only, 20-word sets)", "add grammar topic", "add reading passage", "add exam items (append, stable ids; set `examReady` when minimums met)", "make Day N" (paths `public/papers`); content and Khmer rules; checks `npm test` + `npm run build`; re-read keys; fresh-reviewer step; owner-only commits; never reorder/remove published words or rename ids. README: run locally (`npm install`, `npm run dev`), how content works, future database note.
- [ ] **Step 2:** `npm test` and `npm run build` pass; headless Edge on `npm start`: home, `/b1`, a set, a topic, a passage, the exam at 360 px (frames) and dark mode — no overflow; scripted flow: finish set 1 quiz ≥ 7 → home Continue moves on; exam submit in preview leaves B2 locked; `/lessons/b1-grammar-01` redirect configured in `vercel.json`; `/papers/day-01.html` loads with old progress.
- [ ] **Step 3: Commit** `Docs for the Next.js site`, then final review, then push and confirm the live site.
