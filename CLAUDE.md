# Instructions for an AI agent (Claude Code or similar)

This repo is a static website for the Cambodian Royal School of Administration (RSA) senior
civil servant entrance exam (English): full practice papers, and a B1 → C2 course of short lessons. Vercel deploys it automatically
on every push to `main`. There is no build step on Vercel: the HTML files are served as they are.

## Folder layout
- `papers/day-NN.html` – one finished practice paper per day (self-contained HTML).
- `papers/past-paper-2016.html` – the real 2016 RSA paper with a corrected key.
- `data/day-NN.js` – the question data for a paper (only the data, no page code).
- `data/day-08.example.js` – the reference example. Copy its exact structure.
- `template/head.html`, `template/tail.html` – shared page code. Do not edit unless asked.
- `scripts/new_day.py` – builds `papers/day-NN.html` from `data/day-NN.js`.
- `scripts/check.js` – validates a paper. Must print OK.
- `scripts/build_index.py` – regenerates `index.html` (home page: course + papers).
- `data/course.json` – the course outline: all 48 planned lessons (B1, B2, C1, C2; per level
  Grammar 5, Vocabulary 4, Reading 3). Lessons without a data file show as "Coming soon".
- `data/lessons/<id>.js` – one lesson's data (ids like `b1-grammar-01`). Reference examples:
  `b1-grammar-01.js`, `b1-vocabulary-01.js`, `b1-reading-01.js`.
- `lessons/<id>.html` – built lesson pages. Do not edit by hand.
- `template/lesson-head.html`, `template/lesson-tail.html`, `template/course-lib.js`,
  `template/index.template.html` – shared lesson and home page code.
- `scripts/new_lesson.py` – builds lesson pages. `scripts/check_lesson.js` – validates one; must print OK.
- `tests/` – tool tests: `node --test "tests/*.test.js"`.

## Task: "make Day N" (or "make Days N to M")
For each day, one at a time:
1. Write `data/day-NN.js` (two-digit NN) following `data/day-08.example.js` exactly:
   - `const G` and `const V` helper lines first.
   - Passages `P1`, `P2`, `P3` (P3 = 8 numbered paragraphs 89–96), `SUMM` (10 summary
     sentences A–J: 8 correct + 2 distractors), `CLOZE` (8 gaps numbered 63–70).
   - `GLOSS_CLOZE`, `GLOSS1`–`GLOSS4`: hard words as `[word, simple meaning, Khmer]`.
   - `HW`: hard words for grammar questions, keyed by question number.
   - `PARTS`: Grammar 40 (blocks 1–25 and 26–40), Vocabulary 30 (41–52 synonyms,
     53–62 collocations, 63–70 cloze), Reading 30 (71–80, 81–88, 89–96 matching with
     `letters:true`, 97–100 best ending).
   - Each question: `[text, [4 options], correctIndex 0–3, explanation]`.
     Grammar explanation = `G(form, keyClue, whatsMissing, why)`.
     Vocabulary explanation = `V(word, meaning, khmer, wrongOptionsWithKhmer)`.
     Reading explanation = a short string quoting the passage.
2. Content rules: real-exam level (TOEFL Structure style, civil-service and Cambodia /
   ASEAN topics), new topics and grammar patterns that earlier days have not used, exactly
   one correct answer per question, correct answers spread across A–D, plain English
   explanations, accurate Khmer.
3. Run `python3 scripts/new_day.py N` then `node scripts/check.js papers/day-NN.html`.
   Fix and repeat until it prints OK.
4. Re-read every answer key entry once yourself before committing. A wrong key is worse
   than a missing question.
5. Run `python3 scripts/build_index.py`.
6. Commit with message `Add Day N` and push to `main`. Vercel deploys automatically.

## Task: "make lesson <id>" (or "make the next lesson", or "make B1 lessons")
For each lesson, one at a time, in course order:
1. Find the lesson in `data/course.json` (id, level, track, number, title).
2. Write `data/lessons/<id>.js` following the reference lesson of the same track exactly
   (`const LESSON = {...}`): `id, level, track, n` (must match course.json), `title`, `goal`,
   `goalKm`, `learn` (HTML, simple English), optional `learnKm`, `examples`
   (`[sentence, note]`; Vocabulary: one per word), `trap` (the exam trap), `words`
   (`[word, simple meaning, Khmer]`), `passage` (Reading lessons: 250–400 words at the level),
   and `qs`: exactly 10 questions `[text, [4 options], correctIndex 0–3, explanation]`.
3. Content rules: the level's difficulty, RSA exam style, civil-service / Cambodia / ASEAN
   topics, exactly one correct answer per question, each answer letter used at most 4 times,
   explanations that say why the answer is right and why the traps are wrong.
   Khmer stays short: word meanings, the one-line `goalKm`, and at most 2–3 sentences in
   `learnKm`. Do not add Khmer to question explanations except single-word glosses.
4. Run `python3 scripts/new_lesson.py <id>` then `node scripts/check_lesson.js lessons/<id>.html`.
   Fix and repeat until it prints OK.
5. Re-read every answer key once yourself. A wrong key is worse than a missing lesson.
6. Run `python3 scripts/build_index.py` and `node --test "tests/*.test.js"`.
7. Commit with message `Add lesson <id>` and push to `main`. Vercel deploys automatically.

## Commits
Commits are authored by the repository owner only. Do not add a `Co-Authored-By: Claude`
line (or any AI attribution) to commit messages or pull requests.

Never change a lesson id in `data/course.json` once its lesson is published: students'
saved lesson progress is keyed by id (`rsa-lesson-<id>`).

Never edit an existing paper's answers without being asked: students' saved progress
is keyed by question number.
