import { MongoClient } from "mongodb";
import { COLLECTIONS, fromDocuments, type ContentDocuments } from "./documents";
import type { ContentSource } from "./source";

/** The part of a MongoDB database this code uses (lets tests pass a stand-in). */
export type DbLike = {
  collection(name: string): {
    find(filter?: Record<string, unknown>): { sort(spec: Record<string, 1 | -1>): { toArray(): Promise<Record<string, unknown>[]> } };
  };
};

export function mongoSource(db: DbLike): ContentSource {
  return {
    name: "mongodb",
    async load() {
      const entries = await Promise.all(COLLECTIONS.map(async (c) => [c, await db.collection(c).find({}).sort({ order: 1 }).toArray()] as const));
      const docs = Object.fromEntries(entries.map(([c, rows]) => [c, rows.map(({ _id, ...rest }) => (void _id, rest))])) as unknown as ContentDocuments;
      return fromDocuments(docs);
    },
  };
}

/** Connects with a connection string such as mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/rsa */
export function mongoSourceFromUri(uri: string): ContentSource {
  return {
    name: "mongodb",
    async load() {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 });
      try {
        await client.connect();
        return await mongoSource(client.db() as unknown as DbLike).load();
      } finally {
        await client.close();
      }
    },
  };
}
