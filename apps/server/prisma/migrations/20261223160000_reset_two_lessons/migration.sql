-- Owner 2026-12-23: a card left Lesson 2 and a quiz joined Lesson 22, so a stored funnel step would
-- name another screen of today's lessons. Both start again (`stepBase` raised by 40), begun and
-- finished alike. Checkpoint passes are untouched. Data only.
DELETE FROM "LearningProgress" WHERE "itemId" IN (
  'lesson-ownership',
  'lesson-order-plan'
);
