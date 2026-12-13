import { getLevels } from "@/lib/content";
import { levelSummary } from "@/lib/summary";
import { getPaperGroups } from "@/lib/papers";
import { HomeCourse } from "./_components/HomeCourse";
import { PaperFolders } from "./_components/PapersGrid";
import styles from "./page.module.css";

export default async function Home() {
  const levels = await Promise.all((await getLevels()).map(levelSummary));
  const paperGroups = getPaperGroups();
  return (
    <main className="wrap">
      <section className={styles.hero}>
        <h1>Prepare for the RSA entrance exam, step by step.</h1>
        <p>
          A free English course from B1 to C2 and full practice papers for the Royal School of Administration exam – Grammar,
          Vocabulary and Reading, with Khmer explanations.
        </p>
        <p lang="km">ត្រៀមប្រឡងចូលសាលាភូមិន្ទរដ្ឋបាល ជាមួយមេរៀន និងវិញ្ញាសាគំរូ ដោយឥតគិតថ្លៃ។</p>
      </section>
      <HomeCourse levels={levels} />
      <h2 id="papers" className={styles.h2}>Practice papers</h2>
      <p className={styles.sub}>The full exam: 100 questions in 90 minutes, with explanations after you submit. Open a folder: the real past papers, or the papers written each year.</p>
      <PaperFolders groups={paperGroups} />
    </main>
  );
}
