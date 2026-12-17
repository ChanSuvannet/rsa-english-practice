// A slow ribbon of course words with their Khmer meanings under the hero. It pauses on hover and stands
// still for people who turn motion off.
import styles from "./ribbon.module.css";

export type RibbonWord = { word: string; km: string; level: string };

export function WordRibbon({ words }: { words: RibbonWord[] }) {
  if (!words.length) return null;
  const items = (hidden: boolean) =>
    words.map((w, i) => (
      <li key={`${hidden ? "b" : "a"}${i}`} aria-hidden={hidden || undefined} className={`lv-${w.level.toLowerCase()}`}>
        <span className={styles.lv}>{w.level}</span>
        <b>{w.word}</b>
        <span lang="km" className={styles.km}>{w.km}</span>
      </li>
    ));
  return (
    <div className={styles.ribbon} aria-label="Some of the course words, with Khmer">
      <ul className={styles.track}>{items(false)}{items(true)}</ul>
    </div>
  );
}
