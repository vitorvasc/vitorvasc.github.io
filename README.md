# vasconcellos.dev

Source for [vasconcellos.dev](https://vasconcellos.dev), built with [Docusaurus](https://docusaurus.io/) and deployed to GitHub Pages.

## Layout

| Path | What it is |
|---|---|
| `blog/` | Dated posts, one folder per post (`YYYY-MM-DD-slug/index.md` plus images). `draft: true` hides a post from production builds. |
| `docs/` | Notes, served at `/notes`. Folders are sidebar categories (`_category_.json`). |
| `src/pages/` | Home dashboard, Talks and About. |
| `workers/dashboard-api/` | Cloudflare Worker that collects the widget data every hour and serves it at `/api/v1/`. See its [README](workers/dashboard-api/README.md). |
| `src/components/widgets/` | Dashboard widgets. `useWidget(name)` loads `/api/v1/<name>.json` from the dashboard-api Worker, then `/data/<name>.fallback.json`. |
| `scripts/sync-talks.mjs` | Clones [vitorvasc/talks](https://github.com/vitorvasc/talks) before `start` and `build` and writes `src/data/talks.json`. Falls back to `src/data/talks.fallback.json` offline. |
| `plugins/recent-content/` | Exposes the latest posts and notes to the home page. |
| `plugins/legacy-redirects/` | Writes redirect pages for the old Jekyll URLs after the build. |

## Development

Uses pnpm, pinned in `package.json`. Run `corepack enable` once so `pnpm` resolves to that version.

```sh
pnpm install
pnpm check          # everything CI runs: lint, format check, tests, build, typecheck
pnpm start          # dev server; placeholders on the About page are visible here only
pnpm test           # talks parser and image budget tests
pnpm lint           # ESLint
pnpm format:check   # Prettier (pnpm format to fix)
pnpm typecheck
pnpm build          # fails on broken links
pnpm serve          # serve the production build
```

## Deployment

`.github/workflows/deploy.yml` builds every pull request and deploys `main` to GitHub Pages. It also runs daily to pick up new talks. The custom domain is set in the repository's Pages settings. The Cloudflare Web Analytics beacon is added only when the `CF_WEB_ANALYTICS_TOKEN` repository variable is set.

## License

Content is licensed under CC BY-SA 4.0; code under the MIT license (`LICENSE.txt`).
