// Server only: the login cookie. Its value is "<base64url {uid, exp}>.<HMAC-SHA256 signature>",
// signed with SESSION_SECRET, so it cannot be forged or changed in the browser.
import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "rsa_session";
export const SESSION_DAYS = 90;

const sign = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

/** A cookie value for user `uid`, valid for SESSION_DAYS from `now` (seconds). */
export function signSession(uid: number, secret: string, now: number): string {
  const body = Buffer.from(JSON.stringify({ uid, exp: now + SESSION_DAYS * 86_400 })).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** The user id in a valid, unexpired cookie value, otherwise null. */
export function readSession(value: string | undefined, secret: string, now: number): number | null {
  if (!value || !secret) return null;
  const [body, sig, extra] = value.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const a = Buffer.from(sig), b = Buffer.from(sign(body, secret));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return Number.isSafeInteger(uid) && typeof exp === "number" && exp > now ? uid : null;
  } catch {
    return null;
  }
}
