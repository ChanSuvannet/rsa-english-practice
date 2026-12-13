import type { Question } from "@/types/content";
import { Html } from "./Html";
import styles from "./QuestionCard.module.css";

export const LETTERS = "ABCD";

type Props = {
  n: number;
  question: Question;
  chosen?: number;
  /** show right/wrong colours and the explanation */
  reveal: boolean;
  /** buttons cannot be pressed */
  locked: boolean;
  onChoose: (k: number) => void;
};

export function QuestionCard({ n, question, chosen, reveal, locked, onChoose }: Props) {
  const right = question.answer;
  return (
    <div className={styles.q} id={`q${n}`}>
      <p className={styles.text}>
        <span className={styles.n}>{n}.</span>
        <Html html={question.q} inline />
      </p>
      <div className={styles.opts} role="group" aria-label={`Question ${n}`}>
        {question.options.map((o, k) => {
          const cls = [styles.opt, chosen === k && !reveal ? styles.sel : "", reveal && k === right ? styles.right : "", reveal && chosen === k && k !== right ? styles.bad : ""].join(" ");
          return (
            <button key={k} type="button" className={cls} disabled={locked} aria-pressed={chosen === k} aria-label={`${LETTERS[k]}: ${o}`} onClick={() => onChoose(k)}>
              <span className={styles.bub} aria-hidden="true">{LETTERS[k]}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {reveal && (
        <div className={styles.fb}>
          {chosen === right ? <span className={styles.ok}>Correct!</span> : (
            <span>
              <span className={styles.no}>{chosen === undefined ? "Not answered." : "Not quite."}</span> The answer is{" "}
              <b>{LETTERS[right]} – {question.options[right]}</b>.
            </span>
          )}{" "}
          <Html html={question.why} inline />
        </div>
      )}
    </div>
  );
}
