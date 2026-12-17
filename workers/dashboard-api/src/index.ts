import {collectAiUsage, type History} from './ai-usage.ts';
import type {WidgetSnapshot} from './contract.ts';
import type {DatadogKeys} from './datadog.ts';

export type Env = DatadogKeys & {WIDGETS: KVNamespace};

type Collector = (env: Env, now: Date) => Promise<unknown>;

// One entry per widget. Only these names are served, so the other KV keys,
// such as the history, stay private.
const collectors: Record<string, Collector> = {
  'ai-usage': async (env, now) => {
    const stored = await env.WIDGETS.get<History>('history:ai-usage', 'json');
    const {history, data} = await collectAiUsage(stored, now, env);
    await env.WIDGETS.put('history:ai-usage', JSON.stringify(history));
    return data;
  },
};

const snapshotKey = (name: string) => `snapshot:${name}`;

function json(body: string, status: number, headers: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: {'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', ...headers},
  });
}

const notFound = () => json('{"error":"not found"}', 404, {'cache-control': 'no-store'});

export default {
  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return json('{"error":"method not allowed"}', 405, {allow: 'GET, HEAD'});
    }
    const name = /^\/api\/v1\/([a-z0-9-]+)\.json$/.exec(new URL(request.url).pathname)?.[1];
    if (!name || !Object.hasOwn(collectors, name)) return notFound();

    const snapshot = await env.WIDGETS.get(snapshotKey(name));
    return snapshot ? json(snapshot, 200, {'cache-control': 'public, max-age=300'}) : notFound();
  },

  async scheduled(controller, env) {
    const now = new Date(controller.scheduledTime);
    const runs = await Promise.allSettled(
      Object.entries(collectors).map(async ([name, collect]) => {
        const snapshot: WidgetSnapshot<unknown> = {
          version: 1,
          generatedAt: now.toISOString(),
          data: await collect(env, now),
        };
        await env.WIDGETS.put(snapshotKey(name), JSON.stringify(snapshot));
      }),
    );
    // A failed collector keeps its last snapshot. Throwing marks the cron run
    // as failed in Cloudflare.
    const errors = runs.filter((run) => run.status === 'rejected').map((run) => run.reason);
    for (const error of errors) console.error(error);
    if (errors.length) throw new AggregateError(errors, errors.map(String).join('; '));
  },
} satisfies ExportedHandler<Env>;
