-- Owner 2026-12-24: sixteen more lessons were trimmed, so a stored funnel step would name another
-- screen of today's lessons. They start again (`stepBase` raised by 40), begun and finished alike.
-- Checkpoint passes are untouched. Data only.
DELETE FROM "LearningProgress" WHERE "itemId" IN (
  'lesson-01',
  'lesson-ownership',
  'lesson-02',
  'lesson-04',
  'lesson-fees',
  'lesson-hype-trap',
  'lesson-position-size',
  'lesson-chain-reaction',
  'lesson-stop-orders',
  'lesson-order-plan',
  'lesson-chart-ideas',
  'lesson-swings-trends',
  'lesson-turn-shapes',
  'lesson-momentum-rsi',
  'lesson-divergence',
  'lesson-backtest'
);
