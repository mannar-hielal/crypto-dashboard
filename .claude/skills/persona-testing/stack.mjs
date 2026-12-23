/**
 * The local app for persona testing: fake price feed, API with test hooks, and the web app, on their
 * own ports and their own throwaway database. Ctrl+C stops all three.
 * `node .claude/skills/persona-testing/stack.mjs`
 */
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const PORTS = { feed: 4210, api: 3211, web: 5211 };
const secret = randomBytes(24).toString('hex');
const web = `http://localhost:${PORTS.web}`;
const feed = `127.0.0.1:${PORTS.feed}`;

const apiEnv = {
  NODE_ENV: 'development',
  PORT: String(PORTS.api),
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/crypto_dashboard_persona_test',
  REDIS_URL: 'redis://localhost:6379',
  BYBIT_API_KEY: 'persona-unused',
  BYBIT_API_SECRET: 'persona-unused',
  BYBIT_TESTNET: 'false',
  JWT_SECRET: randomBytes(32).toString('hex'),
  ADMIN_EMAIL: 'admin@test.local',
  CLIENT_URL: web,
  CORS_ORIGIN: web,
  LOG_LEVEL: 'warn',
  BYBIT_REST_URL: `http://${feed}`,
  BYBIT_WS_URL: `ws://${feed}`,
  RESEND_API_KEY: '', // 🔐 never send real mail
  ENABLE_TEST_HOOKS: '1',
  TEST_HOOKS_SECRET: secret,
};

const run = (cmd, args, env, cwd = root) =>
  spawn(cmd, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });

const children = [
  run('pnpm', ['--filter', '@crypto-dashboard/server', 'fake-bybit'], {
    FAKE_BYBIT_PORT: String(PORTS.feed),
  }),
  run('node', ['scripts/startServer.mjs'], apiEnv, join(root, 'apps/e2e')),
  run(
    'pnpm',
    [
      '--filter',
      '@crypto-dashboard/client',
      'exec',
      'vite',
      '--port',
      String(PORTS.web),
      '--strictPort',
    ],
    { VITE_API_URL: `http://localhost:${PORTS.api}` }
  ),
];
writeFileSync(
  join(tmpdir(), 'cpt-persona-stack.json'),
  JSON.stringify({ web, api: `http://localhost:${PORTS.api}`, secret }),
  { mode: 0o600 }
);
const stop = () => {
  children.forEach((c) => c.kill('SIGTERM'));
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
