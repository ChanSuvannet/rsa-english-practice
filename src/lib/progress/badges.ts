// Badges: small rewards for steady study. Each is worked out from saved progress, so nothing is lost.
export type BadgeCtx = {
  xp: number;
  longestStreak: number;
  vocabDone: number;
  grammarDone: number;
  readingDone: number;
  perfect: number;
  examsPassed: number;
  goalDays: number;
};

export type Badge = { id: string; icon: string; title: string; hint: string; test: (c: BadgeCtx) => boolean };

export const BADGES: Badge[] = [
  { id: "first-step", icon: "👣", title: "First step", hint: "Answer your first question", test: (c) => c.xp > 0 },
  { id: "goal", icon: "🎯", title: "Goal getter", hint: "Reach your daily goal", test: (c) => c.goalDays >= 1 },
  { id: "streak-3", icon: "🔥", title: "On fire", hint: "Study 3 days in a row", test: (c) => c.longestStreak >= 3 },
  { id: "streak-7", icon: "📅", title: "Week warrior", hint: "Study 7 days in a row", test: (c) => c.longestStreak >= 7 },
  { id: "streak-30", icon: "🏅", title: "Unstoppable", hint: "Study 30 days in a row", test: (c) => c.longestStreak >= 30 },
  { id: "words-100", icon: "🧠", title: "Word collector", hint: "Finish 5 vocabulary parts (100 words)", test: (c) => c.vocabDone >= 5 },
  { id: "words-400", icon: "📚", title: "Walking dictionary", hint: "Finish 20 vocabulary parts (400 words)", test: (c) => c.vocabDone >= 20 },
  { id: "grammar-5", icon: "⚙️", title: "Grammar mechanic", hint: "Finish 5 grammar lessons", test: (c) => c.grammarDone >= 5 },
  { id: "reading-10", icon: "📰", title: "Bookworm", hint: "Finish 10 reading parts", test: (c) => c.readingDone >= 10 },
  { id: "perfect", icon: "💯", title: "Perfectionist", hint: "Get every answer right in a lesson", test: (c) => c.perfect >= 1 },
  { id: "xp-1000", icon: "⚡", title: "Power learner", hint: "Earn 1,000 XP", test: (c) => c.xp >= 1000 },
  { id: "level-up", icon: "🎓", title: "Level up", hint: "Pass a level exam", test: (c) => c.examsPassed >= 1 },
];

export const earnedBadges = (c: BadgeCtx): string[] => BADGES.filter((b) => b.test(c)).map((b) => b.id);
