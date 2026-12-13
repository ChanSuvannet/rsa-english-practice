# RSA English Practice

Free English preparation for the RSA senior civil servant entrance exam:

- **Course (B1 → C2):** short lessons in Grammar, Vocabulary and Reading. Each lesson has a
  rule or word list, the exam trap, and 10 practice questions with instant explanations.
- **Practice papers:** the full exam, 100 questions in 90 minutes, with Khmer explanations.

Progress and scores are saved in each student's own browser (no accounts, no server).

## Put it online (one time, about 5 minutes)
1. Create a free account at github.com and a new empty repository, e.g. `rsa-english-practice`.
2. Upload all files in this folder to the repository (on GitHub: **Add file → Upload files**,
   drag the whole folder content in, then **Commit changes**).
3. Create a free account at vercel.com and choose **Continue with GitHub**.
4. Click **Add New → Project**, pick `rsa-english-practice`, leave every setting as it is
   (Framework: Other, no build command) and click **Deploy**.
5. You get a link like `https://rsa-english-practice.vercel.app`. Share it with anyone.

From now on, every change pushed to GitHub goes live automatically in about a minute.

## Add a new day with an agent
Open this repository in Claude Code (or another coding agent) and say:

> Make Day 9 following CLAUDE.md, then commit and push.

The agent writes `data/day-09.js`, builds and checks the page, updates the home page,
and pushes. Vercel publishes it.

## Add a new lesson with an agent
> Make lesson b1-grammar-02 following CLAUDE.md, then commit and push.

## Add a new lesson by hand
```
python3 scripts/new_lesson.py b1-grammar-02
node scripts/check_lesson.js lessons/b1-grammar-02.html
python3 scripts/build_index.py
node --test "tests/*.test.js"
git add . && git commit -m "Add lesson b1-grammar-02" && git push
```

## Add a new day by hand
```
python3 scripts/new_day.py 9
node scripts/check.js papers/day-09.html
python3 scripts/build_index.py
git add . && git commit -m "Add Day 9" && git push
```

## Open source
This is a free, open-source project for anyone learning English for the RSA exam.
All questions live in the code itself (`data/` and `papers/`); there is no database or server.
Each student's progress is saved only in their own browser.

Contributions are welcome: open an issue to report a wrong answer, or a pull request
to add a new day (follow `CLAUDE.md`, and make sure `node scripts/check.js` prints OK).

Licensed under the MIT License (see `LICENSE`).
