import { describe, it, expect } from "vitest";
import { recordActivity, streakDays, ACTIVITY_KEY, dayKey } from "@/lib/progress/streak";
import { memoryStore } from "@/lib/progress/store";

const d = (s: string) => new Date(`${s}T10:00:00`);

describe("daily streak", () => {
  it("dayKey uses the local calendar date", () => {
    expect(dayKey(d("2026-12-14"))).toBe("2026-12-14");
  });

  it("is 0 with no activity and 1 after studying today", () => {
    const s = memoryStore();
    expect(streakDays(s, d("2026-12-14"))).toBe(0);
    recordActivity(s, d("2026-12-14"));
    expect(streakDays(s, d("2026-12-14"))).toBe(1);
  });

  it("counts consecutive days and does not break before you study today", () => {
    const s = memoryStore({ [ACTIVITY_KEY]: { days: ["2026-12-11", "2026-12-12", "2026-12-13"] } });
    expect(streakDays(s, d("2026-12-13"))).toBe(3);
    expect(streakDays(s, d("2026-12-14"))).toBe(3); // yesterday counts until today ends
    expect(streakDays(s, d("2026-12-15"))).toBe(0); // a whole day missed
  });

  it("records each day once and keeps only the last 400 days", () => {
    const s = memoryStore();
    recordActivity(s, d("2026-12-14"));
    recordActivity(s, d("2026-12-14"));
    expect(s.get<{ days: string[] }>(ACTIVITY_KEY)?.days).toEqual(["2026-12-14"]);
    const many = memoryStore({ [ACTIVITY_KEY]: { days: Array.from({ length: 450 }, (_, i) => `d${i}`) } });
    recordActivity(many, d("2026-12-14"));
    expect(many.get<{ days: string[] }>(ACTIVITY_KEY)?.days).toHaveLength(400);
  });

  it("ignores a damaged record", () => {
    expect(streakDays(memoryStore({ [ACTIVITY_KEY]: { days: "x" } }), d("2026-12-14"))).toBe(0);
  });
});
