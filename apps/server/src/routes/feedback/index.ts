/**
 * POST /api/feedback/lesson — a signed-in learner's feedback on a lesson, stored for the admin.
 * 🔐 The text is never logged.
 */

import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { LessonFeedbackRequest } from '@crypto-dashboard/sdk';
import {
  LEARN_LESSON_IDS,
  LESSON_FEEDBACK_MAX_PER_USER,
  LESSON_FEEDBACK_TAGS,
  LESSON_FEEDBACK_TEXT_MAX,
} from '../../constants.js';
import { cleanText } from '../../lib/cleanText.js';
import { clientIp } from '../../lib/clientIp.js';
import { SlidingWindowLimiter } from '../../lib/slidingLimiter.js';

// ─── LIMITS ─────────────────────────────────────────────────────────────────

/** 🔐 Per visitor */
export const FEEDBACK_RATE_LIMIT = {
  max: 10,
  timeWindow: '1 hour',
  keyGenerator: (request: FastifyRequest) => clientIp(request),
};

/** 🔐 Per account, whatever address it comes from (in memory: one Fly machine) */
const accountHour = new SlidingWindowLimiter(10, 60 * 60_000);
const accountDay = new SlidingWindowLimiter(30, 24 * 60 * 60_000);

/** Takes a slot in both windows or in neither; the returned function gives them back */
function takeSlots(userId: string): (() => void) | null {
  if (!accountHour.allow(userId)) return null;
  if (!accountDay.allow(userId)) {
    accountHour.refund(userId);
    return null;
  }
  return () => {
    accountHour.refund(userId);
    accountDay.refund(userId);
  };
}

/** For tests: start every window empty */
export function resetFeedbackLimits(): void {
  accountHour.reset();
  accountDay.reset();
}

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const errorResponse = {
  type: 'object',
  properties: {
    error: { type: 'string' },
  },
};

// ─── ROUTES ─────────────────────────────────────────────────────────────────

export async function feedbackRoutes(app: FastifyInstance) {
  app.post<{ Body: LessonFeedbackRequest }>(
    '/lesson',
    {
      onRequest: [app.authenticate],
      config: { rateLimit: FEEDBACK_RATE_LIMIT },
      schema: {
        tags: ['Feedback'],
        summary: 'Send feedback on a lesson',
        description: 'Signed-in users only. At least one tag or some text.',
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          additionalProperties: false,
          required: ['lessonId', 'lessonNumber', 'text', 'tags'],
          properties: {
            lessonId: { type: 'string', maxLength: 40, enum: [...LEARN_LESSON_IDS] },
            lessonNumber: { type: 'integer', minimum: 1, maximum: 200 },
            text: { type: 'string', maxLength: LESSON_FEEDBACK_TEXT_MAX },
            tags: {
              type: 'array',
              maxItems: LESSON_FEEDBACK_TAGS.length,
              uniqueItems: true,
              items: { type: 'string', enum: [...LESSON_FEEDBACK_TAGS] },
            },
            rating: { type: 'integer', minimum: 1, maximum: 5 },
          },
        },
        response: {
          201: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } },
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          429: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };

      // 🔐 The token can outlive the account, so it is read now
      const account = await app.prisma.user.findUnique({
        where: { id: userId },
        select: { deletionRequestedAt: true },
      });
      if (!account) return reply.status(401).send({ error: 'Unauthorized' });
      if (account.deletionRequestedAt) {
        return reply
          .status(403)
          .send({ error: 'This account is being deleted and cannot send feedback.' });
      }

      const { lessonId, lessonNumber, tags, rating } = request.body;
      const text = cleanText(request.body.text).trim();
      if (!text && tags.length === 0) {
        return reply.status(400).send({ error: 'Pick a tag or write a few words.' });
      }

      const giveBack = takeSlots(userId);
      if (!giveBack) {
        return reply.status(429).send({ error: 'Too much feedback. Please try again later.' });
      }
      try {
        // Two requests at once may pass the count together; the limits above bound the overshoot
        const stored = await app.prisma.lessonFeedback.count({ where: { userId } });
        if (stored >= LESSON_FEEDBACK_MAX_PER_USER) {
          giveBack();
          return reply.status(429).send({ error: 'You have reached the feedback limit.' });
        }
        const { id } = await app.prisma.lessonFeedback.create({
          data: { userId, lessonId, lessonNumber, text, tags, rating: rating ?? null },
          select: { id: true },
        });
        return reply.status(201).send({ id });
      } catch (err) {
        giveBack();
        throw err;
      }
    }
  );
}
