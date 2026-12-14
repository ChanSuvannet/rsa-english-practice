"use client";
// "Your study desk" on the home page: a greeting, today's goal, the student's rank, the exam
// countdown, a word of the day and badges. Everything is read from progress in this browser.
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { LevelSummary } from "@/lib/summary";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { buildModules, examStatus, isUnitDone } from "@/lib/progress/course";
import { longestStreak, streakDays } from "@/lib/progress/streak";
import { GOALS, dailyGoal, daysUntil, getProfile, goalDays, rankOf, readXp, setDailyGoal, setProfile, weekStrip, RANKS } from "@/lib/progress/xp";
import { BADGES, earnedBadges, type BadgeCtx } from "@/lib/progress/badges";
import styles from "./desk.module.css";

export type DailyWord = { word: string; pos: string; meaning: string; km: string; example: string; href: string };

const SEEN_KEY = "rsa-badges-seen";
const GOAL_NAMES: Record<number, string> = { 10: "Light", 20: "Steady", 40: "Serious" };

function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function nudge(answered: number, goal: number) {
  if (answered === 0) return "Answer one question to keep your streak alive.";
  if (answered < goal) return `${goal - answered} more to reach today’s goal – you can do it!`;
  return "Goal reached! Everything now is bonus XP. 🎉";
}

export function StudyDesk({ levels, words, store: injected, now: injectedNow }: { levels: LevelSummary[]; words: DailyWord[]; store?: ProgressStore; now?: Date }) {
  const store = useStore(injected);
  const [now, setNow] = useState<Date | null>(injectedNow ?? null);
  const [, setVersion] = useState(0);
  const [fresh, setFresh] = useState<string[]>([]);
  const [editName, setEditName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [editDate, setEditDate] = useState(false);
  const [showKm, setShowKm] = useState(false);
  const refresh = () => setVersion((v) => v + 1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is read in the browser only
    if (!injectedNow) setNow(new Date());
    const on = () => setVersion((v) => v + 1);
    window.addEventListener("rsa-activity", on);
    window.addEventListener("focus", on);
    return () => { window.removeEventListener("rsa-activity", on); window.removeEventListener("focus", on); };
  }, [injectedNow]);

  const units = levels.flatMap((l) => buildModules(l.info.slug, l.sets, l.topics, l.passages).flatMap((m) => m.units.map((u) => ({ ...u, slug: l.info.slug }))));
  const ctx: BadgeCtx | null = store ? (() => {
    const xp = readXp(store);
    const done = (kind: string) => units.filter((u) => u.kind === kind && isUnitDone(store, u.kind, u.slug, u.id)).length;
    return {
      xp: xp.total, perfect: xp.perfect, longestStreak: longestStreak(store), goalDays: goalDays(store),
      vocabDone: done("vocab"), grammarDone: done("grammar"), readingDone: done("reading"),
      examsPassed: levels.filter((l) => examStatus(store, l.info.slug).passed).length,
    };
  })() : null;
  const earned = ctx ? earnedBadges(ctx) : [];
  const earnedKey = earned.join(",");

  // Badges earned since the last visit get a "New" label for this visit only.
  useEffect(() => {
    if (!store) return;
    const seen = store.get<{ ids?: string[] }>(SEEN_KEY)?.ids ?? [];
    const ids = earnedKey ? earnedKey.split(",") : [];
    const newOnes = ids.filter((id) => !seen.includes(id));
    if (newOnes.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- compare with what was saved last time
      setFresh((f) => [...new Set([...f, ...newOnes])]);
      store.set(SEEN_KEY, { ids: [...new Set([...seen, ...ids])] });
    }
  }, [store, earnedKey]);

  if (!store || !now || !ctx) return <section id="desk" className={styles.desk} aria-label="Your study desk" />;

  const profile = getProfile(store);
  const goal = dailyGoal(store);
  const week = weekStrip(store, now);
  const today = week[6].answered;
  const streak = streakDays(store, now);
  const { rank, next, pct } = rankOf(ctx.xp);
  const left = profile.examDate ? daysUntil(profile.examDate, now) : null;
  const remaining = units.filter((u) => !isUnitDone(store, u.kind, u.slug, u.id)).length;
  const dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  const word = words.length ? words[dayNo % words.length] : null;
  const goalPct = Math.min(100, Math.round((today / goal) * 100));

  const saveName = (e: FormEvent) => { e.preventDefault(); setProfile(store, { name: nameDraft }); setEditName(false); refresh(); };

  return (
    <section id="desk" className={styles.desk} aria-label="Your study desk">
      <div className={styles.hello}>
        <h2 className={styles.h}>{greeting(now)}{profile.name ? `, ${profile.name}` : ""} 👋</h2>
        {editName ? (
          <form className={styles.nameForm} onSubmit={saveName}>
            <label className={styles.sr} htmlFor="desk-name">Your name</label>
            <input id="desk-name" className={styles.input} value={nameDraft} maxLength={30} autoFocus onChange={(e) => setNameDraft(e.target.value)} placeholder="Your first name" />
            <button className="btn primary" type="submit">Save</button>
          </form>
        ) : (
          <button type="button" className={styles.link} onClick={() => { setNameDraft(profile.name ?? ""); setEditName(true); }}>
            {profile.name ? "✎ Change name" : "✎ Add your name"}
          </button>
        )}
      </div>

      <div className={styles.grid}>
        <div className={`${styles.card} ${styles.today}`}>
          <div className={styles.cardHead}><span className={styles.lab}>Today</span><span className={styles.flame} title="Days in a row">🔥 {streak} day{streak === 1 ? "" : "s"}</span></div>
          <div className={styles.goalRow}>
            <div className={styles.ring} style={{ ["--p" as string]: goalPct }} role="img" aria-label={`${today} of ${goal} questions today`}>
              <span><b>{today} / {goal}</b><small>questions</small></span>
            </div>
            <p className={styles.nudge}>{nudge(today, goal)}</p>
          </div>
          <ol className={styles.week} aria-label="This week">
            {week.map((d) => (
              <li key={d.day} data-testid="week-day" className={`${d.met ? styles.met : d.answered ? styles.some : ""} ${d.today ? styles.isToday : ""}`} title={`${d.day}: ${d.answered} answered`}>
                <i aria-hidden="true">{d.met ? "★" : d.answered ? "•" : ""}</i><small>{d.label}</small>
              </li>
            ))}
          </ol>
          <div className={styles.goals} role="group" aria-label="Daily goal"><span className={styles.tiny}>Goal:</span>
            {GOALS.map((g) => (
              <button key={g} type="button" aria-pressed={g === goal} title={`${GOAL_NAMES[g]} goal`} className={g === goal ? styles.goalOn : ""} onClick={() => { setDailyGoal(store, g); refresh(); }}>
                {g} a day
              </button>
            ))}
          </div>
        </div>

        <div className={`${styles.card} ${styles.rank}`}>
          <div className={styles.cardHead}><span className={styles.lab}>Your rank</span><span className={styles.xpTotal}>⚡ {ctx.xp} XP</span></div>
          <div className={styles.rankMain}>
            <span className={styles.rankIco} aria-hidden="true">{rank.icon}</span>
            <span><b className={styles.rankTitle}>{rank.title}</b><span lang="km" className={styles.rankKm}>{rank.km}</span></span>
          </div>
          <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progress to the next rank"><i style={{ width: `${pct}%` }} /></div>
          <p className={styles.small}>{next ? <>{next.xp - ctx.xp} XP to {next.title} {next.icon}</> : "Top rank – you are ready to lead! 👑"}</p>
          <ol className={styles.ladder} aria-label="All ranks">
            {RANKS.map((r) => <li key={r.title} className={ctx.xp >= r.xp ? styles.reached : ""} title={`${r.title} – ${r.xp} XP`}>{r.icon}</li>)}
          </ol>
          <p className={styles.tiny}>+10 XP for each right answer, +2 for each try.</p>
        </div>

        <div className={`${styles.card} ${styles.exam}`}>
          <div className={styles.cardHead}><span className={styles.lab}>RSA exam countdown</span></div>
          {left !== null && !editDate ? (
            <>
              {left > 0 ? (
                <>
                  <div className={styles.count}><b data-testid="days-left">{left}</b><span>day{left === 1 ? "" : "s"} to go</span></div>
                  <p className={styles.small}>{remaining ? <>About <b>{Math.max(1, Math.ceil(remaining / left))}</b> lessons a day finishes every course in time.</> : "Every lesson is done – now take the practice papers!"}</p>
                </>
              ) : left === 0 ? <div className={styles.count}><b data-testid="days-left">0</b><span>It is today – good luck! 🍀</span></div>
                : <p className={styles.small}>Your exam date has passed. Set the next one to keep a plan.</p>}
              <button type="button" className={styles.link} onClick={() => setEditDate(true)}>Change date</button>
            </>
          ) : (
            <>
              <p className={styles.small}>When is your exam? Set the date and we will show your daily plan.</p>
              <label className={styles.dateLab}>
                <span>RSA exam date</span>
                <input type="date" className={styles.input} defaultValue={profile.examDate ?? ""}
                  onChange={(e) => { if (daysUntil(e.target.value) !== null) { setProfile(store, { examDate: e.target.value }); setEditDate(false); refresh(); } }} />
              </label>
            </>
          )}
        </div>
      </div>

      <div className={styles.grid2}>
        {word && (
          <section className={`${styles.card} ${styles.word}`} aria-label="Word of the day">
            <div className={styles.cardHead}><span className={styles.lab}>Word of the day</span><Link className={styles.link} href={word.href}>Study its set →</Link></div>
            <p className={styles.wordMain}><b>{word.word}</b> <i>{word.pos}</i></p>
            <p className={styles.small}>{word.meaning}</p>
            <p className={styles.example}>“{word.example}”</p>
            {showKm ? <p lang="km" className={styles.km}>{word.km}</p>
              : <button type="button" className="btn" onClick={() => setShowKm(true)}>Show Khmer · បង្ហាញខ្មែរ</button>}
          </section>
        )}
        <section className={`${styles.card} ${styles.badges}`} aria-label="Badges">
          <div className={styles.cardHead}><span className={styles.lab}>Badges</span><span className={styles.small}>{earned.length} / {BADGES.length}</span></div>
          <ul className={styles.badgeGrid}>
            {BADGES.map((b) => {
              const has = earned.includes(b.id);
              return (
                <li key={b.id} data-earned={has ? "true" : "false"} className={has ? styles.has : ""} title={b.hint}>
                  <span className={styles.bIco} aria-hidden="true">{has ? b.icon : "🔒"}</span>
                  <b>{b.title}</b>
                  <small>{b.hint}</small>
                  {fresh.includes(b.id) && <em className={styles.new}>New</em>}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}
