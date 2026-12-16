"use client";
// Flashcards for a word set: tap to flip, then "I know it" / "Still learning" (saved in `known`).
import { useEffect, useState } from "react";
import type { Word } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import type { UnitRecord } from "@/lib/progress/keys";
import { WordCard } from "./WordCard";
import styles from "./Flashcards.module.css";

export function Flashcards({ words, storageKey, store: injected }: { words: Word[]; storageKey: string; store?: ProgressStore }) {
  const store = useStore(injected);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [list, setList] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved ticks once the store exists
    if (store) setKnown(store.get<UnitRecord>(storageKey)?.known ?? []);
  }, [store, storageKey]);

  const save = (next: string[]) => {
    setKnown(next);
    store?.set(storageKey, { ...(store.get<UnitRecord>(storageKey) ?? {}), known: next });
  };
  const mark = (isKnown: boolean) => {
    const w = words[i].word;
    save(isKnown ? [...new Set([...known, w])] : known.filter((x) => x !== w));
    setFlipped(false);
    setI((x) => Math.min(x + 1, words.length));
  };
  const finished = i >= words.length;
  const w = words[Math.min(i, words.length - 1)];

  return (
    <div>
      <div className={styles.top}>
        <span className={styles.count}>{finished ? "All cards done" : `Card ${i + 1} of ${words.length}`}</span>
        <span className="muted">{known.length} / {words.length} known</span>
        <button type="button" className={styles.link} onClick={() => setList((x) => !x)}>{list ? "Hide the word list" : "See all words"}</button>
      </div>
      {!list && (finished ? (
        <div className={styles.done}>
          <p><b>You went through all {words.length} words.</b> {known.length} marked as known.</p>
          <button type="button" className="btn" onClick={() => { setI(0); setFlipped(false); }}>Go through the cards again</button>
        </div>
      ) : (
        <>
          <button type="button" className={`${styles.card} ${flipped ? styles.back : ""}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? `Show the word ${w.word}` : `Show meaning of ${w.word}`}>
            {!flipped ? (
              <span className={styles.front}>
                <span className={styles.word}>{w.word}</span>
                <span className={styles.pos}>{w.pos}</span>
                <span className={styles.hint}>Tap to see the meaning ↻</span>
              </span>
            ) : (
              <span className={styles.backIn}>
                <span className={styles.meaning}>{w.meaning}</span>
                <span className={styles.km} lang="km">{w.km}</span>
                {w.collocation && <span className={styles.col}><small>Useful phrases</small>{w.collocation}</span>}
                <span className={styles.ex}>“{w.example}”</span>
              </span>
            )}
          </button>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => mark(false)}>Still learning</button>
            <button type="button" className="btn primary" onClick={() => mark(true)}>I know it</button>
          </div>
        </>
      ))}
      {list && (
        <div className={styles.grid}>
          {words.map((x) => <WordCard key={x.word} word={x} known={known.includes(x.word)} onToggle={() => save(known.includes(x.word) ? known.filter((k) => k !== x.word) : [...known, x.word])} />)}
        </div>
      )}
    </div>
  );
}
