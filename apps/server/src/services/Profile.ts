/** The profile page's numbers, all read from rows the account already has */

import type { FastifyInstance } from 'fastify';
import type { LeaderboardResponse, ProfileResponse } from '@crypto-dashboard/sdk';
import { LEARN_LESSON_IDS } from '../constants.js';
import { loadStreak } from './Habits.js';
import { isCheckpoint, isStaleRow, lessonOf, versionRange } from './LearnVersions.js';
import { currentLeague } from './Leagues.js';
import { weekStartOf } from './leagueRules.js';
import { utcDay } from './UserActivity.js';

type Prisma = FastifyInstance['prisma'];

/** The percentile is shown only once this many learners have finished a lesson */
export const PERCENTILE_MIN_LEARNERS = 50;
const PERCENTILE_TTL_MS = 10 * 60_000;

/** The share of learners (with a finished lesson) who have finished fewer lessons than this one */
export function percentileOf(mine: number, counts: readonly number[]): number | null {
  if (counts.length < PERCENTILE_MIN_LEARNERS || mine === 0) return null;
  return Math.floor((counts.filter((n) => n < mine).length / counts.length) * 100);
}

// One count over everyone, shared by every profile read for a few minutes (one number per learner)
const countsCache = new WeakMap<object, { at: number; counts: number[] }>();

async function lessonCounts(prisma: Prisma, now: Date): Promise<number[]> {
  const cached = countsCache.get(prisma);
  if (cached && now.getTime() - cached.at < PERCENTILE_TTL_MS) return cached.counts;
  // The same rows a profile counts as its own: current versions only, filtered in the database
  const current = LEARN_LESSON_IDS.map((itemId) => {
    const { from, to } = versionRange(itemId)!;
    return { itemId, step: { gte: from, lt: to } };
  });
  const rows = await prisma.learningProgress.groupBy({
    by: ['userId'],
    where: { status: 'completed', OR: current },
    _count: { _all: true },
  });
  const counts = rows.map((r) => r._count._all);
  countsCache.set(prisma, { at: now.getTime(), counts });
  return counts;
}

/** The finished rows of the current versions: lessons and passed checkpoints */
export async function finishedItems(prisma: Prisma, userId: string) {
  const rows = await prisma.learningProgress.findMany({
    where: { userId, status: 'completed' },
    select: { itemId: true, step: true },
  });
  return rows.filter((r) => !isStaleRow(r)).map((r) => r.itemId);
}

export async function loadProfile(
  prisma: Prisma,
  userId: string,
  now: Date,
  zone: string | undefined
): Promise<ProfileResponse | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      avatarId: true,
      dailyGoalMinutes: true,
      ladderHidden: true,
      reminderHour: true,
    },
  });
  if (!user) return null;
  const [time, today, xp, week, league, done, streak, counts] = await Promise.all([
    prisma.learningTime.aggregate({ where: { userId }, _sum: { seconds: true } }),
    prisma.learningTime.findUnique({
      where: { userId_day: { userId, day: utcDay(now) } },
      select: { seconds: true },
    }),
    prisma.xpEvent.aggregate({ where: { userId }, _sum: { amount: true } }),
    prisma.xpEvent.aggregate({
      where: { userId, createdAt: { gte: weekStartOf(now) } },
      _sum: { amount: true },
    }),
    currentLeague(prisma, userId, now),
    finishedItems(prisma, userId),
    loadStreak(prisma, userId, now, zone),
    lessonCounts(prisma, now),
  ]);
  const lessonsCompleted = done.filter((id) => lessonOf(id) !== null).length;
  return {
    avatarId: user.avatarId as ProfileResponse['avatarId'],
    dailyGoalMinutes: user.dailyGoalMinutes as ProfileResponse['dailyGoalMinutes'],
    ladderVisible: !user.ladderHidden,
    reminderHour: user.reminderHour,
    totalSeconds: time._sum.seconds ?? 0,
    todaySeconds: today?.seconds ?? 0,
    totalXp: xp._sum.amount ?? 0,
    weekXp: week._sum.amount ?? 0,
    league: league as LeaderboardResponse['league'],
    lessonsCompleted,
    passedCheckpoints: done.filter(isCheckpoint) as ProfileResponse['passedCheckpoints'],
    streakDays: streak.streakDays,
    streakFreezes: streak.streakFreezes,
    percentile: percentileOf(lessonsCompleted, counts),
  };
}

/** Everything this feature stores about one account, for Export My Data */
export async function exportProfileData(prisma: Prisma, userId: string) {
  const [user, time, xp, members, feedback] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        avatarId: true,
        dailyGoalMinutes: true,
        ladderHidden: true,
        reminderHour: true,
        timeZone: true,
        lastReminderOn: true,
      },
    }),
    prisma.learningTime.findMany({ where: { userId }, orderBy: { day: 'asc' } }),
    prisma.xpEvent.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
    prisma.leagueMember.findMany({ where: { userId }, orderBy: { weekStart: 'asc' } }),
    prisma.lessonFeedback.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
  ]);
  if (!user) return null;
  const date = (d: Date) => d.toISOString().slice(0, 10);
  return {
    settings: {
      avatarId: user.avatarId,
      dailyGoalMinutes: user.dailyGoalMinutes,
      ladderVisible: !user.ladderHidden,
      reminderHour: user.reminderHour,
      timeZone: user.timeZone,
      lastReminderOn: user.lastReminderOn,
    },
    learningTime: time.map((t) => ({
      day: date(t.day),
      seconds: t.seconds,
      lastAt: t.lastAt.toISOString(),
    })),
    xp: xp.map((e) => ({ key: e.key, amount: e.amount, createdAt: e.createdAt.toISOString() })),
    leagueWeeks: members.map((m) => ({
      weekStart: date(m.weekStart),
      league: m.league,
      groupNo: m.groupNo,
      xp: m.xp,
      xpAt: m.xpAt?.toISOString() ?? null,
    })),
    lessonFeedback: feedback.map((f) => ({
      lessonId: f.lessonId,
      lessonNumber: f.lessonNumber,
      text: f.text,
      tags: f.tags,
      rating: f.rating,
      createdAt: f.createdAt.toISOString(),
    })),
  };
}
