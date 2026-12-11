// Builds src/data/talks.json from the public talks repository.
// Falls back to src/data/talks.fallback.json when the clone fails, so an
// offline or rate-limited build still works.

import {execFileSync} from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  copyFileSync,
  statSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseTalk} from './talks-parser.mjs';

const REPO = process.env.TALKS_REPO ?? 'https://github.com/vitorvasc/talks.git';
const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'src/data/talks.json');
const fallback = join(root, 'src/data/talks.fallback.json');

function findReadmes(dir, base) {
  const found = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...findReadmes(path, base));
    else if (name === 'README.md' && dir !== base) found.push(path);
  }
  return found;
}

function sync() {
  const tmp = mkdtempSync(join(tmpdir(), 'talks-'));
  try {
    execFileSync('git', ['clone', '--depth', '1', '--quiet', REPO, tmp], {stdio: 'pipe', timeout: 60_000});
    const talks = findReadmes(tmp, tmp)
      .map((readme) => parseTalk(readFileSync(readme, 'utf8'), relative(tmp, readme).replace(/\/README\.md$/, '')))
      .sort((a, b) => b.date.localeCompare(a.date));
    writeFileSync(out, `${JSON.stringify(talks, null, 2)}\n`);
    console.log(`[sync-talks] wrote ${talks.length} talks to ${relative(root, out)}`);
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

try {
  sync();
} catch (error) {
  console.warn(`[sync-talks] sync failed (${error.message.split('\n')[0]}); using fallback`);
  if (!existsSync(fallback)) throw error;
  copyFileSync(fallback, out);
}
