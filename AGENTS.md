# Instructions for an AI agent (Claude Code or similar)

This repo is a static website of English practice papers for the Cambodian Royal School of
Administration (RSA) senior civil servant entrance exam. Vercel deploys it automatically
on every push to `main`. There is no build step on Vercel: the HTML files are served as they are.

## Folder layout
- `papers/day-NN.html` – one finished practice paper per day (self-contained HTML).
- `papers/past-paper-2016.html` – the real 2016 RSA paper with a corrected key.
- `data/day-NN.js` – the question data for a paper (only the data, no page code).
- `data/day-08.example.js` – the reference example. Copy its exact structure.
- `template/head.html`, `template/tail.html` – shared page code. Do not edit unless asked.
- `scripts/new_day.py` – builds `papers/day-NN.html` from `data/day-NN.js`.
- `scripts/check.js` – validates a paper. Must print OK.
- `scripts/build_index.py` – regenerates `index.html` (the home page list).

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

Never edit an existing paper's answers without being asked: students' saved progress
is keyed by question number.
