import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {formatTalkDate, talks, type Talk} from '@site/src/data/talks';
import styles from './talks.module.css';

function TalkItem({talk}: {talk: Talk}) {
  const coSpeakers = talk.speakers.filter((s) => s !== 'Vitor Vasconcellos');
  return (
    <article className={styles.talk} id={talk.id}>
      <div className={styles.meta}>
        <time dateTime={talk.date}>{formatTalkDate(talk.date)}</time>
        {talk.language && <span>{talk.language}</span>}
      </div>
      <Heading as="h2" className={styles.title}>
        {talk.title}
      </Heading>
      <p className={styles.event}>
        {talk.eventUrl ? <Link href={talk.eventUrl}>{talk.event}</Link> : talk.event}
        {coSpeakers.length > 0 && <> · with {coSpeakers.join(', ')}</>}
      </p>
      {talk.abstract && (
        <details className={styles.abstract}>
          <summary>abstract</summary>
          <p>{talk.abstract}</p>
        </details>
      )}
      <ul className={styles.resources}>
        {talk.slidesUrl && (
          <li>
            <Link href={talk.slidesUrl}>slides (pdf)</Link>
          </li>
        )}
        {talk.videoUrl && (
          <li>
            <Link href={talk.videoUrl}>recording</Link>
          </li>
        )}
        <li>
          <Link href={talk.sourceUrl}>source</Link>
        </li>
      </ul>
    </article>
  );
}

export default function Talks(): ReactNode {
  return (
    <Layout
      title="Talks"
      description="Talks by Vitor Vasconcellos at conferences, meetups and community events, with slides and recordings."
    >
      <main className={styles.main}>
        <Heading as="h1">Talks</Heading>
        <p className={styles.lead}>
          Talks I&apos;ve given at conferences, meetups and community events. Slides and recordings live in{' '}
          <Link href="https://github.com/vitorvasc/talks">vitorvasc/talks</Link>.
        </p>
        {talks.map((talk) => (
          <TalkItem key={talk.id} talk={talk} />
        ))}
      </main>
    </Layout>
  );
}
