/**
 * A persona's eyes and hands: one browser that can only be looked at, tapped and typed into.
 * Local app only: every other host is blocked.
 *
 *   node browser.mjs open <name> phone|desktop   (keeps running; start it in the background)
 *   node browser.mjs <name> look | tap X Y | type "text" | key Enter | scroll DY | drag X1 Y1 X2 Y2 | back | close
 *   node browser.mjs account                     (a new verified throwaway account)
 *
 * Every action answers with the path of a screenshot taken after it.
 */
/* global fetch, AbortSignal */
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const stack = JSON.parse(readFileSync(join(tmpdir(), 'cpt-persona-stack.json'), 'utf8'));
const dir = join(tmpdir(), 'cpt-personas');
mkdirSync(dir, { recursive: true, mode: 0o700 });
// A Unix socket, not a port: no web page or other machine can drive the browser
const sock = (name) => join(dir, `${name.replace(/[^a-z0-9-]/gi, '')}.sock`);
const [first, ...rest] = process.argv.slice(2);

async function account() {
  const res = await fetch(`${stack.api}/api/test/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-test-hooks-secret': stack.secret },
    body: '{}',
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`seed user: HTTP ${res.status}`);
  const { email, password } = await res.json();
  process.stdout.write(`email: ${email}\npassword: ${password}\n`);
}

async function open(name, device) {
  const root = fileURLToPath(new URL('../../..', import.meta.url));
  const { chromium, devices } = createRequire(join(root, 'apps/e2e/package.json'))(
    '@playwright/test'
  );
  const browser = await chromium.launch();
  const options =
    device === 'phone' ? devices['Pixel 7'] : { viewport: { width: 1280, height: 800 } };
  // bypassCSP: the dev server's CSP only names the usual API port
  const context = await browser.newContext({ ...options, bypassCSP: true });
  // 🔐 Never anything but this machine
  await context.route('**/*', (route) =>
    ['localhost', '127.0.0.1'].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort()
  );
  const page = await context.newPage();
  await page.goto(stack.web);
  let shot = 0;
  const actions = {
    look: async () => {},
    tap: async (x, y) =>
      device === 'phone' ? page.touchscreen.tap(+x, +y) : page.mouse.click(+x, +y),
    type: async (text) => page.keyboard.type(text, { delay: 30 }),
    key: async (key) => page.keyboard.press(key),
    scroll: async (dy) => {
      const { width, height } = page.viewportSize();
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.wheel(0, +dy);
    },
    drag: async (x1, y1, x2, y2) => {
      await page.mouse.move(+x1, +y1);
      await page.mouse.down();
      await page.mouse.move(+x2, +y2, { steps: 12 });
      await page.mouse.up();
    },
    back: async () => page.goBack(),
    close: async () => {},
  };
  rmSync(sock(name), { force: true });
  const server = http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    try {
      const [action, ...args] = JSON.parse(body);
      if (!Object.hasOwn(actions, action)) throw new Error(`unknown action: ${action}`);
      await actions[action](...args);
      if (action === 'close') {
        res.end('closed');
        await browser.close();
        server.close();
        return;
      }
      await page.waitForTimeout(700);
      const path = join(dir, `${name}-${String(++shot).padStart(3, '0')}.png`);
      await page.screenshot({ path, scale: 'css' });
      res.end(path);
    } catch (error) {
      res.statusCode = 400;
      res.end(String(error.message));
    }
  });
  server.listen(sock(name), () => process.stdout.write(`${name} is ready\n`));
}

function send(name, command) {
  const req = http.request({ socketPath: sock(name), method: 'POST' }, (res) => {
    res.pipe(process.stdout);
    res.on('end', () => process.stdout.write('\n'));
  });
  req.end(JSON.stringify(command));
}

if (first === 'open') await open(rest[0], rest[1]);
else if (first === 'account') await account();
else send(first, rest);
