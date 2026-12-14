"use client";
// Header summary: study streak and XP. Links to the study desk on the home page.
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
    <Link href="/#desk" aria-label={`${n}-day study streak, ${xp} XP`} title="Your progress"
      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: ".8rem", padding: "5px 10px", borderRadius: 6, textDecoration: "none",
        color: "var(--pencil)", border: "1px solid var(--line)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      {n || xp ? <><b style={{ color: "var(--ink)" }}>{n}</b> day{n === 1 ? "" : "s"} · <b style={{ color: "var(--accent)" }}>{xp}</b> XP</> : "My progress"}
    </Link>
  );
}
