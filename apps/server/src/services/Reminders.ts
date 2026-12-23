/**
 * The opt-in daily reminder e-mail: checked hourly, at most one a day, at the hour the learner chose
 * in their own time zone, and only when nothing was learned that day.
 */

import type { FastifyInstance } from 'fastify';
import { config } from '../config.js';
import { EmailService } from './EmailService.js';
import { dayCounter, learnedSince } from './Habits.js';

type App = Pick<FastifyInstance, 'prisma' | 'log'>;

const BATCH = 500;
const DAY_MS = 86_400_000;

/** The learner's date (YYYY-MM-DD) and hour; UTC for no zone or an unknown one */
export function localTime(now: Date, zone: string | null): { date: string; hour: number } {
  const date = new Date(dayCounter(zone ?? 'UTC')(now) * DAY_MS).toISOString().slice(0, 10);
  let hour = now.getUTCHours();
  if (zone) {
    try {
      const part = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        hour: 'numeric',
        hourCycle: 'h23',
      })
        .formatToParts(now)
        .find((p) => p.type === 'hour');
      if (part) hour = Number(part.value);
    } catch {
      // an unknown zone: UTC
    }
  }
  return { date, hour };
}

/** Reminders go out only where real mail does: a key set, no test hooks, never under test */
export function remindersEnabled(c: {
  nodeEnv: string;
  resendApiKey: string;
  testHooks: boolean;
}): boolean {
  return c.nodeEnv !== 'test' && Boolean(c.resendApiKey) && !c.testHooks;
}

export async function sendDueReminders(app: App, now: Date = new Date()): Promise<number> {
  let sent = 0;
  let cursor: string | undefined;
  for (;;) {
    const users = await app.prisma.user.findMany({
      where: {
        reminderHour: { not: null },
        emailVerifiedAt: { not: null }, // 🔐 never mail an address nobody has proved is theirs
        deletionRequestedAt: null,
      },
      select: {
        id: true,
        email: true,
        username: true,
        reminderHour: true,
        timeZone: true,
        lastReminderOn: true,
      },
      orderBy: { id: 'asc' },
      take: BATCH,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    for (const user of users) {
      try {
        const { date, hour } = localTime(now, user.timeZone);
        if (hour !== user.reminderHour || user.lastReminderOn === date) continue;
        if (await learnedSince(app.prisma, user.id, now, user.timeZone)) continue;
        // 🔐 Claimed before sending, atomically: two machines (or a re-run) can't both mail, and a
        //    failed send is not retried — at most one a day
        const claimed = await app.prisma.user.updateMany({
          where: {
            id: user.id,
            reminderHour: user.reminderHour,
            OR: [{ lastReminderOn: null }, { lastReminderOn: { not: date } }],
          },
          data: { lastReminderOn: date },
        });
        if (claimed.count !== 1) continue;
        await EmailService.sendLearningReminderEmail(
          user.email,
          user.username,
          `${config.clientUrl}/profile`
        );
        sent += 1;
      } catch (err) {
        app.log.warn({ err, userId: user.id }, 'Learning reminder not sent');
      }
    }
    if (users.length < BATCH) return sent;
    cursor = users[users.length - 1].id;
  }
}

/** Runs now, then a few minutes past every hour (re-aimed each time, so it never drifts) */
export function startReminderJob(app: App): void {
  if (!remindersEnabled(config)) return;
  const HOUR_MS = 3_600_000;
  const run = async () => {
    try {
      const sent = await sendDueReminders(app);
      if (sent > 0) app.log.info({ count: sent }, 'Sent learning reminders');
    } catch (err) {
      app.log.error({ err }, 'Error in the learning reminder job');
    }
    setTimeout(() => void run(), HOUR_MS - (Date.now() % HOUR_MS) + 2 * 60_000).unref();
  };
  void run();
}
