import Link from "next/link";
import { getLevels, getScholarshipYears, getTestSets, getTopics, getWords, SET_SIZE } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { getPaperGroups } from "@/lib/papers";
import { HomeCourse } from "./_components/HomeCourse";
import { PaperFolders } from "./_components/PapersGrid";
import { ScholarshipFolders } from "./_components/ScholarshipCards";
import { StudyDesk, type DailyWord } from "./_components/StudyDesk";
import { TryQuestion, type SampleQuestion } from "./_components/TryQuestion";
import { WordRibbon, type RibbonWord } from "./_components/WordRibbon";
import { Icon, type IconName } from "@/components/Icon";
import { Leaderboard } from "@/components/Leaderboard";
import styles from "./page.module.css";

export default async function Home() {
  const levels = await Promise.all((await getLevels()).map(levelSummary));
  const scholarshipYears = (await getScholarshipYears()).map((y) => ({ year: y.year, tests: y.tests.map((t) => ({ id: t.id, title: t.title, year: t.year })) }));
  const testLevels = await Promise.all(levels.map(async (l) => {
    const sets = await getTestSets(l.info.slug);
    return { slug: l.info.slug, id: l.info.id, name: l.info.name, sets: sets.length, words: sets.reduce((n, s) => n + s.words.length, 0) };
  }));
  const paperGroups = getPaperGroups();
  const sum = (f: (l: (typeof levels)[number]) => number) => levels.reduce((s, l) => s + f(l), 0);
  const words = sum((l) => l.sets.reduce((s, x) => s + (x.count ?? 0), 0));
  const papers = paperGroups.reduce((s, g) => s + g.papers.length, 0);
  const stats: [string, string, IconName][] = [
    [words.toLocaleString("en-US"), "words with Khmer", "words"],
    [String(sum((l) => l.topics.length)), "grammar topics", "grammar"],
    [String(sum((l) => l.passages.length)), "reading passages", "reading"],
    [String(papers), "full practice papers", "exam"],
  ];
  // Word of the day: an even sample of the course words (the browser picks today's one).
  const all: DailyWord[] = (await Promise.all(levels.map(async (l) => (await getWords(l.info.slug)).map((w, i) => ({
    word: w.word, pos: w.pos, meaning: w.meaning, km: w.km, example: w.example, href: `/${l.info.slug}/vocabulary/${Math.floor(i / SET_SIZE) + 1}`,
  }))))).flat();
  const step = Math.max(1, Math.floor(all.length / 120));
  const daily = all.filter((_, i) => i % step === 0).slice(0, 120);
  // Hero: real B1 grammar questions to try (the first question of short topics).
  const plain = (h: string) => h.replace(/<[^>]+>/g, "");
  const samples: SampleQuestion[] = (await getTopics("b1"))
    .map((t) => ({ t, q: t.questions[0] }))
    .filter(({ q }) => q && plain(q.q).length <= 80 && plain(q.why).length <= 190)
    .slice(0, 8)
    .map(({ t, q }) => ({ q: q.q, options: [...q.options], answer: q.answer, why: q.why, topic: t.title, href: `/b1/grammar/${t.id}` }));
  // The word ribbon: words from every level, mixed.
  const byLevel = await Promise.all(levels.map(async (l) => (await getWords(l.info.slug)).filter((_, i) => i % 37 === 5).slice(0, 10).map((w) => ({ word: w.word, km: w.km.split(/[;,/]/)[0].trim(), level: l.info.id }))));
  const ribbon: RibbonWord[] = byLevel[0]?.flatMap((_, i) => byLevel.map((ws) => ws[i]).filter(Boolean)) ?? [];
  return (
    <>
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroIn}`}>
          <div className={styles.heroText}>
            <span className={styles.kicker}><Icon name="star" size={14} /> Free · Open source · For RSA candidates</span>
            <h1>
              Pass the RSA English exam, <span className={styles.hl}>one small step</span> at a time.
            </h1>
            <p>Short lessons in words, grammar and reading – from B1 to C2 – with Khmer help, instant feedback and full practice papers.</p>
            <p lang="km" className={styles.km}>ត្រៀមប្រឡងចូលសាលាភូមិន្ទរដ្ឋបាល ជាមួយមេរៀនខ្លីៗ និងវិញ្ញាសាគំរូ ដោយឥតគិតថ្លៃ។</p>
            <div className={styles.ctas}>
              <Link className={styles.cta} href="/b1">Start B1 →</Link>
              <a className={styles.ctaGhost} href="#papers">Take a practice paper</a>
            </div>
            <p className={styles.place}><Icon name="compass" size={18} className="ico" /> Not sure of your level? <Link href="/placement">Take the 15-minute placement test →</Link></p>
            <ul className={styles.stats}>
              {stats.map(([n, l, i]) => <li key={l}><span className={styles.statIco}><Icon name={i} size={18} /></span><span><b>{n}</b>{l}</span></li>)}
            </ul>
          </div>
          <div className={styles.tryCol}>
            <TryQuestion questions={samples} />
          </div>
        </div>
      </section>
      <WordRibbon words={ribbon} />
      <main className="wrap">
        <HomeCourse levels={levels}>
          <StudyDesk levels={levels} words={daily} />
        </HomeCourse>
        <p className="eyebrow">03 · Practise the full exam</p>
        <h2 id="papers" className={styles.h2}>Practice papers</h2>
        <p className={styles.sub}>The full exam: 100 questions in 90 minutes, with explanations after you submit. Open a folder: the real past papers, or the papers written each year.</p>
        <PaperFolders groups={paperGroups} />

        <p className="eyebrow">04 · Prepare for a scholarship</p>
        <h2 id="scholarship" className={styles.h2}>Scholarship tests</h2>
        <p className={styles.sub}>Hard 50-question tests for scholarship English: 15 grammar (B1 to C1), 15 vocabulary and 2 academic passages with 10 questions each. Every option looks possible – explanations after you submit. Open a year folder: new tests are added each year.</p>
        <ScholarshipFolders years={scholarshipYears} />

        <p className="eyebrow">05 · Prepare for TOEFL &amp; IELTS</p>
        <h2 id="toefl-ielts" className={styles.h2}>TOEFL &amp; IELTS words</h2>
        <p className={styles.sub}>Extra word sets for international exams, at every level: lecture and reading topics, essay language and graph language – with Khmer, useful phrases and a quiz.</p>
        <ul className={styles.tests}>
          {testLevels.map((t) => (
            <li key={t.slug}>
              <Link href={`/toefl-ielts#${t.slug}`} className={`lv-${t.slug} ${styles.test} lift`}>
                <span className={styles.testBadge}>{t.id}</span>
                <span className={styles.testTxt}><b>{t.name}</b><small>{t.words ? `${t.words} words · ${t.sets} sets` : "being written"}</small></span>
                <Icon name="words" size={18} />
              </Link>
            </li>
          ))}
        </ul>

        <p className="eyebrow">06 · Learn together</p>
        <h2 id="leaders" className={styles.h2}>Top learners</h2>
        <p className={styles.sub}>The three best in each list: most XP, best exam score and highest certificate. <Link href="/leaders">See the full Top 10 →</Link></p>
        <Leaderboard limit={3} />
      </main>
    </>
  );
}
