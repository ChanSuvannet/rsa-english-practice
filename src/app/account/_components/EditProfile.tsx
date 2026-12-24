"use client";
// Edit my profile: names, contact details, social links and what other learners may see. No photo upload.
import { useState, type FormEvent, type ReactNode } from "react";
import { postForm, type Me } from "@/lib/account";
import { BIO_MAX, HEADLINE_MAX, SCHOOL_MAX, showPhoneNumber, validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";
import { SEXES } from "@/lib/signup";
import styles from "@/components/account.module.css";

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <span className={styles.fieldError} id={`${id}-note`} role="alert">{error}</span> : hint ? <span className={styles.hint} id={`${id}-note`}>{hint}</span> : null}
    </div>
  );
}

export function EditProfile({ me, onSaved, onCancel }: { me: Me; onSaved: () => void; onCancel: () => void }) {
  const [form, setForm] = useState<ProfileInput>({
    firstName: me.firstName, lastName: me.lastName, sex: me.sex, age: String(me.age), phone: showPhoneNumber(me.phone), email: me.email,
    headline: me.headline, school: me.school, bio: me.bio, facebook: me.facebook, telegram: me.telegram ? `@${me.telegram}` : "", showPhone: me.showPhone, showLinks: me.showLinks,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ProfileInput, v: string | boolean) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const box = (k: "firstName" | "lastName" | "age" | "phone" | "email" | "headline" | "school" | "bio" | "facebook" | "telegram") => ({
    id: `p-${k}`, value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value), "aria-invalid": errors[k] ? true : undefined, "aria-describedby": `p-${k}-note`,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const checked = validateProfile(form);
    setError(null);
    if (!checked.ok) { setErrors(checked.errors); return; }
    setBusy(true);
    const r = await postForm("/api/account/profile", form);
    setBusy(false);
    if (r.ok) { onSaved(); return; }
    setErrors((r.errors ?? {}) as ProfileErrors);
    setError(r.error ?? null);
  };

  return (
    <form className={`card ${styles.form}`} onSubmit={submit} noValidate style={{ marginBottom: 16 }}>
      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Edit my profile</h2>
      <p className={styles.hint} style={{ margin: 0 }}>Your picture is the first letter of your name. Photos cannot be uploaded.</p>
      <div className={styles.two}>
        <Field id="p-firstName" label="First name" error={errors.firstName}><input autoComplete="given-name" {...box("firstName")} /></Field>
        <Field id="p-lastName" label="Last name" error={errors.lastName}><input autoComplete="family-name" {...box("lastName")} /></Field>
      </div>
      <Field id="p-headline" label="Role or job" hint="e.g. Student, Teacher, Civil servant" error={errors.headline}><input maxLength={HEADLINE_MAX} {...box("headline")} /></Field>
      <Field id="p-school" label="University or workplace" hint="e.g. Royal University of Phnom Penh" error={errors.school}><input maxLength={SCHOOL_MAX} {...box("school")} /></Field>
      <Field id="p-bio" label="Bio" hint="A few words about you and your goal, in English or Khmer. No links." error={errors.bio}><textarea rows={4} maxLength={BIO_MAX} {...box("bio")} /></Field>
      <span className={styles.hint} style={{ marginTop: -8, textAlign: "right" }}>{form.bio.length} / {BIO_MAX}</span>
      <div className={styles.two}>
        <Field id="p-sex" label="Sex" error={errors.sex}><select id="p-sex" value={form.sex} onChange={(e) => set("sex", e.target.value)}>{SEXES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></Field>
        <Field id="p-age" label="Age" error={errors.age}><input inputMode="numeric" {...box("age")} /></Field>
      </div>
      <Field id="p-phone" label="Phone number" error={errors.phone}><input type="tel" autoComplete="tel" {...box("phone")} /></Field>
      <Field id="p-email" label="Email" error={errors.email}><input type="email" autoComplete="email" {...box("email")} /></Field>
      <Field id="p-facebook" label="Facebook" hint="e.g. facebook.com/dara.sok (you can leave it empty)" error={errors.facebook}><input autoCapitalize="none" {...box("facebook")} /></Field>
      <Field id="p-telegram" label="Telegram" hint="e.g. @dara_sok (you can leave it empty)" error={errors.telegram}><input autoCapitalize="none" {...box("telegram")} /></Field>
      <label className={styles.check}><input type="checkbox" checked={form.showLinks} onChange={(e) => set("showLinks", e.target.checked)} /> Show my Facebook and Telegram to other learners</label>
      <label className={styles.check}><input type="checkbox" checked={form.showPhone} onChange={(e) => set("showPhone", e.target.checked)} /> Show my phone number to other learners</label>
      <p className={styles.hint} style={{ margin: 0 }}>Everybody can see your role, university or workplace, and bio. Only learners who are logged in can see the contacts you share. Your email, age and sex are never shown.</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.row}>
        <button className="btn primary" type="submit" disabled={busy}>{busy ? "Please wait…" : "Save my profile"}</button>
        <button className="btn" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
