"use client";
// 🔥 daily streak in the header (consecutive days with at least one answered question).
import { useEffect, useState } from "react";
import { localStore } from "@/lib/progress/store";
import { streakDays } from "@/lib/progress/streak";

export function StreakPill() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setN(streakDays(localStore()));
    update();
    window.addEventListener("rsa-activity", update);
    window.addEventListener("focus", update);
    return () => { window.removeEventListener("rsa-activity", update); window.removeEventListener("focus", update); };
  }, []);
  if (n === null) return null;
  return (
    <span title={n ? `${n}-day study streak` : "Answer one question today to start a streak"} aria-label={`${n}-day study streak`}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: ".85rem", padding: "5px 10px", borderRadius: 999,
        background: n ? "var(--gold-soft)" : "var(--paper)", color: n ? "var(--gold)" : "var(--pencil)", border: "1px solid var(--line)" }}>
      🔥 {n}
    </span>
  );
}
