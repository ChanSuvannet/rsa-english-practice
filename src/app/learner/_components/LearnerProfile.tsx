"use client";
// Loads the profile named in the address (/learner?id=…).
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProfileView, type LearnerAnswer, type LevelTotal } from "./ProfileView";

export function LearnerProfile({ levels }: { levels: LevelTotal[] }) {
  const id = useSearchParams().get("id") ?? "";
  const [state, setState] = useState<{ id: string; data: LearnerAnswer | "failed" } | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/learners/${encodeURIComponent(id || "-")}`, { cache: "no-store" })
      .then(async (r) => { if (!r.ok && r.status !== 404) throw new Error(); return (await r.json()) as LearnerAnswer; })
      .then((data) => { if (live) setState({ id, data }); })
      .catch(() => { if (live) setState({ id, data: "failed" }); });
    return () => { live = false; };
  }, [id]);
  if (!state || state.id !== id) return <p className="muted">Loading…</p>;
  if (state.data === "failed") return <p className="card">We could not load this profile. Please check your internet and open the page again.</p>;
  return <ProfileView data={state.data} levels={levels} />;
}
