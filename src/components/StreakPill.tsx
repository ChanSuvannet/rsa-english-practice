"use client";
// Header summary: study streak and XP. Links to the study desk on the home page.
import { useEffect, useState } from "react";
import Link from "next/link";
import { localStore, type ProgressStore } from "@/lib/progress/store";
import { streakDays } from "@/lib/progress/streak";
import { readXp } from "@/lib/progress/xp";
import { Icon } from "./Icon";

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
      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: ".8rem", padding: "6px 12px 6px 9px", borderRadius: 999, textDecoration: "none", background: "var(--gold-soft)",
        color: "var(--pencil)", border: "1px solid color-mix(in srgb, var(--sun) 40%, var(--line))", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      <span style={{ display: "inline-flex", color: "var(--saffron)" }}><Icon name="flame" size={16} /></span>
      {n || xp ? <><b style={{ color: "var(--ink)" }}>{n}</b> day{n === 1 ? "" : "s"} · <b style={{ color: "var(--accent)" }}>{xp}</b> XP</> : "My progress"}
    </Link>
  );
}
