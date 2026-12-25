import type { FastifyInstance } from 'fastify';
import type {
  AdminLessonFeedbackPage,
  AdminLessonFeedbackQuery,
  LessonFeedbackStatus,
  LessonFeedbackTag,
} from '@crypto-dashboard/sdk';
import type { Prisma } from '../../../generated/prisma/client.js';
import { LESSON_FEEDBACK_STATUSES, LESSON_FEEDBACK_TAGS } from '../../constants.js';
import { cleanText } from '../../lib/cleanText.js';
import { likeLiteral } from '../../services/LessonFeedback.js';
import { requireAdmin } from '../../lib/requireAdmin.js';
import { getRetentionReport } from '../../services/RetentionMetrics.js';

// ─── SHARED RESPONSE SCHEMAS ────────────────────────────────────────────────

const errorResponse = {
  type: 'object',
  properties: {
    error: { type: 'string' },
  },
};

const rateSchema = {
  type: 'object',
  required: ['eligible', 'count'],
  properties: {
    eligible: { type: 'integer' },
    count: { type: 'integer' },
  },
};

const tourFunnelSchema = {
  type: 'object',
  required: ['itemId', 'started', 'completed', 'steps'],
  properties: {
    itemId: { type: 'string' },
    started: { type: 'integer' },
    completed: { type: 'integer' },
    steps: {
      type: 'array',
      items: {
        type: 'object',
        required: ['stepId', 'viewers', 'closedHere'],
        properties: {
          stepId: { type: 'string' },
          viewers: { type: 'integer' },
          closedHere: { type: 'integer' },
        },
      },
    },
    rating: {
      type: 'object',
      required: ['count', 'average'],
      properties: { count: { type: 'integer' }, average: { type: 'number' } },
    },
  },
};

const cohortSchema = {
  type: 'object',
  required: [
    'weekStart',
    'signups',
    'verified',
    'activated',
    'medianHoursToFirstOrder',
    'activeWeek1',
    'activeWeek2',
    'activeWeek4',
    'resetUsers',
    'firstOrderWithStopLoss',
  ],
  properties: {
    weekStart: { type: 'string', nullable: true },
    signups: { type: 'integer' },
    verified: { type: 'integer' },
    activated: rateSchema,
    medianHoursToFirstOrder: { type: 'number', nullable: true },
    activeWeek1: rateSchema,
    activeWeek2: rateSchema,
    activeWeek4: rateSchema,
    resetUsers: { type: 'integer' },
    firstOrderWithStopLoss: rateSchema,
  },
};

const feedbackItemSchema = {
  type: 'object',
  required: [
    'id',
    'lessonId',
    'lessonNumber',
    'text',
    'tags',
    'rating',
    'status',
    'createdAt',
    'username',
    'email',
  ],
  properties: {
    id: { type: 'string' },
    lessonId: { type: 'string' },
    lessonNumber: { type: 'integer' },
    text: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    rating: { type: ['integer', 'null'] },
    status: { type: 'string' },
    createdAt: { type: 'string' },
    username: { type: 'string' },
    email: { type: 'string' },
  },
};

const idResponse = { type: 'object', required: ['id'], properties: { id: { type: 'string' } } };

const idParams = {
  type: 'object',
  additionalProperties: false,
  required: ['id'],
  properties: { id: { type: 'string', maxLength: 40 } },
};

/** The sort asked for, then newest first, then the id so that pages never overlap */
function feedbackOrder(
  sort: NonNullable<AdminLessonFeedbackQuery['sort']>,
  order: 'asc' | 'desc'
): Prisma.LessonFeedbackOrderByWithRelationInput[] {
  if (sort === 'lesson') return [{ lessonNumber: order }, { createdAt: 'desc' }, { id: 'desc' }];
  if (sort === 'rating') {
    return [{ rating: { sort: order, nulls: 'last' } }, { createdAt: 'desc' }, { id: 'desc' }];
  }
  return [{ createdAt: order }, { id: order }];
}

// ─── ROUTES ─────────────────────────────────────────────────────────────────

export async function adminRoutes(app: FastifyInstance) {
  // ─── GET /metrics/retention ───────────────────────────────────────────────
  app.get(
    '/metrics/retention',
    {
      schema: {
        tags: ['Admin'],
        summary: 'Retention metrics by weekly signup cohort (admin)',
        description:
          'Aggregates only, from existing tables: signups, activation, return by week. ' +
          'Cached for 10 minutes. Admin only.',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            required: [
              'generatedAt',
              'windowWeeks',
              'truncated',
              'activityTrackedSince',
              'tourFunnel',
              'totals',
              'cohorts',
            ],
            properties: {
              generatedAt: { type: 'string' },
              windowWeeks: { type: 'integer' },
              truncated: { type: 'boolean' },
              activityTrackedSince: { type: 'string', nullable: true },
              tourFunnel: { type: 'array', items: tourFunnelSchema },
              totals: cohortSchema,
              cohorts: { type: 'array', items: cohortSchema },
            },
          },
          401: errorResponse,
          403: errorResponse,
        },
      },
      config: {
        rateLimit: {
          max: 30,
          timeWindow: '1 minute',
        },
      },
      onRequest: [app.authenticate, requireAdmin],
    },
    async (_request, reply) => {
      return reply.send(await getRetentionReport(app.prisma));
    }
  );

  // ─── GET /feedback ────────────────────────────────────────────────────────
  app.get<{ Querystring: AdminLessonFeedbackQuery }>(
    '/feedback',
    {
      schema: {
        tags: ['Admin'],
        summary: 'Lesson feedback: filter, search, sort, page (admin)',
        security: [{ bearerAuth: [] }],
        querystring: {
          type: 'object',
          additionalProperties: false,
          properties: {
            lessonNumber: { type: 'integer', minimum: 1, maximum: 200 },
            status: { type: 'string', enum: [...LESSON_FEEDBACK_STATUSES] },
            tag: { type: 'string', enum: [...LESSON_FEEDBACK_TAGS] },
            rating: { type: 'integer', minimum: 1, maximum: 5 },
            q: { type: 'string', maxLength: 100 },
            sort: { type: 'string', enum: ['createdAt', 'lesson', 'rating'], default: 'createdAt' },
            order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
            page: { type: 'integer', minimum: 1, maximum: 100_000, default: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100, default: 25 },
          },
        },
        response: {
          200: {
            type: 'object',
            required: ['items', 'total', 'page', 'pageSize'],
            properties: {
              items: { type: 'array', items: feedbackItemSchema },
              total: { type: 'integer' },
              page: { type: 'integer' },
              pageSize: { type: 'integer' },
            },
          },
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
        },
      },
      config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
      onRequest: [app.authenticate, requireAdmin],
    },
    async (request, reply) => {
      const {
        lessonNumber,
        status,
        tag,
        rating,
        sort = 'createdAt',
        order = 'desc',
        page = 1,
        pageSize = 25,
      } = request.query;
      // 🔐 A NUL byte would make Postgres refuse the query
      const q = cleanText(request.query.q ?? '').trim();
      const contains = { contains: likeLiteral(q), mode: 'insensitive' as const };
      const where: Prisma.LessonFeedbackWhereInput = {
        ...(lessonNumber !== undefined && { lessonNumber }),
        ...(status !== undefined && { status }),
        ...(tag !== undefined && { tags: { has: tag } }),
        ...(rating !== undefined && { rating }),
        ...(q && {
          OR: [{ text: contains }, { user: { username: contains } }, { user: { email: contains } }],
        }),
      };
      const [rows, total] = await Promise.all([
        app.prisma.lessonFeedback.findMany({
          where,
          orderBy: feedbackOrder(sort, order),
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { user: { select: { username: true, email: true } } },
        }),
        app.prisma.lessonFeedback.count({ where }),
      ]);
      const body: AdminLessonFeedbackPage = {
        items: rows.map((r) => ({
          id: r.id,
          lessonId: r.lessonId,
          lessonNumber: r.lessonNumber,
          text: r.text,
          tags: r.tags as LessonFeedbackTag[],
          rating: r.rating,
          status: r.status as LessonFeedbackStatus,
          createdAt: r.createdAt.toISOString(),
          username: r.user.username,
          email: r.user.email,
        })),
        total,
        page,
        pageSize,
      };
      return reply.send(body);
    }
  );

  // ─── PATCH /feedback/:id ──────────────────────────────────────────────────
  app.patch<{ Params: { id: string }; Body: { status: LessonFeedbackStatus } }>(
    '/feedback/:id',
    {
      schema: {
        tags: ['Admin'],
        summary: 'Set the status of a lesson feedback (admin)',
        security: [{ bearerAuth: [] }],
        params: idParams,
        body: {
          type: 'object',
          additionalProperties: false,
          required: ['status'],
          properties: { status: { type: 'string', enum: [...LESSON_FEEDBACK_STATUSES] } },
        },
        response: {
          200: idResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
      onRequest: [app.authenticate, requireAdmin],
    },
    async (request, reply) => {
      const { id } = request.params;
      const { count } = await app.prisma.lessonFeedback.updateMany({
        where: { id },
        data: { status: request.body.status },
      });
      if (count === 0) return reply.status(404).send({ error: 'Feedback not found' });
      return reply.send({ id });
    }
  );

  // ─── DELETE /feedback/:id ─────────────────────────────────────────────────
  app.delete<{ Params: { id: string } }>(
    '/feedback/:id',
    {
      schema: {
        tags: ['Admin'],
        summary: 'Delete a lesson feedback (admin)',
        security: [{ bearerAuth: [] }],
        params: idParams,
        response: { 200: idResponse, 401: errorResponse, 403: errorResponse, 404: errorResponse },
      },
      onRequest: [app.authenticate, requireAdmin],
    },
    async (request, reply) => {
      const { id } = request.params;
      const { count } = await app.prisma.lessonFeedback.deleteMany({ where: { id } });
      if (count === 0) return reply.status(404).send({ error: 'Feedback not found' });
      return reply.send({ id });
    }
  );
}
