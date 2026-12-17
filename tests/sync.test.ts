import { describe, expect, it, vi } from "vitest";
import { memoryStore } from "@/lib/progress/store";
import { mergeServerProgress, syncedStore, isSyncedKey, isStorableKey } from "@/lib/sync";
import { vocabKey, grammarKey, readingKey, examKey, testKey } from "@/lib/progress/keys";
import { getLevels, getTopics, getPassages, getScholarshipTests } from "@/lib/content";

describe("progress sync", () => {
  it("syncs course progress keys but not the account marker", () => {
    expect(isSyncedKey("rsa-b1-vocab-3")).toBe(true);
    expect(isSyncedKey("rsa-account")).toBe(false);
    expect(isSyncedKey("theme")).toBe(false);
  });

  it("merges server progress into this browser and returns local keys the server lacks", () => {
    const local = memoryStore({ "rsa-b1-vocab-1": { best: 9 }, "rsa-b1-vocab-2": { best: 4 } });
    const upload = mergeServerProgress(local, { "rsa-b1-vocab-2": { best: 8 }, "rsa-b2-exam": { passed: true } });
    expect(local.get("rsa-b2-exam")).toEqual({ passed: true }); // new from the account
    expect(local.get("rsa-b1-vocab-2")).toEqual({ best: 8 }); // the account copy wins for shared keys
    expect(upload).toEqual({ "rsa-b1-vocab-1": { best: 9 } }); // only on this device: send it up
  });

  it("queues changes and sends them in one batch", async () => {
    vi.useFakeTimers();
    const send = vi.fn().mockResolvedValue(undefined);
    const s = syncedStore(memoryStore(), send, 1000);
    s.set("rsa-b1-vocab-1", { best: 7 });
    s.set("rsa-b1-vocab-1", { best: 9 });
    s.remove("rsa-review");
    s.set("rsa-account", { id: 1 }); // never sent
    expect(send).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({ set: { "rsa-b1-vocab-1": { best: 9 } }, remove: ["rsa-review"] });
    expect(s.get("rsa-b1-vocab-1")).toEqual({ best: 9 });
    vi.useRealTimers();
  });
});

describe("isStorableKey", () => {
  it("accepts every progress key the course uses, so all of it reaches the account", async () => {
    const keys = ["rsa-xp", "rsa-activity", "rsa-review", "rsa-profile", "rsa-goal", "rsa-badges-seen", "rsa-placement", "rsa-theme"];
    for (const l of await getLevels()) {
      keys.push(vocabKey(l.slug, 1), examKey(l.slug), testKey(l.slug, 1));
      for (const t of await getTopics(l.slug)) keys.push(grammarKey(l.slug, t.id));
      for (const p of await getPassages(l.slug)) keys.push(readingKey(l.slug, p.id));
    }
    for (const s of await getScholarshipTests()) keys.push(`rsa-scholarship-${s.id}`);
    expect(keys.filter((k) => !isStorableKey(k))).toEqual([]);
  });
  it("refuses the account marker and keys that are not progress", () => {
    for (const k of ["rsa-account", "other", "rsa-", "rsa-A", "rsa-x.y", 5]) expect(isStorableKey(k)).toBe(false);
  });
});
