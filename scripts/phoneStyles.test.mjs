/**
 * Phone-width fixes that live in CSS, which jsdom can't lay out: each is pinned by its rule
 * (`node --test scripts/`, pnpm test:scripts).
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

/** A stylesheet under apps/client/src */
// Fixed files in this repository, not user input
const css = (path) => readFileSync(new URL(`../apps/client/src/${path}`, import.meta.url), 'utf8');

const index = css('index.css');
const lock = css('components/dashboard/SignInLock.module.css');
const siteNav = css('components/SiteNav.module.css');
const compare = css('components/landing/ComparisonTable.module.css');
const bug = css('components/report/ReportBugButton.module.css');
const howItWorks = css('pages/HowItWorksPage.module.css');
const guideSays = css('guide/GuideSays.module.css');
const quizBoard = css('guide/QuizBoard.module.css');
const sheet = css('guide/LessonSheet.module.css');

test("should give the collapsed account panel's lock a solid background", () => {
  assert.match(
    lock,
    /@container \(max-height: 96px\) \{\s*\.overlay \{[^}]*var\(--color-bg-panel\)/
  );
});

test("should keep a board's Check stuck above the sheet's footer", () => {
  assert.match(quizBoard, /\.checkBar \{\s*position: sticky;/);
});

test('should start a wrapped sum under its label on a phone', () => {
  assert.match(guideSays, /max-width: 639px\) \{\s*\.sum \{\s*margin-left: 0;/);
});

test('should give the small controls finger-sized hit areas', () => {
  assert.match(sheet, /\.close::after \{\s*inset: -11px;/);
  assert.match(sheet, /\.star::after \{/);
  assert.match(bug, /\.sheet::after \{/);
  assert.match(siteNav, /\.menuButton::after \{/);
});

test('should show that a wide table scrolls', () => {
  for (const css of [compare, howItWorks]) assert.match(css, /no-repeat\s+local/);
});

test('should fit the legal tables on a phone', () => {
  assert.match(index, /\.legal-content td > div \{/);
});
