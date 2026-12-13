import Link from "next/link";
import { getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { getPaperGroups } from "@/lib/papers";
import { HomeCourse } from "./_components/HomeCourse";
import { PaperFolders } from "./_components/PapersGrid";
import styles from "./page.module.css";

export default async function Home() {
  const levels = await Promise.all((await getLevels()).map(levelSummary));
  const paperGroups = getPaperGroups();
  const b1 = levels[0];
  const words = b1 ? b1.sets.reduce((s, x) => s + (x.count ?? 0), 0) : 0;
  const papers = paperGroups.reduce((s, g) => s + g.papers.length, 0);
  const stats: [string, string][] = [
    [String(words), "words with Khmer"],
    [String(b1?.topics.length ?? 0), "grammar topics"],
    [String(b1?.passages.length ?? 0), "reading passages"],
    [String(papers), "full practice papers"],
  ];
  return (
    <>
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroIn}`}>
          <div className={styles.heroText}>
            <span className={styles.kicker}>Free · Open source · For RSA candidates</span>
            <h1>
              Pass the RSA English exam, <span className={styles.hl}>one small step</span> at a time.
            </h1>
            <p>Short lessons in words, grammar and reading – from B1 to C2 – with Khmer help, instant feedback and full practice papers.</p>
            <p lang="km" className={styles.km}>ត្រៀមប្រឡងចូលសាលាភូមិន្ទរដ្ឋបាល ជាមួយមេរៀនខ្លីៗ និងវិញ្ញាសាគំរូ ដោយឥតគិតថ្លៃ។</p>
            <div className={styles.ctas}>
              <Link className={styles.cta} href="/b1">Start B1 →</Link>
              <a className={styles.ctaGhost} href="#papers">Take a practice paper</a>
            </div>
            <ul className={styles.stats}>
              {stats.map(([n, l]) => <li key={l}><b>{n}</b>{l}</li>)}
            </ul>
          </div>
          <ol className={styles.journey} aria-label="Your journey">
            {levels.map((l, i) => (
              <li key={l.info.slug} className={`lv-${l.info.slug} ${styles.stop}`} style={{ ["--i" as string]: i }}>
                <span className={styles.stopBadge}>{l.info.id}</span>
                <span className={styles.stopText}><b>{l.info.name}</b><small>{l.units.length ? `${l.units.length} lessons + exam` : "coming soon"}</small></span>
              </li>
            ))}
            <li className={styles.stopGoal}><span className={styles.stopBadge}>★</span><span className={styles.stopText}><b>RSA exam</b><small>you are ready</small></span></li>
          </ol>
        </div>
      </section>
      <main className="wrap">
        <HomeCourse levels={levels} />
        <h2 id="papers" className={styles.h2}>Practice papers</h2>
        <p className={styles.sub}>The full exam: 100 questions in 90 minutes, with explanations after you submit. Open a folder: the real past papers, or the papers written each year.</p>
        <PaperFolders groups={paperGroups} />
      </main>
    </>
  );
}
