import { levels, banks } from "@data/levels";
import type { ContentSource } from "./source";

/** Content from the typed files in data/ (the reviewed source of truth). */
export const fileSource: ContentSource = { name: "files", load: async () => ({ levels, banks }) };
