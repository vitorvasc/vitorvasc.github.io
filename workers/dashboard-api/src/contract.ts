// Shared with the site: the widgets import these types.

/** Every widget is served as /api/v1/<name>.json in this envelope. */
export type WidgetSnapshot<T> = {
  version: number;
  generatedAt: string;
  data: T;
};

/**
 * Coding agent usage over the last `windowDays` complete UTC days.
 * Aggregates only: no sessions, repositories or prompts.
 *
 * `tokens` counts everything the model processed, cache reads included;
 * `cachedTokens` is the part of it that was read from the prompt cache.
 */
export type AiUsage = {
  windowDays: number;
  totals: {tokens: number; cachedTokens: number; costUsd: number | null};
  byTool: {tool: string; tokens: number; cachedTokens: number; costUsd: number | null}[];
  byModel: {model: string; tool: string; tokens: number}[];
  daily: {date: string; tokens: number}[];
};
