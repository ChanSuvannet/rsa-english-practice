import type { Word } from "@/types/content";
import styles from "./WordCard.module.css";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The example sentence with the word highlighted. */
function Example({ text, word }: { text: string; word: string }) {
  const parts = text.split(new RegExp(`(${escapeRe(word)})`, "i"));
  return <>{parts.map((p, i) => (p.toLowerCase() === word.toLowerCase() ? <mark key={i}>{p}</mark> : p))}</>;
}

export function WordCard({ word, known, onToggle }: { word: Word; known: boolean; onToggle: () => void }) {
  return (
    <div className={`${styles.card} ${known ? styles.known : ""}`}>
      <div className={styles.head}>
        <b className={styles.word}>{word.word}</b>
        <span className={styles.pos}>{word.pos}</span>
        <label className={styles.tick}>
          <input type="checkbox" checked={known} onChange={onToggle} /> I know this
        </label>
      </div>
      <p className={styles.meaning}>{word.meaning}</p>
      <p className={styles.km} lang="km">{word.km}</p>
      <p className={styles.ex}><Example text={word.example} word={word.word} /></p>
    </div>
  );
}
