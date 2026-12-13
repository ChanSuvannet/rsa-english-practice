import { describe, it, expect, vi } from "vitest";
import { toDocuments, fromDocuments, COLLECTIONS, type ContentDocuments } from "@/lib/content/documents";
import { mongoSource, type DbLike } from "@/lib/content/mongo-source";
import { fileSource } from "@/lib/content/file-source";
import { pickSource } from "@/lib/content/source";
import { levels, banks } from "@data/levels";

/** A tiny stand-in for a MongoDB database: collection(name).find(filter).sort(spec).toArray() */
function fakeDb(docs: ContentDocuments): DbLike {
  return {
    collection: (name: string) => ({
      find: (filter: Record<string, unknown> = {}) => {
        let rows = [...((docs as Record<string, Record<string, unknown>[]>)[name] ?? [])].filter((d) => Object.entries(filter).every(([k, v]) => d[k] === v));
        const cursor = {
          sort: (spec: Record<string, 1 | -1>) => {
            const [[k, dir]] = Object.entries(spec);
            rows = rows.sort((a, b) => ((a[k] as number) - (b[k] as number)) * dir);
            return cursor;
          },
          toArray: async () => rows.map((r) => ({ _id: { fake: "ObjectId" }, ...r })),
        };
        return cursor;
      },
    }),
  };
}

describe("content documents for MongoDB", () => {
  it("turn the banks into one collection per kind of content", () => {
    const docs = toDocuments(levels, banks);
    expect(Object.keys(docs).sort()).toEqual([...COLLECTIONS].sort());
    expect(docs.levels).toHaveLength(4);
    expect(docs.words.filter((w) => w.level === "b1")).toHaveLength(banks.b1.words.length);
    expect(docs.words[0]).toMatchObject({ level: "b1", order: 0, word: "ministry" });
  });

  it("round-trip back to exactly the same content", () => {
    expect(fromDocuments(toDocuments(levels, banks))).toEqual({ levels, banks });
  });

  it("a Mongo source returns the same content and drops database ids", async () => {
    const content = await mongoSource(fakeDb(toDocuments(levels, banks))).load();
    expect(content).toEqual({ levels, banks });
    expect(JSON.stringify(content)).not.toContain("ObjectId");
  });
});

describe("choosing the content source", () => {
  it("uses the files when MONGODB_URI is not set", async () => {
    expect(pickSource(undefined).name).toBe("files");
    expect(await fileSource.load()).toEqual({ levels, banks });
  });

  it("uses MongoDB when MONGODB_URI is set", () => {
    expect(pickSource("mongodb+srv://u:p@x.mongodb.net/rsa").name).toBe("mongodb");
  });

  it("falls back to the files when the database cannot be reached", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const broken = { name: "mongodb", load: async () => { throw new Error("ECONNREFUSED"); } };
    const { loadWithFallback } = await import("@/lib/content/source");
    expect(await loadWithFallback(broken)).toEqual({ levels, banks });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("seeding the database", () => {
  it("replaces each collection with the content from the files and adds an index", async () => {
    const { seedDatabase } = await import("@/lib/content/seed");
    const calls: string[] = [];
    const stored: Record<string, unknown[]> = { words: [{ word: "old" }] };
    const db = {
      collection: (name: string) => ({
        deleteMany: async () => { calls.push(`delete ${name}`); stored[name] = []; },
        insertMany: async (rows: unknown[]) => { calls.push(`insert ${name} ${rows.length}`); stored[name] = rows; },
        createIndex: async () => { calls.push(`index ${name}`); },
      }),
    };
    const docs = toDocuments(levels, banks);
    const counts = await seedDatabase(db, docs);
    expect(counts.words).toBe(docs.words.length);
    expect(stored.words).toHaveLength(docs.words.length);
    expect(calls).toContain("delete levels");
    expect(calls.filter((c) => c.startsWith("insert exam_passages"))).toHaveLength(0); // empty collections are only cleared
    expect(fromDocuments(stored as unknown as ContentDocuments).banks.b1.words[0].word).toBe("ministry");
  });
});
