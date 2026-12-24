import type { Metadata } from "next";
import Link from "next/link";
import { getScholarshipYears } from "@/lib/content";
import { SCHOLARSHIP_MINUTES, SCHOLARSHIP_PARTS, SCHOLARSHIP_SIZE } from "@/lib/scholarship";
import { TestFacts, TestParts } from "@/components/TestPaper";
import { testParts } from "@/lib/testParts";
import { ScholarshipFolders } from "../_components/ScholarshipCards";

export const metadata: Metadata = { title: "Prepare for a scholarship" };

export default async function ScholarshipPage() {
  const years = (await getScholarshipYears()).map((y) => ({ year: y.year, tests: y.tests.map((t) => ({ id: t.id, title: t.title, year: t.year })) }));
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p className="eyebrow" style={{ marginTop: 28 }}>Scholarship English</p>
      <h1 style={{ margin: "0 0 6px" }}>Prepare for a scholarship</h1>
      <p className="muted" style={{ maxWidth: "72ch" }}>
        Hard 50-question tests like the English tests used to select scholarship candidates: 15 grammar questions from B1 to C1, 15 vocabulary questions and two academic reading passages with 10 questions each. Every option looks possible, so read carefully. Explanations come after you submit.
      </p>
      <p className="muted" lang="km">តេស្តត្រៀមប្រឡងអាហារូបករណ៍ ៥០ សំណួរ។</p>
      <ScholarshipFolders years={years} />
      <h2 style={{ fontSize: "1.3rem", margin: "36px 0 10px" }}>What is in each test</h2>
      <TestFacts facts={[
        { icon: "exam", value: String(SCHOLARSHIP_SIZE), label: "hard questions" },
        { icon: "clock", value: String(SCHOLARSHIP_MINUTES), label: "minutes" },
        { icon: "trophy", value: "80%", label: "scholarship-ready" },
      ]} />
      <div style={{ marginTop: 10 }}><TestParts parts={testParts(15, 15, 20, SCHOLARSHIP_PARTS)} /></div>
      <p className="muted" style={{ marginTop: 16 }}>Need to prepare first? Study the <Link href="/toefl-ielts">TOEFL &amp; IELTS words</Link> or the <Link href="/c1">C1 course</Link>.</p>
    </main>
  );
}
