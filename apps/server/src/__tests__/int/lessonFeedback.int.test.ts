/**
 * LessonFeedback on a real Postgres: the list's filters, search and ordering as Prisma really runs
 * them, the purge boundary, and the cascade on user delete.
 */

import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { likeLiteral, purgeOldLessonFeedback } from '../../services/LessonFeedback.js';
import { cleanDatabase, createUser, integrationPrisma } from './db.js';

const db = integrationPrisma();
const NOW = new Date('2026-12-24T12:00:00.000Z');

const add = (userId: string, over: Record<string, unknown> = {}) =>
  db.lessonFeedback.create({
    data: { userId, lessonId: 'lesson-02', lessonNumber: 3, text: 'hi', tags: [], ...over },
  });

describe('LessonFeedback (Postgres)', () => {
  beforeEach(async () => {
    await cleanDatabase(db);
  });

  afterAll(async () => {
    await cleanDatabase(db);
    await db.$disconnect();
  });

  it('filters by tag, searches without wildcards and puts unrated rows last', async () => {
    const userId = await createUser(db);
    await add(userId, { text: '100% clear', rating: 2, tags: ['mistake'] });
    await add(userId, { text: '1000 clear', rating: 5 });
    await add(userId, { text: 'no stars' });

    const tagged = await db.lessonFeedback.findMany({ where: { tags: { has: 'mistake' } } });
    expect(tagged.map((r) => r.text)).toEqual(['100% clear']);
    await add(userId, { text: 'a_b \\ c' });
    const search = async (q: string) =>
      (
        await db.lessonFeedback.findMany({
          where: { text: { contains: likeLiteral(q), mode: 'insensitive' } },
        })
      ).map((r) => r.text);
    expect(await search('100%')).toEqual(['100% clear']);
    expect(await search('_')).toEqual(['a_b \\ c']);
    expect(await search('\\')).toEqual(['a_b \\ c']);
    for (const sort of ['asc', 'desc'] as const) {
      const rows = await db.lessonFeedback.findMany({
        orderBy: [{ rating: { sort, nulls: 'last' } }, { id: 'desc' }],
      });
      expect(rows.slice(-2).map((r) => r.rating)).toEqual([null, null]);
    }
  });

  it('purges rows older than 180 days and keeps the boundary', async () => {
    const userId = await createUser(db);
    const boundary = new Date('2026-06-27T12:00:00.000Z');
    await add(userId, { text: 'old', createdAt: new Date(boundary.getTime() - 1) });
    await add(userId, { text: 'edge', createdAt: boundary });

    expect(await purgeOldLessonFeedback(db, NOW)).toBe(1);
    expect((await db.lessonFeedback.findMany()).map((r) => r.text)).toEqual(['edge']);
  });

  it('goes with the user when the account is deleted', async () => {
    const userId = await createUser(db);
    await add(userId);

    await db.user.delete({ where: { id: userId } });

    expect(await db.lessonFeedback.count()).toBe(0);
  });
});
