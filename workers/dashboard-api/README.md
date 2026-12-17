# dashboard-api

Cloudflare Worker behind the home page widgets. Every hour it runs one collector per widget and stores a JSON snapshot in KV. It serves the snapshots at `https://vasconcellos.dev/api/v1/<widget>.json`.

| Widget | Source | Content |
| --- | --- | --- |
| `ai-usage` | Datadog US5 metrics `claude_code.token.usage`, `claude_code.cost.usage`, `codex.turn.token_usage` | Claude Code and Codex tokens over the last 30 complete UTC days: totals, by tool, by model and per day, plus Claude cost |

Snapshots are public. Collectors publish aggregates only: never sessions, accounts, repositories or prompts. The response types are in `src/contract.ts`, which the site imports.

KV also holds `history:ai-usage`, the usage of every collected day. It is never served, and it cannot be rebuilt once Datadog drops the data.

## Add a widget

Add a collector to `collectors` in `src/index.ts`. Its key is the name in the URL.

## Run locally

Put `DD_API_KEY` and `DD_APP_KEY` in `workers/dashboard-api/.dev.vars`, which Git ignores. Then:

```sh
pnpm --filter dashboard-api dev
curl 'http://localhost:8787/__scheduled?cron=17+*+*+*+*'   # run the collectors
curl http://localhost:8787/api/v1/ai-usage.json
```

`pnpm check` at the repository root lints, tests and type-checks the Worker.

## Deployment

`.github/workflows/deploy-dashboard-api.yml` deploys on every push to `main` that changes the Worker. It uses `CLOUDFLARE_API_TOKEN` from the `dashboard-api` environment, which needs Workers Scripts Edit on the account.

Terraform in the private infrastructure repository owns the KV namespace, the `vasconcellos.dev/api/*` route and the Datadog keys, which can only query timeseries. After the keys are issued or rotated, copy them into the Worker:

```sh
ssm() { aws ssm get-parameter --region eu-central-1 --with-decryption --name "/daybreaker/ci/datadog-dashboard-api-$1" --query Parameter.Value --output text; }
jq -n --arg api "$(ssm api-key)" --arg app "$(ssm app-key)" '{DD_API_KEY: $api, DD_APP_KEY: $app}' |
  pnpm --filter dashboard-api exec wrangler secret bulk
```
