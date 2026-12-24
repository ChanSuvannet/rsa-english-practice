"use client";
// Log in (username, phone or email + password) or sign up (the full form). After either, the
// account's saved progress comes to this browser and the learner goes back to where they were.
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { fetchMe, postForm, syncAccount, type Me } from "@/lib/account";
import { AGE_MAX, AGE_MIN, PASSWORD_MIN, SEXES, validateSignup, type SignupField, type SignupInput } from "@/lib/signup";
import styles from "@/components/account.module.css";

type Mode = "login" | "signup";
type Errors = Partial<Record<SignupField | "identifier", string>>;

/** Where to go after login: a same-site path from ?next=, otherwise the account page. */
function nextPath(created: boolean): string {
  const next = new URLSearchParams(location.search).get("next");
  const safe = next && next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : "/account";
  return created && safe === "/account" ? "/account?welcome=1" : safe;
}

const EMPTY: SignupInput = { firstName: "", lastName: "", sex: "", age: "", phone: "", email: "", username: "", password: "" };

function Field({ label, name, error, children, hint }: { label: string; name: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? <span className={styles.fieldError} id={`${name}-error`}>{error}</span> : hint ? <span className={styles.hint}>{hint}</span> : null}
    </div>
  );
}

export function LoginPanel() {
  const [mode, setMode] = useState<Mode>("login");
  const [me, setMe] = useState<Me | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [form, setForm] = useState<SignupInput>(EMPTY);
  const [login, setLogin] = useState({ identifier: "", password: "" });
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("mode") === "signup") Promise.resolve().then(() => setMode("signup"));
    fetchMe().then((r) => { setMe(r.user); setEnabled(r.enabled); });
  }, []);

  const switchTo = (m: Mode) => { setMode(m); setError(null); setErrors({}); };
  const set = (k: SignupField) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const finish = async (created: boolean) => {
    await syncAccount(await fetchMe());
    window.dispatchEvent(new Event("rsa-account"));
    location.href = nextPath(created); // full load: the page reads the synced progress
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "signup") {
      const checked = validateSignup(form);
      if (!checked.ok) { setErrors(checked.errors); return; }
    } else if (!login.identifier.trim() || !login.password) {
      setErrors({ identifier: login.identifier.trim() ? undefined : "Please write your username, phone or email.", password: login.password ? undefined : "Please write your password." });
      return;
    }
    setBusy(true);
    const r = mode === "signup" ? await postForm("/api/auth/signup", form) : await postForm("/api/auth/login", login);
    if (r.ok) return finish(mode === "signup");
    setBusy(false);
    setErrors(r.errors ?? {});
    setError(r.error ?? null);
  };

  if (!enabled) return <p className="muted">Accounts are being set up. Your progress is still saved in this browser.</p>;

  if (me) {
    return (
      <div className="card">
        <p>You are logged in as <b>{me.fullName}</b> (@{me.username}).</p>
        <div className={styles.row}><Link className="btn primary" href="/account">My account</Link><Link className="btn" href="/">Continue learning</Link></div>
      </div>
    );
  }

  const aria = (k: keyof Errors) => ({ "aria-invalid": Boolean(errors[k]) || undefined, "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <>
      <div className={styles.tabs} role="tablist">
        <button role="tab" aria-selected={mode === "login"} className={styles.tab} onClick={() => switchTo("login")}>Log in</button>
        <button role="tab" aria-selected={mode === "signup"} className={styles.tab} onClick={() => switchTo("signup")}>Sign up</button>
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        {mode === "login" ? (
          <>
            <Field label="Username, phone or email" name="identifier" error={errors.identifier}>
              <input id="identifier" autoComplete="username" autoCapitalize="none" value={login.identifier} {...aria("identifier")}
                onChange={(e) => { setLogin((l) => ({ ...l, identifier: e.target.value })); setErrors((x) => ({ ...x, identifier: undefined })); }} />
            </Field>
            <Field label="Password" name="password" error={errors.password}>
              <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={login.password} {...aria("password")}
                onChange={(e) => { setLogin((l) => ({ ...l, password: e.target.value })); setErrors((x) => ({ ...x, password: undefined })); }} />
            </Field>
          </>
        ) : (
          <>
            <div className={styles.two}>
              <Field label="First name" name="firstName" error={errors.firstName}>
                <input id="firstName" autoComplete="given-name" value={form.firstName} onChange={set("firstName")} {...aria("firstName")} />
              </Field>
              <Field label="Last name" name="lastName" error={errors.lastName}>
                <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={set("lastName")} {...aria("lastName")} />
              </Field>
            </div>
            <div className={styles.two}>
              <Field label="Sex" name="sex" error={errors.sex}>
                <select id="sex" value={form.sex} onChange={set("sex")} {...aria("sex")}>
                  <option value="" disabled>Choose…</option>
                  {SEXES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </Field>
              <Field label="Age" name="age" error={errors.age}>
                <input id="age" type="number" inputMode="numeric" min={AGE_MIN} max={AGE_MAX} value={form.age} onChange={set("age")} {...aria("age")} />
              </Field>
            </div>
            <Field label="Phone number" name="phone" error={errors.phone} hint="e.g. 012 345 678">
              <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} {...aria("phone")} />
            </Field>
            <Field label="Email" name="email" error={errors.email}>
              <input id="email" type="email" autoComplete="email" autoCapitalize="none" value={form.email} onChange={set("email")} {...aria("email")} />
            </Field>
            <Field label="Username" name="username" error={errors.username} hint="You can log in with it. Letters, numbers, _ or .">
              <input id="username" autoComplete="username" autoCapitalize="none" value={form.username} onChange={set("username")} {...aria("username")} />
            </Field>
            <Field label="Password" name="password" error={errors.password} hint={`At least ${PASSWORD_MIN} characters.`}>
              <input id="password" type={show ? "text" : "password"} autoComplete="new-password" value={form.password} onChange={set("password")} {...aria("password")} />
            </Field>
          </>
        )}
        <label className={styles.check}><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {mode === "signup" && <p className={styles.hint} style={{ margin: 0 }}>Your name and learning results can appear in the Top 10 lists and on your profile page. You can hide them in My account. Your phone and email are never shown unless you choose to share your phone.</p>}
        <button className={`btn primary ${styles.submit}`} type="submit" disabled={busy}>
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create my account"}
        </button>
        <p className={styles.switch}>
          {mode === "login"
            ? <>New here? <button type="button" onClick={() => switchTo("signup")}>Create a free account</button></>
            : <>Already have an account? <button type="button" onClick={() => switchTo("login")}>Log in</button></>}
        </p>
      </form>

      <ul className={styles.points}>
        <li>Your lessons, scores, streak and mistakes are saved to your account, so you can change phone or computer and continue.</li>
        <li>Free. We never show your phone number or email to other learners.</li>
      </ul>
    </>
  );
}
