/**
 * Profile and leagues on a real Postgres: one rollover however many requests arrive, XP paid once
 * under concurrency, and everything gone with the account.
 */

import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { cleanDatabase, createUser, integrationPrisma } from './db.js';
import { ensureMember, loadLeaderboard, rollOverWeek } from '../../services/Leagues.js';
import { LESSON_FIRST_STEP } from '../../constants.js';
import { recordTime } from '../../services/LearningTime.js';
import { loadProfile } from '../../services/Profile.js';
import { lockUser, payLesson, payOwedLesson, payReview } from '../../services/Xp.js';
import { weekStartOf } from '../../services/leagueRules.js';

const db = integrationPrisma();
const prisma = db as unknown as Parameters<typeof payReview>[0];

const WEEK_1 = new Date('2026-12-21T10:00:00Z');
const WEEK_2 = new Date('2026-12-28T10:00:00Z');

async function verified(): Promise<string> {
  const id = await createUser(db);
  await db.user.update({ where: { id }, data: { emailVerifiedAt: WEEK_1 } });
  return id;
}

describe('profile and leagues (Postgres)', () => {
  beforeEach(async () => {
    await cleanDatabase(db);
  });

  afterAll(async () => {
    await cleanDatabase(db);
    await db.$disconnect();
  });

  it('enrols everyone once, then the late joiner, and promotes the earners', async () => {
    const [a, b] = [await verified(), await verified()];
    await createUser(db); // unverified: never enrolled
    // A request never starts the week: before the job has, nobody joins
    await ensureMember(prisma, a, WEEK_1);
    expect(await db.leagueMember.count()).toBe(0);
    await Promise.all([
      rollOverWeek(prisma, weekStartOf(WEEK_1)),
      rollOverWeek(prisma, weekStartOf(WEEK_1)),
    ]);
    await Promise.all([ensureMember(prisma, a, WEEK_1), ensureMember(prisma, b, WEEK_1)]);
    expect(await db.leagueMember.count()).toBe(2);
    expect(await db.leagueWeek.count()).toBe(1);

    const late = await verified();
    await Promise.all([ensureMember(prisma, late, WEEK_1), ensureMember(prisma, late, WEEK_1)]);
    expect(await db.leagueMember.count()).toBe(3);

    await db.learningProgress.create({
      data: { userId: a, itemId: 'primer', status: 'completed' },
    });
    await db.learningProgress.create({
      data: {
        userId: a,
        itemId: 'lesson-01',
        status: 'completed',
        step: LESSON_FIRST_STEP['lesson-01'],
      },
    });
    expect(await payReview(prisma, a, WEEK_1)).toBe(10);

    await rollOverWeek(prisma, weekStartOf(WEEK_2));
    const rows = await db.leagueMember.findMany({ where: { weekStart: weekStartOf(WEEK_2) } });
    expect(rows).toHaveLength(3);
    expect(rows.find((r) => r.userId === a)?.league).toBe(1);
    expect(rows.find((r) => r.userId === b)?.league).toBe(0);

    const board = await loadLeaderboard(prisma, a, WEEK_2);
    expect(board).toMatchObject({ league: 1, lastWeek: { rank: 1, league: 0, outcome: 'up' } });
    // A week without a membership keeps the league
    const profile = await loadProfile(prisma, a, new Date('2027-01-11T10:00:00Z'), undefined);
    expect(profile).toMatchObject({ league: 1, totalXp: 10, weekXp: 0, lessonsCompleted: 1 });
  });

  it('pays a review once when two requests arrive together', async () => {
    const userId = await verified();
    await db.learningProgress.create({
      data: {
        userId,
        itemId: 'lesson-01',
        status: 'completed',
        step: LESSON_FIRST_STEP['lesson-01'],
      },
    });
    await rollOverWeek(prisma, weekStartOf(WEEK_1));
    await ensureMember(prisma, userId, WEEK_1);
    const paid = await Promise.all([
      payReview(prisma, userId, WEEK_1),
      payReview(prisma, userId, WEEK_1),
    ]);
    expect(paid.sort()).toEqual([0, 10]);
    const row = await db.leagueMember.findFirst({ where: { userId } });
    expect(row?.xp).toBe(10);
  });

  it('lets two lessons finished together not both pass one minute of time', async () => {
    const userId = await verified();
    await recordTime(prisma, userId, 60, WEEK_1);
    const pay = (lesson: string) =>
      prisma.$transaction(async (tx) => {
        await lockUser(tx, userId);
        return payLesson(tx, userId, lesson, WEEK_1);
      });
    const paid = await Promise.all([pay('lesson-01'), pay('lesson-02')]);
    expect(paid.sort()).toEqual([0, 15]);
  });

  it('pays a refused lesson on a later replay, once, and never one that was not refused', async () => {
    const userId = await verified();
    await rollOverWeek(prisma, weekStartOf(WEEK_1));
    await ensureMember(prisma, userId, WEEK_1);
    const run = (pay: typeof payLesson, lesson: string) =>
      prisma.$transaction(async (tx) => {
        await lockUser(tx, userId);
        return pay(tx, userId, lesson, WEEK_1);
      });
    expect(await run(payLesson, 'lesson-01')).toBe(0);
    expect(await run(payOwedLesson, 'lesson-01')).toBe(0);
    await recordTime(prisma, userId, 60, WEEK_1);
    // Finished before XP existed: no owed row, so no pay
    expect(await run(payOwedLesson, 'lesson-02')).toBe(0);
    expect(await run(payOwedLesson, 'lesson-01')).toBe(15);
    expect(await run(payOwedLesson, 'lesson-01')).toBe(0);
    const row = await db.leagueMember.findFirst({ where: { userId } });
    expect(row?.xp).toBe(15);
  });

  it('leaves outdated lesson rows out of everyone’s count, as it does out of your own', async () => {
    const mine = await verified();
    const others = await Promise.all(Array.from({ length: 50 }, () => verified()));
    const row = (userId: string, itemId: string, step: number) => ({
      userId,
      itemId,
      status: 'completed',
      step,
    });
    await db.learningProgress.createMany({
      data: [
        row(mine, 'lesson-01', LESSON_FIRST_STEP['lesson-01']),
        row(mine, 'lesson-02', LESSON_FIRST_STEP['lesson-02']),
        ...others.map((id) => row(id, 'lesson-01', LESSON_FIRST_STEP['lesson-01'])),
        // An earlier version's finish: without the filter these learners would count 2, not 1
        ...others.map((id) => row(id, 'lesson-02', 1)),
      ],
    });
    // Later than the other tests' reads, so their cached counts have expired
    const profile = await loadProfile(prisma, mine, new Date('2027-03-01T10:00:00Z'), undefined);
    expect(profile?.percentile).toBe(98);
  });

  it('counts XP paid while the week was being started', async () => {
    const userId = await verified();
    await db.xpEvent.create({
      data: { userId, key: 'review:2026-12-21', amount: 10, createdAt: WEEK_1 },
    });
    await rollOverWeek(prisma, weekStartOf(WEEK_1));
    const row = await db.leagueMember.findFirst({ where: { userId } });
    expect(row?.xp).toBe(10);
  });

  it('runs the XP catch-up again when the process that started the week never finished it', async () => {
    const userId = await verified();
    const at = new Date('2027-02-01T10:00:00Z');
    const weekStart = weekStartOf(at);
    // As a restart would leave it: the week started, the ladder row without the XP paid meanwhile
    await db.leagueWeek.create({ data: { weekStart } });
    await db.leagueMember.create({ data: { userId, weekStart, league: 0, groupNo: 0 } });
    await db.xpEvent.create({
      data: { userId, key: 'review:2027-02-01', amount: 10, createdAt: at },
    });
    await rollOverWeek(prisma, weekStart);
    expect((await db.leagueMember.findFirst({ where: { userId } }))?.xp).toBe(10);
  });

  it('keeps the clock cap across midnight UTC', async () => {
    const userId = await verified();
    await recordTime(prisma, userId, 60, new Date('2026-12-23T23:59:59Z'));
    const after = await recordTime(prisma, userId, 60, new Date('2026-12-24T00:00:04Z'));
    expect(after).toEqual({ todaySeconds: 5, totalSeconds: 65 });
  });

  it('never credits more than the clock, and goes with the account', async () => {
    const userId = await verified();
    await recordTime(prisma, userId, 60, WEEK_1);
    const again = await recordTime(prisma, userId, 60, new Date(WEEK_1.getTime() + 20_000));
    expect(again).toEqual({ todaySeconds: 80, totalSeconds: 80 });
    await rollOverWeek(prisma, weekStartOf(WEEK_1));
    await ensureMember(prisma, userId, WEEK_1);
    await db.xpEvent.create({ data: { userId, key: 'checkpoint:checkpoint-ch1', amount: 30 } });

    await db.user.delete({ where: { id: userId } });
    expect(await db.learningTime.count()).toBe(0);
    expect(await db.xpEvent.count()).toBe(0);
    expect(await db.leagueMember.count()).toBe(0);
  });
});
