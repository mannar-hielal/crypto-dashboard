/** The profile and ladder rules as pure functions (docs/PROFILE_AND_LEAGUES.md) */

import { describe, expect, it } from 'vitest';
import {
  AVATAR_IDS as SDK_AVATARS,
  AVATAR_UNLOCKS as SDK_UNLOCKS,
  DAILY_GOAL_MINUTES as SDK_GOALS,
  LEAGUE_NAMES,
  XP_REWARDS as SDK_XP,
} from '@crypto-dashboard/sdk';
import {
  AVATAR_IDS,
  AVATAR_UNLOCKS,
  DAILY_GOAL_MINUTES,
  LEAGUE_COUNT,
  XP_REWARDS,
} from '../constants.js';
import { streakWithFreezes } from '../services/Habits.js';
import { creditSeconds } from '../services/LearningTime.js';
import {
  initialsOf,
  nextLeague,
  outcomeOf,
  planGroups,
  rankGroup,
  weekStartOf,
} from '../services/leagueRules.js';
import { percentileOf } from '../services/Profile.js';
import { localTime, remindersEnabled } from '../services/Reminders.js';
import { lessonPays, reviewKey } from '../services/Xp.js';

describe('profile lists', () => {
  it('should be the same on the server as in the SDK', () => {
    expect([...AVATAR_IDS]).toEqual([...SDK_AVATARS]);
    expect(AVATAR_UNLOCKS).toEqual(SDK_UNLOCKS);
    expect([...DAILY_GOAL_MINUTES]).toEqual([...SDK_GOALS]);
    expect(XP_REWARDS).toEqual(SDK_XP);
    expect(LEAGUE_NAMES).toHaveLength(LEAGUE_COUNT);
  });

  it('should open sixteen avatars from the start and lock the last eight', () => {
    expect(AVATAR_IDS.filter((id) => !(id in AVATAR_UNLOCKS))).toHaveLength(16);
    expect(Object.keys(AVATAR_UNLOCKS)).toEqual(AVATAR_IDS.slice(16));
  });
});

describe('XP gating', () => {
  it('should pay a lesson only with 60 tracked seconds per lesson award', () => {
    expect(lessonPays(59, 0)).toBe(false);
    expect(lessonPays(60, 0)).toBe(true);
    expect(lessonPays(119, 1)).toBe(false);
    expect(lessonPays(120, 1)).toBe(true);
  });

  it('should key the review by the UTC date', () => {
    expect(reviewKey(new Date('2026-12-23T23:59:59Z'))).toBe('review:2026-12-23');
  });
});

describe('creditSeconds', () => {
  const at = new Date('2026-12-23T10:00:00.000Z');
  const later = (ms: number) => new Date(at.getTime() + ms);

  it('should take the first report of a day as sent', () => {
    expect(creditSeconds(60, null, at)).toEqual({ credit: 60, lastAt: at });
  });

  it('should never credit more than the time since the last report', () => {
    expect(creditSeconds(60, at, later(10_900))).toEqual({ credit: 10, lastAt: later(10_000) });
    expect(creditSeconds(30, at, later(45_000))).toEqual({ credit: 30, lastAt: later(45_000) });
  });

  it('should credit nothing, and keep the mark, for reports in the same second', () => {
    expect(creditSeconds(60, at, later(500))).toEqual({ credit: 0, lastAt: at });
    expect(creditSeconds(60, later(5000), at).credit).toBe(0);
  });
});

describe('streakWithFreezes', () => {
  const days = (...d: number[]) => new Set(d);
  const run = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);

  it('should count a streak that is alive until today ends', () => {
    expect(streakWithFreezes(days(), 100)).toEqual({ streakDays: 0, streakFreezes: 0 });
    expect(streakWithFreezes(days(98, 99), 100)).toEqual({ streakDays: 2, streakFreezes: 0 });
    expect(streakWithFreezes(days(98), 100)).toEqual({ streakDays: 0, streakFreezes: 0 });
  });

  it('should earn a freeze every 7 days in a row and hold at most 2', () => {
    expect(streakWithFreezes(days(...run(1, 7)), 7)).toEqual({ streakDays: 7, streakFreezes: 1 });
    expect(streakWithFreezes(days(...run(1, 30)), 30)).toEqual({
      streakDays: 30,
      streakFreezes: 2,
    });
  });

  it('should spend a freeze on a missed day and keep the streak', () => {
    expect(streakWithFreezes(days(...run(1, 7), 9), 9)).toEqual({
      streakDays: 8,
      streakFreezes: 0,
    });
    expect(streakWithFreezes(days(...run(1, 7)), 10)).toEqual({ streakDays: 0, streakFreezes: 0 });
  });

  it('should need seven more days in a row after a miss', () => {
    // 1–7 earns one, 8 is missed (spent), 9–14 is only six in a row, 15 makes seven
    expect(streakWithFreezes(days(...run(1, 7), ...run(9, 14)), 14).streakFreezes).toBe(0);
    expect(streakWithFreezes(days(...run(1, 7), ...run(9, 15)), 15).streakFreezes).toBe(1);
  });
});

describe('league rules', () => {
  it('should start a week on Monday 00:00 UTC', () => {
    const monday = '2026-12-21T00:00:00.000Z';
    expect(weekStartOf(new Date(monday)).toISOString()).toBe(monday);
    expect(weekStartOf(new Date('2026-12-27T23:59:59Z')).toISOString()).toBe(monday);
    expect(weekStartOf(new Date('2026-12-20T23:59:59Z')).toISOString()).toBe(
      '2026-12-14T00:00:00.000Z'
    );
  });

  it('should rank by XP, then by who got there first, then by a stable order', () => {
    const at = (h: number) => new Date(Date.UTC(2026, 11, 21, h));
    const ranked = rankGroup([
      { userId: 'd', xp: 0, xpAt: null },
      { userId: 'c', xp: 30, xpAt: at(5) },
      { userId: 'b', xp: 30, xpAt: at(2) },
      { userId: 'a', xp: 0, xpAt: null },
    ]);
    expect(ranked.map((r) => r.userId)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('should move ranks 1–10 up with XP and ranks past 20 down', () => {
    expect(outcomeOf(1, 15, 30)).toBe('up');
    expect(outcomeOf(10, 15, 30)).toBe('up');
    expect(outcomeOf(1, 0, 30)).toBe('stay');
    expect(outcomeOf(11, 100, 30)).toBe('stay');
    expect(outcomeOf(20, 0, 30)).toBe('stay');
    expect(outcomeOf(21, 100, 30)).toBe('down');
    expect(outcomeOf(9, 0, 9)).toBe('stay');
  });

  it('should keep leagues within 0..4', () => {
    expect(nextLeague(0, 'down')).toBe(0);
    expect(nextLeague(4, 'up')).toBe(4);
    expect(nextLeague(2, 'up')).toBe(3);
    expect(nextLeague(2, 'down')).toBe(1);
  });

  it('should group 30 to a group, each league apart, repeatably', () => {
    const users = [
      ...Array.from({ length: 65 }, (_, i) => ({ userId: `u${i}`, league: 0 })),
      { userId: 'top', league: 4 },
    ];
    const plan = planGroups(users, '2026-12-21');
    const size = (league: number, groupNo: number) =>
      plan.filter((p) => p.league === league && p.groupNo === groupNo).length;
    expect([size(0, 0), size(0, 1), size(0, 2), size(4, 0)]).toEqual([30, 30, 5, 1]);
    expect(planGroups(users, '2026-12-21')).toEqual(plan);
  });

  it('should show only the first two characters of a username', () => {
    expect(initialsOf('mannar_h')).toBe('MA');
    expect(initialsOf('x_1')).toBe('X_');
  });
});

describe('percentileOf', () => {
  it('should be null until 50 learners have finished a lesson', () => {
    expect(percentileOf(3, Array(49).fill(1))).toBeNull();
    expect(percentileOf(0, Array(50).fill(1))).toBeNull();
    expect(percentileOf(2, [...Array(40).fill(1), ...Array(10).fill(2)])).toBe(80);
  });
});

describe('reminders', () => {
  it('should read the date and hour in the learner’s zone, UTC without one', () => {
    const now = new Date('2026-12-23T23:30:00Z');
    expect(localTime(now, 'Europe/Zurich')).toEqual({ date: '2026-12-24', hour: 0 });
    expect(localTime(now, null)).toEqual({ date: '2026-12-23', hour: 23 });
    expect(localTime(now, 'Not/AZone')).toEqual({ date: '2026-12-23', hour: 23 });
  });

  it('should run only with a mail key, and never under test', () => {
    const on = { nodeEnv: 'production', resendApiKey: 'k', testHooks: false };
    expect(remindersEnabled(on)).toBe(true);
    expect(remindersEnabled({ ...on, nodeEnv: 'test' })).toBe(false);
    expect(remindersEnabled({ ...on, resendApiKey: '' })).toBe(false);
    expect(remindersEnabled({ ...on, testHooks: true })).toBe(false);
  });
});
