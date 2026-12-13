# RSA English Practice

A free, open-source English course for the Royal School of Administration (RSA) senior civil
servant entrance exam in Cambodia – **https://rsa-english-practice.vercel.app**

- **Course B1 → C2.** Each level has vocabulary sets (20 words with meaning, Khmer and example,
  then a quiz), grammar topics (rule, exam trap, 20 practice questions) and reading passages
  (one reading skill each). A **level exam** of 150 questions closes each level: pass with 70% to
  open the next one – or take it early to skip ahead.
- **Practice papers.** The full exam: 100 questions in 90 minutes, with Khmer explanations –
  the real 2016 paper first, then new papers grouped by year (20–40 per year).
- Progress and scores are saved in each student's own browser. No account needed.

## Run it on your computer
```
npm install
npm run dev        # http://localhost:3000
npm test           # tests, including every content rule
npm run build      # production build
```

## How the content works
All course content is JSON in this repository – no database, no server:

```
data/levels.json                 the levels (B1, B2, C1, C2)
data/levels/b1/vocabulary.json   words, learned in sets of 20
data/levels/b1/grammar.json      grammar topics (20 questions each)
data/levels/b1/reading.json      reading passages
data/levels/b1/exam.json         the level exam question bank
```

The shape of every item is in `src/types/content.ts`, and `npm test` checks every content rule
(one right answer, 4 different options, examples contain their word, no duplicate words …).
Pages read content only through `src/lib/content`, so it could move to a database later without
changing any page. Every push to `main` is built and published by Vercel automatically.

## Contributing
Found a wrong answer? Use the **Report a mistake** link on any page, or open an issue.
To add content, follow `CLAUDE.md` (written for AI coding agents, and a good checklist for people
too). Every change must pass `npm test` and `npm run build`.

Licensed under the MIT License (see `LICENSE`).
