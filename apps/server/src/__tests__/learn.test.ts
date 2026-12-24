import { MAX_LEARN_EVENTS_PER_USER } from '../constants.js';
import { config } from '../config.js';
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest';
import {
  CHECKPOINT_VERSIONS,
  LESSON_FIRST_STEPS,
  LESSON_VERSION_SPAN as SDK_LESSON_VERSION_SPAN,
} from '@crypto-dashboard/sdk';
import { CHECKPOINT_VERSION, LESSON_FIRST_STEP, LESSON_VERSION_SPAN } from '../constants.js';
import type { FastifyInstance } from 'fastify';
import {
  HABIT_BADGE_IDS as SDK_BADGES,
  LEARN_EVENT_NAMES as SDK_EVENT_NAMES,
  LEARN_ITEM_IDS as SDK_IDS,
} from '@crypto-dashboard/sdk';
import {
  HABIT_BADGE_IDS,
  LEARN_CHECKPOINT_IDS,
  LEARN_EVENT_ITEM_IDS,
  LEARN_EVENT_NAMES,
  LEARN_ITEM_IDS,
  LEARN_LESSON_IDS,
  LEARN_TOUR_IDS,
} from '../constants.js';

// ─── Mock Prisma ─────────────────────────────────────────────────────────────
vi.mock('../plugins/prisma.js', () => {
  const skipOverride = Symbol.for('skip-override');
  const plugin = async (app: FastifyInstance) => {
    const prismaClient = {
      learningProgress: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        upsert: vi.fn(),
        createMany: vi.fn(),
        updateMany: vi.fn(),
      },
      learningEvent: {
        count: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
        findFirst: vi.fn(),
        deleteMany: vi.fn(),
      },
      order: { count: vi.fn() },
      journalEntry: { findMany: vi.fn() },
      user: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      // Profile and leagues: a finish may pay XP, and habits count time and reviews as learning days.
      // Here the week is rolled over, the caller is in no ladder and nothing was ever paid
      learningTime: {
        findMany: vi.fn().mockResolvedValue([]),
        aggregate: vi.fn().mockResolvedValue({ _sum: {} }),
      },
      xpEvent: {
        findMany: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(0),
        createMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      leagueWeek: { findUnique: vi.fn().mockResolvedValue({ weekStart: new Date(0) }) },
      leagueMember: { findUnique: vi.fn().mockResolvedValue({ userId: 'user-1' }) },
      // An interactive transaction runs its callback; a batch runs its operations
      $transaction: vi
        .fn()
        .mockImplementation(
          async (arg: ((tx: unknown) => Promise<unknown>) | Promise<unknown>[]) =>
            Array.isArray(arg) ? Promise.all(arg) : arg(prismaClient)
        ),
    };
    app.decorate('prisma', prismaClient as never);
  };
  Object.defineProperty(plugin, skipOverride, { value: true });
  return { prismaPlugin: plugin };
});

import { buildApp } from '../app.js';

const AT = new Date('2026-10-11T10:00:00.000Z');

describe('learn item ids', () => {
  it('should be the same list as the SDK (the server cannot import the SDK at runtime)', () => {
    expect([...LEARN_ITEM_IDS]).toEqual([...SDK_IDS]);
  });
});

describe('learn event items', () => {
  it('should accept events for every tour and lesson, and for no offer', () => {
    expect([...LEARN_EVENT_ITEM_IDS]).toEqual([...LEARN_TOUR_IDS, ...LEARN_LESSON_IDS]);
    for (const id of LEARN_EVENT_ITEM_IDS) expect(LEARN_ITEM_IDS).toContain(id);
    expect(LEARN_EVENT_ITEM_IDS).not.toContain('welcome-card');
  });
});

describe('habit badge ids', () => {
  it('should be the same list as the SDK', () => {
    expect([...HABIT_BADGE_IDS]).toEqual([...SDK_BADGES]);
  });
});

describe('learn event names and tours', () => {
  it('should match the SDK, and the tours and lessons should be the items without the offers', () => {
    expect([...LEARN_EVENT_NAMES]).toEqual([...SDK_EVENT_NAMES]);
    expect([...LEARN_TOUR_IDS, ...LEARN_LESSON_IDS, ...LEARN_CHECKPOINT_IDS]).toEqual(
      LEARN_ITEM_IDS.filter((i) => i !== 'welcome-card' && i !== 'fill-email-offer')
    );
    for (const id of LEARN_CHECKPOINT_IDS) expect(LEARN_EVENT_ITEM_IDS).not.toContain(id);
  });
});

describe('/api/learn/progress', () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    token = app.jwt.sign({ userId: 'user-1', email: 'user@test.com' });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const auth = () => ({ authorization: `Bearer ${token}` });

  it('GET: 401 without a token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/learn/progress' });
    expect(res.statusCode).toBe(401);
  });

  it('GET: should leave out a lesson row when it is from an earlier version of the lesson', async () => {
    // Written by an old client or an old API machine during the rollout: never counted
    vi.mocked(app.prisma.learningProgress.findMany).mockResolvedValueOnce([
      { itemId: 'lesson-01', status: 'completed', step: null, updatedAt: AT },
      { itemId: 'lesson-ownership', status: 'started', step: 24, updatedAt: AT },
      // Lesson 3 at step 81: its version before the sneak peek card (stepBase 60 -> 100), never counted
      { itemId: 'lesson-02', status: 'completed', step: 81, updatedAt: AT },
      { itemId: 'lesson-coins', status: 'completed', step: 81, updatedAt: AT },
      { itemId: 'primer', status: 'completed', step: null, updatedAt: AT },
      // A pass of chapter 1's earlier questions, and one of today's
      { itemId: 'checkpoint-ch1', status: 'completed', step: null, updatedAt: AT },
    ] as never);
    const res = await app.inject({ method: 'GET', url: '/api/learn/progress', headers: auth() });
    expect(res.json()).toEqual({
      items: [
        // A finish answers without its step
        { itemId: 'lesson-coins', status: 'completed', updatedAt: AT.toISOString() },
        { itemId: 'primer', status: 'completed', updatedAt: AT.toISOString() },
        // The hidden Lesson 1 finish still keeps the welcome card shut (the next test)
        expect.objectContaining({ itemId: 'welcome-card', status: 'dismissed' }),
      ],
    });
  });

  it('GET: should keep the welcome card dismissed when Lesson 1 was finished in an earlier version', async () => {
    // Finished on an old API machine after the reset migration ran: hidden, but the card stays shut
    vi.mocked(app.prisma.learningProgress.findMany).mockResolvedValueOnce([
      { itemId: 'lesson-01', status: 'completed', step: null, updatedAt: AT },
    ] as never);
    const res = await app.inject({ method: 'GET', url: '/api/learn/progress', headers: auth() });
    expect(res.json().items).toEqual([
      expect.objectContaining({ itemId: 'welcome-card', status: 'dismissed' }),
    ]);
    // Answered, never written by a read (the start that takes the row over saves it)
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('GET: returns only the caller’s items, as ISO dates', async () => {
    vi.mocked(app.prisma.learningProgress.findMany).mockResolvedValueOnce([
      { itemId: 'primer', status: 'completed', updatedAt: AT },
      { itemId: 'welcome-card', status: 'dismissed', updatedAt: AT },
    ] as never);

    const res = await app.inject({ method: 'GET', url: '/api/learn/progress', headers: auth() });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      items: [
        { itemId: 'primer', status: 'completed', updatedAt: AT.toISOString() },
        { itemId: 'welcome-card', status: 'dismissed', updatedAt: AT.toISOString() },
      ],
    });
    expect(app.prisma.learningProgress.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1' } })
    );
  });

  it('PUT completed: upserts for the caller', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'primer',
      status: 'completed',
      updatedAt: AT,
    } as never);

    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/primer',
      headers: auth(),
      payload: { status: 'completed' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().item).toEqual({
      itemId: 'primer',
      status: 'completed',
      updatedAt: AT.toISOString(),
    });
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_itemId: { userId: 'user-1', itemId: 'primer' } },
        create: { userId: 'user-1', itemId: 'primer', status: 'completed', step: null },
        update: { status: 'completed', step: null },
      })
    );
  });

  it('PUT completed: records a passed chapter checkpoint', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch1',
      status: 'completed',
      updatedAt: AT,
    } as never);

    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/checkpoint-ch1',
      headers: auth(),
      payload: { status: 'completed', step: 3 }, // its question set's version
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().item.itemId).toBe('checkpoint-ch1');
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { status: 'completed', step: 3 } })
    );
  });

  it('PUT: should refuse a step past the current version (400: the client keeps it), before any write', async () => {
    const put = (url: string, payload: unknown) =>
      app.inject({ method: 'PUT', url, headers: auth(), payload: payload as never });
    // Lesson 1's version spans steps 141..180; a checkpoint's is its one set. A 400 (what an older
    // API answers a newer client): the client keeps it, unlike an earlier version's 409
    expect(
      (await put('/api/learn/progress/lesson-01', { status: 'started', step: 181 })).statusCode
    ).toBe(400);
    expect(
      (await put('/api/learn/progress/lesson-01', { status: 'completed', step: 999 })).statusCode
    ).toBe(400);
    expect(
      (await put('/api/learn/progress/checkpoint-ch1', { status: 'completed', step: 4 })).statusCode
    ).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('PUT completed: should finish Lesson 1 without saving a welcome-card row (the client reads it as the card done)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'lesson-01',
      status: 'completed',
      step: 161,
      updatedAt: AT,
    } as never);
    await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'completed', step: 161 },
    });
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledTimes(1);
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('PUT: should refuse a checkpoint pass when it is from an earlier question set (owner 2026-11-17)', async () => {
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch1',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 1 })).json()).toEqual({
      error: 'An earlier version of this checkpoint',
    });
    // Version 2 was the five-question set before the finished chapter (owner 2026-11-18)
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(409);
    // Never begun or dismissed
    expect((await put({ status: 'started', step: 3 })).statusCode).toBe(400);
    expect((await put({ status: 'dismissed' })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('PUT: should take chapter 2’s checkpoint pass at its version 1 only (owner 2026-11-28)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch2',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch2',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect((await put({ status: 'started', step: 1 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { status: 'completed', step: 1 } })
    );
  });

  it('PUT: should take chapter 3’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch3',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch3',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 4’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch4',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch4',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 5’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch5',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch5',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 6’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch6',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch6',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 7’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch7',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch7',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 8’s checkpoint pass at its version 1 only (owner 2026-12-19)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch8',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch8',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 9’s checkpoint pass at its version 1 only (owner 2026-12-21)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch9',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch9',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 10’s checkpoint pass at its version 1 only (owner 2026-12-21)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch10',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch10',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 11’s checkpoint pass at its version 1 only (owner 2026-12-21)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch11',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch11',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 12’s checkpoint pass at its version 1 only (owner 2026-12-21)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch12',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch12',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 13’s checkpoint pass at its version 1 only (owner 2026-12-21)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch13',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch13',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 14’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch14',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch14',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 15’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch15',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch15',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 16’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch16',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch16',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 17’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch17',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch17',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 18’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch18',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch18',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 19’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch19',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch19',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 20’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch20',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch20',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 21’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch21',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch21',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 22’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch22',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch22',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 23’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch23',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch23',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 24’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch24',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch24',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 25’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch25',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch25',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 26’s checkpoint pass at its version 1 only (owner 2026-12-22)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch26',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch26',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT: should take chapter 27’s checkpoint pass at its version 1 only (owner 2026-12-23)', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'checkpoint-ch27',
      status: 'completed',
      updatedAt: AT,
    } as never);
    const put = (payload: unknown) =>
      app.inject({
        method: 'PUT',
        url: '/api/learn/progress/checkpoint-ch27',
        headers: auth(),
        payload: payload as never,
      });
    expect((await put({ status: 'completed' })).statusCode).toBe(409);
    expect((await put({ status: 'completed', step: 2 })).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    const res = await put({ status: 'completed', step: 1 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT dismissed: only creates, so it never overwrites a completion', async () => {
    vi.mocked(app.prisma.learningProgress.findUnique).mockResolvedValueOnce({
      itemId: 'welcome-card',
      status: 'completed',
      updatedAt: AT,
    } as never);

    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/welcome-card',
      headers: auth(),
      payload: { status: 'dismissed' },
    });

    expect(res.statusCode).toBe(200);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', itemId: 'welcome-card', status: 'dismissed' }],
      skipDuplicates: true,
    });
    // what the account really holds comes back, not what was asked for
    expect(res.json().item.status).toBe('completed');
  });

  it('PUT started: Lessons 2 to 4 take one version’s steps and refuse the next (the card moves, 2026-12-23)', async () => {
    const put = (url: string, payload: unknown) =>
      app.inject({ method: 'PUT', url, headers: auth(), payload: payload as never });
    for (const [id, first] of [
      ['lesson-ownership', 221], // moved once more: a card left it
      ['lesson-02', 181],
      ['lesson-04', 181],
    ] as const) {
      const url = `/api/learn/progress/${id}`;
      for (const step of [first, first + 39]) {
        vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 1 });
        expect((await put(url, { status: 'started', step })).statusCode, `${id} ${step}`).toBe(200);
      }
      // Past the version's span: refused as out of range (a lower step is an earlier version, 409)
      expect((await put(url, { status: 'started', step: first + 40 })).statusCode, id).toBe(400);
    }
  });

  it('PUT: refuses an id outside the allowlist and a bad status, before any write', async () => {
    const put = (url: string, payload: unknown) =>
      app.inject({ method: 'PUT', url, headers: auth(), payload: payload as never });

    expect((await put('/api/learn/progress/nope', { status: 'completed' })).statusCode).toBe(400);
    expect((await put('/api/learn/progress/primer', { status: 'done' })).statusCode).toBe(400);
    expect((await put('/api/learn/progress/primer', {})).statusCode).toBe(400);
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('PUT: an unknown extra field is stripped, never written', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'primer',
      status: 'completed',
      updatedAt: AT,
    } as never);

    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/primer',
      headers: auth(),
      payload: { status: 'completed', userId: 'someone-else' },
    });

    expect(res.statusCode).toBe(200);
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: { userId: 'user-1', itemId: 'primer', status: 'completed', step: null },
      })
    );
  });

  it('PUT started: records how far a lesson has got, and the step only rises', async () => {
    // The row exists: the step is raised, and what was asked comes back without a read
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany).mockResolvedValueOnce({ count: 1 });

    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-coins',
      headers: auth(),
      payload: { status: 'started', step: 76 },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().item).toMatchObject({ itemId: 'lesson-coins', status: 'started', step: 76 });
    expect(app.prisma.learningProgress.findUnique).not.toHaveBeenCalled();
    // Created if missing; otherwise raised only while unfinished and only to a higher step
    expect(app.prisma.learningProgress.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', itemId: 'lesson-coins', status: 'started', step: 76 }],
      skipDuplicates: true,
    });
    expect(app.prisma.learningProgress.updateMany).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        itemId: 'lesson-coins',
        status: 'started',
        OR: [{ step: null }, { step: { lt: 76 } }],
      },
      data: { step: 76 },
    });
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
    // Raised: no earlier-version check (off the path every screen takes)
    expect(app.prisma.learningProgress.updateMany).toHaveBeenCalledTimes(1);
  });

  it('PUT started: should take over a row when it is from an earlier version of the lesson', async () => {
    // Finished in the old lesson (an old API machine during the rollout): today's start replaces it
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany)
      .mockResolvedValueOnce({ count: 0 }) // not raised: the row is a finish
      .mockResolvedValueOnce({ count: 1 }); // an old finish: taken over
    vi.mocked(app.prisma.learningProgress.findUnique).mockResolvedValueOnce({
      itemId: 'lesson-01',
      status: 'completed',
      step: null,
      updatedAt: AT,
    } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'started', step: 144 },
    });
    expect(res.json().item).toMatchObject({ itemId: 'lesson-01', status: 'started', step: 144 });
    // The old finish is taken over by the update that only matches a finish
    expect(app.prisma.learningProgress.updateMany).toHaveBeenLastCalledWith({
      where: {
        userId: 'user-1',
        itemId: 'lesson-01',
        OR: [{ step: null }, { step: { lt: 141 } }, { step: { gte: 181 } }],
        status: 'completed',
      },
      data: { status: 'started', step: 144 },
    });
    // It was Lesson 1's earlier finish: the welcome card stays shut
    expect(app.prisma.learningProgress.createMany).toHaveBeenLastCalledWith({
      data: [{ userId: 'user-1', itemId: 'welcome-card', status: 'dismissed' }],
      skipDuplicates: true,
    });
    // Both writes in one transaction: the old finish never goes without the dismissal saved
    expect(app.prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('PUT started: should answer what is stored when another request took the old finish over first', async () => {
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany)
      .mockResolvedValueOnce({ count: 0 }) // not raised: the row read is a finish
      .mockResolvedValueOnce({ count: 0 }) // no old finish any more: a second tab took it over
      .mockResolvedValueOnce({ count: 0 }); // nor any other stale row
    vi.mocked(app.prisma.learningProgress.findUnique)
      .mockResolvedValueOnce({
        itemId: 'lesson-01',
        status: 'completed',
        step: null,
        updatedAt: AT,
      } as never)
      .mockResolvedValueOnce({
        itemId: 'lesson-01',
        status: 'started',
        step: 141,
        updatedAt: AT,
      } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'started', step: 141 },
    });
    // Not the old finish it read: the start the other tab stored
    expect(res.json().item).toMatchObject({ itemId: 'lesson-01', status: 'started', step: 141 });
  });

  it('PUT started: should take over a begun row stuck past the version’s span', async () => {
    // Step 200 (an old API machine took it without the span check): never raised, so taken over
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany)
      .mockResolvedValueOnce({ count: 0 }) // not raised
      .mockResolvedValueOnce({ count: 0 }) // not a finish
      .mockResolvedValueOnce({ count: 1 }); // the begun row past the span: taken over
    vi.mocked(app.prisma.learningProgress.findUnique).mockResolvedValueOnce({
      itemId: 'lesson-coins',
      status: 'started',
      step: 200,
      updatedAt: AT,
    } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-coins',
      headers: auth(),
      payload: { status: 'started', step: 64 },
    });
    expect(res.json().item).toMatchObject({ itemId: 'lesson-coins', status: 'started', step: 64 });
  });

  it('PUT started: should not dismiss the welcome card for a taken-over Lesson 1 that was never finished', async () => {
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany)
      .mockResolvedValueOnce({ count: 0 }) // not raised
      .mockResolvedValueOnce({ count: 0 }) // not a finish
      .mockResolvedValueOnce({ count: 1 }); // the begun row: taken over, no dismissal
    vi.mocked(app.prisma.learningProgress.findUnique).mockResolvedValueOnce({
      itemId: 'lesson-01',
      status: 'started',
      step: 185, // past today's span: taken over, but no finish
      updatedAt: AT,
    } as never);
    await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'started', step: 141 },
    });
    expect(app.prisma.learningProgress.createMany).toHaveBeenCalledTimes(1); // the start's own
  });

  it('PUT completed: should finish any other lesson without saving a welcome-card row', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'lesson-coins',
      status: 'completed',
      step: 81,
      updatedAt: AT,
    } as never);
    await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-coins',
      headers: auth(),
      payload: { status: 'completed', step: 81 },
    });
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledTimes(1);
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
  });

  it('PUT started: a finished lesson stays finished', async () => {
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.updateMany).mockResolvedValueOnce({ count: 0 });
    vi.mocked(app.prisma.learningProgress.findUnique).mockResolvedValueOnce({
      itemId: 'lesson-01',
      status: 'completed',
      step: 162,
      updatedAt: AT,
    } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'started', step: 163 },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().item).toEqual({
      itemId: 'lesson-01',
      status: 'completed',
      updatedAt: AT.toISOString(),
    });
    // Today's finish: nothing to take over, so no transaction
    expect(app.prisma.$transaction).not.toHaveBeenCalled();
  });

  it('PUT started: refuses a tour, a missing step and a step out of range, before any write', async () => {
    const put = (url: string, payload: unknown) =>
      app.inject({ method: 'PUT', url, headers: auth(), payload: payload as never });

    expect(
      (await put('/api/learn/progress/primer', { status: 'started', step: 2 })).statusCode
    ).toBe(400);
    expect((await put('/api/learn/progress/lesson-coins', { status: 'started' })).statusCode).toBe(
      400
    );
    expect(
      (await put('/api/learn/progress/lesson-coins', { status: 'started', step: 0 })).statusCode
    ).toBe(400);
    expect(
      (await put('/api/learn/progress/lesson-coins', { status: 'started', step: 1000 })).statusCode
    ).toBe(400);
    // A step only with a lesson's start or finish: never a dismissal or a tour's finish
    expect(
      (await put('/api/learn/progress/lesson-coins', { status: 'dismissed', step: 70 })).statusCode
    ).toBe(400);
    // A lesson is never dismissed, with or without a step
    expect(
      (await put('/api/learn/progress/lesson-coins', { status: 'dismissed' })).statusCode
    ).toBe(400);
    expect(
      (await put('/api/learn/progress/primer', { status: 'completed', step: 2 })).statusCode
    ).toBe(400);
    expect(
      (await put('/api/learn/progress/lesson-coins', { status: 'started', step: 'x' })).statusCode
    ).toBe(400);
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.updateMany).not.toHaveBeenCalled();
  });

  it('PUT started: a new row is created and answered without a read back', async () => {
    vi.mocked(app.prisma.learningProgress.createMany).mockResolvedValueOnce({ count: 1 });
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-01',
      headers: auth(),
      payload: { status: 'started', step: 161 },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().item).toMatchObject({ itemId: 'lesson-01', status: 'started', step: 161 });
    expect(app.prisma.learningProgress.updateMany).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.findUnique).not.toHaveBeenCalled();
  });

  it('should hold each lesson’s first step to the SDK’s, as the client’s lessons test does', () => {
    expect(LESSON_FIRST_STEP).toEqual(LESSON_FIRST_STEPS);
    // And each checkpoint's question set version (the client's checkpoints test holds its own)
    expect(CHECKPOINT_VERSION).toEqual(CHECKPOINT_VERSIONS);
    expect(LESSON_VERSION_SPAN).toBe(SDK_LESSON_VERSION_SPAN);
  });

  it('PUT: should refuse a lesson’s start or finish when it is from an earlier version, before any write', async () => {
    // A tab or a cached PWA still on the old Lessons 1–3 can't undo the reset (2026-11-16)
    const put = (url: string, payload: unknown) =>
      app.inject({ method: 'PUT', url, headers: auth(), payload: payload as never });
    for (const id of [
      'lesson-01',
      'lesson-ownership',
      'lesson-02',
      'lesson-04',
      'lesson-coins',
      'lesson-stablecoins',
      'lesson-wallets',
      'lesson-hot-cold',
      'lesson-fees',
      'lesson-dapps',
      'lesson-dapp-safety',
      'lesson-first-buy',
      'lesson-pairs',
      'lesson-order-book',
      'lesson-orders',
      'lesson-slippage',
      'lesson-hype-trap',
      'lesson-too-many-coins',
      'lesson-position-size',
      'lesson-bigger-picture',
      'lesson-quiet-hours',
      'lesson-chain-reaction',
      'lesson-stop-orders',
      'lesson-order-plan',
      'lesson-total-exposure',
      'lesson-volatility-sizing',
      'lesson-spread-risk',
      'lesson-trading-speeds',
      'lesson-style-fit',
      'lesson-trade-plan',
      'lesson-chart-ideas',
      'lesson-read-candle',
      'lesson-swings-trends',
      'lesson-read-chart',
      'lesson-doji-pause',
      'lesson-hammer-star',
      'lesson-engulfing',
      'lesson-volume-check',
      'lesson-floors-ceilings',
      'lesson-level-bands',
      'lesson-breakouts',
      'lesson-level-plan',
      'lesson-dip-bounce',
      'lesson-market-cycle',
      'lesson-lean',
      'lesson-three-charts',
      'lesson-turn-shapes',
      'lesson-pause-shapes',
      'lesson-triangles',
      'lesson-pattern-fails',
      'lesson-indicators',
      'lesson-early-late',
      'lesson-price-volume',
      'lesson-fib-retracement',
      'lesson-fib-lineup',
      'lesson-fib-targets',
      'lesson-momentum-rsi',
      'lesson-macd',
      'lesson-speed-together',
      'lesson-bollinger-bands',
      'lesson-squeeze',
      'lesson-atr',
      'lesson-entry-styles',
      'lesson-early-or-proof',
      'lesson-style-to-order',
      'lesson-entry-traps',
      'lesson-stop-room',
      'lesson-exit-plan',
      'lesson-trailing-stop',
      'lesson-divergence',
      'lesson-divergence-places',
      'lesson-confluence',
      'lesson-read-setup',
      'lesson-behind-the-price',
      'lesson-supply-rules',
      'lesson-token-unlocks',
      'lesson-real-use',
      'lesson-public-ledger',
      'lesson-holder-costs',
      'lesson-coin-profit',
      'lesson-why-journal',
      'lesson-what-to-write',
      'lesson-your-numbers',
      'lesson-break-even',
      'lesson-pattern-or-luck',
      'lesson-rule-sheet',
      'lesson-backtest',
      'lesson-hold-up',
      'lesson-forward-test',
      'lesson-after-a-loss',
      'lesson-too-sure-too-busy',
      'lesson-stories-we-tell',
      'lesson-steady-hands',
      'lesson-practice-vs-real',
      'lesson-ready-check',
      'lesson-money-rules',
      'lesson-platform-check',
      'lesson-plan-page',
      'lesson-bad-day',
      'lesson-first-run',
    ]) {
      const url = `/api/learn/progress/${id}`;
      expect((await put(url, { status: 'started', step: 21 })).statusCode, id).toBe(409);
      expect((await put(url, { status: 'started', step: 60 })).statusCode, id).toBe(409);
      // Lessons 2 to 4 moved again with the sneak peek card (2026-11-22): their steps 61 to 100 are earlier too
      if (['lesson-ownership', 'lesson-02', 'lesson-04'].includes(id))
        expect((await put(url, { status: 'started', step: 100 })).statusCode, id).toBe(409);
      // The card moves (2026-12-23): the version before them, steps 61 to 100, is earlier too
      if (id === 'lesson-total-exposure')
        expect((await put(url, { status: 'started', step: 100 })).statusCode, id).toBe(409);
      expect((await put(url, { status: 'completed' })).statusCode, id).toBe(409);
      expect((await put(url, { status: 'completed', step: 40 })).statusCode, id).toBe(409);
    }
    expect((await put('/api/learn/progress/lesson-01', { status: 'completed' })).json()).toEqual({
      error: 'An earlier version of this lesson',
    });
    expect(app.prisma.learningProgress.createMany).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.updateMany).not.toHaveBeenCalled();
    expect(app.prisma.learningProgress.upsert).not.toHaveBeenCalled();
  });

  it('PUT completed: should finish a tour when it carries no step', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'primer',
      status: 'completed',
      step: null,
      updatedAt: AT,
    } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/primer',
      headers: auth(),
      payload: { status: 'completed' },
    });
    expect(res.statusCode).toBe(200);
  });

  it('PUT completed: should answer a finished lesson without a furthest screen, and store its version', async () => {
    vi.mocked(app.prisma.learningProgress.upsert).mockResolvedValueOnce({
      itemId: 'lesson-coins',
      status: 'completed',
      step: null,
      updatedAt: AT,
    } as never);
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/lesson-coins',
      headers: auth(),
      payload: { status: 'completed', step: 81 },
    });
    expect(res.json().item).toEqual({
      itemId: 'lesson-coins',
      status: 'completed',
      updatedAt: AT.toISOString(),
    });
    expect(app.prisma.learningProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { status: 'completed', step: 81 } })
    );
  });

  it('PUT: 401 without a token', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/api/learn/progress/primer',
      payload: { status: 'completed' },
    });
    expect(res.statusCode).toBe(401);
  });
});

describe('POST /api/learn/events', () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    token = app.jwt.sign({ userId: 'user-1', email: 'user@test.com' });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(app.prisma.learningEvent.count).mockResolvedValue(0 as never);
    vi.mocked(app.prisma.learningEvent.create).mockResolvedValue({} as never);
    vi.mocked(app.prisma.learningEvent.findFirst).mockResolvedValue(null as never);
    vi.mocked(app.prisma.learningEvent.findMany).mockResolvedValue([] as never);
    vi.mocked(app.prisma.learningEvent.deleteMany).mockResolvedValue({ count: 0 } as never);
  });

  const post = (payload: unknown, withToken = true) =>
    app.inject({
      method: 'POST',
      url: '/api/learn/events',
      headers: withToken ? { authorization: `Bearer ${token}` } : {},
      payload: payload as never,
    });

  it('should store an event for the caller and answer 204', async () => {
    const res = await post({ name: 'tour_step', itemId: 'primer', stepId: 'primer.3' });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.create).toHaveBeenCalledWith({
      data: { userId: 'user-1', name: 'tour_step', itemId: 'primer', stepId: 'primer.3' },
    });
  });

  it('should answer 401 without a token, and store nothing', async () => {
    const res = await post({ name: 'tour_started', itemId: 'primer' }, false);
    expect(res.statusCode).toBe(401);
    expect(app.prisma.learningEvent.create).not.toHaveBeenCalled();
  });

  it('should refuse a name, tour or step outside the allowlist', async () => {
    expect((await post({ name: 'page_view', itemId: 'primer' })).statusCode).toBe(400);
    expect((await post({ name: 'tour_started', itemId: 'welcome-card' })).statusCode).toBe(400);
    expect((await post({ name: 'tour_started', itemId: 'checkpoint-ch1' })).statusCode).toBe(400);
    expect((await post({ name: 'tour_step', itemId: 'primer', stepId: 'x y' })).statusCode).toBe(
      400
    );
    // At most three digits (room for many lesson rebuilds, 2026-11-16)
    expect(
      (await post({ name: 'tour_step', itemId: 'lesson-01', stepId: 'lesson-01.1000' })).statusCode
    ).toBe(400);
    expect(app.prisma.learningEvent.create).not.toHaveBeenCalled();
  });

  it('should accept a three-digit lesson step (a rebuilt lesson’s screens past 99)', async () => {
    const res = await post({ name: 'tour_step', itemId: 'lesson-01', stepId: 'lesson-01.101' });
    expect(res.statusCode).toBe(204);
  });

  it('should refuse a step that belongs to another tour', async () => {
    const res = await post({ name: 'tour_step', itemId: 'primer', stepId: 'buy-first-coin.2' });
    expect(res.statusCode).toBe(400);
    expect(app.prisma.learningEvent.create).not.toHaveBeenCalled();
  });

  it('should prune the oldest rows, not drop the new event, once the user holds the cap', async () => {
    vi.mocked(app.prisma.learningEvent.count).mockResolvedValue(500 as never);
    vi.mocked(app.prisma.learningEvent.findMany).mockResolvedValue([{ id: 'old-1' }] as never);
    const res = await post({ name: 'tour_completed', itemId: 'primer' });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { at: 'asc' },
      take: 1,
      select: { id: true },
    });
    expect(app.prisma.learningEvent.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: ['old-1'] } },
    });
    expect(app.prisma.learningEvent.create).toHaveBeenCalledTimes(1);
  });

  it('should not store a step the account has already recorded for that tour', async () => {
    vi.mocked(app.prisma.learningEvent.findFirst).mockResolvedValue({ id: 'seen' } as never);
    const res = await post({ name: 'tour_step', itemId: 'primer', stepId: 'primer.2' });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.create).not.toHaveBeenCalled();
    expect(app.prisma.learningEvent.count).not.toHaveBeenCalled();
  });

  it('should store a lesson screen like a tour step', async () => {
    const res = await post({ name: 'tour_step', itemId: 'lesson-01', stepId: 'lesson-01.7' });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.create).toHaveBeenCalledWith({
      data: { userId: 'user-1', name: 'tour_step', itemId: 'lesson-01', stepId: 'lesson-01.7' },
    });
    // Only a rating clears earlier ratings
    expect(app.prisma.learningEvent.deleteMany).not.toHaveBeenCalledWith({
      where: expect.objectContaining({ name: 'lesson_rated' }),
    });
  });

  it('should accept the lesson split from Lesson 1, under its own id (2026-11-08)', async () => {
    const res = await post({
      name: 'tour_step',
      itemId: 'lesson-ownership',
      stepId: 'lesson-ownership.3',
    });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.create).toHaveBeenCalledWith({
      data: {
        userId: 'user-1',
        name: 'tour_step',
        itemId: 'lesson-ownership',
        stepId: 'lesson-ownership.3',
      },
    });
  });

  it('should store a lesson rating of 1 to 5', async () => {
    const res = await post({ name: 'lesson_rated', itemId: 'lesson-01', stepId: 'lesson-01.4' });
    // A new rating replaces the person's earlier ones for that lesson
    expect(app.prisma.learningEvent.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', name: 'lesson_rated', itemId: 'lesson-01' },
    });

    expect(res.statusCode).toBe(204);
    expect(app.prisma.learningEvent.create).toHaveBeenCalledWith({
      data: { userId: 'user-1', name: 'lesson_rated', itemId: 'lesson-01', stepId: 'lesson-01.4' },
    });
  });

  it('should refuse a rating outside 1–5, on a tour, or without a value', async () => {
    for (const stepId of ['lesson-01.0', 'lesson-01.6', 'lesson-01.12']) {
      expect((await post({ name: 'lesson_rated', itemId: 'lesson-01', stepId })).statusCode).toBe(
        400
      );
    }
    expect(
      (await post({ name: 'lesson_rated', itemId: 'primer', stepId: 'primer.3' })).statusCode
    ).toBe(400);
    expect((await post({ name: 'lesson_rated', itemId: 'lesson-01' })).statusCode).toBe(400);
    expect(app.prisma.learningEvent.create).not.toHaveBeenCalled();
  });

  it('should always store a start, a finish and a close, whatever was recorded before', async () => {
    vi.mocked(app.prisma.learningEvent.findFirst).mockResolvedValue({ id: 'seen' } as never);
    for (const name of ['tour_started', 'tour_completed', 'tour_closed']) {
      vi.mocked(app.prisma.learningEvent.create).mockClear();
      await post({ name, itemId: 'primer', stepId: 'primer.1' });
      expect(app.prisma.learningEvent.create).toHaveBeenCalledTimes(1);
    }
  });
});

describe('GET /api/learn/habits', () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    token = app.jwt.sign({ userId: 'user-1', email: 'user@test.com' });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(app.prisma.order.count).mockResolvedValue(2 as never);
    vi.mocked(app.prisma.journalEntry.findMany).mockResolvedValue([] as never);
    vi.mocked(app.prisma.learningEvent.findMany).mockResolvedValue([] as never);
    vi.mocked(app.prisma.learningProgress.findMany).mockResolvedValue([] as never);
    (app.prisma.learningProgress as unknown as { count: ReturnType<typeof vi.fn> }).count = vi
      .fn()
      .mockResolvedValue(1);
  });

  it('should answer 401 without a token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/learn/habits' });
    expect(res.statusCode).toBe(401);
  });

  it('should count only the caller’s user-placed, stop-loss orders and tours', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/learn/habits',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.badges.find((b: { id: string }) => b.id === 'first-stop-loss').earned).toBe(true);
    expect(body.badges.find((b: { id: string }) => b.id === 'first-tour').earned).toBe(true);
    expect(app.prisma.order.count).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        createType: null,
        orderType: { in: ['MARKET', 'LIMIT', 'STOP'] },
        stopLoss: { not: null },
      },
    });
  });

  it('should count a day by any learning event but a rating, all read at once', async () => {
    // A day with a new screen reached only (a step): a learning day
    vi.mocked(app.prisma.learningEvent.findMany).mockResolvedValueOnce([
      { at: new Date() },
    ] as never);
    const res = await app.inject({
      method: 'GET',
      url: '/api/learn/habits',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().learningDays).toBe(1);
    // One read of every event but a rating, within the read's own bound
    expect(app.prisma.learningEvent.findMany).toHaveBeenCalledTimes(1);
    expect(app.prisma.learningEvent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1', name: { not: 'lesson_rated' } },
        take: 500,
      })
    );
    // The bound covers every event a learner may hold
    expect(MAX_LEARN_EVENTS_PER_USER).toBeLessThanOrEqual(500);
    // The journal's days read the most recent notes first, within the same bound
    expect(app.prisma.journalEntry.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: 'desc' }, take: 500 })
    );
  });

  it('should take the learner’s time zone, count an unknown one in UTC, and refuse an overlong one', async () => {
    const get = (tz: string) =>
      app.inject({
        method: 'GET',
        url: '/api/learn/habits',
        headers: { authorization: `Bearer ${token}`, 'x-time-zone': tz },
      });
    expect((await get('Europe/Zurich')).statusCode).toBe(200);
    expect((await get('Etc/GMT+5')).statusCode).toBe(200);
    // An unknown name of the right shape counts in UTC
    expect((await get('Mars/Olympus')).statusCode).toBe(200);
    // Never refused for its text: the streak keeps working, in UTC
    expect((await get('+05:30')).statusCode).toBe(200);
    expect((await get('<script>')).statusCode).toBe(200);
    expect((await get('x'.repeat(65))).statusCode).toBe(400);
  });

  it('should let the web app send the time zone header across origins (the CORS preflight)', async () => {
    const res = await app.inject({
      method: 'OPTIONS',
      url: '/api/learn/habits',
      headers: {
        origin: config.corsOrigin,
        'access-control-request-method': 'GET',
        'access-control-request-headers': 'authorization,x-time-zone',
      },
    });
    expect(res.statusCode).toBe(204);
    expect(String(res.headers['access-control-allow-headers'])).toContain('x-time-zone');
  });
});
