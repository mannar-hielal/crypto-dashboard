/**
 * The web app's redirects (`node --test scripts/`, pnpm test:scripts): a removed page keeps its
 * 301, and there is no catch-all, so an unknown address reaches 404.html. /features became
 * /how-it-works (2026-11-22).
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';

const FILE = fileURLToPath(new URL('../apps/client/public/_redirects', import.meta.url));
// A fixed file in this repository, not user input
// eslint-disable-next-line security/detect-non-literal-fs-filename
const RULES = readFileSync(FILE, 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => l.split(/\s+/));

test('should 301 the removed /features page to /how-it-works', () => {
  assert.deepEqual(
    RULES.find((r) => r[0] === '/features'),
    ['/features', '/how-it-works', '301']
  );
});

test('should rewrite the market addresses to the app, and have no catch-all', () => {
  assert.deepEqual(RULES.at(-1), ['/dashboard/*', '/dashboard', '200']);
  assert.ok(!RULES.some((r) => r[0] === '/*'), 'a catch-all would turn every 404 into a 200');
});
