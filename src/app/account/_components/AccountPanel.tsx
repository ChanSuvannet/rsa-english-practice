"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, logout, type Me } from "@/lib/account";
import { localStore } from "@/lib/progress/store";
import { streakDays } from "@/lib/progress/streak";
import { readXp } from "@/lib/progress/xp";
import { Avatar } from "@/components/AccountButton";
import styles from "@/components/account.module.css";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function AccountPanel() {
  const [state, setState] = useState<{ me: Me | null; enabled: boolean; welcome: boolean; streak: number; xp: number } | null>(null);

  useEffect(() => {
    fetchMe().then((r) => {
      const store = localStore();
      setState({ me: r.user, enabled: r.enabled, welcome: new URLSearchParams(location.search).has("welcome"), streak: streakDays(store), xp: readXp(store).total });
    });
  }, []);

  if (!state) return <p className="muted">Loading…</p>;
  const { me } = state;
  if (!me) {
    return (
      <div className="card">
        <p>You are not logged in. Your progress is saved in this browser only.</p>
        {state.enabled && <div className={styles.row}><Link className="btn primary" href="/login?next=/account">Log in with Telegram</Link></div>}
      </div>
    );
  }

  return (
    <>
      {state.welcome && <p className={styles.ok} role="status">Welcome, {me.name}! Your account is ready and your progress is now saved to it.</p>}
      <div className={`card ${styles.profile}`} style={{ marginTop: 16 }}>
        <Avatar name={me.name} photoUrl={me.photoUrl} />
        <div>
          <h2 style={{ margin: 0 }}>{me.name}</h2>
          {me.username && <div className="muted">@{me.username}</div>}
          <div className="muted" style={{ fontSize: ".88rem" }}>Learner since {date(me.joined)}</div>
        </div>
      </div>
      <div className={styles.facts}>
        <div className={styles.fact}><b>{me.daysActive}</b><span>days studied</span></div>
        <div className={styles.fact}><b>{state.streak}</b><span>day streak</span></div>
        <div className={styles.fact}><b>{state.xp}</b><span>XP</span></div>
        <div className={styles.fact}><b>✓</b><span>progress saved to your account</span></div>
      </div>
      <p className="muted" style={{ textAlign: "left" }}>Log in with the same Telegram account on any phone or computer and your lessons, scores, streak and mistakes come with you.</p>
      <div className={styles.row}>
        <Link className="btn primary" href="/#course">Continue learning</Link>
        {me.admin && <Link className="btn" href="/admin">Admin: learners</Link>}
        <button className="btn" onClick={async () => {
          await logout();
          window.dispatchEvent(new Event("rsa-account"));
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load so every page stops syncing
          location.href = "/";
        }}>Log out</button>
      </div>
    </>
  );
}
