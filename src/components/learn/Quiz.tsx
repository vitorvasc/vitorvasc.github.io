import {useState} from 'react';
import clsx from 'clsx';
import styles from './learn.module.css';

export type QuizQuestion = {
  /** The question text. */
  q: string;
  /** Answer options. Keep them the same length so the wording gives nothing away. */
  options: string[];
  /** Index of the correct option. */
  answer: number;
  /** Shown after any answer: why the correct option is correct. */
  explain: string;
};

type Props = {
  title?: string;
  questions: QuizQuestion[];
};

/**
 * Retrieval-practice quiz. Each question gives feedback on the first click and
 * locks; the score appears once every question is answered.
 */
export default function Quiz({title = 'Check yourself', questions}: Props) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));

  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;

  const pick = (qi: number, oi: number) =>
    setPicked((prev) => (prev[qi] !== null ? prev : prev.map((p, i) => (i === qi ? oi : p))));

  return (
    <section className={styles.box} aria-label={title}>
      <header className={styles.boxHeader}>
        <span>{title}</span>
        <span className={styles.boxMeta}>
          {answered === questions.length
            ? `${correct}/${questions.length} correct`
            : `${answered}/${questions.length} answered`}
        </span>
      </header>
      <ol className={styles.quizList}>
        {questions.map((question, qi) => {
          const choice = picked[qi];
          const done = choice !== null;
          return (
            <li key={qi} className={styles.quizItem}>
              <p className={styles.quizQuestion}>{question.q}</p>
              <div className={styles.quizOptions} role="group" aria-label={`Question ${qi + 1}`}>
                {question.options.map((option, oi) => (
                  <button
                    key={oi}
                    type="button"
                    disabled={done}
                    aria-pressed={choice === oi}
                    onClick={() => pick(qi, oi)}
                    className={clsx(
                      styles.quizOption,
                      done && oi === question.answer && styles.right,
                      done && choice === oi && oi !== question.answer && styles.wrong,
                    )}
                  >
                    <span className={styles.quizKey}>{String.fromCharCode(97 + oi)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {done && (
                <p
                  className={clsx(
                    styles.feedback,
                    choice === question.answer ? styles.feedbackRight : styles.feedbackWrong,
                  )}
                >
                  <strong>{choice === question.answer ? 'Correct. ' : 'Not quite. '}</strong>
                  {question.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {answered > 0 && (
        <button type="button" className={styles.reset} onClick={() => setPicked(questions.map(() => null))}>
          reset
        </button>
      )}
    </section>
  );
}
