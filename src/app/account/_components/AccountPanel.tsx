"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { fetchMe, logout, postForm, type Me } from "@/lib/account";
import { localStore } from "@/lib/progress/store";
import { streakDays } from "@/lib/progress/streak";
import { readXp } from "@/lib/progress/xp";
import { PASSWORD_MIN, SEXES } from "@/lib/signup";
import { Avatar } from "@/components/AccountButton";
import { EditProfile } from "./EditProfile";
import { HideName } from "./HideName";
import { aboutLine, facebookUrl, showPhoneNumber, telegramUrl } from "@/lib/profile";
import styles from "@/components/account.module.css";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next.length < PASSWORD_MIN) { setMessage({ ok: false, text: `The new password needs at least ${PASSWORD_MIN} characters.` }); return; }
    setBusy(true);
    const r = await postForm("/api/account/password", { current, next });
    setBusy(false);
    setMessage(r.ok ? { ok: true, text: "Password changed." } : { ok: false, text: r.error ?? "Could not change the password." });
    if (r.ok) { setCurrent(""); setNext(""); }
  };

  if (!open) return <button className="btn" onClick={() => setOpen(true)}>Change password</button>;
  return (
    <form className={`card ${styles.form}`} onSubmit={submit} noValidate style={{ width: "100%" }}>
      <div className={styles.field}>
        <label htmlFor="current">Current password</label>
        <input id="current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div className={styles.field}>
        <label htmlFor="next">New password</label>
        <input id="next" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <span className={styles.hint}>At least {PASSWORD_MIN} characters.</span>
      </div>
      {message && <p className={message.ok ? styles.ok : styles.error} role={message.ok ? "status" : "alert"}>{message.text}</p>}
      <button className="btn primary" type="submit" disabled={busy}>{busy ? "Please wait…" : "Save new password"}</button>
    </form>
  );
}

export function AccountPanel() {
  const [state, setState] = useState<{ me: Me | null; enabled: boolean; welcome: boolean; streak: number; xp: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = () => fetchMe().then((r) => {
      const store = localStore();
      setState({ me: r.user, enabled: r.enabled, welcome: new URLSearchParams(location.search).has("welcome"), streak: streakDays(store), xp: readXp(store).total });
    });
  useEffect(() => {
    load().then(() => { if (new URLSearchParams(location.search).has("edit")) setEditing(true); });
  }, []);

  if (!state) return <p className="muted">Loading…</p>;
  const { me } = state;
  if (!me) {
    return (
      <div className="card">
        <p>You are not logged in. Your progress is saved in this browser only.</p>
        {state.enabled && (
          <div className={styles.row}>
            <Link className="btn primary" href="/login?next=/account">Log in</Link>
            <Link className="btn" href="/login?mode=signup">Sign up</Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {state.welcome && <p className={styles.ok} role="status">Welcome, {me.name}! Your account is ready and your progress is now saved to it.</p>}
      <div className={`card ${styles.profile}`} style={{ marginTop: 16 }}>
        <Avatar name={me.name} />
        <div>
          <h2 style={{ margin: 0 }}>{me.fullName}</h2>
          {aboutLine(me.headline, me.school) && <div style={{ fontWeight: 600 }}>{aboutLine(me.headline, me.school)}</div>}
          <div className="muted">@{me.username} · <Link href={`/learner?id=${me.publicId}`}>See my profile</Link></div>
          <div className="muted" style={{ fontSize: ".88rem" }}>Learner since {date(me.joined)}</div>
        </div>
      </div>
      <div className={styles.facts}>
        <div className={styles.fact}><b>{me.daysActive}</b><span>days studied</span></div>
        <div className={styles.fact}><b>{state.streak}</b><span>day streak</span></div>
        <div className={styles.fact}><b>{state.xp}</b><span>XP</span></div>
        <div className={styles.fact}><b>✓</b><span>progress saved to your account</span></div>
      </div>
      {saved && !editing && <p className={styles.ok} role="status" style={{ marginBottom: 16 }}>Your profile is saved.</p>}
      {editing ? (
        <EditProfile me={me} onCancel={() => setEditing(false)} onSaved={async () => { await load(); setEditing(false); setSaved(true); window.dispatchEvent(new Event("rsa-account")); }} />
      ) : (
      <div className="card" style={{ marginBottom: 16 }}>
        <dl className={styles.details}>
          <dt>Bio</dt><dd>{me.bio || <span className="muted">not added</span>}</dd>
          <dt>Phone</dt><dd>{showPhoneNumber(me.phone)}{me.showPhone && <span className="muted"> · shared</span>}</dd>
          <dt>Facebook</dt><dd>{me.facebook ? <a href={facebookUrl(me.facebook)} target="_blank" rel="noopener noreferrer">{me.facebook}</a> : <span className="muted">not added</span>}{me.facebook && me.showLinks && <span className="muted"> · shared</span>}</dd>
          <dt>Telegram</dt><dd>{me.telegram ? <a href={telegramUrl(me.telegram)} target="_blank" rel="noopener noreferrer">@{me.telegram}</a> : <span className="muted">not added</span>}{me.telegram && me.showLinks && <span className="muted"> · shared</span>}</dd>
          <dt>Email</dt><dd>{me.email}</dd>
          <dt>Sex</dt><dd>{SEXES.find((s) => s.value === me.sex)?.label ?? me.sex}</dd>
          <dt>Age</dt><dd>{me.age}</dd>
        </dl>
        <div className={styles.row} style={{ marginTop: 14 }}><button className="btn" type="button" onClick={() => { setSaved(false); setEditing(true); }}>Edit my profile</button></div>
      </div>
      )}
      <div className="card" style={{ marginBottom: 16, textAlign: "left" }}>
        <HideName />
        <p className="muted" style={{ margin: "6px 0 0", fontSize: ".88rem" }}>Other learners see your name and learning results, and only the contacts you share. <Link href="/leaders">See the Top 10</Link></p>
      </div>
      <p className="muted" style={{ textAlign: "left" }}>Log in with your username, phone or email on any phone or computer and your lessons, scores, streak and mistakes come with you.</p>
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
      <div className={styles.row} style={{ marginTop: 14 }}><ChangePassword /></div>
    </>
  );
}
