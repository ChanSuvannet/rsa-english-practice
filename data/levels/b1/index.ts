import type { LevelBank } from "@/types/content";
import { words } from "./vocabulary";
import { topics } from "./grammar";
import { passages } from "./reading";
import { exam } from "./exam";

export const bank: LevelBank = { words, topics, passages, exam };
