import type { Metadata } from "next";
import Link from "next/link";
import { Leaderboard } from "@/components/Leaderboard";

export const metadata: Metadata = { title: "Top learners", description: "The Top 10 learners: most XP, best exam scores and highest certificates." };

export default function LeadersPage() {
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <p className="eyebrow" style={{ marginTop: 28 }}>Learn together</p>
      <h1 style={{ fontSize: "clamp(1.8rem,5vw,2.5rem)", margin: "0 0 4px" }}>Top learners</h1>
      <p className="muted" style={{ margin: "0 0 20px", maxWidth: "65ch" }}>The Top 10 in each list. Every right answer, exam and certificate moves you up. <span lang="km">សិស្សឆ្នើមទាំង ១០ នាក់។</span></p>
      <Leaderboard />
      <p className="muted" style={{ marginTop: 18, fontSize: ".9rem" }}>Only your first name and the first letter of your family name are shown. You can hide your name in <Link href="/account">My account</Link>.</p>
    </main>
  );
}
