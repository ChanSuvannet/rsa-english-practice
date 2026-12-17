// Browser side of learner accounts: who is logged in, and bringing their saved progress to this browser.
import { browserStore, sendProgress } from "@/lib/progress/store";
import { ACCOUNT_KEY, mergeServerProgress } from "@/lib/sync";

export type Me = { id: string; name: string; username: string | null; photoUrl: string | null; joined: string; daysActive: number; admin: boolean };
export type MeResponse = { enabled: boolean; user: Me | null };
export type AccountMarker = { id: string; name: string; photoUrl: string | null };

/** The learner remembered on this browser (instant, before the server answers). */
export const savedAccount = () => browserStore().get<AccountMarker>(ACCOUNT_KEY);

export async function fetchMe(): Promise<MeResponse> {
  try {
    const r = await fetch("/api/me", { cache: "no-store" });
    return r.ok ? ((await r.json()) as MeResponse) : { enabled: false, user: null };
  } catch {
    return { enabled: false, user: null };
  }
}

/**
 * Match this browser to the server's answer. On a new login: bring the account's progress here,
 * send progress that only this browser has, and remember the learner. Returns true when the
 * page should reload to show progress that just arrived.
 */
export async function syncAccount(me: MeResponse): Promise<boolean> {
  const store = browserStore();
  const marker = store.get<AccountMarker>(ACCOUNT_KEY);
  if (!me.user) {
    if (marker && me.enabled) store.remove(ACCOUNT_KEY); // logged out or session expired
    return false;
  }
  const flag = `rsa-synced-${me.user.id}`;
  let fresh = false;
  try { fresh = sessionStorage.getItem(flag) === null; } catch { fresh = true; }
  if (marker?.id === me.user.id && !fresh) return false;

  const r = await fetch("/api/progress", { cache: "no-store" });
  if (!r.ok) return false;
  const { progress } = (await r.json()) as { progress: Record<string, unknown> };
  const changed = Object.entries(progress).some(([k, v]) => JSON.stringify(store.get(k)) !== JSON.stringify(v));
  const upload = mergeServerProgress(store, progress);
  if (Object.keys(upload).length) await sendProgress({ set: upload, remove: [] }).catch(() => {});
  store.set(ACCOUNT_KEY, { id: me.user.id, name: me.user.name, photoUrl: me.user.photoUrl } satisfies AccountMarker);
  try { sessionStorage.setItem(flag, "1"); } catch { /* ignore */ }
  return changed;
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  browserStore().remove(ACCOUNT_KEY);
}
