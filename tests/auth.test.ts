import { createHash, createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyTelegramLogin } from "@/lib/server/telegram";
import { signSession, readSession, SESSION_DAYS } from "@/lib/server/session";

const TOKEN = "123456:TEST-bot-token";
const NOW = 1_800_000_000; // seconds

/** Sign login data the way Telegram does: HMAC-SHA256 of the sorted "key=value" lines, keyed by SHA256(bot token). */
function signed(data: Record<string, string>, token = TOKEN) {
  const check = Object.keys(data).sort().map((k) => `${k}=${data[k]}`).join("\n");
  const secret = createHash("sha256").update(token).digest();
  return { ...data, hash: createHmac("sha256", secret).update(check).digest("hex") };
}
const login = (extra: Record<string, string> = {}) => signed({ id: "987654321", first_name: "Sokha", username: "sokha_rsa", auth_date: String(NOW - 60), ...extra });

describe("verifyTelegramLogin", () => {
  it("accepts data signed with the bot token and returns the user", () => {
    expect(verifyTelegramLogin(login(), TOKEN, NOW)).toEqual({ id: 987654321, firstName: "Sokha", lastName: null, username: "sokha_rsa", photoUrl: null });
  });
  it("rejects a changed field", () => {
    expect(verifyTelegramLogin({ ...login(), id: "1" }, TOKEN, NOW)).toBeNull();
  });
  it("rejects data signed with another bot's token", () => {
    expect(verifyTelegramLogin(signed({ id: "5", first_name: "A", auth_date: String(NOW) }, "999:OTHER"), TOKEN, NOW)).toBeNull();
  });
  it("rejects a login older than one day", () => {
    expect(verifyTelegramLogin(login({ auth_date: String(NOW - 86_401) }), TOKEN, NOW)).toBeNull();
  });
  it("rejects missing hash, id or token", () => {
    const noHash: Record<string, string> = { ...login() };
    delete noHash.hash;
    expect(verifyTelegramLogin(noHash, TOKEN, NOW)).toBeNull();
    expect(verifyTelegramLogin(signed({ first_name: "A", auth_date: String(NOW) }), TOKEN, NOW)).toBeNull();
    expect(verifyTelegramLogin(login(), "", NOW)).toBeNull();
  });
  it("ignores fields Telegram does not send (e.g. next) when checking the hash", () => {
    expect(verifyTelegramLogin({ ...login(), next: "/b1" }, TOKEN, NOW)?.id).toBe(987654321);
  });
});

describe("session cookie", () => {
  const SECRET = "x".repeat(32);
  it("round-trips the user id until it expires", () => {
    const v = signSession(42, SECRET, NOW);
    expect(readSession(v, SECRET, NOW + 10)).toBe(42);
    expect(readSession(v, SECRET, NOW + SESSION_DAYS * 86_400 + 1)).toBeNull();
  });
  it("rejects a tampered or foreign cookie", () => {
    const v = signSession(42, SECRET, NOW);
    const [body, sig] = v.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: 1, exp: NOW + 999 })).toString("base64url");
    expect(readSession(`${forged}.${sig}`, SECRET, NOW)).toBeNull();
    expect(readSession(`${body}.${sig}`, "y".repeat(32), NOW)).toBeNull();
    expect(readSession("garbage", SECRET, NOW)).toBeNull();
    expect(readSession(undefined, SECRET, NOW)).toBeNull();
  });
});
