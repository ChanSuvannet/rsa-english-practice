import Link from "next/link";
import { getLevels, getWords, SET_SIZE } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { getPaperGroups } from "@/lib/papers";
import { HomeCourse } from "./_components/HomeCourse";
import { PaperFolders } from "./_components/PapersGrid";
import { StudyDesk, type DailyWord } from "./_components/StudyDesk";
import styles from "./page.module.css";

export default async function Home() {
  const levels = await Promise.all((await getLevels()).map(levelSummary));
  const paperGroups = getPaperGroups();
  const sum = (f: (l: (typeof levels)[number]) => number) => levels.reduce((s, l) => s + f(l), 0);
  const words = sum((l) => l.sets.reduce((s, x) => s + (x.count ?? 0), 0));
  const papers = paperGroups.reduce((s, g) => s + g.papers.length, 0);
  const stats: [string, string][] = [
    [words.toLocaleString("en-US"), "words with Khmer"],
    [String(sum((l) => l.topics.length)), "grammar topics"],
    [String(sum((l) => l.passages.length)), "reading passages"],
    [String(papers), "full practice papers"],
  ];
  // Word of the day: an even sample of the course words (the browser picks today's one).
  const all: DailyWord[] = (await Promise.all(levels.map(async (l) => (await getWords(l.info.slug)).map((w, i) => ({
    word: w.word, pos: w.pos, meaning: w.meaning, km: w.km, example: w.example, href: `/${l.info.slug}/vocabulary/${Math.floor(i / SET_SIZE) + 1}`,
  }))))).flat();
  const step = Math.max(1, Math.floor(all.length / 120));
  const daily = all.filter((_, i) => i % step === 0).slice(0, 120);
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
            <p className={styles.place}>Not sure of your level? <Link href="/placement">Take the 15-minute placement test →</Link></p>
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
        <HomeCourse levels={levels}>
          <StudyDesk levels={levels} words={daily} />
        </HomeCourse>
        <h2 id="papers" className={styles.h2}>Practice papers</h2>
        <p className={styles.sub}>The full exam: 100 questions in 90 minutes, with explanations after you submit. Open a folder: the real past papers, or the papers written each year.</p>
        <PaperFolders groups={paperGroups} />
      </main>
    </>
  );
}
