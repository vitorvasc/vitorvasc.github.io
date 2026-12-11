import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {extname, join, relative} from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const MAX_BYTES = 400 * 1024;
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIRS = ['blog', 'docs', 'static/img'];

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())) yield path;
  }
}

test('images stay within the 400 KB budget', () => {
  const oversized = DIRS.flatMap((dir) => [...walk(join(ROOT, dir))])
    .map((path) => ({path, size: statSync(path).size}))
    .filter(({size}) => size > MAX_BYTES)
    .map(({path, size}) => `${relative(ROOT, path)} (${Math.round(size / 1024)} KB)`);
  assert.deepEqual(oversized, [], `Images over ${MAX_BYTES / 1024} KB:\n${oversized.join('\n')}`);
});
