"use client";
// Site admin: how many learners signed up and how many are actively studying.
import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/components/account.module.css";

type Learner = { id: string; name: string; username: string; sex: string; age: number; phone: string; email: string; joined: string; last_seen: string; logins: number; days_active: number; progress_keys: number };
type Stats = {
  totals: { users: number; new_today: number; new_week: number; active_today: number; active_week: number; active_month: number };
  daily: { day: string; active: number }[];
  learners: Learner[];
};

const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} days ago`;
};

export function AdminPanel() {
  const [state, setState] = useState<{ status: number; stats?: Stats } | null>(null);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then(async (r) => setState({ status: r.status, stats: r.ok ? await r.json() : undefined }))
      .catch(() => setState({ status: 0 }));
  }, []);

  if (!state) return <p className="muted">Loading…</p>;
  if (state.status === 401) return <p>Please <Link href="/login?next=/admin">log in</Link> first.</p>;
  if (state.status === 403) return <p>This page is for the site admin only.</p>;
  if (!state.stats) return <p className="muted">Could not load the numbers. Please try again.</p>;

  const { totals, daily, learners } = state.stats;
  const max = Math.max(1, ...daily.map((d) => d.active));
  const cards: [string, number][] = [
    ["Learners", totals.users], ["New today", totals.new_today], ["New this week", totals.new_week],
    ["Active today", totals.active_today], ["Active 7 days", totals.active_week], ["Active 30 days", totals.active_month],
  ];
  return (
    <>
      <div className={styles.stats}>
        {cards.map(([label, n]) => <div key={label} className={styles.fact}><b>{n}</b><span>{label}</span></div>)}
      </div>
      <h2>Active learners per day</h2>
      <div className={styles.bars} role="img" aria-label="Active learners on each of the last 14 days">
        {daily.map((d) => <div key={d.day} className={styles.bar} title={`${d.day}: ${d.active}`}><span>{d.active}</span><i style={{ height: `${(d.active / max) * 85}%` }} /></div>)}
      </div>
      <div className={styles.days}>{daily.map((d) => <span key={d.day}>{d.day.slice(8)}</span>)}</div>
      <h2 style={{ marginTop: 28 }}>Learners</h2>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Name</th><th>Username</th><th>Sex</th><th>Age</th><th>Phone</th><th>Email</th><th>Joined</th><th>Last seen</th><th>Days studied</th><th>Lessons saved</th><th>Logins</th></tr></thead>
          <tbody>
            {learners.map((l) => (
              <tr key={l.id}>
                <td>{l.name}</td>
                <td>@{l.username}</td>
                <td>{l.sex}</td>
                <td className={styles.n}>{l.age}</td>
                <td><a href={`tel:${l.phone}`}>{l.phone}</a></td>
                <td><a href={`mailto:${l.email}`}>{l.email}</a></td>
                <td>{new Date(l.joined).toLocaleDateString("en-GB")}</td>
                <td>{ago(l.last_seen)}</td>
                <td className={styles.n}>{l.days_active}</td>
                <td className={styles.n}>{l.progress_keys}</td>
                <td className={styles.n}>{l.logins}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
