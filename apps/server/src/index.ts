import { buildApp } from './app.js';
import { config } from './config.js';
import { logger } from './logger.js';
import { EmailService } from './services/EmailService.js';
import { purgeOldActivity } from './services/UserActivity.js';
import { purgeOldLearningEvents } from './services/LearningEvents.js';
import { purgeOldLessonFeedback } from './services/LessonFeedback.js';
import { runRefreshTokenPurge } from './services/RefreshTokens.js';
import { DIGEST_WINDOW_MS, startErrorDigest } from './lib/errorAlerts.js';
import { startReminderJob } from './services/Reminders.js';
import { startLeagueJob } from './services/Leagues.js';

type AppInstance = Awaited<ReturnType<typeof buildApp>>;

async function startPurgeJob(app: AppInstance) {
  const PURGE_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

  const runPurge = async () => {
    app.log.info('🗑️ Starting daily account purge job...');
    const now = new Date();

    try {
      // 1. 7-day warning pass (23 days after request)
      const warningThreshold = new Date(now.getTime() - 23 * 24 * 60 * 60 * 1000);
      const usersToWarn = await app.prisma.user.findMany({
        where: {
          deletionRequestedAt: { lte: warningThreshold },
          deletionWarningSentAt: null,
        },
      });

      for (const user of usersToWarn) {
        const deletionDate = new Date(
          user.deletionRequestedAt!.getTime() + 30 * 24 * 60 * 60 * 1000
        );
        await EmailService.sendDeletionWarningEmail(user.email, user.username, deletionDate);
        await app.prisma.user.update({
          where: { id: user.id },
          data: { deletionWarningSentAt: now },
        });
      }

      if (usersToWarn.length > 0) {
        app.log.info({ count: usersToWarn.length }, 'Sent 7-day deletion warning emails');
      }

      // 2. Hard-delete pass (30 days after request)
      const deleteThreshold = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const usersToDelete = await app.prisma.user.findMany({
        where: {
          deletionRequestedAt: { lte: deleteThreshold },
        },
      });

      for (const user of usersToDelete) {
        await EmailService.sendDeletionCompletedEmail(user.email, user.username);
        await app.prisma.user.delete({ where: { id: user.id } });
      }

      if (usersToDelete.length > 0) {
        app.log.info({ count: usersToDelete.length }, 'Permanently deleted accounts');
      }
    } catch (err) {
      app.log.error(err, 'Error during account purge job');
    }

    // 3. Activity days past their retention period (privacy policy §7); its own try so a failure
    //    here can't hide the account pass above, nor the other way round
    try {
      const purged = await purgeOldActivity(app.prisma, now);
      if (purged > 0) app.log.info({ count: purged }, 'Purged old activity days');
      const purgedEvents = await purgeOldLearningEvents(app.prisma, now);
      if (purgedEvents > 0) app.log.info({ count: purgedEvents }, 'Purged old learning events');
    } catch (err) {
      app.log.error(err, 'Error purging activity days and learning events');
    }
    try {
      const purged = await purgeOldLessonFeedback(app.prisma, now);
      if (purged > 0) app.log.info({ count: purged }, 'Purged old lesson feedback');
    } catch (err) {
      app.log.error(err, 'Error purging lesson feedback');
    }

    // 4. Expired refresh tokens (rotated rows are kept until they expire, for the theft signal);
    //    its own try, so a failure above never lets the table grow, and its own message (review
    //    on #288)
    await runRefreshTokenPurge(app, now);
  };

  // Run once on startup, then every 24 hours
  void runPurge();
  setInterval(runPurge, PURGE_INTERVAL);
}

try {
  // buildApp is inside try so plugin failures (Prisma, JWT…) are caught and
  // logged cleanly instead of crashing as an unhandled top-level rejection.
  const app = await buildApp();
  await app.listen({ port: config.port, host: '0.0.0.0' });
  app.log.info(`🚀 Server running on http://localhost:${config.port}`);

  // The owner's error digest (M8): production only, never with the test hooks
  if (config.nodeEnv === 'production' && config.alertEmail && !config.testHooks) {
    // Warnings on the EmailService logger: not counted by the digest, so they can't feed it
    const emailLog = logger.child({ service: 'EmailService' });
    startErrorDigest(
      (entries) =>
        EmailService.sendErrorDigest(config.alertEmail, entries, DIGEST_WINDOW_MS / 60_000),
      (err) =>
        emailLog.warn({ err }, 'Error digest not sent — its counts are kept for the next try')
    );
    app.log.info('Error digest on (every 30 minutes, at most 10 a day)');
    if (config.resendFromEmail === 'onboarding@resend.dev') {
      emailLog.warn(
        "RESEND_FROM_EMAIL is Resend's default sender, which only delivers to the Resend account owner: the error digest may not arrive"
      );
    }
  }

  // Opt-in learning reminders, hourly. Safe on every machine: each mail is claimed in the database
  startReminderJob(app);
  // The weekly ladder: every machine checks, the database lets one do the work
  startLeagueJob(app);

  // Run the purge job only on a designated worker/instance.
  if (process.env.RUN_PURGE_JOB === 'true') {
    void startPurgeJob(app);
  }
} catch (err) {
  logger.error(err, 'Fatal startup error');
  process.exit(1);
}
