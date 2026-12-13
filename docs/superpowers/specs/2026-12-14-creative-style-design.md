# Creative style — design (owner: "improve the style UI, make a creative style"; decided by Claude)

- **Identity:** original Cambodian-inspired palette – indigo night (#16124A), saffron (#F4A41C),
  jade (#12A585), lotus (#E2557F), sky (#3B8BEB) – with a soft diamond lattice pattern (silk-weave
  inspired, CSS only) in heroes. Display headings in Bricolage Grotesque; Literata stays for reading
  passages and questions; Public Sans for UI; Noto Sans Khmer for Khmer.
- **Level colours:** B1 jade, B2 sky, C1 saffron, C2 lotus – used on course cards, badges, the path.
- **Header:** logo mark, links, 🔥 streak pill (days in a row with any lesson activity), light/dark
  theme switch (remembered; system default until chosen; no flash on load).
- **Home:** gradient hero with lattice, headline with highlighted words, stats chips (words, grammar
  topics, reading passages, exam), a B1→C2 journey strip; colourful course cards; papers folders.
- **Level page = learning path:** modules as stops on a vertical winding path (done = filled, current
  = glowing ring), each stop a card with lesson chips (Aa word sets, G grammar, R reading) showing
  ✓/next; the exam as the final "flag" stop.
- **Lesson player:** level-coloured top bar; a short confetti celebration when a lesson is completed.
- **Streak:** `rsa-activity` record {days: ["YYYY-MM-DD", …]} updated when a question is answered;
  streak = consecutive days ending today (or yesterday, so it does not break before you study).
