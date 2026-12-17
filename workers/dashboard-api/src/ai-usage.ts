import type {AiUsage} from './contract.ts';
import {queryDaily, type DailyPoint, type DatadogKeys} from './datadog.ts';

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 30;
// First run: read as far back as the telemetry goes.
const BACKFILL_DAYS = 90;
// Later runs re-read the last stored days, because exporters can deliver late.
const OVERLAP_DAYS = 3;

const CLAUDE = 'Claude Code';
const CODEX = 'Codex';

// Codex token types overlap (total = input + output, and input includes
// cached_input), so its total comes from token_type:total alone. Claude types
// do not overlap. Codex reports no cost.
//
// The metrics carry email and session tags. Group by model only.
export const QUERIES = {
  claudeTokens: 'sum:claude_code.token.usage{*} by {model}.as_count().rollup(sum, 86400)',
  claudeCached: 'sum:claude_code.token.usage{type:cacheread} by {model}.as_count().rollup(sum, 86400)',
  claudeCost: 'sum:claude_code.cost.usage{*} by {model}.as_count().rollup(sum, 86400)',
  codexTokens: 'sum:codex.turn.token_usage{token_type:total} by {model}.as_count().rollup(sum, 86400)',
  codexCached: 'sum:codex.turn.token_usage{token_type:cached_input} by {model}.as_count().rollup(sum, 86400)',
};

const FIELDS: Record<string, {tool: string; field: 'tokens' | 'cachedTokens' | 'costUsd'}> = {
  claudeTokens: {tool: CLAUDE, field: 'tokens'},
  claudeCached: {tool: CLAUDE, field: 'cachedTokens'},
  claudeCost: {tool: CLAUDE, field: 'costUsd'},
  codexTokens: {tool: CODEX, field: 'tokens'},
  codexCached: {tool: CODEX, field: 'cachedTokens'},
};

type Usage = {tool: string; model: string; tokens: number; cachedTokens: number; costUsd: number | null};

/** Every collected day, kept for good so it outlives Datadog's retention. */
export type History = {
  /** Last complete day a run covered, with or without usage. */
  through: string;
  days: Record<string, Usage[]>;
};

const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const sum = <T>(items: T[], pick: (item: T) => number) => items.reduce((total, item) => total + pick(item), 0);

export function toDays(points: DailyPoint[]): History['days'] {
  const days: Record<string, Map<string, Usage>> = {};
  for (const {query, group, date, value} of points) {
    const {tool, field} = FIELDS[query];
    const model = group ?? 'unknown';
    const day = (days[date] ??= new Map());
    const key = `${tool}/${model}`;
    const usage = day.get(key) ?? {tool, model, tokens: 0, cachedTokens: 0, costUsd: tool === CLAUDE ? 0 : null};
    usage[field] = (usage[field] ?? 0) + value;
    day.set(key, usage);
  }
  return Object.fromEntries(Object.entries(days).map(([date, usages]) => [date, [...usages.values()]]));
}

/**
 * Merges newly read days, model by model. Usage of a finished day can only
 * grow, so a smaller or missing number means an incomplete answer and the
 * stored one stays.
 */
export function mergeDays(stored: History['days'], read: History['days']): History['days'] {
  const merged = {...stored};
  for (const [date, usages] of Object.entries(read)) {
    const day = new Map((stored[date] ?? []).map((u) => [`${u.tool}/${u.model}`, u]));
    for (const usage of usages) {
      const key = `${usage.tool}/${usage.model}`;
      if (usage.tokens >= (day.get(key)?.tokens ?? 0)) day.set(key, usage);
    }
    merged[date] = [...day.values()];
  }
  return merged;
}

export function summarize(days: History['days'], today: Date): AiUsage {
  const end = Date.parse(toDate(today.getTime()));
  const dates = Array.from({length: WINDOW_DAYS}, (_, i) => toDate(end - (WINDOW_DAYS - i) * DAY_MS));
  const usages = dates.flatMap((date) => days[date] ?? []);

  const total = (items: Usage[]) => {
    const priced = items.filter((u) => u.costUsd !== null);
    return {
      tokens: Math.round(sum(items, (u) => u.tokens)),
      cachedTokens: Math.round(sum(items, (u) => u.cachedTokens)),
      costUsd: priced.length ? Math.round(sum(priced, (u) => u.costUsd ?? 0) * 100) / 100 : null,
    };
  };
  const byTokens = (a: {tokens: number}, b: {tokens: number}) => b.tokens - a.tokens;

  return {
    windowDays: WINDOW_DAYS,
    totals: total(usages),
    byTool: [...Map.groupBy(usages, (u) => u.tool)]
      .map(([tool, items]) => ({tool, ...total(items)}))
      .filter((t) => t.tokens > 0)
      .sort(byTokens),
    byModel: [...Map.groupBy(usages, (u) => `${u.tool}/${u.model}`).values()]
      .map((items) => ({model: items[0].model, tool: items[0].tool, tokens: total(items).tokens}))
      .filter((m) => m.tokens > 0)
      .sort(byTokens),
    daily: dates.map((date) => ({date, tokens: total(days[date] ?? []).tokens})),
  };
}

export async function collectAiUsage(
  stored: History | null,
  now: Date,
  keys: DatadogKeys,
  fetcher?: typeof fetch,
): Promise<{history: History; data: AiUsage}> {
  // Today is still running, so it is left out until it is complete.
  const today = Date.parse(toDate(now.getTime()));
  const from = stored ? Date.parse(stored.through) - (OVERLAP_DAYS - 1) * DAY_MS : today - BACKFILL_DAYS * DAY_MS;

  const points = await queryDaily(QUERIES, new Date(from), new Date(today), keys, fetcher);
  if (!stored && points.length === 0) throw new Error('Datadog returned no usage for the first run');

  const history = {through: toDate(today - DAY_MS), days: mergeDays(stored?.days ?? {}, toDays(points))};
  return {history, data: summarize(history.days, now)};
}
