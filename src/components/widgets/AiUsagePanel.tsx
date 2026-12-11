import Panel from '@site/src/components/Panel';
import {formatAge, useWidget} from './useWidget';
import styles from './widgets.module.css';

// Snapshot shape produced by the dashboard-api `ai-usage` collector.
// Aggregates only: no sessions, repositories or prompts.
export type AiUsage = {
  windowDays: number;
  totals: {tokens: number; costUsd: number | null};
  byTool: {tool: string; tokens: number; costUsd: number | null}[];
  byModel: {model: string; tokens: number}[];
  daily: {date: string; tokens: number}[];
};

const compact = new Intl.NumberFormat('en', {notation: 'compact', maximumFractionDigits: 1});
const usd = new Intl.NumberFormat('en', {style: 'currency', currency: 'USD', maximumFractionDigits: 0});

function Sparkline({points}: {points: number[]}) {
  if (points.length < 2) return null;
  const max = Math.max(...points, 1);
  const step = 100 / (points.length - 1);
  const d = points
    .map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(2)},${(30 - (v / max) * 28).toFixed(2)}`)
    .join(' ');
  return (
    <svg
      className={styles.sparkline}
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      role="img"
      aria-label="Daily tokens"
    >
      <path d={d} />
    </svg>
  );
}

export default function AiUsagePanel() {
  const state = useWidget<AiUsage>('ai-usage');

  if (state.status !== 'ready') {
    return (
      <Panel title="ai coding usage" status={state.status === 'loading' ? 'idle' : 'pending'} meta="dashboard-api">
        <p className={styles.empty}>
          {state.status === 'loading' ? 'loading…' : 'awaiting first snapshot from the collector.'}
        </p>
        <p className={styles.hint}>Claude Code + Codex tokens, by tool and model, last 30 days.</p>
      </Panel>
    );
  }

  const {data, generatedAt} = state.snapshot;
  return (
    <Panel
      title="ai coding usage"
      status={state.source === 'live' ? 'ok' : 'stale'}
      meta={`${data.windowDays}d · ${formatAge(generatedAt)}`}
    >
      <div className={styles.stats}>
        <div>
          <span className={styles.statValue}>{compact.format(data.totals.tokens)}</span>
          <span className={styles.statLabel}>tokens</span>
        </div>
        {data.totals.costUsd !== null && (
          <div>
            <span className={styles.statValue}>{usd.format(data.totals.costUsd)}</span>
            <span className={styles.statLabel}>claude cost</span>
          </div>
        )}
      </div>
      <Sparkline points={data.daily.map((d) => d.tokens)} />
      <ul className={styles.bars}>
        {data.byTool.map((t) => (
          <li key={t.tool}>
            <span>{t.tool}</span>
            <span
              className={styles.bar}
              style={{'--share': t.tokens / Math.max(data.totals.tokens, 1)} as React.CSSProperties}
            />
            <span>{compact.format(t.tokens)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
