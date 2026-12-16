import type { Metadata } from "next";
import { getScholarshipYears } from "@/lib/content";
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
    </main>
  );
}
