// A learner's profile as other people see it: name, activity, results and the contacts they share. No photos.
import Link from "next/link";
import type { Performance } from "@/lib/performance";
import { aboutLine, facebookUrl, showPhoneNumber, telegramUrl } from "@/lib/profile";
import { initial } from "@/lib/name";
import { EmptyState } from "@/components/EmptyState";
import { Icon } from "@/components/Icon";
import styles from "./profile.module.css";

export type LearnerAnswer = {
  learner: {
    name: string; headline: string; school: string; bio: string; me: boolean; hidden: boolean; active: "today" | "week" | "earlier"; joined: string; daysActive: number;
    contact: { phone: string | null; facebook: string | null; telegram: string | null }; contactLocked: boolean; performance: Performance;
  } | null;
};
export type LevelTotal = { level: string; name: string; lessons: number };
const ACTIVE = { today: "Active today", week: "Active this week", earlier: "Not active this week" } as const;

export function ProfileView({ data, levels }: { data: LearnerAnswer; levels: LevelTotal[] }) {
  const u = data.learner;
  if (!u) return <EmptyState as="h1" icon="rank" title="Profile not found" actions={[["See the top learners", "/leaders"]]}><p>This profile is private or does not exist.</p></EmptyState>;
  const { performance: p, contact: c } = u;
  const since = new Date(u.joined).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Phnom_Penh" });
  const external = { target: "_blank", rel: "noopener noreferrer nofollow" };
  return (
    <>
      <section className={styles.top}>
        <span className={styles.avatar} aria-hidden="true">{initial(u.name)}</span>
        <div className={styles.who}>
          <h1>{u.name}</h1>
          {aboutLine(u.headline, u.school) && <p className={styles.role}>{aboutLine(u.headline, u.school)}</p>}
          <p className={styles.badgeXp}><Icon name="rank" size={15} /> XP level: {p.title} <span lang="km">{p.titleKm}</span></p>
          <p className={styles.meta}><span className={`${styles.dot} ${styles[u.active]}`} aria-hidden="true" />{ACTIVE[u.active]} · learner since {since}</p>
        </div>
        {u.me && <Link className={styles.edit} href="/account?edit"><Icon name="grammar" size={16} /> Edit my profile</Link>}
      </section>
      {u.me && u.hidden && <p className={styles.tip}>Only you can see this page: your name is hidden from the Top 10 lists.</p>}

      {u.me && !(u.headline || u.school || u.bio) && <p className={styles.tip}>Tell other learners who you are: <Link href="/account?edit">add your university, role and a short bio</Link>.</p>}
      {u.bio && <section className={styles.bio} aria-label="About"><h2>About</h2><p>{u.bio}</p></section>}

      {(c.phone || c.facebook || c.telegram) && (
        <section className={styles.contacts} aria-label="Contact">
          {c.facebook && <a href={facebookUrl(c.facebook)} {...external}><Icon name="facebook" size={18} /> Facebook</a>}
          {c.telegram && <a href={telegramUrl(c.telegram)} {...external}><Icon name="telegram" size={18} /> Telegram</a>}
          {c.phone && <a href={`tel:${c.phone}`}><Icon name="phone" size={18} /> {showPhoneNumber(c.phone)}</a>}
        </section>
      )}
      {u.contactLocked && <p className={styles.tip}>This learner shares contact details with other learners. <Link href="/login">Log in</Link> to see them.</p>}

      <h2 className={styles.h2}>Learning results</h2>
      <dl className={styles.facts}>
        <div><dt>XP</dt><dd>{p.xp.toLocaleString("en-US")}</dd></div>
        <div><dt>days studied</dt><dd>{u.daysActive}</dd></div>
        <div><dt>words known</dt><dd>{p.words.toLocaleString("en-US")}</dd></div>
        <div><dt>certificates</dt><dd>{p.certificates.length ? p.certificates.join(" · ") : "–"}</dd></div>
      </dl>
      <ul className={styles.levels}>
        {levels.map((l) => {
          const r = p.levels.find((x) => x.level === l.level);
          const done = Math.min(r?.lessons ?? 0, l.lessons), pct = l.lessons ? Math.round((done / l.lessons) * 100) : 0;
          return (
            <li key={l.level} aria-label={`${l.level} ${l.name}`} className={`lv-${l.level.toLowerCase()}`}>
              <span className={styles.badge}>{l.level}</span>
              <span className={styles.lv}>
                <span className={styles.lvTop}><b>{l.name}</b><span>{done}/{l.lessons} lessons</span></span>
                <span className={styles.bar} aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
              </span>
              <span className={styles.exam}>{r?.exam != null ? <><b>{r.exam}%</b><small>{r.passed ? "exam passed ✓" : "exam"}</small></> : <small>no exam yet</small>}</span>
            </li>
          );
        })}
      </ul>
      <dl className={`${styles.facts} ${styles.two}`}>
        <div><dt>practice papers{p.papers.best !== null && ` · best ${p.papers.best}%`}</dt><dd>{p.papers.taken}</dd></div>
        <div><dt>scholarship tests{p.scholarship.best !== null && ` · best ${p.scholarship.best}%`}</dt><dd>{p.scholarship.taken}</dd></div>
      </dl>
    </>
  );
}
