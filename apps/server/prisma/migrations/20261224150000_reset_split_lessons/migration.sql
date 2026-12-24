-- Owner 2026-12-24: three long lessons were each split in two, so a stored funnel step would name
-- another screen of today's lessons. The three start again (`stepBase` raised by 40), begun and
-- finished alike. Checkpoint passes are untouched. Data only.
DELETE FROM "LearningProgress" WHERE "itemId" IN (
  'lesson-wallets',
  'lesson-dapps',
  'lesson-your-numbers'
);
