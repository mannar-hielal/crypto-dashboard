/** Pure helpers of the profile and leaderboard pages */

import type { LeaderboardResponse } from '@crypto-dashboard/sdk';

export const LAST_PROMOTION_RANK = 10;
export const LAST_SAFE_RANK = 20;
export const TOP_LEAGUE = 4;

export type Zone = 'up' | 'down' | null;

/** The zone a rank sits in (the server's rules: docs/PROFILE_AND_LEAGUES.md) */
export function zoneOf(rank: number, league: number): Zone {
  if (rank <= LAST_PROMOTION_RANK) return league < TOP_LEAGUE ? 'up' : null;
  return rank > LAST_SAFE_RANK && league > 0 ? 'down' : null;
}

/** "3 days 4 hours left", "5 hours 2 minutes left" or "ending now" */
export function timeLeft(endsAt: string, now: number): string {
  const minutes = Math.floor((Date.parse(endsAt) - now) / 60_000);
  if (!Number.isFinite(minutes) || minutes < 1) return 'ending now';
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${unit(days, 'day')} ${unit(hours, 'hour')} left`;
  if (hours > 0) return `${unit(hours, 'hour')} ${unit(minutes % 60, 'minute')} left`;
  return `${unit(minutes, 'minute')} left`;
}

/** 0 to 1: how much of the daily goal today's time covers */
export function goalShare(todaySeconds: number, goalMinutes: number): number {
  if (goalMinutes <= 0) return 0;
  return Math.min(1, Math.max(0, todaySeconds / (goalMinutes * 60)));
}

export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

/** The chapter number of a checkpoint id (`checkpoint-ch12` → 12) */
export function chapterOf(checkpointId: string): number | null {
  const m = /^checkpoint-ch(\d{1,2})$/.exec(checkpointId);
  return m ? Number(m[1]) : null;
}

type LastWeek = NonNullable<LeaderboardResponse['lastWeek']>;

export function recapText(last: LastWeek, leagueName: string): string {
  const result = {
    up: 'You moved up a league.',
    stay: 'You stay in your league.',
    down: 'You moved down a league.',
  }[last.outcome];
  return `Last week you finished number ${last.rank} in the ${leagueName} league. ${result}`;
}

const recapKey = (account: string) => `cd-league-recap:${account}`;

/** Whether this week's result was already shown on this device (storage blocked: not seen) */
export function recapSeen(account: string, weekStart: string): boolean {
  try {
    return localStorage.getItem(recapKey(account)) === weekStart;
  } catch {
    return false;
  }
}

export function markRecapSeen(account: string, weekStart: string): void {
  try {
    localStorage.setItem(recapKey(account), weekStart);
  } catch {
    // Storage blocked: it shows again, the worst case
  }
}
