/**
 * The chart pages and panels (SC-14.1-3, SC-15.6-2, SC-4-5): the public `/chart` page switching
 * market, the mark price line toggle, maximizing the account panel, and what a signed-out visitor
 * gets there and on the public pages (the trading lock, the learning map behind its sign-in card).
 * Read-only: no prices moved.
 */

import { type Page } from '@playwright/test';
import { expect, test } from '../../fixtures';
import { at, signInAs } from '../../helpers';

test('[14.1.10] signed out, /chart switches to USDT Perpetual and stays on /chart @full', async ({
  page,
}) => {
  await page.goto('/chart');
  await at(page, 'nav.trade-menu').click();
  await at(page, 'nav.trade-menu.option', 'linear').click();
  await expect(page.getByText('Perpetual').first()).toBeVisible();
  await expect(page).toHaveURL(/\/chart$/);
});

test('[15.6.2] the mark price line is on by default on a perp pane, remembered when off, absent on Spot @full', async ({
  page,
  seededUser,
}) => {
  await signInAs(page, seededUser.email, seededUser.password);
  await page.goto('/dashboard/usdt/BTCUSDT');
  await at(page, 'chart.type-menu').click();
  await expect(at(page, 'chart.mark-line')).toHaveText('✓ Mark price line');
  await at(page, 'chart.mark-line').click();
  if ((await at(page, 'chart.mark-line').count()) === 0) await at(page, 'chart.type-menu').click();
  await expect(at(page, 'chart.mark-line')).toHaveText('Mark price line');

  await page.reload();
  await at(page, 'chart.type-menu').click();
  await expect(at(page, 'chart.mark-line')).toHaveText('Mark price line');
  await page.keyboard.press('Escape');

  await page.goto('/dashboard/spot/BTC/USDT');
  await at(page, 'chart.type-menu').click();
  await expect(at(page, 'chart.mark-line')).toHaveCount(0);
});

test('[4.12][4.13] maximize fills the column with the account panel; restore brings the chart back @full', async ({
  page,
  seededUser,
}) => {
  await signInAs(page, seededUser.email, seededUser.password);
  await page.goto('/dashboard/usdt/BTCUSDT');
  const chart = at(page, 'pane.chart', '0');
  const before = await chart.boundingBox();
  expect(before?.height ?? 0).toBeGreaterThan(100);

  await at(page, 'account.maximize').click();
  await expect(at(page, 'account.maximize')).toHaveAttribute('title', 'Restore panel');
  await expect
    .poll(async () => (await chart.boundingBox())?.height ?? 0, { timeout: 5_000 })
    .toBeLessThan(2);
  await expect(at(page, 'trade.submit')).toBeVisible();

  await at(page, 'account.maximize').click();
  await expect(at(page, 'account.maximize')).toHaveAttribute('title', 'Maximize panel');
  await expect
    .poll(async () => Math.abs(((await chart.boundingBox())?.height ?? 0) - before!.height), {
      timeout: 5_000,
    })
    .toBeLessThanOrEqual(2);
});

// ─── Signed-out visitor: trading is locked behind sign-in ──────────────────

test('[14.1.11] signed out, /chart locks the order form and the account panel; 🔐 removing the lock in DevTools brings it back and sends nothing @full', async ({
  page,
}) => {
  const paperRequests: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).pathname.startsWith('/api/paper')) paperRequests.push(req.url());
  });
  await page.goto('/chart');

  // One lock over the order form, one over the account panel — the panels underneath are inert
  await expect(at(page, 'lock.overlay')).toHaveCount(2);
  await expect(at(page, 'lock.sign-in').first()).toHaveText('Sign in to trade');
  await expect(page.locator('[inert] [data-guide="trade.submit"]')).toHaveCount(1);
  // A visitor has no account to sync
  await expect(at(page, 'symbolbar.sync')).toHaveCount(0);

  // 🔐 Tampering: delete both overlays and strip inert — the lock restores itself
  await page.evaluate(() => {
    document.querySelectorAll('[data-guide="lock.overlay"]').forEach((el) => el.remove());
  });
  await expect(at(page, 'lock.overlay')).toHaveCount(2);
  await page.evaluate(() => {
    document.querySelectorAll('[inert]').forEach((el) => el.removeAttribute('inert'));
  });
  await expect(page.locator('[inert] [data-guide="trade.submit"]')).toHaveCount(1);

  expect(paperRequests).toEqual([]);
});

test('[14.1.12] signed out, "Sign in to trade" → sign in → lands on the dashboard on the same market, unlocked @full', async ({
  page,
  seededUser,
}) => {
  await page.goto('/chart');
  await at(page, 'nav.trade-menu').click();
  await at(page, 'nav.trade-menu.option', 'linear').click();
  await at(page, 'lock.sign-in').first().click();

  await expect(page).toHaveURL(/\/login$/);
  await at(page, 'auth.login.email').fill(seededUser.email);
  await at(page, 'auth.login.password').fill(seededUser.password);
  await at(page, 'auth.login.submit').click();

  await expect(page).toHaveURL(/\/dashboard\/usdt\/BTCUSDT$/);
  await expect(at(page, 'trade.submit')).toBeVisible();
  await expect(at(page, 'lock.overlay')).toHaveCount(0);
  await expect(at(page, 'symbolbar.sync')).toHaveAttribute('data-tooltip', /saved on the server/);
});

test('[14.1.13] phone, signed out: the Buy / Sell bar shows dimmed and inert under the account panel\'s "Sign in to trade" @mobile', async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 640, 'phones only');
  await page.goto('/chart');
  await expect(at(page, 'trade.mobile.buy')).toBeVisible();
  await expect(page.locator('[inert] [data-guide="trade.mobile.buy"]')).toHaveCount(1);
  await expect(page.locator('[inert] [data-guide="trade.mobile.sell"]')).toHaveCount(1);
  // The account panel's (the order sheet, off screen, has its own)
  await expect(at(page, 'lock.sign-in').first()).toBeInViewport();
});

// ─── Signed-out visitor: the learning map behind its sign-in card ──────────

/** Every request to an API that needs an account, and every 401 (the boot's /refresh answers 204) */
function watchAccountCalls(page: Page): string[] {
  const calls: string[] = [];
  page.on('request', (req) => {
    const { pathname } = new URL(req.url());
    if (/^\/api\/(learn|paper|notifications|reports)(\/|$)/.test(pathname)) calls.push(pathname);
  });
  page.on('response', (res) => {
    if (res.status() === 401) calls.push(`401 ${new URL(res.url()).pathname}`);
  });
  return calls;
}

/** The drawer open on an untouched map, dimmed and inert, under the card */
async function expectLockedMap(page: Page) {
  const drawer = at(page, 'path.drawer');
  await expect(drawer).toBeVisible();
  await expect(at(page, 'lock.prompt')).toContainText('Learn to trade, step by step');
  await expect(at(page, 'lock.prompt')).toContainText(
    'Lessons need a free account, so your progress is saved.'
  );
  await expect(drawer.locator('[inert] [data-guide="path.node"]').first()).toBeAttached();
  await expect(drawer.locator('[inert] [data-guide="path.tab"]')).toHaveCount(2);
  await expect(at(page, 'path.progress')).toHaveAttribute('aria-valuenow', '0');
}

/** The account's own map, open on the dashboard */
async function expectOwnMap(page: Page) {
  await expect(page).toHaveURL(/\/dashboard\/spot\/BTC\/USDT$/);
  await expect(at(page, 'path.drawer')).toBeVisible();
  await expect(at(page, 'lock.prompt')).toHaveCount(0);
  await expect(page.locator('[inert] [data-guide="path.node"]')).toHaveCount(0);
}

async function fillSignIn(page: Page, user: { email: string; password: string }) {
  await at(page, 'auth.login.email').fill(user.email);
  await at(page, 'auth.login.password').fill(user.password);
  await at(page, 'auth.login.submit').click();
}

test("[14.1.16] signed out, /chart's learning path button opens the map locked under a sign-in card; 🔐 nothing starts and no account API is called @full", async ({
  page,
  browserName,
}) => {
  const accountCalls = watchAccountCalls(page);
  await page.goto('/chart');
  // Left of Sign in, with no dot
  await expect(at(page, 'nav.learn')).toHaveAttribute('aria-label', 'Learning path');
  const button = await at(page, 'nav.learn').boundingBox();
  const signIn = await page.getByRole('button', { name: 'Sign in', exact: true }).boundingBox();
  expect(button!.x + button!.width).toBeLessThanOrEqual(signIn!.x);

  await at(page, 'nav.learn').click();
  await expectLockedMap(page);

  // A press where the first stop is lands on the lock
  const node = await at(page, 'path.node', 'lesson:lesson-01').boundingBox();
  await page.mouse.click(node!.x + node!.width / 2, node!.y + 20);
  await expect(at(page, 'lesson.sheet')).toHaveCount(0);

  // Tab goes round the close button and the card's two controls (Safari tabs to buttons and links
  // with Option held)
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const close = at(page, 'path.close');
  const primary = at(page, 'path.drawer').locator('[data-guide="lock.sign-in"]');
  const register = at(page, 'lock.secondary');
  await close.focus();
  await page.keyboard.press(tab);
  await expect(primary).toBeFocused();
  await page.keyboard.press(`Shift+${tab}`);
  await expect(close).toBeFocused();
  await page.keyboard.press(`Shift+${tab}`);
  await expect(register).toBeFocused();
  await page.keyboard.press(tab);
  await expect(close).toBeFocused();

  // Esc closes, and so does a press on the dimmed page beside the drawer
  await page.keyboard.press('Escape');
  await expect(at(page, 'path.drawer')).toHaveCount(0);
  await at(page, 'nav.learn').click();
  await page.mouse.click(40, 450);
  await expect(at(page, 'path.drawer')).toHaveCount(0);

  expect(accountCalls).toEqual([]);
});

test("[14.1.17] signed out, a public page's button and Product ▾ → Crypto path open the locked map over the page @full", async ({
  page,
}) => {
  const accountCalls = watchAccountCalls(page);
  await page.goto('/blog');
  await at(page, 'nav.learn').click();
  await expectLockedMap(page);
  await at(page, 'path.close').click();
  await expect(at(page, 'path.drawer')).toHaveCount(0);

  await at(page, 'nav.product').click();
  await at(page, 'nav.product.item', 'path').click();
  await expectLockedMap(page);
  await expect(page).toHaveURL(/\/blog$/);
  await at(page, 'path.close').click();

  // Back, with the map open, leaves the page and its map behind
  await at(page, 'nav.about').click();
  await at(page, 'nav.learn').click();
  await expectLockedMap(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(at(page, 'path.drawer')).toHaveCount(0);

  expect(accountCalls).toEqual([]);
});

test('[14.1.18] signed out, signing in from the map\'s card, or by way of "Create a free account", lands on the dashboard with the map open @full', async ({
  page,
  seededUser,
}) => {
  await page.goto('/chart');
  await at(page, 'nav.learn').click();
  await at(page, 'path.drawer').locator('[data-guide="lock.sign-in"]').click();
  await expect(page).toHaveURL(/\/login$/);
  await fillSignIn(page, seededUser);
  await expectOwnMap(page);

  // The register link carries the way back too (a new account verifies its e-mail first, as ever;
  // its "Sign in" link keeps the way back)
  await at(page, 'path.close').click();
  await at(page, 'nav.user-menu').click();
  await at(page, 'nav.sign-out').click();
  await page.goto('/about');
  await at(page, 'nav.learn').click();
  await at(page, 'lock.secondary').click();
  await expect(page).toHaveURL(/\/register$/);
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await fillSignIn(page, seededUser);
  await expectOwnMap(page);

  // Signed in, a public page's Crypto path goes there too
  await at(page, 'path.close').click();
  await page.goto('/about');
  await at(page, 'nav.product').click();
  await at(page, 'nav.product.item', 'path').click();
  await expectOwnMap(page);
});

test("[14.1.19] phone, signed out: the button opens the locked map full screen, from /chart and from a public page's menu @mobile", async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 640, 'phones only');
  const accountCalls = watchAccountCalls(page);
  const width = page.viewportSize()!.width;
  const noSidewaysScroll = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );

  await page.goto('/chart');
  await at(page, 'nav.learn').tap();
  await expectLockedMap(page);
  expect((await at(page, 'path.drawer').boundingBox())!.width).toBe(width);
  await expect(at(page, 'lock.prompt')).toBeInViewport({ ratio: 1 });
  await noSidewaysScroll();
  await at(page, 'path.close').tap();

  await page.goto('/');
  await expect(at(page, 'nav.learn')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'Live Chart' }).first()).toBeInViewport({ ratio: 1 });
  await noSidewaysScroll();
  await at(page, 'nav.menu').tap();
  const sheet = at(page, 'nav.menu.sheet');
  await sheet.locator('[data-guide="nav.product"]').tap();
  await sheet.locator('[data-guide="nav.product.item"][data-guide-key="path"]').tap();
  await expectLockedMap(page);
  await expect(sheet).toHaveCount(0);
  await at(page, 'path.drawer').locator('[data-guide="lock.sign-in"]').tap();
  await expect(page).toHaveURL(/\/login$/);

  expect(accountCalls).toEqual([]);
});

test("[14.1.20] signed in, /chart reads the account's lesson progress and shows its own map @full", async ({
  page,
  seededUser,
}) => {
  await signInAs(page, seededUser.email, seededUser.password);
  const read = page.waitForResponse(
    (res) =>
      new URL(res.url()).pathname === '/api/learn/progress' && res.request().method() === 'GET'
  );
  // A full load: the session is restored from its cookie, then /chart reads the progress
  await page.goto('/chart');
  expect((await read).status()).toBe(200);
  // The welcome card waits for the read: it shows once the progress is in
  await expect(at(page, 'learn.card')).toBeVisible();
  await at(page, 'nav.learn').click();
  await expect(at(page, 'path.drawer')).toBeVisible();
  await expect(at(page, 'lock.prompt')).toHaveCount(0);
});
