/** Profile, leaderboard, learning time, XP and reminders: routes on a mocked Prisma */

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';

vi.mock('../services/EmailService.js', () => ({
  EmailService: { sendLearningReminderEmail: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock('../plugins/prisma.js', () => {
  const skipOverride = Symbol.for('skip-override');
  const plugin = async (app: FastifyInstance) => {
    const model = () => ({
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
      create: vi.fn(),
      createMany: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      upsert: vi.fn(),
    });
    const client = {
      user: model(),
      learningProgress: model(),
      learningEvent: model(),
      learningTime: model(),
      journalEntry: model(),
      xpEvent: model(),
      leagueWeek: model(),
      leagueMember: model(),
      lessonFeedback: model(),
      $transaction: vi.fn(),
    };
    client.$transaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn(client)
    );
    app.decorate('prisma', client as never);
  };
  Object.defineProperty(plugin, skipOverride, { value: true });
  return { prismaPlugin: plugin };
});

import { buildApp } from '../app.js';
import { EmailService } from '../services/EmailService.js';
import { sendDueReminders } from '../services/Reminders.js';

const AT = new Date('2026-12-23T10:00:00.000Z');
let app: FastifyInstance;
let token: string;

beforeAll(async () => {
  app = await buildApp();
  token = app.jwt.sign({ userId: 'me', email: 'me@test.com' });
});

afterAll(async () => {
  await app.close();
});

const db = () => app.prisma as unknown as Record<string, Record<string, ReturnType<typeof vi.fn>>>;

beforeEach(() => {
  vi.clearAllMocks();
  for (const model of Object.values(db())) {
    if (typeof model !== 'object') continue;
    model.findUnique.mockResolvedValue(null);
    model.findFirst.mockResolvedValue(null);
    model.findMany.mockResolvedValue([]);
    model.count.mockResolvedValue(0);
    model.aggregate.mockResolvedValue({ _sum: {} });
    model.groupBy.mockResolvedValue([]);
    model.createMany.mockResolvedValue({ count: 1 });
    model.updateMany.mockResolvedValue({ count: 1 });
  }
  db().leagueWeek.findUnique.mockResolvedValue({ weekStart: AT });
});

const inject = (method: 'GET' | 'POST' | 'PATCH' | 'PUT', url: string, payload?: object) =>
  app.inject({ method, url, payload, headers: { authorization: `Bearer ${token}` } });

describe('authentication', () => {
  it.each([
    ['GET', '/api/profile'],
    ['PATCH', '/api/profile'],
    ['GET', '/api/profile/export'],
    ['GET', '/api/leaderboard'],
    ['POST', '/api/learn/time'],
    ['POST', '/api/learn/review'],
  ] as const)('should answer 401 to %s %s without a token', async (method, url) => {
    const res = await app.inject({ method, url, payload: method === 'GET' ? undefined : {} });
    expect(res.statusCode).toBe(401);
  });
});

describe('POST /api/learn/time', () => {
  it('should credit the seconds and answer the totals', async () => {
    db().learningTime.aggregate.mockResolvedValue({ _sum: { seconds: 90 } });
    const res = await inject('POST', '/api/learn/time', { seconds: 30 });
    expect(res.json()).toEqual({ todaySeconds: 30, totalSeconds: 90 });
    expect(db().learningTime.upsert).toHaveBeenCalled();
  });

  it.each([0, 61, 1.5])('should refuse %s seconds', async (seconds) => {
    expect((await inject('POST', '/api/learn/time', { seconds })).statusCode).toBe(400);
  });

  it('should not leak a database error', async () => {
    db().learningTime.findUnique.mockRejectedValueOnce(new Error('secret table detail'));
    const res = await inject('POST', '/api/learn/time', { seconds: 30 });
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain('secret');
  });
});

describe('POST /api/learn/review', () => {
  it('should pay 10 once, then nothing', async () => {
    db().learningProgress.count.mockResolvedValue(1);
    expect((await inject('POST', '/api/learn/review')).json()).toEqual({ awarded: 10 });
    db().xpEvent.createMany.mockResolvedValueOnce({ count: 0 });
    expect((await inject('POST', '/api/learn/review')).json()).toEqual({ awarded: 0 });
    expect(db().leagueMember.updateMany).toHaveBeenCalledTimes(1);
  });

  it('should pay nothing before a lesson is finished', async () => {
    expect((await inject('POST', '/api/learn/review')).json()).toEqual({ awarded: 0 });
    expect(db().xpEvent.createMany).not.toHaveBeenCalled();
  });
});

describe('XP with PUT /api/learn/progress', () => {
  const finish = (itemId: string, step: number) =>
    inject('PUT', `/api/learn/progress/${itemId}`, { status: 'completed', step });
  const saved = (itemId: string, step: number) => ({
    itemId,
    status: 'completed',
    step,
    updatedAt: AT,
  });

  it('should pay a first lesson finish covered by the tracked time', async () => {
    db().learningProgress.upsert.mockResolvedValue(saved('lesson-02', 181));
    db().learningTime.aggregate.mockResolvedValue({ _sum: { seconds: 60 } });
    const res = await finish('lesson-02', 181);
    expect(res.json().xpAwarded).toBe(15);
    expect(db().xpEvent.createMany.mock.calls[0][0].data[0]).toMatchObject({
      key: 'lesson:lesson-02',
      amount: 15,
    });
  });

  it('should pay nothing without enough tracked time', async () => {
    db().learningProgress.upsert.mockResolvedValue(saved('lesson-02', 181));
    db().learningTime.aggregate.mockResolvedValue({ _sum: { seconds: 119 } });
    db().xpEvent.count.mockResolvedValue(1);
    const res = await finish('lesson-02', 181);
    expect(res.statusCode).toBe(200);
    expect(res.json()).not.toHaveProperty('xpAwarded');
    // Noted as owed, so a later replay can pay it
    expect(db().xpEvent.createMany.mock.calls[0][0].data[0]).toMatchObject({ amount: 0 });
    expect(db().leagueMember.updateMany).not.toHaveBeenCalled();
  });

  it('should pay a first checkpoint pass, and never a replay', async () => {
    db().learningProgress.upsert.mockResolvedValue(saved('checkpoint-ch2', 1));
    expect((await finish('checkpoint-ch2', 1)).json().xpAwarded).toBe(30);
    db().learningProgress.findUnique.mockResolvedValue(saved('checkpoint-ch2', 1));
    expect((await finish('checkpoint-ch2', 1)).json()).not.toHaveProperty('xpAwarded');
    expect(db().xpEvent.createMany).toHaveBeenCalledTimes(1);
  });

  it('should still save the finish when the ladder can’t be joined', async () => {
    db().leagueWeek.findUnique.mockRejectedValueOnce(new Error('down'));
    db().learningProgress.upsert.mockResolvedValue(saved('checkpoint-ch2', 1));
    expect((await finish('checkpoint-ch2', 1)).statusCode).toBe(200);
  });
});

describe('/api/profile', () => {
  const user = {
    avatarId: null,
    dailyGoalMinutes: 10,
    ladderHidden: false,
    reminderHour: null,
    emailVerifiedAt: null,
  };

  it('should answer the whole profile for a new account', async () => {
    db().user.findUnique.mockResolvedValue(user);
    const res = await inject('GET', '/api/profile');
    expect(res.json()).toEqual({
      avatarId: null,
      dailyGoalMinutes: 10,
      ladderVisible: true,
      reminderHour: null,
      totalSeconds: 0,
      todaySeconds: 0,
      totalXp: 0,
      weekXp: 0,
      league: 0,
      lessonsCompleted: 0,
      passedCheckpoints: [],
      streakDays: 0,
      streakFreezes: 0,
      percentile: null,
    });
  });

  it('should save the goal and the ladder switch', async () => {
    db().user.findUnique.mockResolvedValue(user);
    const res = await inject('PATCH', '/api/profile', {
      dailyGoalMinutes: 15,
      ladderVisible: false,
    });
    expect(res.statusCode).toBe(200);
    expect(db().user.updateMany).toHaveBeenCalledWith({
      where: { id: 'me' },
      data: { dailyGoalMinutes: 15, ladderHidden: true, timeZone: null },
    });
  });

  it('should refuse a locked avatar until its checkpoint is passed', async () => {
    db().user.findUnique.mockResolvedValue(user);
    expect((await inject('PATCH', '/api/profile', { avatarId: 'av-17' })).statusCode).toBe(403);
    db().learningProgress.findMany.mockResolvedValue([{ itemId: 'checkpoint-ch3', step: 1 }]);
    expect((await inject('PATCH', '/api/profile', { avatarId: 'av-17' })).statusCode).toBe(200);
  });

  it.each([{ avatarId: 'av-99' }, { dailyGoalMinutes: 7 }, { reminderHour: 24 }])(
    'should refuse %o',
    async (body) => {
      expect((await inject('PATCH', '/api/profile', body)).statusCode).toBe(400);
    }
  );

  it('should refuse a reminder for an unverified address', async () => {
    db().user.findUnique.mockResolvedValue(user);
    expect((await inject('PATCH', '/api/profile', { reminderHour: 9 })).statusCode).toBe(403);
    expect(db().user.updateMany).not.toHaveBeenCalled();
  });

  it('should keep the header’s time zone with a reminder', async () => {
    db().user.findUnique.mockResolvedValue({ ...user, emailVerifiedAt: AT });
    await app.inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: { reminderHour: 9 },
      headers: { authorization: `Bearer ${token}`, 'x-time-zone': 'Europe/Zurich' },
    });
    expect(db().user.updateMany).toHaveBeenCalledWith({
      where: { id: 'me' },
      data: { reminderHour: 9, timeZone: 'Europe/Zurich' },
    });
  });
});

describe('GET /api/leaderboard', () => {
  it('should show initials only, never a name or an id', async () => {
    const monday = new Date('2026-12-21T00:00:00Z');
    const row = (userId: string, username: string, xp: number) => ({
      userId,
      weekStart: monday,
      league: 0,
      groupNo: 0,
      xp,
      xpAt: AT,
      user: { username, avatarId: null, email: 'leak@test.com' },
    });
    db().user.findUnique.mockResolvedValue({ ladderHidden: false });
    db().leagueMember.findUnique.mockResolvedValueOnce({ userId: 'me' });
    db().leagueMember.findUnique.mockResolvedValueOnce(row('me', 'mannar', 15));
    db().leagueMember.findMany.mockResolvedValueOnce([
      row('me', 'mannar', 15),
      row('other-id', 'secretname', 30),
    ]);
    const res = await inject('GET', '/api/leaderboard');
    expect(res.json().rows).toEqual([
      { rank: 1, initials: 'SE', avatarId: null, xp: 30, me: false },
      { rank: 2, initials: 'MA', avatarId: null, xp: 15, me: true },
    ]);
    expect(res.body).not.toMatch(/secretname|other-id|leak@/);
  });

  it('should show no rows to someone who left the ladder', async () => {
    db().user.findUnique.mockResolvedValue({ ladderHidden: true });
    const res = await inject('GET', '/api/leaderboard');
    expect(res.json()).toMatchObject({ visible: false, rows: [], lastWeek: null });
  });
});

describe('sendDueReminders', () => {
  const due = {
    id: 'u1',
    email: 'a@test.com',
    username: 'a',
    reminderHour: 10,
    timeZone: null,
    lastReminderOn: null,
  };

  it('should mail a learner at their hour, once a day', async () => {
    db().user.findMany.mockResolvedValue([due]);
    expect(await sendDueReminders(app, AT)).toBe(1);
    expect(EmailService.sendLearningReminderEmail).toHaveBeenCalledWith(
      'a@test.com',
      'a',
      expect.stringMatching(/\/profile$/)
    );
    db().user.findMany.mockResolvedValue([{ ...due, lastReminderOn: '2026-12-23' }]);
    expect(await sendDueReminders(app, AT)).toBe(0);
  });

  it('should not mail at another hour, after learning, or when another machine claimed it', async () => {
    db().user.findMany.mockResolvedValue([{ ...due, reminderHour: 11 }]);
    expect(await sendDueReminders(app, AT)).toBe(0);
    db().user.findMany.mockResolvedValue([due]);
    db().learningTime.findMany.mockResolvedValueOnce([{ lastAt: AT }]);
    expect(await sendDueReminders(app, AT)).toBe(0);
    db().user.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await sendDueReminders(app, AT)).toBe(0);
    expect(EmailService.sendLearningReminderEmail).not.toHaveBeenCalled();
  });
});
