import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {collectAiUsage, mergeDays, summarize, toDays} from '../src/ai-usage.ts';

const keys = {DD_API_KEY: 'api', DD_APP_KEY: 'app'};
const now = new Date('2026-12-17T09:17:00Z');
const day = (date) => Date.parse(`${date}T00:00:00Z`);

// Query order in a request: claudeTokens, claudeCached, claudeCost, codexTokens, codexCached.
const body = (times, series) => ({
  data: {
    attributes: {
      times: times.map(day),
      series: series.map(([query_index, model]) => ({query_index, group_tags: [`model:${model}`]})),
      values: series.map(([, , values]) => values),
    },
  },
});

function fakeDatadog(response, status = 200) {
  const requests = [];
  const fetcher = async (url, init) => {
    requests.push({url, headers: init.headers, ...JSON.parse(init.body).data.attributes});
    return Response.json(response, {status});
  };
  return {requests, fetcher};
}

const usage = (model, tokens, tool = 'Claude Code') => ({tool, model, tokens, cachedTokens: 0, costUsd: 0});

test('a first run backfills, fills missing days with zero and adds up per tool and model', async () => {
  const {requests, fetcher} = fakeDatadog(
    body(
      ['2026-11-01', '2026-12-10', '2026-12-16'],
      [
        [0, 'claude-opus-5-5', [999, 1000, 500]],
        [1, 'claude-opus-5-5', [900, 900, 400]],
        [2, 'claude-opus-5-5', [9, 1.234, 2]],
        [0, 'claude-haiku-5-5', [null, 10, null]],
        [3, 'gpt-6.2-sol', [null, null, 200]],
        [4, 'gpt-6.2-sol', [null, null, 150]],
      ],
    ),
  );
  const {history, data} = await collectAiUsage(null, now, keys, fetcher);

  assert.equal(requests[0].to, day('2026-12-17'), 'today is not complete and must be left out');
  assert.equal(requests[0].from, day('2026-09-18'));
  assert.equal(history.through, '2026-12-16');
  assert.ok(history.days['2026-11-01'], 'days outside the window stay in the history');

  assert.deepEqual(data.totals, {tokens: 1710, cachedTokens: 1450, costUsd: 3.23});
  assert.deepEqual(data.byTool, [
    {tool: 'Claude Code', tokens: 1510, cachedTokens: 1300, costUsd: 3.23},
    {tool: 'Codex', tokens: 200, cachedTokens: 150, costUsd: null},
  ]);
  assert.deepEqual(
    data.byModel.map((m) => [m.model, m.tokens]),
    [
      ['claude-opus-5-5', 1500],
      ['gpt-6.2-sol', 200],
      ['claude-haiku-5-5', 10],
    ],
  );
  assert.equal(data.daily.length, 30);
  assert.deepEqual(data.daily[0], {date: '2026-11-17', tokens: 0});
  assert.deepEqual(data.daily.at(-1), {date: '2026-12-16', tokens: 700});
  assert.deepEqual(
    data.daily.filter((d) => d.tokens > 0).map((d) => d.date),
    ['2026-12-10', '2026-12-16'],
  );
});

test('Codex totals come from token_type:total and queries group by model only', async () => {
  const {requests, fetcher} = fakeDatadog(body(['2026-12-16'], [[0, 'm', [1]]]));
  await collectAiUsage(null, now, keys, fetcher);
  const queries = Object.fromEntries(requests[0].queries.map((q) => [q.name, q.query]));
  assert.match(queries.codexTokens, /\{token_type:total\}/);
  for (const query of Object.values(queries)) {
    assert.ok(query.includes('.as_count()'), `${query} must sum, not average`);
    assert.deepEqual(query.match(/by \{(.*?)\}/)?.[1] ?? 'model', 'model');
  }
});

test('a later run re-reads the last stored days, also after an outage', async () => {
  const {requests, fetcher} = fakeDatadog(body([], []));
  const stored = {through: '2026-12-10', days: {'2026-12-10': [usage('a', 5)]}};
  const {history, data} = await collectAiUsage(stored, now, keys, fetcher);
  assert.equal(requests[0].from, day('2026-12-08'));
  assert.equal(history.through, '2026-12-16');
  assert.equal(data.totals.tokens, 5, 'an empty answer keeps the stored days');
});

test('an incomplete answer never replaces larger stored usage', () => {
  const stored = {'2026-12-16': [usage('a', 100), usage('b', 50)]};
  const merged = mergeDays(stored, {'2026-12-16': [usage('a', 120), usage('b', 10), usage('c', 1)]});
  assert.deepEqual(merged['2026-12-16'], [usage('a', 120), usage('b', 50), usage('c', 1)]);
  assert.equal(stored['2026-12-16'].length, 2);
});

test('Datadog failures reject, so the last snapshot is kept', async () => {
  await assert.rejects(collectAiUsage(null, now, keys, fakeDatadog({}, 403).fetcher), /403/);
  await assert.rejects(collectAiUsage(null, now, keys, fakeDatadog({errors: 'bad query'}).fetcher), /bad query/);
  await assert.rejects(collectAiUsage(null, now, keys, fakeDatadog(body([], [])).fetcher), /no usage/);
});

test('cost is null when only Codex was used', () => {
  const days = toDays([{query: 'codexTokens', group: 'gpt-6.2-sol', date: '2026-12-16', value: 7}]);
  assert.deepEqual(summarize(days, now).totals, {tokens: 7, cachedTokens: 0, costUsd: null});
});

test('reads a recorded Datadog response', async () => {
  // Real structure from 2026-12-17 with made-up numbers: series n holds
  // (n + 1) * 1000 plus 10 per time index, and null where Datadog had no data.
  const recorded = JSON.parse(await readFile(new URL('fixtures/datadog-timeseries.json', import.meta.url)));
  const {times, series, values} = recorded.data.attributes;
  const {history, data} = await collectAiUsage(null, now, keys, fakeDatadog(recorded).fetcher);

  assert.deepEqual(Object.keys(history.days).sort(), ['2026-12-10', '2026-12-11', '2026-12-16']);
  assert.equal(times.length, 3);
  const expected = (index) =>
    values
      .filter((_, i) => series[i].query_index === index)
      .flat()
      .reduce((total, value) => total + value, 0);
  assert.equal(data.totals.tokens, expected(0) + expected(3));
  assert.equal(data.totals.cachedTokens, expected(1) + expected(4));
  assert.equal(data.totals.costUsd, expected(2));
});
