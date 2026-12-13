# RSA English Practice

A free, open-source English course for the Royal School of Administration (RSA) senior civil
servant entrance exam in Cambodia – **https://rsa-english-practice.vercel.app**

- **Course B1 → C2.** Each level has vocabulary sets (20 words with meaning, Khmer and example,
  then a quiz), grammar topics (rule, exam trap, 20 practice questions) and reading passages
  (one reading skill each). A **level exam** of 150 questions closes each level: pass with 70% to
  open the next one – or take it early to skip ahead.
- **Practice papers.** The full exam: 100 questions in 90 minutes, with Khmer explanations.
- Progress and scores are saved in each student's own browser. No account needed.

## Run it on your computer
```
npm install
npm run dev        # http://localhost:3000
npm test           # tests, including every content rule
npm run build      # production build
```

## How the content works
All course content is in typed TypeScript files under `data/levels/<level>/` – reviewed in pull
requests and checked by `npm test`. Pages read it through one module, `src/lib/content`, so the
content can also come from a database:

- **MongoDB (optional).** Put `MONGODB_URI=...` in `.env.local` and run `npm run db:seed` to copy
  the content into MongoDB (collections `levels`, `words`, `topics`, `passages`, `exam_items`,
  `exam_passages`). When `MONGODB_URI` is set – locally or in Vercel's Environment Variables –
  the site reads from the database; if the database cannot be reached, it uses the files.

## Contributing
Found a wrong answer? Use the **Report a mistake** link on any page, or open an issue.
To add content, follow `CLAUDE.md` (written for AI coding agents, and a good checklist for people
too). Every change must pass `npm test` and `npm run build`.

Licensed under the MIT License (see `LICENSE`).
