<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Instructions for an AI agent (Claude Code or similar)

This repo is a free, open-source English course for the Cambodian Royal School of
Administration (RSA) senior civil servant entrance exam: levels B1 → C2 (vocabulary sets,
grammar topics, reading passages, a level exam per level) and full practice papers.
It is a Next.js 16 app (TypeScript, App Router, Cache Components) deployed on Vercel on every
push to `main`.

## Folder layout
- `data/levels/<lv>/vocabulary.ts` – the level's words (`Word[]`). **Append only.**
- `data/levels/<lv>/grammar.ts` – grammar topics (`Topic[]`, 20 questions each).
- `data/levels/<lv>/reading.ts` – reading passages (`Passage[]`, 8–10 questions each).
- `data/levels/<lv>/exam.ts` – the level exam bank (`ExamBank`). **Append only, stable ids.**
- `data/levels.ts` – the level list (`examReady` flag per level).
- `src/types/content.ts` – the content types. Read it before writing content.
- `src/lib/content/` – the content repository: pages get content only from here. It reads MongoDB
  when `MONGODB_URI` is set, otherwise the files in `data/`.
- `src/lib/progress/` – browser progress (storage keys, done/unlock/continue rules).
- `src/lib/quiz.ts`, `src/lib/exam.ts` – vocabulary quiz builder, exam draw and scoring.
- `src/app/` – pages. `src/components/` – shared UI.
- `public/papers/` – the practice papers (static HTML). `data/day-08.example.js`,
  `template/head.html`, `template/tail.html`, `scripts/new_day.py`, `scripts/check.js` build them.
- `tests/` – Vitest tests, including `tests/data.test.ts`, which checks every content rule.

## Checks (all must pass before every commit)
```
npm test          # unit, component and content-rule tests
npm run build     # production build
npx eslint src tests
```

## Content rules (all tasks)
- Real RSA exam style (TOEFL Structure style for grammar), at the level's difficulty
  (B1 < B2 < C1 < C2), civil-service / Cambodia / ASEAN topics.
- Exactly one correct answer per question; `answer` is 0–3; 4 distinct options;
  no answer letter above 35% in a topic, passage or exam section.
- Explanations (`why`) say in plain English why the answer is right and why the traps are wrong.
- Khmer stays short and accurate: word meanings, the one-line `goalKm`, at most 2–3 sentences in
  `learnKm`. No Khmer paragraphs in explanations.
- Do not copy copyrighted word lists or exam papers; write original sentences and passages.
- Never rename a published id, never reorder or remove published words or exam items:
  students' saved progress and saved exam draws refer to them.

## Task: "add B1 vocabulary" (a batch of words)
1. Append words to `data/levels/b1/vocabulary.ts` – 20 per set, in whole sets (100–200 words per
   batch). Each: `{ word, pos, meaning, km, example }`; `example` must contain `word` exactly
   (case-insensitive). No word may already exist in any level.
2. Optionally append hand-written vocabulary exam items to `exam.ts` (`v-NNN`, tag = the word).

## Task: "add a B1 grammar topic"
1. Append a `Topic` to `data/levels/b1/grammar.ts` following `present-perfect`: id (kebab-case),
   title, goal, goalKm, learn, optional learnKm, examples, trap, words, exactly 20 questions.
2. Append about 10 exam items for the topic to `exam.ts` (`g-NNN`, tag = the topic id),
   different from the practice questions.

## Task: "add a B1 reading passage"
1. Append a `Passage` to `data/levels/b1/reading.ts` following `main-idea`: one reading skill,
   a 250–400-word passage (`[1]`… paragraph numbers in `<span class="pn">`), 8–10 questions.
2. Exam reading passages go in `exam.ts` → `reading` (`r-NN`, exactly 9 questions, `skill` =
   a skill taught in a passage).

## Task: "make the B1 exam ready"
When `exam.ts` has ≥ 120 grammar, ≥ 90 vocabulary items and ≥ 10 reading passages, set
`examReady: true` for B1 in `data/levels.ts`. Until then the exam shows "Preview – not counted".

## Task: "make Day N" (practice paper)
1. Write `data/day-NN.js` following `data/day-08.example.js` exactly (Grammar 40, Vocabulary 30,
   Reading 30; `G(...)`/`V(...)` explanations).
2. `python3 scripts/new_day.py N` then `node scripts/check.js public/papers/day-NN.html` until OK.
   The home page lists papers automatically.

## After every content task
1. Run the checks above until they pass.
2. Re-read every new answer key yourself. A wrong key is worse than a missing question.
3. Have a fresh reviewer (a new agent) check the new keys and Khmer; fix what it finds.
4. If `MONGODB_URI` is set in `.env.local`, run `npm run db:seed` so the database matches `data/`.
5. Commit (message like `Add B1 words 21–120`) and push to `main`. Vercel deploys automatically.

## Commits
Commits are authored by the repository owner only. Do not add a `Co-Authored-By: Claude` line
(or any AI attribution) to commit messages or pull requests.
Never commit `.env.local` or any password or connection string.
