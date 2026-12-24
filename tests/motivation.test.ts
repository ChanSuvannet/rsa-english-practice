import { describe, it, expect } from "vitest";
import { memoryStore } from "@/lib/progress/store";
import {
  XP_KEY, XP_RIGHT, XP_TRY, RANKS, recordAnswer, recordPerfect, readXp, dailyGoal, setDailyGoal,
  weekStrip, goalDays, rankOf, daysUntil, getProfile, setProfile,
} from "@/lib/progress/xp";
import { ACTIVITY_KEY, longestStreak } from "@/lib/progress/streak";
import { BADGES, earnedBadges, type BadgeCtx } from "@/lib/progress/badges";

const d = (s: string) => new Date(`${s}T10:00:00`);

describe("XP and the daily goal", () => {
  it("gives 10 XP for a right answer and 2 for trying, counted per day", () => {
    const s = memoryStore();
    expect(recordAnswer(s, true, d("2026-12-14")).gained).toBe(XP_RIGHT);
    expect(recordAnswer(s, false, d("2026-12-14")).gained).toBe(XP_TRY);
    const r = readXp(s);
    expect(r.total).toBe(12);
    expect(r.days["2026-12-14"]).toEqual({ answered: 2, correct: 1 });
  });

  it("also records the day for the streak", () => {
    const s = memoryStore();
    recordAnswer(s, true, d("2026-12-14"));
    expect(s.get<{ days: string[] }>(ACTIVITY_KEY)?.days).toEqual(["2026-12-14"]);
  });

  it("reports the goal as met exactly once, on the answer that reaches it", () => {
    const s = memoryStore();
    setDailyGoal(s, 10);
    const hits = Array.from({ length: 12 }, () => recordAnswer(s, true, d("2026-12-14")).goalJustMet);
    expect(hits.filter(Boolean)).toHaveLength(1);
    expect(hits[9]).toBe(true);
  });

  it("defaults the goal to 20 and accepts only 10, 20 or 40", () => {
    const s = memoryStore();
    expect(dailyGoal(s)).toBe(20);
    setDailyGoal(s, 40);
    expect(dailyGoal(s)).toBe(40);
    setDailyGoal(s, 7);
    expect(dailyGoal(s)).toBe(40);
  });

  it("builds a 7-day strip ending today and counts goal days", () => {
    const s = memoryStore({ [XP_KEY]: { total: 0, perfect: 0, days: { "2026-12-10": { answered: 25, correct: 20 }, "2026-12-14": { answered: 3, correct: 3 } } } });
    const w = weekStrip(s, d("2026-12-14"));
    expect(w).toHaveLength(7);
    expect(w[6]).toMatchObject({ day: "2026-12-14", today: true, answered: 3, met: false });
    expect(w[2]).toMatchObject({ day: "2026-12-10", met: true });
    expect(goalDays(s)).toBe(1);
  });

  it("keeps only the last 60 days and survives a damaged record", () => {
    const days = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`2026-01-${String(i).padStart(3, "0")}`, { answered: 1, correct: 1 }]));
    const s = memoryStore({ [XP_KEY]: { total: 70, perfect: 0, days } });
    recordAnswer(s, true, d("2026-12-14"));
    expect(Object.keys(readXp(s).days)).toHaveLength(60);
    expect(readXp(memoryStore({ [XP_KEY]: "broken" }))).toEqual({ total: 0, perfect: 0, days: {} });
  });

  it("counts perfect lessons", () => {
    const s = memoryStore();
    recordPerfect(s);
    recordPerfect(s);
    expect(readXp(s).perfect).toBe(2);
  });
});

describe("ranks", () => {
  it("starts as a New Learner and climbs with XP", () => {
    expect(rankOf(0).rank.title).toBe("New Learner");
    expect(rankOf(1186).rank.title).toBe("Dedicated Learner");
    expect(rankOf(0).next?.title).toBe(RANKS[1].title);
    const mid = rankOf(RANKS[1].xp + (RANKS[2].xp - RANKS[1].xp) / 2);
    expect(mid.rank).toBe(RANKS[1]);
    expect(mid.pct).toBe(50);
    const top = rankOf(10_000_000);
    expect(top.rank).toBe(RANKS[RANKS.length - 1]);
    expect(top.next).toBeNull();
    expect(top.pct).toBe(100);
  });

  it("never uses a job title: XP is about learning, not about a post in the civil service", () => {
    for (const r of RANKS) {
      expect(r.title).not.toMatch(/officer|clerk|director|chief|trainee|candidate|minister|secretary/i);
      expect(r.km).not.toMatch(/មន្ត្រី|ស្មៀន|ប្រធាន|នាយក|បេក្ខជន|សិក្ខាកាម/);
    }
    expect(new Set(RANKS.map((r) => r.title)).size).toBe(RANKS.length);
    expect(new Set(RANKS.map((r) => r.km)).size).toBe(RANKS.length);
    expect(RANKS.map((r) => r.xp)).toEqual([0, 100, 300, 700, 1500, 3000, 5500, 9000, 14000]); // nobody moves down
  });

  it("has rising thresholds and a Khmer title for every rank", () => {
    RANKS.forEach((r, i) => {
      expect(r.km.trim()).not.toBe("");
      if (i) expect(r.xp).toBeGreaterThan(RANKS[i - 1].xp);
    });
  });
});

describe("exam countdown and profile", () => {
  it("counts whole days to the exam date", () => {
    expect(daysUntil("2026-12-24", d("2026-12-14"))).toBe(10);
    expect(daysUntil("2026-12-14", d("2026-12-14"))).toBe(0);
    expect(daysUntil("2026-12-01", d("2026-12-14"))).toBeLessThan(0);
    expect(daysUntil("", d("2026-12-14"))).toBeNull();
    expect(daysUntil("nonsense", d("2026-12-14"))).toBeNull();
  });

  it("stores a short name and an exam date", () => {
    const s = memoryStore();
    setProfile(s, { name: "  Dara  " });
    setProfile(s, { examDate: "2027-06-01" });
    expect(getProfile(s)).toEqual({ name: "Dara", examDate: "2027-06-01" });
    setProfile(s, { name: "x".repeat(80) });
    expect(getProfile(s).name).toHaveLength(30);
  });
});

describe("longest streak", () => {
  it("finds the longest run of days, even if it ended long ago", () => {
    const s = memoryStore({ [ACTIVITY_KEY]: { days: ["2026-11-01", "2026-11-02", "2026-11-03", "2026-12-13", "2026-12-14"] } });
    expect(longestStreak(s)).toBe(3);
    expect(longestStreak(memoryStore())).toBe(0);
  });
});

describe("badges", () => {
  const none: BadgeCtx = { xp: 0, longestStreak: 0, vocabDone: 0, grammarDone: 0, readingDone: 0, perfect: 0, examsPassed: 0, goalDays: 0 };
  it("earns nothing before studying", () => {
    expect(earnedBadges(none)).toEqual([]);
  });
  it("earns badges as the student studies", () => {
    const got = earnedBadges({ ...none, xp: 10, longestStreak: 7, vocabDone: 5, perfect: 1, examsPassed: 1, goalDays: 1 });
    expect(got).toEqual(expect.arrayContaining(["first-step", "streak-3", "streak-7", "words-100", "perfect", "level-up", "goal"]));
    expect(got).not.toContain("streak-30");
  });
  it("gives every badge a unique id, an icon, a title and a hint", () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    BADGES.forEach((b) => { expect(b.icon).toBeTruthy(); expect(b.title).toBeTruthy(); expect(b.hint).toBeTruthy(); });
  });
});
