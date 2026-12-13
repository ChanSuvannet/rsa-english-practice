// Progress store: the only code that touches browser storage.
// Today progress lives in localStorage; a future account-backed store can implement
// the same interface without changing any page or progress rule.
export interface ProgressStore {
  get<T>(key: string): T | null;
  set(key: string, value: unknown): void;
  remove(key: string): void;
  keys(prefix: string): string[];
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

const parse = <T,>(raw: string | null): T | null => {
  if (raw == null) return null;
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? (v as T) : null;
  } catch {
    return null;
  }
};

/** Wraps a Storage; every call is guarded so blocked or broken storage never throws. */
export function storageStore(storage: StorageLike): ProgressStore {
  return {
    get: <T,>(key: string) => { try { return parse<T>(storage.getItem(key)); } catch { return null; } },
    set: (key, value) => { try { storage.setItem(key, JSON.stringify(value)); } catch { /* ignore: storage full or blocked */ } },
    remove: (key) => { try { storage.removeItem(key); } catch { /* ignore */ } },
    keys: (prefix) => {
      try {
        const out: string[] = [];
        for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k && k.startsWith(prefix)) out.push(k); }
        return out;
      } catch { return []; }
    },
  };
}

/** In-memory store (tests, or a browser where storage is unavailable). Seed values that are strings are kept raw. */
export function memoryStore(seed: Record<string, unknown> = {}): ProgressStore {
  const m = new Map<string, string>(Object.entries(seed).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return storageStore({
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  });
}

/** The browser's localStorage if it works, otherwise an in-memory store for this visit. */
export function localStore(): ProgressStore {
  try {
    const ls = window.localStorage;
    const t = "__rsa_probe";
    ls.setItem(t, t);
    ls.removeItem(t);
    return storageStore(ls);
  } catch {
    return memoryStore();
  }
}
