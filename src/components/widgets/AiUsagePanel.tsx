import Panel from '@site/src/components/Panel';
import type {AiUsage} from '../../../workers/dashboard-api/src/contract';
import {formatAge, isStale, useWidget} from './useWidget';
import styles from './widgets.module.css';

const TOP_MODELS = 5;

const compact = new Intl.NumberFormat('en', {notation: 'compact', maximumFractionDigits: 1});
const usd = new Intl.NumberFormat('en', {style: 'currency', currency: 'USD', maximumFractionDigits: 0});
const percent = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 0});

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

function Bars({label, rows, total}: {label: string; rows: {name: string; tokens: number}[]; total: number}) {
  return (
    <ul className={styles.bars} aria-label={label}>
      {rows.map(({name, tokens}) => (
        <li key={name}>
          <span title={name}>{name}</span>
          <span
            className={styles.bar}
            style={{'--share': tokens / Math.max(total, 1)} as React.CSSProperties}
            aria-hidden="true"
          />
          <span>{compact.format(tokens)}</span>
        </li>
      ))}
    </ul>
  );
}

function topModels(byModel: AiUsage['byModel']) {
  const rows = byModel.slice(0, TOP_MODELS).map((m) => ({name: m.model, tokens: m.tokens}));
  const rest = byModel.slice(TOP_MODELS).reduce((total, m) => total + m.tokens, 0);
  return rest > 0 ? [...rows, {name: 'other', tokens: rest}] : rows;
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
  const {tokens, cachedTokens, costUsd} = data.totals;
  return (
    <Panel
      title="ai coding usage"
      status={state.source === 'live' && !isStale(generatedAt) ? 'ok' : 'stale'}
      meta={`${data.windowDays}d · ${formatAge(generatedAt)}`}
    >
      <div className={styles.stats}>
        <div>
          <span className={styles.statValue}>{compact.format(tokens)}</span>
          <span className={styles.statLabel}>tokens</span>
        </div>
        <div>
          <span className={styles.statValue}>{percent.format(cachedTokens / Math.max(tokens, 1))}</span>
          <span className={styles.statLabel}>cached</span>
        </div>
        {costUsd !== null && (
          <div>
            <span className={styles.statValue}>{usd.format(costUsd)}</span>
            <span className={styles.statLabel}>claude cost</span>
          </div>
        )}
      </div>
      <Sparkline points={data.daily.map((d) => d.tokens)} />
      <Bars label="Tokens by tool" rows={data.byTool.map((t) => ({name: t.tool, tokens: t.tokens}))} total={tokens} />
      <Bars label="Tokens by model" rows={topModels(data.byModel)} total={tokens} />
    </Panel>
  );
}
