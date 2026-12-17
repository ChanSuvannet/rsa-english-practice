import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { readSession, signSession } from "@/lib/server/session";
import { loginIdentifier, normalizePhone, validateSignup, type SignupInput } from "@/lib/signup";

const NOW = 1_800_000_000;
const SECRET = "x".repeat(40);

const form = (patch: Partial<SignupInput> = {}): SignupInput => ({
  firstName: "Sokha", lastName: "Chan", sex: "female", age: "24", phone: "012 345 678",
  email: "Sokha.Chan@Example.com", username: "Sokha_C", password: "rsa-exam-2027", ...patch,
});

describe("normalizePhone", () => {
  it("writes Cambodian numbers one way, so +855 and 0 find the same account", () => {
    expect(normalizePhone("012 345 678")).toBe("012345678");
    expect(normalizePhone("+855 12-345-678")).toBe("012345678");
    expect(normalizePhone("85512345678")).toBe("012345678");
    expect(normalizePhone("(097) 7777 888")).toBe("0977777888");
  });
  it("keeps other countries' numbers with their +", () => {
    expect(normalizePhone("+66 81 234 5678")).toBe("+66812345678");
  });
  it("refuses what is not a phone number", () => {
    for (const p of ["", "12345", "abc12345678", "0123456789012345678"]) expect(normalizePhone(p)).toBeNull();
  });
});

describe("validateSignup", () => {
  it("accepts a full form and tidies it", () => {
    const r = validateSignup(form());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({
      firstName: "Sokha", lastName: "Chan", sex: "female", age: 24, phone: "012345678",
      email: "sokha.chan@example.com", username: "sokha_c", password: "rsa-exam-2027",
    });
  });
  it("names every field that is wrong", () => {
    const r = validateSignup(form({ firstName: " ", sex: "x", age: "9", phone: "123", email: "no-at", username: "ab", password: "short" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["age", "email", "firstName", "password", "phone", "sex", "username"]);
  });
  it("refuses a username that looks like a phone number or an email", () => {
    for (const username of ["012345678", "a@b"]) expect(validateSignup(form({ username })).ok).toBe(false);
  });
  it("accepts ages 15 to 80 only", () => {
    expect(validateSignup(form({ age: "15" })).ok).toBe(true);
    expect(validateSignup(form({ age: "80" })).ok).toBe(true);
    expect(validateSignup(form({ age: "14" })).ok).toBe(false);
    expect(validateSignup(form({ age: "20.5" })).ok).toBe(false);
  });
});

describe("loginIdentifier", () => {
  it("tells a phone, an email and a username apart", () => {
    expect(loginIdentifier("+855 12 345 678")).toEqual({ kind: "phone", value: "012345678" });
    expect(loginIdentifier(" Sokha.Chan@Example.com ")).toEqual({ kind: "email", value: "sokha.chan@example.com" });
    expect(loginIdentifier("Sokha_C")).toEqual({ kind: "username", value: "sokha_c" });
    expect(loginIdentifier("  ")).toBeNull();
  });
});

describe("passwords", () => {
  it("checks the right password and refuses a wrong one", async () => {
    const stored = await hashPassword("rsa-exam-2027");
    expect(stored).not.toContain("rsa-exam-2027");
    expect(await verifyPassword("rsa-exam-2027", stored)).toBe(true);
    expect(await verifyPassword("rsa-exam-2028", stored)).toBe(false);
  });
  it("salts each hash, so two learners with one password look different", async () => {
    expect(await hashPassword("same-password")).not.toBe(await hashPassword("same-password"));
  });
  it("refuses a broken stored hash", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "scrypt$1$2")).toBe(false);
  });
});

describe("session cookie", () => {
  it("round-trips and expires", () => {
    const v = signSession(42, SECRET, NOW);
    expect(readSession(v, SECRET, NOW + 10)).toBe(42);
    expect(readSession(v, SECRET, NOW + 91 * 86_400)).toBeNull();
  });
  it("refuses a changed or foreign cookie", () => {
    const [body, sig] = signSession(42, SECRET, NOW).split(".");
    const forged = Buffer.from(JSON.stringify({ uid: 1, exp: NOW + 999 })).toString("base64url");
    expect(readSession(`${forged}.${sig}`, SECRET, NOW)).toBeNull();
    expect(readSession(`${body}.${sig}`, "y".repeat(40), NOW)).toBeNull();
    expect(readSession(undefined, SECRET, NOW)).toBeNull();
  });
});
