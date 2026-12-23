import type { FastifyInstance } from 'fastify';
import type { LearnItemId, LearnStatus } from '@crypto-dashboard/sdk';
import {
  HABIT_BADGE_IDS,
  LEARN_EVENT_ITEM_IDS,
  LEARN_EVENT_NAMES,
  LEARN_ITEM_IDS,
} from '../../constants.js';
import { loadHabits } from '../../services/Habits.js';
import { recordLearningEvent } from '../../services/LearningEvents.js';
import {
  isCheckpoint,
  isStaleRow,
  lessonOf,
  outsideVersion,
  staleWhere,
  versionRange,
} from '../../services/LearnVersions.js';
import { recordTime } from '../../services/LearningTime.js';
import { joinLeague } from '../../services/Leagues.js';
import { lockUser, payCheckpoint, payLesson, payOwedLesson, payReview } from '../../services/Xp.js';

// ─── SHARED RESPONSE SCHEMAS ────────────────────────────────────────────────

const errorResponse = {
  type: 'object',
  properties: {
    error: { type: 'string' },
  },
};

const itemSchema = {
  type: 'object',
  required: ['itemId', 'status', 'updatedAt'],
  properties: {
    itemId: { type: 'string', enum: [...LEARN_ITEM_IDS] },
    status: { type: 'string', enum: ['completed', 'dismissed', 'started'] },
    /** A lesson's furthest screen, as the funnel's step number (`lesson-02.<n>`) */
    step: { type: 'integer' },
    updatedAt: { type: 'string' },
  },
};

interface ItemRow {
  itemId: string;
  status: string;
  step?: number | null;
  updatedAt: Date;
}

// A finished lesson keeps its finish's step in the row (its version), but answers without one: it
// no longer has a "furthest screen"
const toItem = (r: ItemRow) => ({
  itemId: r.itemId as LearnItemId,
  status: r.status as LearnStatus,
  ...(r.status === 'started' && typeof r.step === 'number' ? { step: r.step } : {}),
  updatedAt: r.updatedAt.toISOString(),
});

/**
 * A finished Lesson 1 means the welcome card is done with (the reset migration's rule too): saved
 * as its dismissal, inside the caller's transaction, never twice
 */
const dismissWelcomeCard = (
  tx: Pick<FastifyInstance['prisma'], 'learningProgress'>,
  userId: string
) =>
  tx.learningProgress.createMany({
    data: [{ userId, itemId: 'welcome-card', status: 'dismissed' }],
    skipDuplicates: true,
  });

const ROW = { itemId: true, status: true, step: true, updatedAt: true } as const;

/**
 * A lesson's furthest screen is stored as its funnel step number, which includes the lesson's
 * `stepBase`. A rebuild raises it past every step the lesson used before (its last version's
 * `stepBase` + screens; the client's lessons test records them), never lowers it. Room for many
 * rebuilds; a SmallInt column
 */
const MAX_STEP = 999;

// ─── ROUTES ─────────────────────────────────────────────────────────────────

/**
 * What the account remembers about the guided tours. The item ids are an allowlist, so a user holds
 * at most `LEARN_ITEM_IDS.length` rows: nothing here can grow.
 */
export async function learnRoutes(app: FastifyInstance) {
  // ─── GET /progress ────────────────────────────────────────────────────────
  app.get(
    '/progress',
    {
      schema: {
        tags: ['Learn'],
        summary: 'The tours this account has finished and the offers it has dismissed',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            required: ['items'],
            properties: { items: { type: 'array', items: itemSchema } },
          },
          401: errorResponse,
        },
      },
      config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const rows = await app.prisma.learningProgress.findMany({
        where: { userId },
        select: ROW,
      });
      const items = rows.filter((r) => !isStaleRow(r)).map(toItem);
      // Lesson 1 finished in its earlier version after the reset (an old API machine during the
      // rollout): the welcome card is answered as dismissed, as the migration did for earlier
      // finishes. Saved by the start that takes that row over (PUT), never by this read.
      // (Weighed, review round 23: running the reset after the rollout instead would drop this and
      // the takeover, but it needs a post-deploy step in deploy.yml (Fly runs migrations before the
      // swap) and a rollback would let old machines write again; these cases cost a few lines and
      // hold either way)
      const oldLesson1Done = rows.some(
        (r) => r.itemId === 'lesson-01' && r.status === 'completed' && isStaleRow(r)
      );
      if (oldLesson1Done && !rows.some((r) => r.itemId === 'welcome-card')) {
        items.push(
          toItem({ itemId: 'welcome-card', status: 'dismissed', step: null, updatedAt: new Date() })
        );
      }
      return reply.send({ items });
    }
  );

  // ─── PUT /progress/:itemId ────────────────────────────────────────────────
  app.put(
    '/progress/:itemId',
    {
      schema: {
        tags: ['Learn'],
        summary: 'Mark a tour finished, an offer dismissed, or how far a lesson has got',
        description:
          'Idempotent. `completed` is never downgraded: a dismissal or a start after a completion is a no-op. ' +
          '`started` takes a lesson and its furthest screen as `step` (the funnel step number); the stored step only rises. ' +
          "A lesson's `completed` takes its last screen's `step` too; a checkpoint's `completed` takes its " +
          'question set version as `step`. One from an earlier version (no step, or below its first) gets 409; ' +
          'a step past the current version gets 400. A lesson or a checkpoint is never dismissed (400).',
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          required: ['itemId'],
          additionalProperties: false,
          properties: { itemId: { type: 'string', enum: [...LEARN_ITEM_IDS], maxLength: 40 } },
        },
        body: {
          type: 'object',
          required: ['status'],
          additionalProperties: false,
          properties: {
            status: { type: 'string', enum: ['completed', 'dismissed', 'started'] },
            step: { type: 'integer', minimum: 1, maximum: MAX_STEP },
          },
        },
        response: {
          200: {
            type: 'object',
            required: ['item'],
            properties: {
              item: itemSchema,
              /** XP this finish or pass paid; absent when it paid nothing */
              xpAwarded: { type: 'integer' },
            },
          },
          400: errorResponse,
          401: errorResponse,
          409: errorResponse,
        },
      },
      config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { itemId } = request.params as { itemId: LearnItemId };
      const { status, step } = request.body as { status: LearnStatus; step?: number };
      const lessonId = lessonOf(itemId);
      const range = versionRange(itemId);

      // 🔐 One check of what each kind of item may send, before any write:
      // - a dismissal (an offer, a tour skipped) carries no step, and a lesson or a checkpoint is
      //   never dismissed (such a row would have no version);
      // - a tour or an offer has no versions: no start, no step;
      // - only a lesson is started; a lesson's start and finish say which screen, a checkpoint's
      //   pass its question set; one from an earlier version (no step, or below its floor) is
      //   refused, so a stale client can't undo the resets
      const bad = (error: string) => reply.status(400).send({ error });
      const earlier = () =>
        reply.status(409).send({
          error: lessonId
            ? 'An earlier version of this lesson'
            : 'An earlier version of this checkpoint',
        });
      if (status === 'dismissed') {
        if (range) return bad('A lesson or a checkpoint can’t be dismissed');
        if (step !== undefined) return bad('Only a lesson or a checkpoint takes a step');
      } else if (!range) {
        if (status === 'started') return bad('A start needs a lesson and its step');
        if (step !== undefined) return bad('Only a lesson or a checkpoint takes a step');
      } else if (status === 'started' && (!lessonId || step === undefined)) {
        return bad('A start needs a lesson and its step');
      } else if (outsideVersion(range, step)) {
        // Below the version (or none): an earlier one, 409, which the client drops for good. 🔐 Past
        // it (a lesson's span, a checkpoint's own set): 400, refused so no stored step can reach a
        // later version's range; the client keeps that one (it's what an older API answers a newer
        // client: kept until the API is back, at most 30 days)
        return step === undefined || step < range.from
          ? earlier()
          : bad('A step past this version');
      }

      if (status === 'started') {
        // (checked above; repeated so the types narrow, and so a start never falls through to the
        // finish below whatever changes up there)
        if (!lessonId || step === undefined) return bad('A start needs a lesson and its step');
        // 🔐 Never a downgrade: the row is created if missing, and its step only rises while the
        // lesson is unfinished (a completed row is left as it is)
        const created = await app.prisma.learningProgress.createMany({
          data: [{ userId, itemId, status, step }],
          skipDuplicates: true,
        });
        // A new row, or a raised step: what was asked is what's stored, so no read back
        if (created.count === 1) {
          return reply.send({ item: toItem({ itemId, status, step, updatedAt: new Date() }) });
        }
        const raisedRows = await app.prisma.learningProgress.updateMany({
          where: {
            userId,
            itemId,
            status: 'started',
            OR: [{ step: null }, { step: { lt: step } }],
          },
          data: { step },
        });
        if (raisedRows.count === 1) {
          return reply.send({ item: toItem({ itemId, status, step, updatedAt: new Date() }) });
        }
        const row = await app.prisma.learningProgress.findUnique({
          where: { userId_itemId: { userId, itemId } },
          select: ROW,
        });
        // Not raised: finished, or a step no higher. A finish from an earlier version of the lesson
        // (an old API machine during the rollout) is today's start, taken over only when the row
        // read is one, so the start that changes nothing costs no more. One transaction with Lesson
        // 1's welcome card: that old finish is the only sign the card was done with, so it never
        // goes without the dismissal saved
        if (row && range && isStaleRow(row)) {
          const replaced = await app.prisma.$transaction(async (tx) => {
            // The same range as isStaleRow: below the version, or past its span. An old *finish*
            // first, so whether it was one is decided by the row as the update finds it (not by
            // the read above, which an old machine may have overtaken): only an old Lesson 1
            // finish means the card is done with, as GET reads it
            const stale = { userId, itemId, ...staleWhere(range) };
            const finish = await tx.learningProgress.updateMany({
              where: { ...stale, status: 'completed' },
              data: { status, step },
            });
            if (finish.count === 1) {
              if (itemId === 'lesson-01') await dismissWelcomeCard(tx, userId);
              return finish;
            }
            return tx.learningProgress.updateMany({ where: stale, data: { status, step } });
          });
          if (replaced.count === 1) {
            return reply.send({ item: toItem({ itemId, status, step, updatedAt: new Date() }) });
          }
          // Another request (a second tab) took it over first: answer what is stored now. (Weighed,
          // review after #311: in a rollout an old machine may have stored an old finish here, which
          // GET then hides as stale; the next read settles it, and the client's queue resends)
          const now = await app.prisma.learningProgress.findUnique({
            where: { userId_itemId: { userId, itemId } },
            select: ROW,
          });
          return reply.send({
            item: toItem(now ?? { itemId, status, step, updatedAt: new Date() }),
          });
        }
        return reply.send({
          item: toItem(row ?? { itemId, status, step, updatedAt: new Date() }),
        });
      }

      if (status === 'completed') {
        // (Accepted, review round 24: during a rollout an old API machine may still overwrite a
        // current finish with an old one (no step), which then reads as stale; it needs a second,
        // cached tab finishing the same lesson in those minutes, and old machines can't be changed)
        // A lesson's finish keeps its step: the version it was finished in (a tour's: none). Any
        // step of the current version counts: progress is the learner's own, so a client claiming
        // a finish it didn't reach only changes its own path. (No welcome-card row: the client
        // reads a finished Lesson 1 as the card done with. One is saved only where an old finish is
        // about to be hidden or replaced: the reset migration and the takeover; GET answers one for
        // an old finish in between)
        const save = {
          where: { userId_itemId: { userId, itemId } },
          create: { userId, itemId, status, step: step ?? null },
          update: { status, step: step ?? null },
          select: ROW,
        };
        // A tour pays no XP
        if (!lessonId && !isCheckpoint(itemId)) {
          const row = await app.prisma.learningProgress.upsert(save);
          return reply.send({ item: toItem(row) });
        }
        const now = new Date();
        await joinLeague(app, userId, now);
        // The save and its XP in one transaction: a failure keeps neither, so a resend still pays
        const { row, xp } = await app.prisma.$transaction(async (tx) => {
          await lockUser(tx, userId);
          const before = await tx.learningProgress.findUnique({
            where: save.where,
            select: ROW,
          });
          // Only a first finish pays: a replay of a finished lesson never does (no backfill)
          const first = before?.status !== 'completed' || isStaleRow(before);
          const row = await tx.learningProgress.upsert(save);
          if (!first) {
            return { row, xp: lessonId ? await payOwedLesson(tx, userId, lessonId, now) : 0 };
          }
          const xp = lessonId
            ? await payLesson(tx, userId, lessonId, now)
            : await payCheckpoint(tx, userId, itemId, now);
          return { row, xp };
        });
        return reply.send({ item: toItem(row), ...(xp > 0 ? { xpAwarded: xp } : {}) });
      }

      // 🔐 A dismissal only creates the row: it never overwrites a completion
      await app.prisma.learningProgress.createMany({
        data: [{ userId, itemId, status }],
        skipDuplicates: true,
      });
      const row = await app.prisma.learningProgress.findUnique({
        where: { userId_itemId: { userId, itemId } },
        select: ROW,
      });
      return reply.send({
        item: toItem(row ?? { itemId, status, step: null, updatedAt: new Date() }),
      });
    }
  );

  // ─── POST /events ─────────────────────────────────────────────────────────
  app.post(
    '/events',
    {
      schema: {
        tags: ['Learn'],
        summary: 'Report a guided-tour or lesson event (the funnel: which step people reach)',
        description:
          'Fire-and-forget. 204 once accepted (a repeated step is not stored again; past the per-user cap the oldest rows are pruned); the body is an ' +
          'allowlist: an event name, a tour or lesson id and a `<item>.<n>` step. `lesson_rated` ' +
          'takes a lesson and `<lesson>.<1–5>`, the rating.',
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          required: ['name', 'itemId'],
          additionalProperties: false,
          properties: {
            name: { type: 'string', enum: [...LEARN_EVENT_NAMES] },
            itemId: { type: 'string', enum: [...LEARN_EVENT_ITEM_IDS], maxLength: 40 },
            stepId: { type: 'string', pattern: '^[a-z0-9-]+\\.[0-9]{1,3}$', maxLength: 40 },
          },
        },
        response: { 204: { type: 'null' }, 400: errorResponse, 401: errorResponse },
      },
      config: { rateLimit: { max: 120, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const body = request.body as { name: string; itemId: string; stepId?: string };
      // 🔐 A step belongs to the tour it names: `primer.3` on `buy-first-coin` is nonsense
      if (body.stepId && !body.stepId.startsWith(`${body.itemId}.`)) {
        return reply.status(400).send({ error: 'stepId does not belong to the tour' });
      }
      // 🔐 A rating is a lesson's, and a whole number 1–5 — nothing else rides on this event
      if (body.name === 'lesson_rated') {
        const isLesson = lessonOf(body.itemId) !== null;
        const rating = body.stepId ? Number(body.stepId.slice(body.itemId.length + 1)) : NaN;
        if (!isLesson || !Number.isInteger(rating) || rating < 1 || rating > 5) {
          return reply.status(400).send({ error: 'a rating is a lesson and 1–5' });
        }
      }
      await recordLearningEvent(app.prisma, { userId, ...body });
      return reply.status(204).send();
    }
  );

  // ─── POST /time ───────────────────────────────────────────────────────────
  app.post(
    '/time',
    {
      schema: {
        tags: ['Learn'],
        summary: 'Report time spent learning',
        description:
          'At most 60 seconds a report, and never more than the wall-clock time since the last ' +
          'one (the first report of a UTC day counts as sent).',
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          required: ['seconds'],
          additionalProperties: false,
          properties: { seconds: { type: 'integer', minimum: 1, maximum: 60 } },
        },
        response: {
          200: {
            type: 'object',
            required: ['todaySeconds', 'totalSeconds'],
            properties: { todaySeconds: { type: 'integer' }, totalSeconds: { type: 'integer' } },
          },
          400: errorResponse,
          401: errorResponse,
        },
      },
      config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { seconds } = request.body as { seconds: number };
      const now = new Date();
      await joinLeague(app, userId, now);
      return reply.send(await recordTime(app.prisma, userId, seconds, now));
    }
  );

  // ─── POST /review ─────────────────────────────────────────────────────────
  app.post(
    '/review',
    {
      schema: {
        tags: ['Learn'],
        summary: 'The daily review was finished',
        description:
          'Pays 10 XP once per UTC day, to an account with a finished lesson. `awarded` is the XP ' +
          'paid by this call (0 when it paid nothing).',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            required: ['awarded'],
            properties: { awarded: { type: 'integer' } },
          },
          401: errorResponse,
        },
      },
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const now = new Date();
      await joinLeague(app, userId, now);
      return reply.send({ awarded: await payReview(app.prisma, userId, now) });
    }
  );

  // ─── GET /habits ──────────────────────────────────────────────────────────
  app.get(
    '/habits',
    {
      schema: {
        tags: ['Learn'],
        summary: 'Habit badges and the learning streak',
        description:
          'Counted from rows the account already has. Badges are careful habits (a stop-loss, a ' +
          'journal, a tour) — never profit or how often someone trades. Days are the learner’s ' +
          'own (the `X-Time-Zone` header: their IANA time zone, such as Europe/Zurich; UTC when ' +
          'absent or unknown). A header, never the URL: a URL lands in logs, and the zone is a ' +
          'rough location the privacy policy says is never logged.',
        security: [{ bearerAuth: [] }],
        headers: {
          type: 'object',
          properties: {
            // 🔐 Bounded (every string input is: web.md); IANA names are under 40 characters, so
            // only made-up input over 64 is refused (400). Any text within the bound is never
            // refused: an unknown zone counts in UTC (`dayCounter`), so an odd device zone keeps
            // the streak
            'x-time-zone': { type: 'string', maxLength: 64 },
          },
        },
        response: {
          200: {
            type: 'object',
            required: ['badges', 'learningDays', 'streakDays', 'thisWeek'],
            properties: {
              badges: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['id', 'earned', 'progress', 'target'],
                  properties: {
                    id: { type: 'string', enum: [...HABIT_BADGE_IDS] },
                    earned: { type: 'boolean' },
                    progress: { type: 'integer' },
                    target: { type: 'integer' },
                  },
                },
              },
              learningDays: { type: 'integer' },
              streakDays: { type: 'integer' },
              thisWeek: {
                type: 'array',
                items: { type: 'boolean' },
                minItems: 7,
                maxItems: 7,
                description: 'This week (the learner’s days), Monday first: a learning day or not',
              },
            },
          },
          400: errorResponse,
          401: errorResponse,
        },
      },
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const tz = request.headers['x-time-zone'];
      return reply.send(
        await loadHabits(app.prisma, userId, new Date(), typeof tz === 'string' ? tz : undefined)
      );
    }
  );
}
