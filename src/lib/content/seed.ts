import { COLLECTIONS, type ContentDocuments } from "./documents";

export type SeedDb = {
  collection(name: string): {
    deleteMany(filter: Record<string, unknown>): Promise<unknown>;
    insertMany(rows: Record<string, unknown>[]): Promise<unknown>;
    createIndex(spec: Record<string, 1 | -1>): Promise<unknown>;
  };
};

/** Replaces every content collection with the given documents. The files in data/ stay the source of truth. */
export async function seedDatabase(db: SeedDb, docs: ContentDocuments): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const name of COLLECTIONS) {
    const rows = docs[name] as unknown as Record<string, unknown>[];
    const col = db.collection(name);
    await col.deleteMany({});
    if (rows.length) await col.insertMany(rows.map((r) => ({ ...r })));
    await col.createIndex(name === "levels" ? { order: 1 } : { level: 1, order: 1 });
    counts[name] = rows.length;
  }
  return counts;
}
