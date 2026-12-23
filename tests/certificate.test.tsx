import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { certificateNumber, CERT_NAME_KEY } from "@/lib/certificate";
import { isStorableKey } from "@/lib/sync";
import { CertificateView } from "@/app/[level]/certificate/_components/CertificateView";
import { ExamRunner } from "@/app/[level]/exam/_components/ExamRunner";
import { memoryStore } from "@/lib/progress/store";
import { examKey, type ExamRecord } from "@/lib/progress/keys";
import type { ExamBank, LevelInfo } from "@/types/content";

const LV = (slug: LevelInfo["slug"], examReady = true): LevelInfo =>
  ({ id: slug.toUpperCase() as LevelInfo["id"], slug, name: "Intermediate", order: 1, passMark: 0.7, examReady });
const DAY = Date.UTC(2026, 11, 23, 5); // 23 December 2026, midday in Phnom Penh

describe("certificate number", () => {
  it("is the same for the same learner, level and day, and different for another learner", () => {
    const n = certificateNumber("b1", "Sok Dara", DAY);
    expect(n).toMatch(/^REP-B1-20261223-[0-9A-F]{4}$/);
    expect(certificateNumber("b1", "  sok dara ", DAY)).toBe(n);
    expect(certificateNumber("b1", "Chan Sophea", DAY)).not.toBe(n);
    expect(certificateNumber("b2", "Sok Dara", DAY)).toMatch(/^REP-B2-/);
  });

  it("saves the learner's name under a key that syncs to the account", () => {
    expect(isStorableKey(CERT_NAME_KEY)).toBe(true);
  });
});

describe("certificate page", () => {
  it("before the exam is passed, shows a sample and how to earn the certificate", () => {
    render(<CertificateView level={LV("b1")} store={memoryStore()} />);
    expect(screen.getByText(/Pass the B1 exam/)).toBeInTheDocument();
    expect(screen.getByText("Sample")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Go to the B1 exam/ })).toHaveAttribute("href", "/b1/exam");
    expect(screen.queryByRole("button", { name: /Print/ })).toBeNull();
  });

  it("after passing, shows the name, level, score, date and number, and keeps the name", () => {
    const store = memoryStore({ [examKey("b1")]: { submitted: true, passed: true, passedAt: DAY, passedPct: 82 } satisfies ExamRecord });
    render(<CertificateView level={LV("b1")} counts={{ words: 800, topics: 15, passages: 50 }} store={store} />);
    fireEvent.change(screen.getByLabelText(/Name on the certificate/), { target: { value: "Sok Dara" } });
    const cert = screen.getByRole("article", { name: /certificate/i });
    expect(within(cert).getByText("Sok Dara")).toBeInTheDocument();
    expect(within(cert).getByText(/B1 Intermediate/)).toBeInTheDocument();
    expect(within(cert).getByText(/82%/)).toBeInTheDocument();
    expect(within(cert).getByText("23 December 2026")).toBeInTheDocument();
    expect(within(cert).getByText(certificateNumber("b1", "Sok Dara", DAY))).toBeInTheDocument();
    expect(within(cert).queryByText("Sample")).toBeNull();
    expect(within(cert).getByText("800")).toBeInTheDocument();
    expect(within(cert).getByText(/reading passages/)).toBeInTheDocument();
    expect(store.get(CERT_NAME_KEY)).toEqual({ name: "Sok Dara" });
    expect(screen.getByRole("button", { name: /Print or save as PDF/ })).toBeInTheDocument();
  });

  it("says plainly that it is a course certificate, not an official RSA document", () => {
    render(<CertificateView level={LV("c2")} store={memoryStore()} />);
    expect(screen.getByText(/not an official document of the Royal School of Administration/)).toBeInTheDocument();
  });
});

describe("exam result links to the certificate", () => {
  const bank: ExamBank = {
    grammar: [{ id: "g-001", tag: "t", q: "G1 ______.", options: ["a", "b", "c", "d"], answer: 0, why: "w" }],
    vocabulary: [{ id: "v-001", tag: "budget", q: "V1 ______.", options: ["e", "f", "g", "h"], answer: 1, why: "w" }],
    reading: [],
  };

  it("saves the day and score of the pass and offers the certificate", () => {
    const store = memoryStore();
    render(<ExamRunner level={LV("b1")} bank={bank} links={{ topics: {}, words: {}, skills: {} }} store={store} />);
    fireEvent.click(screen.getByRole("button", { name: /Start the exam/ }));
    fireEvent.click(within(screen.getByRole("group", { name: "Question 1" })).getAllByRole("button")[0]);
    fireEvent.click(within(screen.getByRole("group", { name: "Question 2" })).getAllByRole("button")[1]);
    fireEvent.click(screen.getAllByRole("button", { name: /Submit/ })[0]);
    const rec = store.get<ExamRecord>(examKey("b1"))!;
    expect(rec.passedPct).toBe(100);
    expect(typeof rec.passedAt).toBe("number");
    expect(screen.getByRole("link", { name: /Get your certificate/ })).toHaveAttribute("href", "/b1/certificate");
  });
});
