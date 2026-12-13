// Where course content comes from: MongoDB when MONGODB_URI is set, otherwise the files in data/.
import type { Content } from "./documents";
import { fileSource } from "./file-source";
import { mongoSourceFromUri } from "./mongo-source";

export type { Content };
export type ContentSource = { name: string; load(): Promise<Content> };

export function pickSource(uri: string | undefined): ContentSource {
  return uri ? mongoSourceFromUri(uri) : fileSource;
}

/** Loads content; if the database cannot be reached, the site still works from the files. */
export async function loadWithFallback(source: ContentSource): Promise<Content> {
  if (source === fileSource) return source.load();
  try {
    const content = await source.load();
    if (!content.levels.length) throw new Error("the database has no levels – run `npm run db:seed`");
    return content;
  } catch (e) {
    console.warn(`[content] ${source.name} unavailable (${(e as Error).message}); using the files in data/ instead.`);
    return fileSource.load();
  }
}
