"use client";
// Header pill: 🔥 daily streak and ⚡ XP. Links to the study desk on the home page.
import { useEffect, useState } from "react";
import Link from "next/link";
import { localStore, type ProgressStore } from "@/lib/progress/store";
import { streakDays } from "@/lib/progress/streak";
import { readXp } from "@/lib/progress/xp";

export function StreakPill({ store: injected }: { store?: ProgressStore }) {
  const [v, setV] = useState<{ n: number; xp: number } | null>(null);
  useEffect(() => {
    const store = injected ?? localStore();
    const update = () => setV({ n: streakDays(store), xp: readXp(store).total });
    update();
    window.addEventListener("rsa-activity", update);
    window.addEventListener("focus", update);
    return () => { window.removeEventListener("rsa-activity", update); window.removeEventListener("focus", update); };
  }, [injected]);
  if (v === null) return null;
  const { n, xp } = v;
  return (
    <Link href="/#desk" aria-label={`${n}-day study streak, ${xp} XP`}
      title={n ? `${n}-day study streak · ${xp} XP` : "Answer one question today to start a streak"}
      style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: ".85rem", padding: "5px 11px", borderRadius: 999, textDecoration: "none",
        background: n ? "var(--gold-soft)" : "var(--paper)", color: n ? "var(--gold)" : "var(--pencil)", border: "1px solid var(--line)" }}>
      <span>🔥 {n}</span>
      <span style={{ color: "var(--accent)" }}>⚡ {xp}</span>
    </Link>
  );
}
