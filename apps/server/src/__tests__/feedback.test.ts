import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import {
  LESSON_FEEDBACK_STATUSES as SDK_STATUSES,
  LESSON_FEEDBACK_TAGS as SDK_TAGS,
  LESSON_FEEDBACK_TEXT_MAX as SDK_TEXT_MAX,
} from '@crypto-dashboard/sdk';

// ─── Mock Prisma ─────────────────────────────────────────────────────────────
vi.mock('../plugins/prisma.js', () => {
  const skipOverride = Symbol.for('skip-override');
  const plugin = async (app: FastifyInstance) => {
    const model = () => ({
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    });
    app.decorate('prisma', {
      user: model(),
      lessonFeedback: model(),
      learningTime: model(),
      xpEvent: model(),
      leagueMember: model(),
    } as never);
  };
  Object.defineProperty(plugin, skipOverride, { value: true });
  return { prismaPlugin: plugin };
});

import { buildApp } from '../app.js';
import {
  LESSON_FEEDBACK_STATUSES,
  LESSON_FEEDBACK_TAGS,
  LESSON_FEEDBACK_TEXT_MAX,
} from '../constants.js';
import { FEEDBACK_RATE_LIMIT, resetFeedbackLimits } from '../routes/feedback/index.js';
import { purgeOldLessonFeedback } from '../services/LessonFeedback.js';

const AT = new Date('2026-12-24T10:00:00.000Z');
let app: FastifyInstance;
let userToken: string;
let adminToken: string;

type Mocks = Record<string, Record<string, ReturnType<typeof vi.fn>>>;
const db = () => app.prisma as unknown as Mocks;
const bearer = (token?: string): Record<string, string> =>
  token ? { authorization: `Bearer ${token}` } : {};

beforeAll(async () => {
  app = await buildApp();
  userToken = app.jwt.sign({ userId: 'u-1', email: 'user@test.com' });
  // ADMIN_EMAIL is admin@test.com in vitest.config.ts
  adminToken = app.jwt.sign({ userId: 'admin-1', email: 'admin@test.com' });
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  vi.clearAllMocks();
  resetFeedbackLimits();
  db().user.findUnique.mockResolvedValue({
    email: 'admin@test.com',
    emailVerifiedAt: AT,
    deletionRequestedAt: null,
  });
  db().lessonFeedback.count.mockResolvedValue(0);
  db().lessonFeedback.create.mockResolvedValue({ id: 'f1' });
  db().lessonFeedback.findMany.mockResolvedValue([]);
  db().lessonFeedback.updateMany.mockResolvedValue({ count: 1 });
  db().lessonFeedback.deleteMany.mockResolvedValue({ count: 1 });
});

it('keeps the same tags, statuses and text limit as the SDK', () => {
  expect([...LESSON_FEEDBACK_TAGS]).toEqual([...SDK_TAGS]);
  expect([...LESSON_FEEDBACK_STATUSES]).toEqual([...SDK_STATUSES]);
  expect(LESSON_FEEDBACK_TEXT_MAX).toBe(SDK_TEXT_MAX);
});

// ─── POST /api/feedback/lesson ───────────────────────────────────────────────

const body = (over: Record<string, unknown> = {}) => ({
  lessonId: 'lesson-02',
  lessonNumber: 3,
  text: 'Card 4 is unclear',
  tags: ['confusing'],
  ...over,
});

const send = (payload: object = body(), token: string | undefined = userToken) =>
  app.inject({ method: 'POST', url: '/api/feedback/lesson', headers: bearer(token), payload });

describe('POST /api/feedback/lesson', () => {
  it('should answer 401 without a token and store nothing', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/feedback/lesson', payload: body() });
    expect(res.statusCode).toBe(401);
    expect(db().lessonFeedback.create).not.toHaveBeenCalled();
  });

  it('should store the feedback, cleaned and trimmed, and answer its id', async () => {
    const res = await send(body({ text: '  Card\u0000 4\u202E  ', rating: 4 }));
    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ id: 'f1' });
    expect(db().lessonFeedback.create.mock.calls[0][0].data).toEqual({
      userId: 'u-1',
      lessonId: 'lesson-02',
      lessonNumber: 3,
      text: 'Card 4',
      tags: ['confusing'],
      rating: 4,
    });
  });

  it.each([
    ['only tags', { text: '' }],
    ['only text', { tags: [] }],
  ])('should accept %s, with no stars', async (_n, over) => {
    expect((await send(body(over))).statusCode).toBe(201);
    expect(db().lessonFeedback.create.mock.calls[0][0].data.rating).toBeNull();
  });

  it.each([
    ['no tag and no text', { text: '  ', tags: [] }],
    ['only hidden characters', { text: '\u200B', tags: [] }],
    ['an unknown lesson', { lessonId: 'lesson-nope' }],
    ['a lesson number of 0', { lessonNumber: 0 }],
    ['a lesson number past 200', { lessonNumber: 201 }],
    ['a text over 500 characters', { text: 'a'.repeat(501) }],
    ['an unknown tag', { tags: ['boring'] }],
    ['a repeated tag', { tags: ['mistake', 'mistake'] }],
    ['0 stars', { rating: 0 }],
    ['6 stars', { rating: 6 }],
  ])('should answer 400 for %s', async (_n, over) => {
    expect((await send(body(over))).statusCode).toBe(400);
    expect(db().lessonFeedback.create).not.toHaveBeenCalled();
  });

  it('should drop a field the schema does not declare', async () => {
    expect((await send(body({ status: 'done' }))).statusCode).toBe(201);
    expect(db().lessonFeedback.create.mock.calls[0][0].data).not.toHaveProperty('status');
  });

  it('should answer 401 for a deleted account', async () => {
    db().user.findUnique.mockResolvedValue(null);
    expect((await send()).statusCode).toBe(401);
    expect(db().lessonFeedback.create).not.toHaveBeenCalled();
  });

  it('should answer 403 for an account pending deletion', async () => {
    db().user.findUnique.mockResolvedValue({ deletionRequestedAt: AT });
    expect((await send()).statusCode).toBe(403);
    expect(db().lessonFeedback.create).not.toHaveBeenCalled();
  });

  it('should answer 429 after 10 in an hour for one account', async () => {
    for (let i = 0; i < 10; i += 1) expect((await send()).statusCode).toBe(201);
    expect((await send()).statusCode).toBe(429);
    expect(db().lessonFeedback.create).toHaveBeenCalledTimes(10);
  });

  it('should allow 30 a day for one account, across hours', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      for (let hour = 0; hour < 3; hour += 1) {
        vi.setSystemTime(AT.getTime() + hour * 61 * 60_000);
        for (let i = 0; i < 10; i += 1) expect((await send()).statusCode).toBe(201);
      }
      vi.setSystemTime(AT.getTime() + 4 * 61 * 60_000);
      expect((await send()).statusCode).toBe(429);
    } finally {
      vi.useRealTimers();
    }
  });

  it('should answer 429 at 300 stored rows, without using up the window', async () => {
    db().lessonFeedback.count.mockResolvedValue(300);
    for (let i = 0; i < 11; i += 1) {
      expect((await send()).json()).toEqual({ error: 'You have reached the feedback limit.' });
    }
    expect(db().lessonFeedback.create).not.toHaveBeenCalled();
  });

  it('should answer a bare 500 when the write fails, and give the slot back', async () => {
    db().lessonFeedback.create.mockRejectedValue(new Error('db secret'));
    for (let i = 0; i < 11; i += 1) {
      const res = await send();
      expect(res.statusCode).toBe(500);
      expect(res.body).not.toContain('db secret');
    }
  });

  it('should also be limited per visitor', () => {
    expect(FEEDBACK_RATE_LIMIT).toMatchObject({ max: 10, timeWindow: '1 hour' });
  });
});

// ─── Admin ───────────────────────────────────────────────────────────────────

const admin = (
  method: 'GET' | 'PATCH' | 'DELETE',
  url: string,
  payload?: object,
  token: string | null = adminToken
) => app.inject({ method, url, payload, headers: bearer(token ?? undefined) });

describe('admin lesson feedback', () => {
  const routes = [
    ['GET', '/api/admin/feedback', undefined],
    ['PATCH', '/api/admin/feedback/f1', { status: 'done' }],
    ['DELETE', '/api/admin/feedback/f1', undefined],
  ] as const;

  it.each(routes)('should refuse %s %s to anyone but the admin', async (method, url, payload) => {
    expect((await admin(method, url, payload, null)).statusCode).toBe(401);
    expect((await admin(method, url, payload, userToken)).statusCode).toBe(403);
    expect(db().lessonFeedback.findMany).not.toHaveBeenCalled();
    expect(db().lessonFeedback.updateMany).not.toHaveBeenCalled();
    expect(db().lessonFeedback.deleteMany).not.toHaveBeenCalled();
  });

  it('should list newest first, 25 a page, with the sender', async () => {
    db().lessonFeedback.findMany.mockResolvedValue([
      {
        id: 'f1',
        userId: 'u-1',
        lessonId: 'lesson-02',
        lessonNumber: 3,
        text: 'hi',
        tags: ['mistake'],
        rating: null,
        status: 'new',
        createdAt: AT,
        user: { username: 'learner', email: 'a@test.com' },
      },
    ]);
    db().lessonFeedback.count.mockResolvedValue(1);
    const res = await admin('GET', '/api/admin/feedback');
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      items: [
        {
          id: 'f1',
          lessonId: 'lesson-02',
          lessonNumber: 3,
          text: 'hi',
          tags: ['mistake'],
          rating: null,
          status: 'new',
          createdAt: AT.toISOString(),
          username: 'learner',
          email: 'a@test.com',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 25,
    });
    expect(db().lessonFeedback.findMany.mock.calls[0][0]).toMatchObject({
      where: {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: 0,
      take: 25,
    });
  });

  it('should apply every filter and the page', async () => {
    await admin(
      'GET',
      '/api/admin/feedback?lessonNumber=3&status=new&tag=mistake&rating=4&q=%20card%00&page=3&pageSize=10'
    );
    const contains = { contains: 'card', mode: 'insensitive' };
    const where = {
      lessonNumber: 3,
      status: 'new',
      tags: { has: 'mistake' },
      rating: 4,
      OR: [{ text: contains }, { user: { username: contains } }, { user: { email: contains } }],
    };
    expect(db().lessonFeedback.findMany.mock.calls[0][0]).toMatchObject({
      where,
      skip: 20,
      take: 10,
    });
    expect(db().lessonFeedback.count).toHaveBeenCalledWith({ where });
  });

  it.each([
    ['sort=lesson&order=asc', [{ lessonNumber: 'asc' }, { createdAt: 'desc' }, { id: 'desc' }]],
    [
      'sort=rating',
      [{ rating: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }, { id: 'desc' }],
    ],
    ['order=asc', [{ createdAt: 'asc' }, { id: 'asc' }]],
  ])('should order by %s', async (query, orderBy) => {
    await admin('GET', `/api/admin/feedback?${query}`);
    expect(db().lessonFeedback.findMany.mock.calls[0][0].orderBy).toEqual(orderBy);
  });

  it.each(['pageSize=101', 'page=0', 'sort=email', 'status=open', 'tag=x', 'rating=6'])(
    'should answer 400 for %s',
    async (query) => {
      expect((await admin('GET', `/api/admin/feedback?${query}`)).statusCode).toBe(400);
    }
  );

  it('should search % and _ as typed, not as wildcards', async () => {
    await admin('GET', '/api/admin/feedback?q=a_%25');
    const { OR } = db().lessonFeedback.findMany.mock.calls[0][0].where;
    expect(OR[0].text.contains).toBe('a\\_\\%');
  });

  it('should set a status', async () => {
    const res = await admin('PATCH', '/api/admin/feedback/f1', { status: 'done' });
    expect(res.json()).toEqual({ id: 'f1' });
    expect(db().lessonFeedback.updateMany).toHaveBeenCalledWith({
      where: { id: 'f1' },
      data: { status: 'done' },
    });
  });

  it('should answer 400 for an unknown status', async () => {
    const res = await admin('PATCH', '/api/admin/feedback/f1', { status: 'open' });
    expect(res.statusCode).toBe(400);
  });

  it('should delete', async () => {
    expect((await admin('DELETE', '/api/admin/feedback/f1')).json()).toEqual({ id: 'f1' });
  });

  it('should answer 404 for an unknown id', async () => {
    db().lessonFeedback.updateMany.mockResolvedValue({ count: 0 });
    db().lessonFeedback.deleteMany.mockResolvedValue({ count: 0 });
    const patch = await admin('PATCH', '/api/admin/feedback/nope', { status: 'done' });
    expect(patch.statusCode).toBe(404);
    expect((await admin('DELETE', '/api/admin/feedback/nope')).statusCode).toBe(404);
  });
});

// ─── Retention and export ────────────────────────────────────────────────────

it('should purge what is older than 180 days', async () => {
  expect(await purgeOldLessonFeedback(app.prisma, AT)).toBe(1);
  expect(db().lessonFeedback.deleteMany).toHaveBeenCalledWith({
    where: { createdAt: { lt: new Date('2026-06-27T10:00:00.000Z') } },
  });
});

it('should put the feedback in Export My Data', async () => {
  db().user.findUnique.mockResolvedValue({
    avatarId: null,
    dailyGoalMinutes: 10,
    ladderHidden: false,
    reminderHour: null,
    timeZone: null,
    lastReminderOn: null,
  });
  for (const m of ['learningTime', 'xpEvent', 'leagueMember']) {
    // eslint-disable-next-line security/detect-object-injection -- a name from the list above
    db()[m].findMany.mockResolvedValue([]);
  }
  const row = {
    lessonId: 'lesson-02',
    lessonNumber: 3,
    text: 'hi',
    tags: ['mistake'],
    rating: null,
  };
  db().lessonFeedback.findMany.mockResolvedValue([
    { id: 'f1', userId: 'u-1', status: 'done', createdAt: AT, ...row },
  ]);
  const res = await app.inject({
    method: 'GET',
    url: '/api/profile/export',
    headers: bearer(userToken),
  });
  expect(res.statusCode).toBe(200);
  expect(res.json().lessonFeedback).toEqual([{ ...row, createdAt: AT.toISOString() }]);
  expect(db().lessonFeedback.findMany.mock.calls[0][0].where).toEqual({ userId: 'u-1' });
});
