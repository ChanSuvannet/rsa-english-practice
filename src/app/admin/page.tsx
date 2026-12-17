import type { Metadata } from "next";
import { AdminPanel } from "./_components/AdminPanel";

export const metadata: Metadata = { title: "Admin – learners", robots: { index: false } };

export default function AdminPage() {
  return (
    <main className="wrap">
      <h1>Learners</h1>
      <p className="muted">Who signed up with Telegram and who is studying. Numbers come from the Neon database.</p>
      <AdminPanel />
    </main>
  );
}
