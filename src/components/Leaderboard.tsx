"use client";
// Top learners: three cards (most XP, best exam score, highest certificate), each with a winners' podium
// for places 1 to 3 and a list for the others. Free places stay visible and say how to win them.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Leaders } from "@/lib/leaders";
import { initial } from "@/lib/name";
import { Icon, type IconName } from "./Icon";
import styles from "./Leaderboard.module.css";

type Answer = Leaders & { enabled: boolean };
type Row = { rank: number; name: string; profile: string; about?: string; me?: true };
type BoardProps<T extends Row> = {
  id: "xp" | "exams" | "certificates"; icon: IconName; title: string; km: string; note: string; rows: T[] | null; limit: number;
  value: (r: T) => ReactNode; detail: (r: T) => ReactNode; goal: [text: string, href: string];
};
const MEDAL: Record<number, string> = { 1: "Gold", 2: "Silver", 3: "Bronze" };

function Name({ r }: { r: Row }) {
  return <><Link className={styles.name} href={`/learner?id=${r.profile}`}>{r.name}</Link>{r.me && <span className={styles.you}>You</span>}</>;
}

function Board<T extends Row>({ id, icon, title, km, note, rows, limit, value, detail, goal }: BoardProps<T>) {
  const top = (rows ?? []).slice(0, 3), rest = (rows ?? []).slice(3, limit), free = 3 - top.length;
  return (
    <section className={`${styles.board} ${styles[id]}`} aria-labelledby={`top-${id}`}>
      <header className={styles.head}>
        <span className={styles.ico}><Icon name={icon} size={22} /></span>
        <span>
          <h3 id={`top-${id}`}>{title}</h3>
          <span lang="km" className={styles.km}>{km}</span>
        </span>
      </header>
      <ol className={styles.podium} aria-label="Podium" aria-busy={rows === null}>
        {top.map((r, i) => (
          <li key={i} className={`${styles.place} ${styles[`s${i + 1}`]} ${styles[`p${r.rank}`]}`}>
            {r.rank === 1 && <span className={styles.crown}><Icon name="crown" size={26} /></span>}
            <span className={styles.face} aria-hidden="true">{initial(r.name)}</span>
            <span className={styles.who}><Name r={r} /></span>
            {r.about && <small className={styles.about}>{r.about}</small>}
            <span className={styles.value}>{value(r)}</span>
            <small className={styles.detail}>{detail(r)}</small>
            <span className={styles.step}><span className={styles.sr}>{MEDAL[r.rank]}, place </span>{r.rank}</span>
          </li>
        ))}
        {Array.from({ length: free }, (_, k) => top.length + k + 1).map((n) => (
          <li key={`free-${n}`} aria-hidden="true" className={`${styles.place} ${styles[`s${n}`]} ${styles[`p${n}`]} ${styles.free}`}>
            <span className={styles.face}>{rows === null ? "" : "?"}</span>
            <span className={styles.step}>{n}</span>
          </li>
        ))}
      </ol>
      {rows !== null && free > 0 && (
        <p className={styles.open}>
          {top.length === 0 ? "Nobody is here yet. Be the first! " : `${free === 1 ? "1 place is" : `${free} places are`} free. `}
          <Link href={goal[1]}>{goal[0]} →</Link>
        </p>
      )}
      {rest.length > 0 && (
        <ol className={styles.list} aria-label="Places 4 to 10" start={4}>
          {rest.map((r, i) => (
            <li key={i} className={`${styles.row} ${r.me ? styles.me : ""}`}>
              <span className={styles.rank}><span className={styles.sr}>Place </span>{r.rank}</span>
              <span className={styles.rowWho}><Name r={r} />{r.about && <small className={styles.about}>{r.about}</small>}<small>{detail(r)}</small></span>
              <span className={styles.value}>{value(r)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className={styles.note}>{note}</p>
    </section>
  );
}

/** What the learner should do next in the XP list. */
function nextGoal(xp: Leaders["xp"]): string | null {
  const i = xp.findIndex((r) => r.me);
  if (i < 0) return null;
  const above = [...xp.slice(0, i)].reverse().find((r) => r.xp > xp[i].xp);
  if (above) return `${(above.xp - xp[i].xp + 1).toLocaleString("en-US")} XP more and you pass ${above.name}!`;
  const below = xp.find((r) => r.xp < xp[i].xp);
  return below ? `You lead the XP list by ${(xp[i].xp - below.xp).toLocaleString("en-US")} XP. Keep going!` : "You lead the XP list. Keep going!";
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
  const goal = data ? nextGoal(data.xp) : null;
  return (
    <>
      <div className={`${styles.boards} ${limit <= 3 ? styles.swipe : ""}`}>
        <Board id="xp" icon="flame" title="Most XP" km="ពិន្ទុរៀនច្រើនជាងគេ" note="10 XP for a right answer, 2 XP for trying." limit={limit} goal={["Start a lesson", "/#course"]}
          rows={data?.xp ?? null} value={(r) => <b>{r.xp.toLocaleString("en-US")} XP</b>} detail={(r) => r.title} />
        <Board id="exams" icon="target" title="Best exam scores" km="ពិន្ទុប្រឡងខ្ពស់ជាងគេ" note="The best score in a level exam (150 questions)." limit={limit} goal={["Take a level exam", "/b1/exam"]}
          rows={data?.exams ?? null} value={(r) => <b>{r.pct}%</b>} detail={(r) => `${r.level} exam`} />
        <Board id="certificates" icon="trophy" title="Highest certificates" km="វិញ្ញាបនបត្រខ្ពស់ជាងគេ" note="The highest level passed with 70% or more." limit={limit} goal={["Take a level exam", "/b1/exam"]}
          rows={data?.certificates ?? null} value={(r) => <span className={styles.levels}>{r.levels.map((l) => <span key={l} className={`lv-${l.toLowerCase()} ${styles.level}`}>{l}</span>)}</span>} detail={(r) => `score ${r.pct}%`} />
      </div>
      {me?.hidden ? (
        <p className={styles.mine}>Your name is hidden from these lists. You can show it again in <Link href="/account">My account</Link>.</p>
      ) : me && places.length > 0 ? (
        <div className={styles.mine}>
          <span className={styles.mineIco}><Icon name="rank" size={22} /></span>
          <p>{goal && <b className={styles.goal}>{goal}</b>}<span>Your place: {places.map(([what, n], i) => <span key={String(what)}>{i > 0 && " · "}<b>#{n}</b> {what}</span>)}</span></p>
          <Link className="btn primary" href="/#course">Earn more XP</Link>
        </div>
      ) : data && !me ? (
        <p className={styles.mine}><span><Link href="/login?mode=signup">Sign up</Link> or <Link href="/login">log in</Link> to earn your place: your XP, exam scores and certificates count from the first lesson.</span></p>
      ) : null}
    </>
  );
}
