/**
 * Time spent learning, one row per UTC day. The client reports small slices; the server never
 * credits more than the wall-clock time since the last report, so reports can't be piled up.
 */

import type { FastifyInstance } from 'fastify';
import { utcDay } from './UserActivity.js';
import { lockUser } from './Xp.js';

type Prisma = FastifyInstance['prisma'];

/**
 * What a report is worth: the seconds sent, at most the whole seconds since the last credit. When
 * the clock caps it, `lastAt` moves only by what was credited, so fractions are never lost
 */
export function creditSeconds(
  sent: number,
  lastAt: Date | null,
  now: Date
): { credit: number; lastAt: Date } {
  if (!lastAt) return { credit: sent, lastAt: now };
  const elapsed = Math.max(0, Math.floor((now.getTime() - lastAt.getTime()) / 1000));
  if (sent <= elapsed) return { credit: sent, lastAt: now };
  return { credit: elapsed, lastAt: new Date(lastAt.getTime() + elapsed * 1000) };
}

export async function recordTime(
  prisma: Prisma,
  userId: string,
  sent: number,
  now: Date
): Promise<{ todaySeconds: number; totalSeconds: number }> {
  const day = utcDay(now);
  return prisma.$transaction(async (tx) => {
    // 🔐 Two tabs reporting at once are counted one after the other
    await lockUser(tx, userId);
    const id = { userId_day: { userId, day } };
    const row = await tx.learningTime.findUnique({ where: id });
    // The cap runs across midnight: a day's first report is measured from the day before's last
    const previous =
      row ??
      (await tx.learningTime.findFirst({
        where: { userId },
        orderBy: { day: 'desc' },
        select: { lastAt: true },
      }));
    const next = creditSeconds(sent, previous?.lastAt ?? null, now);
    const todaySeconds = (row?.seconds ?? 0) + next.credit;
    await tx.learningTime.upsert({
      where: id,
      create: { userId, day, seconds: next.credit, lastAt: next.lastAt },
      update: { seconds: todaySeconds, lastAt: next.lastAt },
    });
    const total = await tx.learningTime.aggregate({ where: { userId }, _sum: { seconds: true } });
    return { todaySeconds, totalSeconds: total._sum.seconds ?? 0 };
  });
}
