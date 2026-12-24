-- Owner 2026-12-24: Lessons 12 and 14 were trimmed, so a stored funnel step would name another
-- screen of today's lessons. Both start again (`stepBase` raised by 40), begun and finished alike.
-- Checkpoint passes are untouched. Data only.
DELETE FROM "LearningProgress" WHERE "itemId" IN (
  'lesson-order-book',
  'lesson-slippage'
);
