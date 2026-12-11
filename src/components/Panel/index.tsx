import type {ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';
import Heading from '@theme/Heading';

export type PanelStatus = 'ok' | 'pending' | 'stale' | 'idle';

type Props = {
  title: string;
  status?: PanelStatus;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A dashboard panel: a header bar with a status dot, a title and meta text. */
export default function Panel({title, status = 'ok', meta, className, children}: Props) {
  return (
    <section className={clsx(styles.panel, className)} aria-label={title}>
      <header className={styles.header}>
        <span className={clsx(styles.dot, styles[status])} aria-hidden="true" />
        <Heading as="h2" className={styles.title}>
          {title}
        </Heading>
        {meta && <span className={styles.meta}>{meta}</span>}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
