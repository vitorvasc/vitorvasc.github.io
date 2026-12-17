import assert from 'node:assert/strict';
import {afterEach, mock, test} from 'node:test';
import worker from '../src/index.ts';

function fakeEnv(entries = {}) {
  const store = new Map(Object.entries(entries));
  return {
    store,
    DD_API_KEY: 'api',
    DD_APP_KEY: 'app',
    WIDGETS: {
      get: async (key, type) => {
        const value = store.get(key) ?? null;
        return type === 'json' && value ? JSON.parse(value) : value;
      },
      put: async (key, value) => void store.set(key, value),
    },
  };
}

const get = (path, env, init) => worker.fetch(new Request(`https://vasconcellos.dev${path}`, init), env);

afterEach(() => mock.restoreAll());

test('serves a stored snapshot', async () => {
  const response = await get('/api/v1/ai-usage.json', fakeEnv({'snapshot:ai-usage': '{"version":1}'}));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await response.json(), {version: 1});
});

test('answers 404 in JSON for anything that is not a published widget', async () => {
  const env = fakeEnv({'history:ai-usage': '{"days":{}}', 'snapshot:secret': '{}'});
  for (const path of [
    '/api/v1/ai-usage.json',
    '/api/v1/secret.json',
    '/api/v1/constructor.json',
    '/api/v1/history:ai-usage.json',
    '/api/v1/history%3Aai-usage.json',
    '/api/',
  ]) {
    const response = await get(path, env);
    assert.equal(response.status, 404, path);
    assert.deepEqual(await response.json(), {error: 'not found'});
  }
});

test('rejects writes', async () => {
  assert.equal((await get('/api/v1/ai-usage.json', fakeEnv(), {method: 'POST'})).status, 405);
});

test('a cron run stores the snapshot and the history, and a failed run keeps both', async () => {
  const env = fakeEnv();
  const controller = {scheduledTime: Date.parse('2026-12-17T09:17:00Z')};
  mock.method(globalThis, 'fetch', async () =>
    Response.json({
      data: {
        attributes: {
          times: [Date.parse('2026-12-16T00:00:00Z')],
          series: [{query_index: 0, group_tags: ['model:claude-opus-5-5']}],
          values: [[42]],
        },
      },
    }),
  );
  await worker.scheduled(controller, env);
  const snapshot = await (await get('/api/v1/ai-usage.json', env)).json();
  assert.equal(snapshot.version, 1);
  assert.equal(snapshot.generatedAt, '2026-12-17T09:17:00.000Z');
  assert.equal(snapshot.data.totals.tokens, 42);
  assert.ok(env.store.has('history:ai-usage'));

  const before = new Map(env.store);
  mock.method(globalThis, 'fetch', async () => new Response('', {status: 500}));
  mock.method(console, 'error', () => {});
  await assert.rejects(worker.scheduled(controller, env), /500/);
  assert.deepEqual(env.store, before);
});
