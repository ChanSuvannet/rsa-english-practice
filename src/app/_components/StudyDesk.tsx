"use client";
// "Your study desk" on the home page: a greeting, today's goal, the student's XP level, the exam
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
import { Icon, type IconName } from "@/components/Icon";
import styles from "./desk.module.css";

export type DailyWord = { word: string; pos: string; meaning: string; km: string; example: string; href: string };

const SEEN_KEY = "rsa-badges-seen";
const GOAL_NAMES: Record<number, string> = { 10: "Light", 20: "Steady", 40: "Serious" };

function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function nudge(answered: number, goal: number) {
  if (answered === 0) return "Answer one question to keep your streak going.";
  if (answered < goal) return `${goal - answered} more to reach today’s goal.`;
  return "Goal reached. Any extra practice is a bonus.";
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
  const [allMiles, setAllMiles] = useState(false);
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
        <h2 className={styles.h}>{greeting(now)}{profile.name ? `, ${profile.name}` : ""}</h2>
        {editName ? (
          <form className={styles.nameForm} onSubmit={saveName}>
            <label className={styles.sr} htmlFor="desk-name">Your name</label>
            <input id="desk-name" className={styles.input} value={nameDraft} maxLength={30} autoFocus onChange={(e) => setNameDraft(e.target.value)} placeholder="Your first name" />
            <button className="btn primary" type="submit">Save</button>
          </form>
        ) : (
          <button type="button" className={styles.link} onClick={() => { setNameDraft(profile.name ?? ""); setEditName(true); }}>
            {profile.name ? "Change name" : "Add your name"}
          </button>
        )}
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHead}><span className={styles.lab}><Ico n="target" />Today</span><span className={styles.meta}>Streak: <b>{streak} day{streak === 1 ? "" : "s"}</b></span></div>
          <p className={styles.big}><b>{today} / {goal}</b> <span>questions</span></p>
          <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goalPct} aria-label={`${today} of ${goal} questions today`}><i style={{ width: `${goalPct}%` }} /></div>
          <p className={styles.small}>{nudge(today, goal)}</p>
          <ol className={styles.week} aria-label="This week">
            {week.map((d) => (
              <li key={d.day} data-testid="week-day" className={`${d.met ? styles.met : d.answered ? styles.some : ""} ${d.today ? styles.isToday : ""}`} title={`${d.day}: ${d.answered} answered`}>
                <i aria-hidden="true" /><small>{d.label}</small>
              </li>
            ))}
          </ol>
          <div className={styles.goals} role="group" aria-label="Daily goal">
            <span className={styles.tiny}>Goal</span>
            {GOALS.map((g) => (
              <button key={g} type="button" aria-pressed={g === goal} title={`${GOAL_NAMES[g]} goal`} className={g === goal ? styles.goalOn : ""} onClick={() => { setDailyGoal(store, g); refresh(); }}>
                {g} a day
              </button>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHead}><span className={styles.lab}><Ico n="rank" />Your XP level</span><span className={styles.meta}><b>{ctx.xp}</b> XP</span></div>
          <p className={styles.big}><b>{rank.title}</b> <span lang="km">{rank.km}</span></p>
          <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progress to the next XP level"><i style={{ width: `${pct}%` }} /></div>
          <p className={styles.small}>{next ? `${next.xp - ctx.xp} XP to ${next.title}` : "Top level reached."}</p>
          <p className={styles.tiny}>XP level {RANKS.indexOf(rank) + 1} of {RANKS.length} · 10 XP for a right answer, 2 for a try.</p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHead}><span className={styles.lab}><Ico n="calendar" />RSA exam</span></div>
          {left !== null && !editDate ? (
            <>
              {left > 0 ? (
                <>
                  <p className={styles.big}><b data-testid="days-left">{left}</b> <span>day{left === 1 ? "" : "s"} to go</span></p>
                  <p className={styles.small}>{remaining ? <>About <b>{Math.max(1, Math.ceil(remaining / left))}</b> lessons a day finishes every course in time.</> : "Every lesson is done. Practise with the full papers."}</p>
                </>
              ) : left === 0 ? <p className={styles.big}><b data-testid="days-left">0</b> <span>The exam is today. Good luck.</span></p>
                : <p className={styles.small}>Your exam date has passed. Set the next one to keep a plan.</p>}
              <button type="button" className={styles.link} onClick={() => setEditDate(true)}>Change date</button>
            </>
          ) : (
            <>
              <p className={styles.small}>Set your exam date to get a daily plan.</p>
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
          <section className={styles.card} aria-label="Word of the day">
            <div className={styles.cardHead}><span className={styles.lab}><Ico n="words" />Word of the day</span><Link className={styles.link} href={word.href}>Study its set</Link></div>
            <p className={styles.wordMain}><b>{word.word}</b> <i>{word.pos}</i></p>
            <p className={styles.small}>{word.meaning}</p>
            <p className={styles.example}>“{word.example}”</p>
            {showKm ? <p lang="km" className={styles.km}>{word.km}</p>
              : <button type="button" className={`btn ${styles.kmBtn}`} onClick={() => setShowKm(true)}>Show Khmer</button>}
          </section>
        )}
        <section className={styles.card} aria-label="Milestones">
          <div className={styles.cardHead}><span className={styles.lab}><Ico n="trophy" />Milestones</span><span className={styles.meta}>{earned.length} of {BADGES.length}</span></div>
          <ul className={styles.miles}>
            {BADGES.filter((b) => allMiles || earned.includes(b.id) || BADGES.filter((x) => !earned.includes(x.id)).slice(0, 3).includes(b)).map((b) => {
              const has = earned.includes(b.id);
              return (
                <li key={b.id} data-earned={has ? "true" : "false"} className={has ? styles.has : ""}>
                  <span className={styles.check} aria-hidden="true">{has ? "✓" : ""}</span>
                  <span className={styles.mileText}><b>{b.title}</b><small>{b.hint}</small></span>
                  {fresh.includes(b.id) && <em className={styles.new}>New</em>}
                </li>
              );
            })}
          </ul>
          {!allMiles && earned.length + 3 < BADGES.length && (
            <button type="button" className={styles.link} onClick={() => setAllMiles(true)}>Show all {BADGES.length}</button>
          )}
        </section>
      </div>
    </section>
  );
}

function Ico({ n }: { n: IconName }) {
  return <span className={styles.labIco}><Icon name={n} size={14} /></span>;
}
