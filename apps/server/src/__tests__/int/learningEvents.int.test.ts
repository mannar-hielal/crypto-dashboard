/**
 * LearningEvent on a real Postgres (plan unit U7): the per-user cap, the purge boundary, the cascade
 * on user delete, and the funnel the retention report reads from it.
 */

import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { MAX_LEARN_EVENTS_PER_USER } from '../../constants.js';
import { purgeOldLearningEvents, recordLearningEvent } from '../../services/LearningEvents.js';
import { loadRetentionReport } from '../../services/RetentionMetrics.js';
import { cleanDatabase, createUser, integrationPrisma } from './db.js';

const db = integrationPrisma();
const NOW = new Date('2026-10-20T12:00:00.000Z');

describe('LearningEvent (Postgres)', () => {
  beforeEach(async () => {
    await cleanDatabase(db);
  });

  afterAll(async () => {
    await cleanDatabase(db);
    await db.$disconnect();
  });

  it('prunes the oldest rows at the cap so a finish or a close is never lost', async () => {
    const userId = await createUser(db);
    const base = new Date('2026-10-01T00:00:00.000Z').getTime();
    await db.learningEvent.createMany({
      data: Array.from({ length: MAX_LEARN_EVENTS_PER_USER }, (_, i) => ({
        userId,
        name: 'tour_started',
        itemId: 'primer',
        at: new Date(base + i * 1000),
      })),
    });

    const stored = await recordLearningEvent(db, {
      userId,
      name: 'tour_completed',
      itemId: 'primer',
    });

    expect(stored).toBe(true);
    expect(await db.learningEvent.count({ where: { userId } })).toBe(MAX_LEARN_EVENTS_PER_USER);
    expect(await db.learningEvent.count({ where: { userId, name: 'tour_completed' } })).toBe(1);
    // the oldest one made room
    expect(await db.learningEvent.count({ where: { userId, at: new Date(base) } })).toBe(0);
  });

  it('does not store a repeated step for the same tour, but does for another tour', async () => {
    const userId = await createUser(db);
    const step = { userId, name: 'tour_step', itemId: 'primer', stepId: 'primer.2' };
    await recordLearningEvent(db, step);
    await recordLearningEvent(db, step);
    await recordLearningEvent(db, {
      ...step,
      itemId: 'buy-first-coin',
      stepId: 'buy-first-coin.2',
    });

    expect(await db.learningEvent.count({ where: { userId } })).toBe(2);
  });

  it('holds the cap exactly when requests for one user arrive in parallel', async () => {
    const userId = await createUser(db);
    await db.learningEvent.createMany({
      data: Array.from({ length: MAX_LEARN_EVENTS_PER_USER - 5 }, () => ({
        userId,
        name: 'tour_step',
        itemId: 'primer',
        stepId: 'primer.1',
      })),
    });

    // Twenty at once against five free slots: each is stored, the oldest rows make room, and the
    // count never passes the cap (check-then-insert would have left it at cap + 15)
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        recordLearningEvent(db, { userId, name: 'tour_started', itemId: 'primer' })
      )
    );

    expect(results.every(Boolean)).toBe(true);
    expect(await db.learningEvent.count({ where: { userId } })).toBe(MAX_LEARN_EVENTS_PER_USER);
  });

  it('drops the event for an account that no longer exists, without an error', async () => {
    const stored = await recordLearningEvent(db, {
      userId: 'no-such-user',
      name: 'tour_started',
      itemId: 'primer',
    });
    expect(stored).toBe(false);
  });

  it('purges events older than 180 days and keeps the boundary day', async () => {
    const userId = await createUser(db);
    const day = (iso: string) => new Date(`${iso}T12:00:00.000Z`);
    // 180 days before 2026-10-20 12:00 is 2026-04-23 12:00
    for (const at of [day('2026-04-22'), day('2026-04-23'), day('2026-10-19')]) {
      await db.learningEvent.create({
        data: { userId, name: 'tour_started', itemId: 'primer', at },
      });
    }

    const purged = await purgeOldLearningEvents(db, NOW);

    expect(purged).toBe(1);
    expect(await db.learningEvent.count({ where: { userId } })).toBe(2);
  });

  it('goes with the user when the account is deleted', async () => {
    const userId = await createUser(db);
    await recordLearningEvent(db, { userId, name: 'tour_started', itemId: 'primer' });

    await db.user.delete({ where: { id: userId } });

    expect(await db.learningEvent.count({ where: { userId } })).toBe(0);
  });

  it('feeds the funnel in the retention report, leaving the admin out', async () => {
    const a = await createUser(db);
    const b = await createUser(db);
    const admin = await db.user.create({
      data: { email: 'admin@test.com', username: 'the_admin_ev', password: 'x' },
    });
    const at = new Date('2026-10-19T10:00:00.000Z');
    const rows = [
      { userId: a, name: 'tour_started', itemId: 'primer', stepId: null },
      { userId: a, name: 'tour_step', itemId: 'primer', stepId: 'primer.1' },
      { userId: a, name: 'tour_closed', itemId: 'primer', stepId: 'primer.1' },
      { userId: b, name: 'tour_started', itemId: 'primer', stepId: null },
      { userId: b, name: 'tour_completed', itemId: 'primer', stepId: null },
      { userId: admin.id, name: 'tour_started', itemId: 'primer', stepId: null },
    ];
    await db.learningEvent.createMany({ data: rows.map((r) => ({ ...r, at })) });

    const r = await loadRetentionReport(db, NOW);
    const primer = r.tourFunnel.find((t) => t.itemId === 'primer')!;

    expect(primer.started).toBe(2);
    expect(primer.completed).toBe(1);
    expect(primer.steps).toEqual([{ stepId: 'primer.1', viewers: 1, closedHere: 1 }]);
    // The lessons first, then the tours
    expect(r.tourFunnel.map((t) => t.itemId)).toEqual([
      'lesson-01',
      'lesson-ownership',
      'lesson-02',
      'lesson-04',
      'lesson-coins',
      'lesson-stablecoins',
      'lesson-wallets',
      'lesson-hot-cold',
      'lesson-fees',
      'lesson-dapps',
      'lesson-dapp-safety',
      'lesson-first-buy',
      'lesson-pairs',
      'lesson-order-book',
      'lesson-orders',
      'lesson-slippage',
      'lesson-hype-trap',
      'lesson-too-many-coins',
      'lesson-position-size',
      'lesson-bigger-picture',
      'lesson-quiet-hours',
      'lesson-chain-reaction',
      'lesson-stop-orders',
      'lesson-order-plan',
      'lesson-total-exposure',
      'lesson-volatility-sizing',
      'lesson-spread-risk',
      'lesson-trading-speeds',
      'lesson-style-fit',
      'lesson-trade-plan',
      'lesson-chart-ideas',
      'lesson-read-candle',
      'lesson-swings-trends',
      'lesson-read-chart',
      'lesson-doji-pause',
      'lesson-hammer-star',
      'lesson-engulfing',
      'lesson-volume-check',
      'lesson-floors-ceilings',
      'lesson-level-bands',
      'lesson-breakouts',
      'lesson-level-plan',
      'lesson-dip-bounce',
      'lesson-market-cycle',
      'lesson-lean',
      'lesson-three-charts',
      'lesson-turn-shapes',
      'lesson-pause-shapes',
      'lesson-triangles',
      'lesson-pattern-fails',
      'lesson-indicators',
      'lesson-early-late',
      'lesson-price-volume',
      'lesson-fib-retracement',
      'lesson-fib-lineup',
      'lesson-fib-targets',
      'lesson-momentum-rsi',
      'lesson-macd',
      'lesson-speed-together',
      'lesson-bollinger-bands',
      'lesson-squeeze',
      'lesson-atr',
      'lesson-entry-styles',
      'lesson-early-or-proof',
      'lesson-style-to-order',
      'lesson-entry-traps',
      'lesson-stop-room',
      'lesson-exit-plan',
      'lesson-trailing-stop',
      'lesson-divergence',
      'lesson-divergence-places',
      'lesson-confluence',
      'lesson-read-setup',
      'lesson-behind-the-price',
      'lesson-supply-rules',
      'lesson-token-unlocks',
      'lesson-real-use',
      'lesson-public-ledger',
      'lesson-holder-costs',
      'lesson-coin-profit',
      'lesson-why-journal',
      'lesson-what-to-write',
      'lesson-your-numbers',
      'lesson-break-even',
      'lesson-pattern-or-luck',
      'lesson-rule-sheet',
      'lesson-backtest',
      'lesson-hold-up',
      'lesson-forward-test',
      'lesson-after-a-loss',
      'lesson-too-sure-too-busy',
      'lesson-stories-we-tell',
      'lesson-steady-hands',
      'lesson-practice-vs-real',
      'lesson-ready-check',
      'lesson-money-rules',
      'lesson-platform-check',
      'lesson-plan-page',
      'lesson-bad-day',
      'lesson-first-run',
      'primer',
      'buy-first-coin',
      'sell-and-review',
      'find-the-fee',
      'try-a-swap',
      'name-your-price',
    ]);
  });

  it('keeps only the latest rating per person and lesson', async () => {
    const userId = await createUser(db);
    const rate = (n: number, itemId = 'lesson-01') =>
      recordLearningEvent(db, { userId, name: 'lesson_rated', itemId, stepId: `${itemId}.${n}` });
    await rate(2);
    await rate(5);
    await rate(3, 'lesson-02');

    const ratings = await db.learningEvent.findMany({
      where: { userId, name: 'lesson_rated' },
      orderBy: { itemId: 'asc' },
      select: { itemId: true, stepId: true },
    });
    expect(ratings).toEqual([
      { itemId: 'lesson-01', stepId: 'lesson-01.5' },
      { itemId: 'lesson-02', stepId: 'lesson-02.3' },
    ]);
  });
});
