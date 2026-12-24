import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { UpdateProfileRequest } from '@crypto-dashboard/sdk';
import {
  AVATAR_IDS,
  AVATAR_UNLOCKS,
  DAILY_GOAL_MINUTES,
  LEARN_CHECKPOINT_IDS,
} from '../../constants.js';
import { knownZone } from '../../services/Habits.js';
import { joinLeague } from '../../services/Leagues.js';
import { exportProfileData, finishedItems, loadProfile } from '../../services/Profile.js';

const errorResponse = {
  type: 'object',
  properties: { error: { type: 'string' } },
};

// 🔐 Bounded; an unknown zone counts in UTC and is never stored
const zoneHeader = {
  type: 'object',
  properties: { 'x-time-zone': { type: 'string', maxLength: 64 } },
};

const profileResponse = {
  type: 'object',
  required: [
    'avatarId',
    'dailyGoalMinutes',
    'ladderVisible',
    'reminderHour',
    'totalSeconds',
    'todaySeconds',
    'totalXp',
    'weekXp',
    'league',
    'lessonsCompleted',
    'passedCheckpoints',
    'streakDays',
    'streakFreezes',
    'percentile',
  ],
  properties: {
    avatarId: { type: ['string', 'null'] },
    dailyGoalMinutes: { type: 'integer' },
    ladderVisible: { type: 'boolean' },
    reminderHour: { type: ['integer', 'null'] },
    totalSeconds: { type: 'integer' },
    todaySeconds: { type: 'integer' },
    totalXp: { type: 'integer' },
    weekXp: { type: 'integer' },
    league: { type: 'integer' },
    lessonsCompleted: { type: 'integer' },
    passedCheckpoints: {
      type: 'array',
      items: { type: 'string', enum: [...LEARN_CHECKPOINT_IDS] },
    },
    streakDays: { type: 'integer' },
    streakFreezes: { type: 'integer' },
    percentile: { type: ['integer', 'null'] },
  },
};

const nullableString = { type: ['string', 'null'] };
const exportResponse = {
  type: 'object',
  required: ['settings', 'learningTime', 'xp', 'leagueWeeks', 'lessonFeedback'],
  properties: {
    settings: {
      type: 'object',
      properties: {
        avatarId: nullableString,
        dailyGoalMinutes: { type: 'integer' },
        ladderVisible: { type: 'boolean' },
        reminderHour: { type: ['integer', 'null'] },
        timeZone: nullableString,
        lastReminderOn: nullableString,
      },
    },
    learningTime: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'string' },
          seconds: { type: 'integer' },
          lastAt: { type: 'string' },
        },
      },
    },
    xp: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          amount: { type: 'integer' },
          createdAt: { type: 'string' },
        },
      },
    },
    leagueWeeks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          weekStart: { type: 'string' },
          league: { type: 'integer' },
          groupNo: { type: 'integer' },
          xp: { type: 'integer' },
          xpAt: nullableString,
        },
      },
    },
    lessonFeedback: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          lessonId: { type: 'string' },
          lessonNumber: { type: 'integer' },
          text: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          rating: { type: ['integer', 'null'] },
          createdAt: { type: 'string' },
        },
      },
    },
  },
};

const zoneOf = (request: FastifyRequest): string | undefined => {
  const tz = request.headers['x-time-zone'];
  return typeof tz === 'string' ? tz : undefined;
};

/** The learner's profile. Prefix: /api/profile */
export async function profileRoutes(app: FastifyInstance) {
  const send = async (request: FastifyRequest, reply: FastifyReply, userId: string) => {
    const profile = await loadProfile(app.prisma, userId, new Date(), zoneOf(request));
    if (!profile) return reply.status(401).send({ error: 'User not found' });
    return reply.send(profile);
  };

  // ─── GET (the prefix itself) ──────────────────────────────────────────────
  app.get(
    '',
    {
      schema: {
        tags: ['Profile'],
        summary: 'The learner’s settings, XP, league, streak and badges',
        security: [{ bearerAuth: [] }],
        headers: zoneHeader,
        response: { 200: profileResponse, 400: errorResponse, 401: errorResponse },
      },
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      await joinLeague(app, userId, new Date());
      return send(request, reply, userId);
    }
  );

  // ─── PATCH (the prefix itself) ────────────────────────────────────────────
  app.patch(
    '',
    {
      schema: {
        tags: ['Profile'],
        summary: 'Change the avatar, daily goal, ladder switch or reminder',
        description:
          'A locked avatar is 403, as is a reminder for an unverified address. The reminder’s ' +
          'time zone is the `X-Time-Zone` header, kept only while a reminder is on.',
        security: [{ bearerAuth: [] }],
        headers: zoneHeader,
        body: {
          type: 'object',
          additionalProperties: false,
          properties: {
            avatarId: { type: ['string', 'null'], enum: [...AVATAR_IDS, null] },
            dailyGoalMinutes: { type: 'integer', enum: [...DAILY_GOAL_MINUTES] },
            ladderVisible: { type: 'boolean' },
            reminderHour: { type: ['integer', 'null'], minimum: 0, maximum: 23 },
          },
        },
        response: {
          200: profileResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
        },
      },
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const body = request.body as UpdateProfileRequest;
      const user = await app.prisma.user.findUnique({
        where: { id: userId },
        select: { avatarId: true, emailVerifiedAt: true, reminderHour: true },
      });
      if (!user) return reply.status(401).send({ error: 'User not found' });

      // 🔐 The lock is checked here, not only in the picker
      const needs = body.avatarId ? AVATAR_UNLOCKS[body.avatarId] : undefined;
      if (needs && body.avatarId !== user.avatarId) {
        const done = await finishedItems(app.prisma, userId);
        if (!done.includes(needs)) {
          return reply.status(403).send({ error: 'That avatar is still locked' });
        }
      }
      // 🔐 Never mail an address nobody has proved is theirs
      if (typeof body.reminderHour === 'number' && !user.emailVerifiedAt) {
        return reply.status(403).send({ error: 'Verify your e-mail address first' });
      }

      const reminderHour = body.reminderHour === undefined ? user.reminderHour : body.reminderHour;
      const header = zoneOf(request);
      const zone = header ? knownZone(header) : null;
      const data = {
        ...(body.avatarId !== undefined && { avatarId: body.avatarId }),
        ...(body.dailyGoalMinutes !== undefined && { dailyGoalMinutes: body.dailyGoalMinutes }),
        ...(body.ladderVisible !== undefined && { ladderHidden: !body.ladderVisible }),
        ...(body.reminderHour !== undefined && { reminderHour: body.reminderHour }),
        // The zone is a rough location: kept only while the reminder needs it
        ...(reminderHour === null ? { timeZone: null } : zone ? { timeZone: zone } : {}),
      };
      await app.prisma.user.updateMany({ where: { id: userId }, data });
      // Joining again takes effect at once
      await joinLeague(app, userId, new Date());
      return send(request, reply, userId);
    }
  );

  // ─── GET /export ──────────────────────────────────────────────────────────
  app.get(
    '/export',
    {
      schema: {
        tags: ['Profile'],
        summary: 'What the profile feature stores about the account (Export My Data)',
        security: [{ bearerAuth: [] }],
        response: { 200: exportResponse, 401: errorResponse },
      },
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const data = await exportProfileData(app.prisma, userId);
      if (!data) return reply.status(401).send({ error: 'User not found' });
      return reply.send(data);
    }
  );
}
