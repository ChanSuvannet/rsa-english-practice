// Browser side of Telegram login (same approach as Telegram's Login Widget, opened from our own button):
// `Telegram.Login.auth` opens oauth.telegram.org in a popup and answers with the signed user, or false when
// the popup is closed. On phones the popup is often a separate tab that has lost its opener; Telegram then
// sends it back to this site with `#tgAuthResult=<base64url JSON>`, which `takeTelegramRedirect()` reads.
// The bot's domain must be set with BotFather's /setdomain, or the popup says «Bot domain invalid».

export type TelegramLoginData = { id: number; first_name: string; last_name?: string; username?: string; photo_url?: string; auth_date: number; hash: string };
type TelegramLogin = { auth(options: { bot_id: number; request_access?: "write"; lang?: string }, cb: (data: TelegramLoginData | false) => void): void };
type TelegramWindow = Window & { Telegram?: { Login?: TelegramLogin } };

const WIDGET_SRC = "https://telegram.org/js/telegram-widget.js?22";
let loading: Promise<TelegramLogin> | null = null;

/** Telegram's script, loaded once, on the first press. */
function loadTelegramLogin(): Promise<TelegramLogin> {
  const ready = (window as TelegramWindow).Telegram?.Login;
  if (ready) return Promise.resolve(ready);
  loading ??= new Promise<TelegramLogin>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.onload = () => {
      const login = (window as TelegramWindow).Telegram?.Login;
      if (login) resolve(login); else reject(new Error("Telegram login widget missing"));
    };
    script.onerror = () => {
      loading = null; // offline or blocked: the next press tries again
      script.remove();
      reject(new Error("Telegram login widget failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** The signed Telegram user, or null when the learner closed the popup. Rejects when Telegram's script cannot load. */
export async function telegramLogin(botId: number): Promise<TelegramLoginData | null> {
  const login = await loadTelegramLogin();
  return new Promise((resolve) => login.auth({ bot_id: botId, request_access: "write" }, (data) => resolve(data || null)));
}

/** Decode Telegram's `tgAuthResult` value (base64url JSON). */
export function decodeTelegramResult(raw: string): TelegramLoginData | null {
  try {
    const base64 = decodeURIComponent(raw).replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    return data && typeof data.id === "number" && typeof data.hash === "string" ? (data as TelegramLoginData) : null;
  } catch {
    return null;
  }
}

/** The signed user from a phone redirect (#tgAuthResult=…), once; also cleans the address. */
export function takeTelegramRedirect(): TelegramLoginData | null {
  const match = location.href.match(/[#&?]tgAuthResult=([^&#]*)/);
  if (!match) return null;
  history.replaceState(null, "", location.pathname + location.search);
  return decodeTelegramResult(match[1]);
}

/** Send the signed user to our server: it checks Telegram's signature and starts the session. */
export async function finishLogin(data: TelegramLoginData): Promise<{ ok: true; created: boolean } | { ok: false; error: string }> {
  try {
    const r = await fetch("/api/auth/telegram", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
    const body = await r.json();
    return r.ok ? { ok: true, created: Boolean(body.created) } : { ok: false, error: body.error ?? "Login failed. Please try again." };
  } catch {
    return { ok: false, error: "No connection. Please check your internet and try again." };
  }
}
