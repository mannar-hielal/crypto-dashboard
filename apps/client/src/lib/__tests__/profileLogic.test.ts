import { beforeEach, describe, expect, it } from 'vitest';
import {
  chapterOf,
  goalShare,
  hourLabel,
  markRecapSeen,
  recapSeen,
  recapText,
  timeLeft,
  zoneOf,
} from '@/lib/profileLogic';

beforeEach(() => localStorage.clear());

describe('zoneOf()', () => {
  it.each([
    [1, 1, 'up'],
    [10, 0, 'up'],
    [1, 4, null],
    [11, 1, null],
    [20, 2, null],
    [21, 2, 'down'],
    [21, 0, null],
  ])('should put rank %i of league %i in zone %s', (rank, league, zone) => {
    expect(zoneOf(rank, league)).toBe(zone);
  });
});

describe('timeLeft()', () => {
  const now = Date.parse('2026-12-23T00:00:00Z');
  it.each([
    ['2026-12-26T04:00:00Z', '3 days 4 hours left'],
    ['2026-12-24T01:00:00Z', '1 day 1 hour left'],
    ['2026-12-23T05:02:00Z', '5 hours 2 minutes left'],
    ['2026-12-23T00:01:00Z', '1 minute left'],
    ['2026-12-22T00:00:00Z', 'ending now'],
    ['not a date', 'ending now'],
  ])('should say %s as %s', (end, text) => {
    expect(timeLeft(end, now)).toBe(text);
  });
});

describe('small helpers', () => {
  it('should share the goal between 0 and 1', () => {
    expect(goalShare(150, 5)).toBe(0.5);
    expect(goalShare(900, 5)).toBe(1);
    expect(goalShare(10, 0)).toBe(0);
  });

  it('should label an hour and read a checkpoint’s chapter', () => {
    expect(hourLabel(7)).toBe('07:00');
    expect(chapterOf('checkpoint-ch12')).toBe(12);
    expect(chapterOf('lesson-01')).toBeNull();
  });

  it('should word last week’s result', () => {
    expect(
      recapText({ weekStart: '2026-12-14', rank: 3, league: 1, outcome: 'up' }, 'Sprout')
    ).toBe('Last week you finished number 3 in the Sprout league. You moved up a league.');
  });

  it('should remember a week’s result as seen for one account only', () => {
    expect(recapSeen('u1', '2026-12-14')).toBe(false);
    markRecapSeen('u1', '2026-12-14');
    expect(recapSeen('u1', '2026-12-14')).toBe(true);
    expect(recapSeen('u2', '2026-12-14')).toBe(false);
    expect(recapSeen('u1', '2026-12-21')).toBe(false);
  });
});
