import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {usePluginData} from '@docusaurus/useGlobalData';
import Panel from '@site/src/components/Panel';
import AiUsagePanel from '@site/src/components/widgets/AiUsagePanel';
import {talks} from '@site/src/data/talks';
import styles from './index.module.css';

type RecentContent = {
  posts: {title: string; permalink: string; date: string; readingTime?: number}[];
  notes: {title: string; permalink: string; lastUpdatedAt: number | null}[];
};

const isoDay = (value: string | number) => new Date(value).toISOString().slice(0, 10);

function Intro() {
  return (
    <section className={styles.intro}>
      <img
        className={styles.avatar}
        src="/img/avatar.png"
        alt="Cartoon of Vitor with two dachshunds"
        width={96}
        height={96}
      />
      <div>
        <p className={styles.prompt}>
          <span className={styles.promptUser}>vitor@vasconcellos.dev</span>:~$ whoami
        </p>
        <Heading as="h1" className={styles.name}>
          Vitor Vasconcellos
        </Heading>
        <p className={styles.headline}>
          Software engineer at DoorDash, OpenTelemetry maintainer. I work on observability and open source, and write
          about what I learn along the way.
        </p>
        <p className={styles.location}>Berlin, Germany · from São Paulo, Brazil</p>
      </div>
    </section>
  );
}

function StatusPanel() {
  const rows: [string, ReactNode][] = [
    ['role', 'Software Engineer @ DoorDash'],
    ['otel', <>Communications SIG maintainer · pt-BR localization maintainer</>],
    ['focus', 'observability · SRE · distributed tracing'],
    ['location', 'Berlin, DE'],
  ];
  return (
    <Panel title="status" meta="uptime: since 2018">
      <dl className={styles.kv}>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function RecentPostsPanel({posts}: {posts: RecentContent['posts']}) {
  return (
    <Panel title="recent posts" status={posts.length ? 'ok' : 'idle'} meta={<Link to="/blog">all →</Link>}>
      {posts.length ? (
        <ul className={styles.list}>
          {posts.map((post) => (
            <li key={post.permalink}>
              <time dateTime={post.date}>{isoDay(post.date)}</time>
              <Link to={post.permalink}>{post.title}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>no posts yet.</p>
      )}
    </Panel>
  );
}

function RecentNotesPanel({notes}: {notes: RecentContent['notes']}) {
  return (
    <Panel title="recently updated notes" status={notes.length ? 'ok' : 'idle'} meta={<Link to="/notes">notes →</Link>}>
      {notes.length ? (
        <ul className={styles.list}>
          {notes.map((note) => (
            <li key={note.permalink}>
              <time>{note.lastUpdatedAt ? isoDay(note.lastUpdatedAt) : '—'}</time>
              <Link to={note.permalink}>{note.title}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>
          0 notes indexed. Notes are evergreen reference pages; the first ones are on the way.
        </p>
      )}
    </Panel>
  );
}

function TalksPanel() {
  const latest = talks.slice(0, 3);
  return (
    <Panel title="talks" meta={<Link to="/talks">{talks.length} total →</Link>}>
      <ul className={styles.list}>
        {latest.map((talk) => (
          <li key={talk.id}>
            <time dateTime={talk.date}>{talk.date}</time>
            <span>
              <Link to="/talks">{talk.title}</Link>
              <span className={styles.sub}>{talk.event}</span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ElsewherePanel() {
  const links: [string, string][] = [
    ['github', 'https://github.com/vitorvasc'],
    ['linkedin', 'https://www.linkedin.com/in/vvasconcellos/'],
    ['bluesky', 'https://bsky.app/profile/vasconcellos.dev'],
    ['email', 'mailto:hi@vasconcellos.dev'],
    ['rss', 'pathname:///blog/rss.xml'],
  ];
  return (
    <Panel title="elsewhere" status="idle">
      <ul className={styles.links}>
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default function Home(): ReactNode {
  const {posts, notes} = usePluginData('recent-content') as RecentContent;
  return (
    <Layout description="Vitor Vasconcellos: software engineer, OpenTelemetry maintainer. Blog, notes and talks on observability and open source.">
      <main className={styles.main}>
        <Intro />
        <div className={styles.grid}>
          <StatusPanel />
          <RecentPostsPanel posts={posts} />
          <TalksPanel />
          <AiUsagePanel />
          <RecentNotesPanel notes={notes} />
          <ElsewherePanel />
        </div>
      </main>
    </Layout>
  );
}
