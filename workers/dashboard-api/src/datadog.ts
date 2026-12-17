const ENDPOINT = 'https://api.us5.datadoghq.com/api/v2/query/timeseries';
const DAY_MS = 86_400_000;

export type DatadogKeys = {DD_API_KEY: string; DD_APP_KEY: string};

/** One day of one series. `group` is the value of the `by` tag, if any. */
export type DailyPoint = {query: string; group: string | null; date: string; value: number};

type TimeseriesResponse = {
  errors?: unknown;
  data?: {
    attributes?: {
      times?: number[];
      series?: {query_index?: number; group_tags?: string[]}[];
      values?: (number | null)[][];
    };
  };
};

/**
 * Flattens a timeseries response. Datadog leaves out days without data, so
 * each value is matched to its own timestamp and never to its position.
 */
export function parseDaily(body: TimeseriesResponse, names: string[]): DailyPoint[] {
  if (body.errors) throw new Error(`Datadog query failed: ${JSON.stringify(body.errors)}`);
  const {times, series, values} = body.data?.attributes ?? {};
  if (!times || !series || !values) throw new Error('Datadog response has no timeseries');

  return series.flatMap(({query_index: queryIndex = 0, group_tags: tags}, i) => {
    const query = names[queryIndex];
    const group = tags?.[0]?.replace(/^[^:]*:/, '') ?? null;
    return times.flatMap((time, j) => {
      const value = values[i]?.[j];
      if (value === null || value === undefined) return [];
      return [{query, group, date: new Date(time).toISOString().slice(0, 10), value}];
    });
  });
}

/** Runs named metric queries with one-day buckets, from `from` up to but excluding `to`. */
export async function queryDaily(
  queries: Record<string, string>,
  from: Date,
  to: Date,
  keys: DatadogKeys,
  fetcher: typeof fetch = fetch,
): Promise<DailyPoint[]> {
  const names = Object.keys(queries);
  const response = await fetcher(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'dd-api-key': keys.DD_API_KEY,
      'dd-application-key': keys.DD_APP_KEY,
    },
    body: JSON.stringify({
      data: {
        type: 'timeseries_request',
        attributes: {
          from: from.getTime(),
          to: to.getTime(),
          interval: DAY_MS,
          queries: names.map((name) => ({data_source: 'metrics', name, query: queries[name]})),
          formulas: names.map((name) => ({formula: name})),
        },
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Datadog answered ${response.status}`);
  return parseDaily((await response.json()) as TimeseriesResponse, names);
}
