/**
 * The weekly ladder on the database. A job (`startLeagueJob`) enrols every eligible user when a new
 * week starts, in one transaction, which the insert into `LeagueWeek` (its primary key) lets exactly
 * one machine run. No request ever does that work: until it is done, nobody joins. Someone who
 * becomes eligible later joins on their next request.
 */

import type { FastifyInstance } from 'fastify';
import { LEAGUE_GROUP_SIZE } from '../constants.js';
import {
  WEEK_MS,
  initialsOf,
  nextLeague,
  outcomeOf,
  planGroups,
  rankGroup,
  weekStartOf,
  type Outcome,
} from './leagueRules.js';
import { lockUser, type Tx } from './Xp.js';

type Prisma = FastifyInstance['prisma'];

/** Who is in the ladder: a proved address, no pending deletion, not switched off */
export const ELIGIBLE = {
  emailVerifiedAt: { not: null },
  deletionRequestedAt: null,
  ladderHidden: false,
} as const;

/** 🔐 Who is shown in it (and ranked): nobody who left it or asked for deletion */
const SHOWN = { user: { ladderHidden: false, deletionRequestedAt: null } } as const;

const MEMBER = {
  userId: true,
  weekStart: true,
  league: true,
  groupNo: true,
  xp: true,
  xpAt: true,
} as const;

interface Member {
  userId: string;
  weekStart: Date;
  league: number;
  groupNo: number;
  xp: number;
  xpAt: Date | null;
}

const groupKey = (m: { weekStart: Date; league: number; groupNo: number }) =>
  `${m.weekStart.getTime()}:${m.league}:${m.groupNo}`;

/** Each row's place in its group and what that does to its league */
function standings(rows: readonly Member[]) {
  const groups = new Map<string, Member[]>();
  for (const row of rows) {
    const key = groupKey(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  const out = new Map<string, { rank: number; outcome: Outcome; league: number }>();
  for (const group of groups.values()) {
    rankGroup(group).forEach((m, i) => {
      const outcome = outcomeOf(i + 1, m.xp, group.length);
      out.set(`${m.userId}:${m.weekStart.getTime()}`, {
        rank: i + 1,
        outcome,
        league: nextLeague(m.league, outcome),
      });
    });
  }
  return out;
}

/** The league each of these memberships (a user's last one) leads to */
async function leaguesAfter(tx: Tx, last: readonly Member[]): Promise<Map<string, number>> {
  if (last.length === 0) return new Map();
  const weeks = [...new Set(last.map((m) => m.weekStart.getTime()))].map((t) => new Date(t));
  const rows = await tx.leagueMember.findMany({
    where: { weekStart: { in: weeks }, ...SHOWN },
    select: MEMBER,
  });
  const after = standings(rows);
  return new Map(
    last.map((m) => [
      m.userId,
      after.get(`${m.userId}:${m.weekStart.getTime()}`)?.league ?? m.league,
    ])
  );
}

/** XP paid since the week began, per user: where a new ladder row starts */
async function weekXp(tx: Tx, weekStart: Date, userId?: string) {
  const rows = await tx.xpEvent.groupBy({
    by: ['userId'],
    where: { createdAt: { gte: weekStart }, ...(userId ? { userId } : {}) },
    _sum: { amount: true },
    _max: { createdAt: true },
  });
  return new Map(rows.map((r) => [r.userId, { xp: r._sum.amount ?? 0, xpAt: r._max.createdAt }]));
}

async function enrolEveryone(tx: Tx, weekStart: Date): Promise<void> {
  // 🔐 The primary key is the guard: a concurrent caller waits here, then gets count 0
  const claimed = await tx.leagueWeek.createMany({ data: [{ weekStart }], skipDuplicates: true });
  if (claimed.count !== 1) return;

  const users = await tx.user.findMany({ where: ELIGIBLE, select: { id: true } });
  if (users.length === 0) return;
  const previous = await tx.leagueMember.findMany({
    where: { weekStart: new Date(weekStart.getTime() - WEEK_MS) },
    select: MEMBER,
  });
  const last = new Map<string, Member>(previous.map((m) => [m.userId, m]));
  const missing = users.map((u) => u.id).filter((id) => !last.has(id));
  if (missing.length > 0) {
    // A week without a membership keeps the league of the last one
    const older = await tx.leagueMember.findMany({
      where: { userId: { in: missing }, weekStart: { lt: weekStart } },
      orderBy: { weekStart: 'desc' },
      distinct: ['userId'],
      select: MEMBER,
    });
    for (const m of older) last.set(m.userId, m);
  }
  const leagues = await leaguesAfter(
    tx,
    users.flatMap((u) => last.get(u.id) ?? [])
  );
  const started = await weekXp(tx, weekStart);
  const plan = planGroups(
    users.map((u) => ({ userId: u.id, league: leagues.get(u.id) ?? 0 })),
    weekStart.toISOString().slice(0, 10)
  );
  const rows = plan.map((p) => ({ ...p, weekStart, ...(started.get(p.userId) ?? { xp: 0 }) }));
  for (let i = 0; i < rows.length; i += ENROL_BATCH) {
    await tx.leagueMember.createMany({
      data: rows.slice(i, i + ENROL_BATCH),
      skipDuplicates: true,
    });
  }
}

/** XP paid while the enrolment ran found no ladder row to add to: set those rows right */
async function catchUp(prisma: Prisma, weekStart: Date): Promise<void> {
  const earned = await prisma.xpEvent.groupBy({
    by: ['userId'],
    where: { createdAt: { gte: weekStart }, amount: { gt: 0 } },
    _sum: { amount: true },
  });
  const rows = await prisma.leagueMember.findMany({
    where: { weekStart, userId: { in: earned.map((e) => e.userId) } },
    select: { userId: true, xp: true },
  });
  // Only rows that are short get a lock: every machine runs this once after each start
  const held = new Map(rows.map((r) => [r.userId, r.xp]));
  const short = earned.filter((e) => (held.get(e.userId) ?? Infinity) < (e._sum.amount ?? 0));
  for (const { userId } of short) {
    await prisma.$transaction(async (tx) => {
      // 🔐 An award can't slip between the sum and the write
      await lockUser(tx, userId);
      const now = (await weekXp(tx, weekStart, userId)).get(userId);
      if (now) await tx.leagueMember.updateMany({ where: { userId, weekStart }, data: now });
    });
  }
}

const ENROL_BATCH = 5_000;
/** Far past what the enrolment should need: it runs in the background, where no one waits on it */
const ROLLOVER_TIMEOUT_MS = 10 * 60_000;

/** One rollover at a time in this process (the database guards the other machines) */
const rolling = new Map<number, Promise<void>>();
/** Weeks this process has seen caught up. Empty after a restart, so a cut-off catch-up runs again */
const caughtUp = new Set<number>();

export async function rollOverWeek(prisma: Prisma, weekStart: Date): Promise<void> {
  const key = weekStart.getTime();
  const running = rolling.get(key);
  if (running) return running;
  const run = (async () => {
    const started = await prisma.leagueWeek.findUnique({ where: { weekStart } });
    if (started && caughtUp.has(key)) return;
    if (!started) {
      await prisma.$transaction((tx) => enrolEveryone(tx, weekStart), {
        maxWait: 10_000,
        timeout: ROLLOVER_TIMEOUT_MS,
      });
    }
    // Idempotent: repeated until it has run through once, whoever started the week
    await catchUp(prisma, weekStart);
    caughtUp.add(key);
  })().finally(() => rolling.delete(key));
  rolling.set(key, run);
  return run;
}

const ROLLOVER_CHECK_MS = 60_000;

/**
 * Starts the week when it turns (and at boot, for a week that began while the server was down).
 * Safe on every machine; a failed run is logged and tried again a minute later
 */
export function startLeagueJob(app: Pick<FastifyInstance, 'prisma' | 'log'>): void {
  const run = () =>
    rollOverWeek(app.prisma, weekStartOf(new Date())).catch((err: unknown) => {
      app.log.error({ err, service: 'Leagues' }, 'Could not start this week’s ladder');
    });
  void run();
  setInterval(() => void run(), ROLLOVER_CHECK_MS).unref();
}

/** Makes sure this user has this week's ladder row, if they are eligible and the week has started */
export async function ensureMember(prisma: Prisma, userId: string, now: Date): Promise<void> {
  const weekStart = weekStartOf(now);
  if (!(await prisma.leagueWeek.findUnique({ where: { weekStart } }))) return;
  const id = { userId_weekStart: { userId, weekStart } };
  if (await prisma.leagueMember.findUnique({ where: id, select: { userId: true } })) return;
  if (
    !(await prisma.user.findFirst({ where: { id: userId, ...ELIGIBLE }, select: { id: true } }))
  ) {
    return;
  }
  await prisma.$transaction(async (tx) => {
    // 🔐 Late joiners one at a time (the week's row), so two can't both take a group's last place;
    //    then the user's row, so an XP award can't slip between the sum and the insert
    await tx.leagueWeek.updateMany({ where: { weekStart }, data: { weekStart } });
    await lockUser(tx, userId);
    if (await tx.leagueMember.findUnique({ where: id, select: { userId: true } })) return;
    const last = await tx.leagueMember.findFirst({
      where: { userId, weekStart: { lt: weekStart } },
      orderBy: { weekStart: 'desc' },
      select: MEMBER,
    });
    const league = last ? ((await leaguesAfter(tx, [last])).get(userId) ?? last.league) : 0;
    const groups = await tx.leagueMember.groupBy({
      by: ['groupNo'],
      where: { weekStart, league },
      _count: { _all: true },
      orderBy: { groupNo: 'asc' },
    });
    const open = groups.find((g) => g._count._all < LEAGUE_GROUP_SIZE);
    const groupNo = open ? open.groupNo : groups.reduce((n, g) => Math.max(n, g.groupNo + 1), 0);
    const started = (await weekXp(tx, weekStart, userId)).get(userId) ?? { xp: 0 };
    await tx.leagueMember.createMany({
      data: [{ userId, weekStart, league, groupNo, ...started }],
      skipDuplicates: true,
    });
  });
}

/** `ensureMember` for a request whose main job is something else: a failure never fails it */
export async function joinLeague(
  app: Pick<FastifyInstance, 'prisma' | 'log'>,
  userId: string,
  now: Date
): Promise<void> {
  try {
    await ensureMember(app.prisma, userId, now);
  } catch (err) {
    app.log.warn({ err, service: 'Leagues' }, 'Could not join this week’s ladder');
  }
}

/** The league the user is in now: this week's row, else what their last one leads to */
export async function currentLeague(prisma: Prisma, userId: string, now: Date): Promise<number> {
  const weekStart = weekStartOf(now);
  const last = await prisma.leagueMember.findFirst({
    where: { userId, weekStart: { lte: weekStart } },
    orderBy: { weekStart: 'desc' },
    select: MEMBER,
  });
  if (!last) return 0;
  if (last.weekStart.getTime() === weekStart.getTime()) return last.league;
  const group = await prisma.leagueMember.findMany({
    where: {
      weekStart: last.weekStart,
      league: last.league,
      groupNo: last.groupNo,
      OR: [{ userId }, SHOWN],
    },
    select: MEMBER,
  });
  return standings(group).get(`${userId}:${last.weekStart.getTime()}`)?.league ?? last.league;
}

export async function loadLeaderboard(prisma: Prisma, userId: string, now: Date) {
  const weekStart = weekStartOf(now);
  const [user, mine] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { ladderHidden: true } }),
    prisma.leagueMember.findUnique({
      where: { userId_weekStart: { userId, weekStart } },
      select: MEMBER,
    }),
  ]);
  const visible = user ? !user.ladderHidden : false;
  const endsAt = new Date(weekStart.getTime() + WEEK_MS).toISOString();
  if (!mine || !visible) {
    const league = await currentLeague(prisma, userId, now);
    return { league, endsAt, visible, rows: [], lastWeek: null };
  }

  const group = await prisma.leagueMember.findMany({
    where: { weekStart, league: mine.league, groupNo: mine.groupNo, OR: [{ userId }, SHOWN] },
    select: { ...MEMBER, user: { select: { username: true, avatarId: true } } },
  });
  // 🔐 Only these five fields leave the server: never a username, a user id or an address
  const rows = rankGroup(group).map((m, i) => ({
    rank: i + 1,
    initials: initialsOf(m.user.username),
    avatarId: m.user.avatarId,
    xp: m.xp,
    me: m.userId === userId,
  }));

  const before = new Date(weekStart.getTime() - WEEK_MS);
  const played = await prisma.leagueMember.findUnique({
    where: { userId_weekStart: { userId, weekStart: before } },
    select: MEMBER,
  });
  let lastWeek = null;
  if (played) {
    const then = await prisma.leagueMember.findMany({
      where: {
        weekStart: before,
        league: played.league,
        groupNo: played.groupNo,
        OR: [{ userId }, SHOWN],
      },
      select: MEMBER,
    });
    const place = standings(then).get(`${userId}:${before.getTime()}`);
    // The outcome is what actually happened: this week's league against last week's
    const outcome: Outcome =
      mine.league > played.league ? 'up' : mine.league < played.league ? 'down' : 'stay';
    lastWeek = {
      weekStart: before.toISOString().slice(0, 10),
      rank: place?.rank ?? 1,
      league: played.league,
      outcome,
    };
  }
  return { league: mine.league, endsAt, visible, rows, lastWeek };
}
