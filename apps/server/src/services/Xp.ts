/**
 * XP (docs/PROFILE_AND_LEAGUES.md): paid by the server only, once per key, for learning — never for
 * profit or trading. Every award happens inside a transaction that first locks the user's row, so
 * two requests for one account can't both pass the time gate or both count as the first finish.
 */

import type { FastifyInstance } from 'fastify';
import { XP_REWARDS } from '../constants.js';
import { weekStartOf } from './leagueRules.js';

type Prisma = FastifyInstance['prisma'];
export type Tx = Parameters<
  Extract<Parameters<Prisma['$transaction']>[0], (tx: never) => unknown>
>[0];

/** A lesson pays only with this many tracked seconds for each lesson award, the new one included */
export const SECONDS_PER_LESSON_AWARD = 60;

export function lessonPays(totalSeconds: number, lessonAwardsHeld: number): boolean {
  return totalSeconds >= SECONDS_PER_LESSON_AWARD * (lessonAwardsHeld + 1);
}

/** 🔐 A row lock until the transaction ends: one account's awards run one after the other */
export async function lockUser(tx: Tx, userId: string): Promise<void> {
  await tx.user.updateMany({ where: { id: userId }, data: { updatedAt: new Date() } });
}

async function addToWeek(tx: Tx, userId: string, amount: number, now: Date): Promise<void> {
  await tx.leagueMember.updateMany({
    where: { userId, weekStart: weekStartOf(now) },
    data: { xp: { increment: amount }, xpAt: now },
  });
}

/** Pays `amount` unless the key was already paid; adds it to this week's ladder row, if any */
async function award(
  tx: Tx,
  userId: string,
  key: string,
  amount: number,
  now: Date
): Promise<number> {
  const { count } = await tx.xpEvent.createMany({
    data: [{ userId, key, amount, createdAt: now }],
    skipDuplicates: true,
  });
  if (count !== 1) return 0;
  await addToWeek(tx, userId, amount, now);
  return amount;
}

/** How many lessons have actually paid. A refused one is an owed row of 0 and doesn't count */
const lessonAwardsHeld = (tx: Tx, userId: string) =>
  tx.xpEvent.count({ where: { userId, key: { startsWith: 'lesson:' }, amount: { gt: 0 } } });

async function timeCoversNextLesson(tx: Tx, userId: string): Promise<boolean> {
  // One after the other: a transaction has one connection
  const time = await tx.learningTime.aggregate({ where: { userId }, _sum: { seconds: true } });
  return lessonPays(time._sum.seconds ?? 0, await lessonAwardsHeld(tx, userId));
}

/**
 * A lesson's first finish: 15, if the learner's tracked time covers it. If not (the time report may
 * have been lost), the lesson is noted as owed, and a later finish pays it (`payOwedLesson`).
 * Call after `lockUser`
 */
export async function payLesson(
  tx: Tx,
  userId: string,
  lessonId: string,
  now: Date
): Promise<number> {
  const key = `lesson:${lessonId}`;
  if (await timeCoversNextLesson(tx, userId)) {
    return award(tx, userId, key, XP_REWARDS.lesson, now);
  }
  await tx.xpEvent.createMany({
    data: [{ userId, key, amount: 0, createdAt: now }],
    skipDuplicates: true,
  });
  return 0;
}

/**
 * A replay of a finished lesson: pays only what its first finish was refused. A lesson finished
 * before XP existed has no owed row, so it never pays. Call after `lockUser`
 */
export async function payOwedLesson(
  tx: Tx,
  userId: string,
  lessonId: string,
  now: Date
): Promise<number> {
  const owed = { userId, key: `lesson:${lessonId}`, amount: 0 };
  if ((await tx.xpEvent.count({ where: owed })) === 0) return 0;
  if (!(await timeCoversNextLesson(tx, userId))) return 0;
  const amount = XP_REWARDS.lesson;
  const { count } = await tx.xpEvent.updateMany({
    where: owed,
    data: { amount, createdAt: now },
  });
  if (count !== 1) return 0;
  await addToWeek(tx, userId, amount, now);
  return amount;
}

/** A checkpoint's first pass: 30. Call after `lockUser` */
export function payCheckpoint(
  tx: Tx,
  userId: string,
  checkpointId: string,
  now: Date
): Promise<number> {
  return award(tx, userId, `checkpoint:${checkpointId}`, XP_REWARDS.checkpoint, now);
}

export const reviewKey = (now: Date): string => `review:${now.toISOString().slice(0, 10)}`;

/**
 * The daily review: 10, once a UTC day. 0 for an account with no finished lesson (the review's
 * questions come from finished lessons)
 */
export function payReview(prisma: Prisma, userId: string, now: Date): Promise<number> {
  return prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const finished = await tx.learningProgress.count({
      where: { userId, status: 'completed', itemId: { startsWith: 'lesson-' } },
    });
    if (finished === 0) return 0;
    return award(tx, userId, reviewKey(now), XP_REWARDS.review, now);
  });
}
