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
All course content is JSON in the repo (pages read only the JSON; `npm run db:seed` copies it to Neon):
- `data/levels/<lv>/vocabulary.json` – the level's words (`Word[]`). **Append only.**
- `data/levels/<lv>/grammar.json` – grammar topics (`Topic[]`, 20 questions each).
- `data/levels/<lv>/reading.json` – reading passages (`Passage[]`, 8–10 questions each).
- `data/levels/<lv>/exam.json` – the level exam bank (`ExamBank`). **Append only, stable ids.**
- `data/levels/<lv>/toefl-ielts.json` – the level's TOEFL & IELTS word sets (`TestWordSet[]`, 20 words each). **Append only.**
- `data/scholarship.json` – the scholarship practice tests (`ScholarshipTest[]`). **Append only, stable ids.**
- `data/levels.json` – the level list (`examReady` flag per level, and `outcomes`: 5–6 "you will be able to"
  lines shown in the level's course outline; add them when a level gets its content).
- `src/types/content.ts` – the shape of every JSON item. Read it before writing content.
- `src/lib/content/` – the content repository: pages get content only from here
  (`files.ts` imports the JSON files).
- `src/lib/progress/` – browser progress (storage keys, done/unlock/continue rules).
- `src/lib/quiz.ts`, `src/lib/exam.ts` – vocabulary quiz builder, exam draw and scoring.
- `src/app/` – pages. `src/components/` – shared UI.
- `public/papers/` – the practice papers (static HTML), grouped by year in `data/papers.json`.
  `data/day-08.example.js`,
  `template/head.html`, `template/tail.html`, `scripts/new_day.py`, `scripts/check.js` build them.
  Their look and phone behaviour are shared: change `public/paper-look.css` and `public/paper-look.js`, never the papers.
- `src/components/TestPaper.tsx` – start screen, test bar with the question finder, and marked answers for every
  test (level exam, scholarship, placement). `src/components/EmptyState.tsx` – pages with nothing to show yet.
- `src/app/globals.css` – every colour, light and dark (the file’s first lines give the rules). Words, lines and icons use
  `--accent`, `--mark`, `--wrong`; a solid shape with letters on it uses `--accent-fill`, `--mark-fill`, `--wrong-fill` with
  `--on-fill`. Passages use `--read` / `--read-line`. Pages are made for an hour of reading: main text 10–14:1, never pure
  black or white. `public/paper-look.css` repeats the same colours; `tests/look.test.ts` checks all of it.
- `tests/` – Vitest tests, including `tests/data.test.ts`, which checks every content rule.

## Accounts (username / phone / email + password, Neon Postgres)
Learners sign up on `/login` (first name, last name, sex, age, phone, email, username, password) and log in
with their username, phone or email and password. Progress still lives in the browser (localStorage); when
logged in, every change is also sent to `/api/progress` and loaded on any other device at login.
- `src/lib/signup.ts` – form rules (shared by form and server): phone numbers are stored one way
  (`0XXXXXXXX` for Cambodia, `+…` otherwise), email and username in lower case.
- `src/lib/server/` – scrypt password hashing, signed session cookie, Neon access (server only).
  Five wrong passwords lock an account for 15 minutes.
- `src/app/api/` – `auth/signup`, `auth/login`, `auth/logout`, `account/password`, `me`, `progress`, `admin/stats`.
- `src/lib/sync.ts`, `src/lib/account.ts` – browser side.
- `/account` – the learner's profile and password change; `/admin` – sign-ups and active learners
  (usernames in `ADMIN_USERNAMES`).
- `/leaders` – the public Top 10 (XP, best exam score, highest certificate): `src/lib/leaders.ts` ranks and checks the saved
  progress, `api/leaders` returns full names and public profile ids; learners can hide themselves in `/account`.
- `/learner?id=<public id>` – a learner’s public profile: name, role, university or workplace, bio, activity and results (`src/lib/performance.ts`). Phone, Facebook and
  Telegram appear only if the learner shares them, and only to logged-in learners. Edited in `/account` (`src/lib/profile.ts`,
  `api/account/profile`); links are stored as names, never as addresses. There is no photo upload (owner’s rule): the avatar is a letter.
- `scripts/db/accounts.sql` – the `users`, `user_progress`, `user_activity_days` tables (`npm run db:migrate`).
- Env vars (in `.env.local` and on Vercel, never committed): `DATABASE_URL`, `SESSION_SECRET` (32+ characters),
  `ADMIN_USERNAMES`.
- A new progress key must match `rsa-[a-z0-9-]` (see `isStorableKey`), or it will not sync.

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
1. Append words to `data/levels/b1/vocabulary.json` – 20 per set, in whole sets (100–200 words per
   batch). Each: `{ word, pos, meaning, km, example }`; `example` must contain `word` exactly
   (case-insensitive). No word may already exist in any level.
2. Optionally append hand-written vocabulary exam items to `exam.json` (`v-NNN`, tag = the word).

## Task: "add a B1 grammar topic"
1. Append a `Topic` to `data/levels/b1/grammar.json` following `present-perfect`: id (kebab-case),
   title, goal, goalKm, learn (how to make it: `<table class="form">`), optional learnKm, examples
   (6–8, never a practice-question sentence), trap (3–4 traps), words, exactly 20 questions, and the
   teacher's `lesson`: idea, uses (3–6 × [when, example]), signals (≤ 12), compare
   (`<table class="compare">`), mistakes (4–6 × [wrong, right, why]), steps (3–5), remember (3–5).
2. Append about 10 exam items for the topic to `exam.json` (`g-NNN`, tag = the topic id),
   different from the practice questions.

## Task: "add a B1 reading passage" (target: 50 per level = 5 for each of the 10 skills)
1. Append a `Passage` to `data/levels/b1/reading.json` following `main-idea`: one reading skill,
   a passage of 250–400 words at B1 or 330–520 words at B2 and above (`[1]`… paragraph numbers in `<span class="pn">`), 8–10 questions.
2. Exam reading passages go in `exam.json` → `reading` (`r-NN`, exactly 9 questions, `skill` =
   a skill taught in a passage).

## Task: "add TOEFL & IELTS words" (any level)
1. Append a set to `data/levels/<lv>/toefl-ielts.json`: `{ topic, topicKm, words }` with exactly 20 words, each
   `{ word, pos, meaning, km, collocation, example }` (collocation = 1–3 natural phrases, "; " between them; the
   example is a lecture/essay/graph-style sentence containing `word`). No word may already exist in any level's
   vocabulary or TOEFL & IELTS sets. Difficulty: B1 everyday topics → C2 precise academic words.

## Task: "add a scholarship test"
Append a `ScholarshipTest` to `data/scholarship.json` (next id `s-NN`, `year` = the year it is written; tests are
grouped in year folders on the home page, newest first; aim for a new set each year with up-to-date topics): 15 grammar items (`s-NN-g01`…, 5 B1, 5 B2,
5 C1, each with `level` and `tag`), 15 vocabulary items (`s-NN-v01`…, tag = the word) and 2 academic passages
(`s-NN-r1`, `s-NN-r2`, 380–560 words, numbered paragraphs) with 10 questions each. Hard: all four options must look
possible, but exactly one is right – have a fresh reviewer argue for every wrong option.

## Task: "make the B1 exam ready"
When `exam.json` has ≥ 120 grammar, ≥ 90 vocabulary items and ≥ 10 reading passages, set
`examReady: true` for B1 in `data/levels.json`. Until then the exam shows "Preview – not counted".

## Task: "make Day N" (practice paper, grouped by year)
Practice papers are grouped by year on the home page (`data/papers.json`): the real past papers
first, then each year, newest first. Aim for 20–40 papers per year, with topics and words updated
each year.
1. Write the data file following `data/day-08.example.js` exactly (Grammar 40, Vocabulary 30,
   Reading 30; `G(...)`/`V(...)` explanations): `data/day-NN.js` for 2026, `data/YYYY-day-NN.js`
   for later years.
2. `python3 scripts/new_day.py N [YEAR]` (YEAR defaults to this year), then
   `node scripts/check.js public/papers/<name>.html` until it prints OK.
   The script also lists the paper under its year in `data/papers.json`.

## After every content task
1. Run the checks above until they pass.
2. Re-read every new answer key yourself. A wrong key is worse than a missing question.
3. Have a fresh reviewer (a new agent) check the new keys and Khmer; fix what it finds.
4. Commit (message like `Add B1 words 21–120`) and push to `main`. Vercel deploys automatically.

## Commits
Commits are authored by the repository owner only. Do not add a `Co-Authored-By: Claude` line
(or any AI attribution) to commit messages or pull requests.
Never commit `.env*` files, passwords or keys.
