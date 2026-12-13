# Step-by-step course player — design (owner request, decided by Claude)

Owner: "make it like a Codecademy-style course for learning – redesign the style." Original design
in that genre (no copying of another product's branding or look).

- **Home = course catalog:** hero, "Continue learning" card, one course card per level (progress
  ring, units, lock state, exam status), practice papers section.
- **Level page = course dashboard:** header band (level, description, % complete, Continue button,
  stats: units done, words learned, exam best) + syllabus of modules + level exam as final module.
- **Modules:** one per grammar topic (B1: 15). Each module = its word sets (40 sets spread evenly:
  first modules get 3, the rest 2), its grammar topic, its reading passage (by index). Unit order
  (Continue / Next) follows modules. Extra sets or passages beyond the topics form further modules.
- **Lesson player** for every unit: top bar (back to course, module, title), step progress
  (Learn → Examples → Watch out → Practice / Words → Quiz / Skill → Passage & questions),
  Back/Next buttons, syllabus drawer with ✓ per unit; the current step is remembered.
- **Quiz stepper:** one question per screen, choose → Check → feedback → Next; dots to jump;
  result card with Try again / Next lesson. Same saved format as before
  (`answers` keyed 1…N, `best`, `last`, `done`, `at`), so existing progress keeps working.
- **Flashcards** for word sets: tap to flip (word ↔ meaning, Khmer, example), "I know it" /
  "Still learning" (saved in `known`), plus a "see all words" list.
- **Reading:** passage and questions side by side on wide screens; passage above on phones.
