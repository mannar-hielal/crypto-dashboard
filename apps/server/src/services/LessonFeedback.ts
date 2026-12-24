/**
 * Lesson feedback: retention and Export My Data. The text is never logged.
 */

import type { PrismaClient } from '../../generated/prisma/client.js';
import { LESSON_FEEDBACK_RETENTION_DAYS } from '../constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Prisma's `contains` leaves `%` and `_` as LIKE wildcards: escaped, they are searched as typed */
export const likeLiteral = (s: string): string => s.replace(/[\\%_]/g, '\\$&');

/** Deletes the feedback past the retention period; returns how many went */
export async function purgeOldLessonFeedback(
  prisma: PrismaClient,
  now: Date = new Date()
): Promise<number> {
  const cutoff = new Date(now.getTime() - LESSON_FEEDBACK_RETENTION_DAYS * DAY_MS);
  const { count } = await prisma.lessonFeedback.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  return count;
}
