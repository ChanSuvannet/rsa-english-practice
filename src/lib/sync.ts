// Account sync for progress. The browser store stays the working copy (fast, works offline);
// when a learner is logged in, every change is also sent to their account, and on login the
// account's progress is merged into this browser.
import type { ProgressStore } from "@/lib/progress/store";

export const ACCOUNT_KEY = "rsa-account"; // { id, name } of the logged-in learner on this browser
export type ProgressChanges = { set: Record<string, unknown>; remove: string[] };

/** Course progress keys are synced; the account marker itself is not. */
export const isSyncedKey = (key: string) => key.startsWith("rsa-") && key !== ACCOUNT_KEY;
/** The keys the server stores for an account (checked again on the server). */
export const isStorableKey = (key: unknown): key is string =>
  typeof key === "string" && /^rsa-[a-z0-9-]{1,100}$/.test(key) && key !== ACCOUNT_KEY;

/**
 * Put the account's progress into this browser. For a key both sides have, the account copy wins
 * (it is the one other devices see). Returns the keys only this browser has, to upload.
 */
export function mergeServerProgress(local: ProgressStore, server: Record<string, unknown>): Record<string, unknown> {
  const upload: Record<string, unknown> = {};
  for (const key of local.keys("rsa-")) {
    if (isSyncedKey(key) && !(key in server)) {
      const v = local.get(key);
      if (v !== null) upload[key] = v;
    }
  }
  for (const [key, value] of Object.entries(server)) if (isSyncedKey(key)) local.set(key, value);
  return upload;
}

/** Wraps a store: writes go to `base` at once and are sent with `send` in one batch after `delay` ms. */
export function syncedStore(base: ProgressStore, send: (changes: ProgressChanges) => Promise<unknown>, delay = 1500): ProgressStore {
  let pending: ProgressChanges = { set: {}, remove: [] };
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    timer = null;
    const batch = pending;
    pending = { set: {}, remove: [] };
    if (Object.keys(batch.set).length || batch.remove.length) send(batch).catch(() => { /* offline: the browser copy is kept and re-sent on next login */ });
  };
  const schedule = () => { if (!timer) timer = setTimeout(flush, delay); };
  return {
    get: (key) => base.get(key),
    keys: (prefix) => base.keys(prefix),
    set: (key, value) => {
      base.set(key, value);
      if (!isSyncedKey(key)) return;
      pending.set[key] = value;
      pending.remove = pending.remove.filter((k) => k !== key);
      schedule();
    },
    remove: (key) => {
      base.remove(key);
      if (!isSyncedKey(key)) return;
      delete pending.set[key];
      if (!pending.remove.includes(key)) pending.remove.push(key);
      schedule();
    },
  };
}
