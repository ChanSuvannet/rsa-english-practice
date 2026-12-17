// Server only: check that login data really came from Telegram's login widget for our bot.
// https://core.telegram.org/widgets/login#checking-authorization
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export type TelegramUser = { id: number; firstName: string; lastName: string | null; username: string | null; photoUrl: string | null };

/** The fields Telegram signs. Anything else in the query (e.g. our own `next`) is ignored. */
const FIELDS = ["id", "first_name", "last_name", "username", "photo_url", "auth_date"] as const;
const MAX_AGE = 86_400; // a login link is accepted for one day

/** Returns the user if `data` carries a valid hash made with `botToken`, otherwise null. `now` is in seconds. */
export function verifyTelegramLogin(data: Record<string, string | undefined>, botToken: string, now: number): TelegramUser | null {
  const hash = data.hash;
  if (!botToken || !hash || !/^[0-9a-f]{64}$/.test(hash) || !data.id || !/^\d+$/.test(data.id) || !data.first_name) return null;
  const authDate = Number(data.auth_date);
  if (!Number.isFinite(authDate) || now - authDate > MAX_AGE || authDate - now > 300) return null;

  const check = FIELDS.filter((k) => data[k] !== undefined).sort().map((k) => `${k}=${data[k]}`).join("\n");
  const secret = createHash("sha256").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(check).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex"))) return null;

  return { id: Number(data.id), firstName: data.first_name, lastName: data.last_name ?? null, username: data.username ?? null, photoUrl: data.photo_url ?? null };
}
