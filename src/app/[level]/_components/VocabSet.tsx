"use client";
import { useEffect, useState } from "react";
import type { Question, Word } from "@/types/content";
import type { ProgressStore } from "@/lib/progress/store";
import { useStore } from "@/lib/progress/useStore";
import { vocabKey, type UnitRecord } from "@/lib/progress/keys";
import { VOCAB_PASS } from "@/lib/progress/course";
import { WordCard } from "@/components/WordCard";
import { PracticeList } from "@/components/PracticeList";
import styles from "./unit.module.css";

type Props = { slug: string; n: number; words: Word[]; quiz: Question[]; nextHref?: string; nextLabel?: string; store?: ProgressStore };

export function VocabSet({ slug, n, words, quiz, nextHref, nextLabel, store: injected }: Props) {
  const store = useStore(injected);
  const key = vocabKey(slug, n);
  const [known, setKnown] = useState<string[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved ticks once the store exists
    if (store) setKnown(store.get<UnitRecord>(key)?.known ?? []);
  }, [store, key]);
  const toggle = (w: string) => {
    const next = known.includes(w) ? known.filter((x) => x !== w) : [...known, w];
    setKnown(next);
    store?.set(key, { ...(store.get<UnitRecord>(key) ?? {}), known: next });
  };
  return (
    <>
      <section className={styles.section}>
        <h2><span className={styles.num}>1</span>Learn the words</h2>
        <p className="muted">Read each word, its meaning, the Khmer and the example. Tick “I know this” when you are sure. {known.length} / {words.length} ticked.</p>
        <div className={styles.words}>
          {words.map((w) => <WordCard key={w.word} word={w} known={known.includes(w.word)} onToggle={() => toggle(w.word)} />)}
        </div>
      </section>
      <section className={styles.section}>
        <h2><span className={styles.num}>2</span>Quiz</h2>
        <p className="muted">10 questions. Score {VOCAB_PASS}/10 or more to finish this set.</p>
        {store && <PracticeList questions={quiz} storageKey={key} passScore={VOCAB_PASS} nextHref={nextHref} nextLabel={nextLabel} backHref={`/${slug}`} store={store} />}
      </section>
    </>
  );
}
