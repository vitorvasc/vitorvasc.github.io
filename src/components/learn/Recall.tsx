import type {ReactNode} from 'react';
import styles from './learn.module.css';

type Props = {
  /** The prompt to answer from memory before opening. */
  prompt: string;
  children: ReactNode;
};

/** A recall prompt: answer it in your head first, then open it to check. */
export default function Recall({prompt, children}: Props) {
  return (
    <details className={styles.recall}>
      <summary>
        <span className={styles.recallTag}>recall</span>
        {prompt}
      </summary>
      <div className={styles.recallBody}>{children}</div>
    </details>
  );
}
