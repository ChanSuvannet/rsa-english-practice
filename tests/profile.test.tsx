// Learner profiles: what can be written, what other people see, and the learning results shown.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within, fireEvent, waitFor } from "@testing-library/react";
import { cleanFacebook, cleanTelegram, facebookUrl, telegramUrl, validateProfile, type ProfileInput } from "@/lib/profile";
import { buildPerformance } from "@/lib/performance";
import { ProfileView, type LearnerAnswer } from "@/app/learner/_components/ProfileView";
import { EditProfile } from "@/app/account/_components/EditProfile";
import type { Me } from "@/lib/account";

describe("social links", () => {
  it("accepts a Facebook address or name and always builds a facebook.com link", () => {
    for (const s of ["https://www.facebook.com/dara.sok", "facebook.com/dara.sok/", "m.facebook.com/dara.sok?ref=x", "fb.com/dara.sok", "@dara.sok", " dara.sok "]) expect(cleanFacebook(s)).toBe("dara.sok");
    expect(cleanFacebook("https://www.facebook.com/profile.php?id=100012345678")).toBe("100012345678");
    expect(facebookUrl("dara.sok")).toBe("https://www.facebook.com/dara.sok");
    expect(facebookUrl("100012345678")).toBe("https://www.facebook.com/profile.php?id=100012345678");
    expect(cleanFacebook("")).toBe("");
  });
  it("accepts a Telegram address or name", () => {
    for (const s of ["https://t.me/dara_sok", "t.me/dara_sok", "telegram.me/dara_sok/", "@dara_sok", "dara_sok"]) expect(cleanTelegram(s)).toBe("dara_sok");
    expect(telegramUrl("dara_sok")).toBe("https://t.me/dara_sok");
  });
  it("refuses other sites, scripts and impossible names", () => {
    for (const s of ["javascript:alert(1)", "https://evil.com/facebook.com/dara", "https://facebook.com.evil.com/dara", "a b", "<b>x</b>", "https://www.facebook.com/", "x".repeat(80)]) expect(cleanFacebook(s)).toBeNull();
    for (const s of ["javascript:alert(1)", "https://evil.com/dara_sok", "abc", "dara sok", "1dara", "https://t.me/+AbCdEf"]) expect(cleanTelegram(s)).toBeNull();
  });
});

const input = (x: Partial<ProfileInput> = {}): ProfileInput => ({ firstName: "Dara", lastName: "Sok", sex: "male", age: "25", phone: "+855 12 345 678", email: "Dara@Gmail.com", headline: "", school: "", bio: "", facebook: "", telegram: "", showPhone: false, showLinks: false, ...x });

describe("validateProfile", () => {
  it("tidies a good form", () => {
    expect(validateProfile(input({ facebook: "fb.com/dara.sok", telegram: "@dara_sok", showLinks: true }))).toEqual({ ok: true, value: { firstName: "Dara", lastName: "Sok", sex: "male", age: 25, phone: "012345678", email: "dara@gmail.com", headline: "", school: "", bio: "", facebook: "dara.sok", telegram: "dara_sok", showPhone: false, showLinks: true } });
  });
  it("names every field that is wrong", () => {
    const r = validateProfile(input({ firstName: " ", age: "7", phone: "x", email: "x", facebook: "https://evil.com/x", telegram: "ab" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["age", "email", "facebook", "firstName", "phone", "telegram"]);
  });
});

describe("role, university and bio", () => {
  it("tidies the text and accepts Khmer", () => {
    const r = validateProfile(input({ headline: "  Student ", school: "Royal  University of Phnom Penh", bio: " I study law.\n\nខ្ញុំចង់ប្រឡងចូលសាលាភូមិន្ទរដ្ឋបាល។ " }));
    expect(r.ok && [r.value.headline, r.value.school, r.value.bio]).toEqual(["Student", "Royal University of Phnom Penh", "I study law. ខ្ញុំចង់ប្រឡងចូលសាលាភូមិន្ទរដ្ឋបាល។"]);
  });
  it("refuses text that is too long and any link", () => {
    const bad = (x: Partial<ProfileInput>) => { const r = validateProfile(input(x)); return r.ok ? [] : Object.keys(r.errors); };
    expect(bad({ headline: "x".repeat(61) })).toEqual(["headline"]);
    expect(bad({ school: "x".repeat(101) })).toEqual(["school"]);
    expect(bad({ bio: "x".repeat(301) })).toEqual(["bio"]);
    for (const s of ["see https://evil.com", "www.win-money.xyz", "go to evil.com/now", "t.me/joinchat"]) expect(bad({ bio: s })).toEqual(["bio"]);
    for (const s of ["I finished in 2026.Now I work.", "Grade 12.5 / 20", "B.A. in law"]) expect(bad({ bio: s })).toEqual([]);
  });
});

describe("buildPerformance", () => {
  const items = {
    "rsa-xp": { total: 1600 },
    "rsa-b1-vocab-1": { best: 9, known: ["a", "b", "c"] }, "rsa-b1-vocab-2": { best: 5, known: ["d"] }, "rsa-b1-grammar-articles": { done: true }, "rsa-b1-reading-main-idea": { done: false },
    "rsa-b1-exam": { best: 120, passed: true }, "rsa-b2-exam": { best: 60, passed: false },
    "rsa-english-day1": { score: [82, 30, 25, 27] }, "rsa-english-2027-day3": { score: [91, 38, 27, 26] }, "rsa-english-day2": { answers: {} },
    "rsa-scholarship-s-11": { best: 41 }, "rsa-scholarship-s-12": { startedAt: 1 },
  };
  it("counts lessons, words, exams, papers and tests", () => {
    const p = buildPerformance(items, ["b1", "b2", "c1", "c2"], 10);
    expect(p).toMatchObject({ xp: 1600, title: "Senior Officer", words: 4, certificates: ["B1"], papers: { taken: 2, best: 91 }, scholarship: { taken: 1, best: 82 } });
    expect(p.levels.map((l) => [l.level, l.lessons, l.exam])).toEqual([["B1", 2, 80], ["B2", 0, 40], ["C1", 0, null], ["C2", 0, null]]);
  });
  it("copes with nothing and with nonsense", () => {
    expect(buildPerformance({}, ["b1"], 0)).toMatchObject({ xp: 0, words: 0, certificates: [], papers: { taken: 0, best: null } });
    expect(buildPerformance({ "rsa-xp": 5, "rsa-english-day1": { score: [900] }, "rsa-scholarship-s-11": { best: 99 }, "rsa-b1-vocab-1": null }, ["b1"], 1)).toMatchObject({ xp: 0, papers: { taken: 0 }, scholarship: { taken: 0 } });
  });
});

const answer = (x: Partial<NonNullable<LearnerAnswer["learner"]>> = {}): LearnerAnswer => ({ learner: {
  name: "Dara Sok", headline: "", school: "", bio: "", me: false, hidden: false, active: "today", joined: "2026-12-01T00:00:00Z", daysActive: 12, contact: { phone: null, facebook: null, telegram: null }, contactLocked: false,
  performance: buildPerformance({ "rsa-xp": { total: 1600 }, "rsa-b1-grammar-articles": { done: true }, "rsa-b1-exam": { best: 120, passed: true } }, ["b1", "b2", "c1", "c2"], 10), ...x } });
const LEVELS = [{ level: "B1", name: "Intermediate", lessons: 105 }, { level: "B2", name: "Upper-intermediate", lessons: 105 }];

describe("ProfileView", () => {
  it("shows the full name, activity and learning results", () => {
    render(<ProfileView data={answer()} levels={LEVELS} />);
    expect(screen.getByRole("heading", { name: "Dara Sok" })).toBeInTheDocument();
    expect(screen.getByText(/active today/i)).toBeInTheDocument();
    expect(screen.getByText("1,600")).toBeInTheDocument();
    const b1 = screen.getByRole("listitem", { name: /B1/ });
    expect(b1).toHaveTextContent("1/105 lessons");
    expect(b1).toHaveTextContent("80%");
    expect(screen.queryByRole("img")).toBeNull(); // no photos
    expect(screen.queryByRole("link", { name: /edit/i })).toBeNull();
  });
  it("shows the learner's own role, university and bio, and names the XP rank as a rank", () => {
    const { rerender } = render(<ProfileView data={answer({ headline: "Student", school: "Royal University of Phnom Penh", bio: "I study law." })} levels={LEVELS} />);
    expect(screen.getByText("Student · Royal University of Phnom Penh")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "About" })).getByText("I study law.")).toBeInTheDocument();
    expect(screen.getByText(/XP rank/)).toHaveTextContent("Senior Officer");
    rerender(<ProfileView data={answer()} levels={LEVELS} />);
    expect(screen.queryByRole("region", { name: "About" })).toBeNull();
    rerender(<ProfileView data={answer({ me: true })} levels={LEVELS} />);
    expect(screen.getByText(/add your university, role and a short bio/i)).toBeInTheDocument();
  });
  it("shows contacts only when they are shared, with safe links", () => {
    render(<ProfileView data={answer({ contact: { phone: "012345678", facebook: "dara.sok", telegram: "dara_sok" } })} levels={LEVELS} />);
    expect(screen.getByRole("link", { name: /facebook/i })).toHaveAttribute("href", "https://www.facebook.com/dara.sok");
    expect(screen.getByRole("link", { name: /telegram/i })).toHaveAttribute("href", "https://t.me/dara_sok");
    expect(screen.getByRole("link", { name: /telegram/i })).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.getByRole("link", { name: /012 345 678/ })).toHaveAttribute("href", "tel:012345678");
  });
  it("asks visitors to log in to see shared contacts, and lets the owner edit", () => {
    const { rerender } = render(<ProfileView data={answer({ contactLocked: true })} levels={LEVELS} />);
    expect(screen.getByRole("link", { name: /log in/i })).toBeInTheDocument();
    rerender(<ProfileView data={answer({ me: true })} levels={LEVELS} />);
    expect(screen.getByRole("link", { name: /edit my profile/i })).toHaveAttribute("href", "/account?edit");
  });
  it("explains a hidden or missing profile", () => {
    render(<ProfileView data={{ learner: null }} levels={LEVELS} />);
    expect(screen.getByText(/private or does not exist/i)).toBeInTheDocument();
  });
});

describe("EditProfile", () => {
  afterEach(() => vi.unstubAllGlobals());
  const me = { id: "1", name: "Dara", firstName: "Dara", lastName: "Sok", fullName: "Dara Sok", username: "dara", sex: "male", age: 25, phone: "012345678", email: "d@g.com", joined: "", daysActive: 1, admin: false, publicId: "abc", headline: "", school: "", bio: "", facebook: "", telegram: "", showPhone: false, showLinks: false } as Me;

  it("stops a wrong link before sending and saves a good form", async () => {
    const send = vi.fn<(url: string, init?: RequestInit) => Promise<{ ok: boolean; json: () => Promise<unknown> }>>(async () => ({ ok: true, json: async () => ({ ok: true }) }));
    vi.stubGlobal("fetch", send);
    const saved = vi.fn();
    render(<EditProfile me={me} onSaved={saved} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText("Facebook"), { target: { value: "https://evil.com/x" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByText(/facebook address or name/i)).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Facebook"), { target: { value: "fb.com/dara.sok" } });
    fireEvent.change(screen.getByLabelText("University or workplace"), { target: { value: "RUPP" } });
    fireEvent.change(screen.getByLabelText("Bio"), { target: { value: "I study law." } });
    expect(screen.getByText("12 / 300")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /show my facebook and telegram/i }));
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(saved).toHaveBeenCalled());
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toMatchObject({ facebook: "fb.com/dara.sok", school: "RUPP", bio: "I study law.", showLinks: true, showPhone: false });
  });

  it("has no photo upload", () => {
    const { container } = render(<EditProfile me={me} onSaved={() => {}} onCancel={() => {}} />);
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(within(container).getByText(/first letter of your name/i)).toBeInTheDocument();
  });
});
