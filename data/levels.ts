import type { LevelInfo, LevelBank, LevelSlug } from "@/types/content";
import { bank as b1 } from "./levels/b1";
import { bank as b2 } from "./levels/b2";
import { bank as c1 } from "./levels/c1";
import { bank as c2 } from "./levels/c2";

// examReady: set to true only when the level's exam bank has at least
// 120 grammar, 90 vocabulary and 10 reading passages (tests enforce it).
export const levels: LevelInfo[] = [
  { id: "B1", slug: "b1", name: "Intermediate", order: 1, passMark: 0.7, examReady: false },
  { id: "B2", slug: "b2", name: "Upper-intermediate", order: 2, passMark: 0.7, examReady: false },
  { id: "C1", slug: "c1", name: "Advanced", order: 3, passMark: 0.7, examReady: false },
  { id: "C2", slug: "c2", name: "Proficient", order: 4, passMark: 0.7, examReady: false },
];

export const banks: Record<LevelSlug, LevelBank> = { b1, b2, c1, c2 };
