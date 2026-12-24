"use client";
// A level certificate: a sample until the level exam is passed, then the learner's own certificate
// (name, level, score, date, number), ready to print or save as a PDF on one A4 landscape page.
import { useEffect, useState } from "react";
import Link from "next/link";
import type { LevelInfo } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { examKey, type ExamRecord } from "@/lib/progress/keys";
import { CERT_NAME_KEY, CEFR_BAND, certificateDate, certificateNumber } from "@/lib/certificate";
import { fetchMe } from "@/lib/account";
import styles from "./certificate.module.css";

export type CourseCounts = { words: number; topics: number; passages: number };

export function CertificateView({ level, counts, store: injected }: { level: LevelInfo; counts?: CourseCounts; store?: ProgressStore }) {
  const store = useStore(injected);
  const rec = store?.get<ExamRecord>(examKey(level.slug)) ?? null;
  const earned = level.examReady && rec?.passed === true;
  const saved = store?.get<{ name?: string }>(CERT_NAME_KEY)?.name ?? "";

  const [draft, setDraft] = useState<string | null>(null);
  const [accountName, setAccountName] = useState("");
  useEffect(() => {
    if (!earned || saved) return;
    let live = true;
    fetchMe().then((me) => { if (live && me.user?.fullName) setAccountName(me.user.fullName); });
    return () => { live = false; };
  }, [earned, saved]);

  const name = draft ?? (saved || accountName);
  const onName = (v: string) => {
    setDraft(v);
    if (v.trim()) store?.set(CERT_NAME_KEY, { name: v.trim().slice(0, 80) }); else store?.remove(CERT_NAME_KEY);
  };

  const when = earned ? rec?.passedAt ?? rec?.submittedAt : undefined;
  const shownName = earned ? name.trim() || "Your name" : "Your Name";
  const pct = earned ? rec?.passedPct : undefined;
  const number = earned && when ? certificateNumber(level.slug, shownName, when) : `REP-${level.id}-00000000-0000`;

  const covers = ([[counts?.words ?? 0, "words with Khmer"], [counts?.topics ?? 0, "grammar lessons"], [counts?.passages ?? 0, "reading passages"]] as const)
    .filter(([n]) => n > 0);

  return (
    <>
      <div className={`${styles.tools} no-print`}>
        {earned ? (
          <>
            <label className={styles.field}>
              <span>Name on the certificate</span>
              <input value={name} maxLength={80} autoComplete="name" placeholder="Your full name" onChange={(e) => onName(e.target.value)} />
            </label>
            <button type="button" className="btn primary" onClick={() => window.print()}>Print or save as PDF</button>
            <p className={styles.tip}>In the print window, choose <b>Save as PDF</b> (or your printer), <b>Landscape</b> and <b>Background graphics</b>.</p>
          </>
        ) : (
          <div className={styles.locked}>
            <p><b>Pass the {level.id} exam</b> with {Math.round(level.passMark * 100)}% or more to get this certificate with your name, score and date.
              {!level.examReady && ` The ${level.id} exam starts counting when its question bank is complete.`}</p>
            <Link className={styles.go} href={`/${level.slug}/exam`}>Go to the {level.id} exam →</Link>
          </div>
        )}
      </div>

      <article className={`${styles.cert} lv-${level.slug} cert-print`} aria-label={`${level.id} certificate`}>
        <Corner className={`${styles.corner} ${styles.tl}`} />
        <Corner className={`${styles.corner} ${styles.tr}`} />
        <Corner className={`${styles.corner} ${styles.bl}`} />
        <Corner className={`${styles.corner} ${styles.br}`} />
        <span className={styles.ghost} aria-hidden="true">{level.id}</span>

        <div className={styles.inner}>
          <p className={styles.brand}><span className={styles.mark} aria-hidden="true">Aa</span> RSA English Practice</p>
          <p className={styles.kmTitle} lang="km">វិញ្ញាបនបត្របញ្ចប់វគ្គសិក្សា</p>
          <h2 className={styles.title}>Certificate of Achievement</h2>
          <p className={styles.certify}>This is to certify that</p>
          <p className={styles.name}>{shownName}</p>
          <p className={styles.body}>
            has successfully completed the <b>{level.id} {level.name}</b> English course and passed the {level.id} level exam
            {pct !== undefined ? ` with a score of ${pct}%` : ""}.
          </p>
          <p className={styles.kmBody} lang="km">បានបញ្ចប់វគ្គសិក្សាភាសាអង់គ្លេសកម្រិត {level.id} និងប្រឡងជាប់ដោយជោគជ័យ</p>
          <p className={styles.band}>CEFR {level.id} · {CEFR_BAND[level.id]}</p>
          {covers.length > 0 && <p className={styles.covers}>{covers.map(([n, what], i) => <span key={what}>{i > 0 && " · "}<b>{n.toLocaleString("en-US")}</b> {what}</span>)}</p>}

          <div className={styles.foot}>
            <div className={styles.cell}>
              <span className={styles.val}>{when ? certificateDate(when) : "Day you pass"}</span>
              <span className={styles.lab}>Date</span>
            </div>
            <Seal code={level.id} />
            <div className={styles.cell}>
              <span className={`${styles.val} ${styles.mono}`}>{number}</span>
              <span className={styles.lab}>Certificate no.</span>
            </div>
          </div>
          <p className={styles.note}>
            Issued by RSA English Practice, a free open-source course for Cambodian civil-service candidates.
            This certificate is not an official document of the Royal School of Administration.
          </p>
        </div>
        {!earned && <span className={styles.sample}>Sample</span>}
      </article>
    </>
  );
}

/** A corner ornament: a stepped frame with a small lattice of diamonds and a lotus bud. */
function Corner({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M6 94 V6 H94" strokeWidth="2.4" />
        <path d="M14 94 V14 H94" strokeWidth="1" />
        <path d="M22 60 V22 H60" strokeWidth="1" />
      </g>
      <g fill="currentColor">
        <path d="M22 22 l9 -9 9 9 -9 9z" opacity=".9" />
        <path d="M40 22 l5 -5 5 5 -5 5z" opacity=".55" />
        <path d="M22 40 l5 -5 5 5 -5 5z" opacity=".55" />
        <path d="M54 22 l3 -3 3 3 -3 3z" opacity=".4" />
        <path d="M22 54 l3 -3 3 3 -3 3z" opacity=".4" />
        <path d="M31 31 c6 2 10 6 12 12 c-6 -2 -10 -6 -12 -12z" opacity=".7" />
      </g>
    </svg>
  );
}

/** The seal: a scalloped rosette in the level colour with the level code and a ring of text. */
function Seal({ code }: { code: string }) {
  const id = `ring-${code}`;
  return (
    <svg className={styles.seal} viewBox="0 0 140 150" aria-hidden="true">
      <path className={styles.ribbon} d="M48 98 L36 146 L52 136 L62 148 L70 104z" />
      <path className={styles.ribbon} d="M92 98 L104 146 L88 136 L78 148 L70 104z" />
      <g className={styles.rosette}>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return <circle key={i} cx={(70 + Math.cos(a) * 52).toFixed(2)} cy={(64 + Math.sin(a) * 52).toFixed(2)} r="9" />;
        })}
        <circle cx="70" cy="64" r="52" />
      </g>
      <circle cx="70" cy="64" r="44" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.2" />
      <circle cx="70" cy="64" r="29" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".8" />
      <defs><path id={id} d="M70 64 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" /></defs>
      <text className={styles.ringText}><textPath href={`#${id}`} startOffset="0">RSA ENGLISH PRACTICE · CEFR {code} · PASSED ·</textPath></text>
      <text className={styles.sealCode} x="70" y="74" textAnchor="middle">{code}</text>
    </svg>
  );
}
