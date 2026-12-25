# Light and dark that are easy on the eyes – design

Owner: "improve the UI when a user changes to dark or light mode, make it cool, good for the eyes for a
long time". The owner asked Claude to decide without questions; every choice below is Claude's call.

**Goal:** a learner can read and practise for an hour or more, day or night, without tired eyes – and
changing the mode feels nice. Asked again while the work was going on: *most of all on the lesson pages and the
task pages (questions, tests, papers)*, where long reading made the eyes sick.

**Not included:** no third mode, no settings page, no new layout. The questions and content do not change.

## Approaches
1. **Two better palettes in the shared colour names + a nicer switch (chosen).** Every page and paper improves
   at once, and the rules can be tested.
2. Extra modes (sepia, night light). More choice, but one more thing to understand; warm light covers most of it.
3. A browser filter that inverts or dims the page. Cheap, but it ruins the level colours.

## Colours
- **Light = warm paper:** soft cream page and off-white cards. No pure white (#FFF) surface, no pure black text.
- **Dark = soft night:** charcoal blue, not black; text is soft grey-white. Cards are lighter than the page.
- **Main text contrast 10:1 to 14:1.** Under 7 is tiring; near-black with near-white glows (halation).
- Notes and small grey text: at least 7:1 on a card and 6:1 on every other surface. All other words: at least 4.5:1.
- **Two kinds of colour:** `--accent`, `--mark`, `--wrong` are for *words, lines and icons* (pale in dark mode);
  `--accent-fill`, `--mark-fill`, `--wrong-fill` are for *solid shapes with letters on them*, always with
  `--on-fill`. So no bright pale button at night, and no white letters on a pale colour.
- Lesson kinds have `--vocab-ink`, `--grammar-ink`, `--reading-ink` in both modes.
- Course covers and medals are a little dimmer at night (`--art`).

## Long reading (lessons, questions, tests, papers)
- **What made the eyes tired:** the reading font (Literata) was loaded only in semi-bold and bold, so every passage,
  question and example was shown in semi-bold. It is now one variable font: passages are normal weight, questions
  medium, and bold is kept for what matters.
- Passages use `--read` / `--read-line`: 18px with 1.75 lines on a computer, 17px with 1.7 on a phone.
- A line is about 66–75 letters. The scholarship and placement tests and Review use the narrow column (it was ~105).
- Explanations are never smaller than normal text (16px). Two answers stand side by side only when both have room.
- Thin, quiet scroll bars beside a passage; a thin line through a wrong sentence, so it can still be read.

## The switch
- One round button: the moon turns into the sun. The icon follows CSS (`--moon`), so it is right before React loads.
- The new colours open as a circle from the button (View Transitions). Old browsers, and people who ask for less
  movement, get an instant change.
- Until the learner chooses, the page follows the device, also while it is open. Other open tabs follow a choice.
- The phone's browser bar takes the header colour.

## Practice papers
`public/paper-look.css` and `paper-look.js` get the same colours and switch. The papers themselves do not change.

## Tests
`tests/look.test.ts` checks:
- contrast for every colour pair, light and dark; the three copies of the dark colours are the same;
- white letters are only used on a `-fill` colour;
- the reading font has its normal weight, passages use `--read`, tests use the narrow column, explanations are 16px or more.

`tests/theme.test.tsx` and `tests/paper-look.test.ts` check the switch on the site and on the papers.
