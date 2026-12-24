"use client";
// Top learners: three lists side by side (most XP, best exam score, highest certificate).
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Leaders } from "@/lib/leaders";
import { Icon, type IconName } from "./Icon";
import styles from "./Leaderboard.module.css";

type Answer = Leaders & { enabled: boolean };
type Row = { rank: number; name: string; profile: string; about?: string; me?: true };
const MEDAL: Record<number, string> = { 1: "Gold", 2: "Silver", 3: "Bronze" };

function Board<T extends Row>({ id, icon, title, km, note, rows, limit, value, detail }: {
  id: string; icon: IconName; title: string; km: string; note: string; rows: T[] | null; limit: number; value: (r: T) => ReactNode; detail?: (r: T) => ReactNode;
}) {
  return (
    <section className={styles.board} aria-labelledby={`top-${id}`}>
      <header className={styles.head}>
        <span className={styles.ico}><Icon name={icon} size={20} /></span>
        <span>
          <h3 id={`top-${id}`}>{title}</h3>
          <span lang="km" className={styles.km}>{km}</span>
        </span>
      </header>
      {rows === null ? (
        <ol className={styles.list} aria-hidden="true">{Array.from({ length: Math.min(limit, 5) }, (_, i) => <li key={i} className={styles.ghost} />)}</ol>
      ) : rows.length === 0 ? (
        <p className={styles.empty}>Nobody is here yet. Be the first!</p>
      ) : (
        <ol className={styles.list}>
          {rows.slice(0, limit).map((r, i) => (
            <li key={i} className={`${styles.row} ${MEDAL[r.rank] ? `${styles.medal} ${styles[`p${r.rank}`]}` : ""} ${r.me ? styles.me : ""}`}>
              <span className={styles.rank}>{r.rank === 1 && <span className={styles.crown}><Icon name="crown" size={18} /></span>}<span className={styles.sr}>{MEDAL[r.rank] ? `${MEDAL[r.rank]}, place ` : "Place "}</span>{r.rank}</span>
              <span className={styles.who}><Link className={styles.name} href={`/learner?id=${r.profile}`}>{r.name}</Link>{r.me && <span className={styles.you}>You</span>}{r.about && <small className={styles.about}>{r.about}</small>}{detail && <small>{detail(r)}</small>}</span>
              <span className={styles.value}>{value(r)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className={styles.note}>{note}</p>
    </section>
  );
}

export function Leaderboard({ limit = 10 }: { limit?: number }) {
  const [data, setData] = useState<Answer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/leaders", { cache: "no-store" })
      .then(async (r) => { if (!r.ok) throw new Error(); return (await r.json()) as Answer; })
      .then((d) => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  if (failed) return <p className="card">We could not load the lists. Please check your internet and open this page again.</p>;
  if (data && !data.enabled) return <p className="card">The lists open when learner accounts are switched on.</p>;
  const me = data?.me;
  const places = me ? [["XP", me.xp], ["exam scores", me.exams], ["certificates", me.certificates]].filter(([, n]) => n !== null) : [];
  return (
    <>
      <div className={styles.boards} aria-busy={data === null}>
        <Board id="xp" icon="flame" title="Most XP" km="ពិន្ទុរៀនច្រើនជាងគេ" note="10 XP for a right answer, 2 XP for trying." limit={limit}
          rows={data?.xp ?? null} value={(r) => <b>{r.xp.toLocaleString("en-US")} XP</b>} detail={(r) => `XP rank: ${r.title}`} />
        <Board id="exams" icon="target" title="Best exam scores" km="ពិន្ទុប្រឡងខ្ពស់ជាងគេ" note="The best score in a level exam (150 questions)." limit={limit}
          rows={data?.exams ?? null} value={(r) => <b>{r.pct}%</b>} detail={(r) => `${r.level} exam`} />
        <Board id="certificates" icon="trophy" title="Highest certificates" km="វិញ្ញាបនបត្រខ្ពស់ជាងគេ" note="The highest level passed with 70% or more." limit={limit}
          rows={data?.certificates ?? null} value={(r) => <span className={styles.levels}>{r.levels.map((l) => <span key={l} className={`lv-${l.toLowerCase()} ${styles.level}`}>{l}</span>)}</span>} detail={(r) => `score ${r.pct}%`} />
      </div>
      {me?.hidden ? (
        <p className={styles.mine}>Your name is hidden from these lists. You can show it again in <Link href="/account">My account</Link>.</p>
      ) : me && places.length > 0 ? (
        <p className={styles.mine}>Your place: {places.map(([what, n], i) => <span key={String(what)}>{i > 0 && " · "}<b>#{n}</b> {what}</span>)}</p>
      ) : data && !me ? (
        <p className={styles.mine}><Link href="/login?mode=signup">Sign up</Link> or <Link href="/login">log in</Link> to earn your place: your XP, exam scores and certificates count from the first lesson.</p>
      ) : null}
    </>
  );
}
