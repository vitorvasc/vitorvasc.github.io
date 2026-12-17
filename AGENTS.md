# Agent notes

Finish every change with `pnpm check`. It runs the same steps as CI, in the same order: lint, format check, tests, build, typecheck. Typecheck comes last because it reads `src/data/talks.json`, which the build generates. When `node_modules` is missing, run `pnpm install --frozen-lockfile` first; T3 Code skips its Setup action for worktrees an agent creates without Full access. When `pnpm` is not on PATH, prefix commands with `corepack`.

## Public and private content

Everything under `docs/`, `blog/` and `static/` ships to the public site. `study/` holds private working notes and is gitignored: read it as source material, and write the published note under `docs/` in your own words.

## Generated files

`scripts/sync-talks.mjs` rewrites `src/data/talks.json` from the vitorvasc/talks repository on every start and build. Change talks in that repository, or in `src/data/talks.fallback.json`, the offline copy.

## Blog posts

- Each post has a cover image in its folder, `cover.jpg`, set as `image: ./cover.jpg` in the front matter.
- Images under `blog/`, `docs/` and `static/img/` stay at or under 400 KB; `scripts/check-images.test.mjs` fails the tests otherwise.
- A post in Portuguese starts its title with `[pt-BR]` and ends its slug and folder name with `-pt`.
