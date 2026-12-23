/** The weekly ladder's rules, as pure functions (docs/PROFILE_AND_LEAGUES.md) */

import { LEAGUE_COUNT, LEAGUE_GROUP_SIZE } from '../constants.js';

const DAY_MS = 86_400_000;
export const WEEK_MS = 7 * DAY_MS;

/** Ranks up to this one move up (with XP); ranks past `DEMOTE_AFTER` move down */
export const PROMOTE_RANK = 10;
export const DEMOTE_AFTER = 20;
export const DEMOTE_MIN_GROUP = 10;

/** Monday 00:00 UTC of the week `d` falls in */
export function weekStartOf(d: Date): Date {
  const day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return new Date(day - ((d.getUTCDay() + 6) % 7) * DAY_MS);
}

export interface Standing {
  userId: string;
  xp: number;
  xpAt: Date | null;
}

/** Most XP first; a tie goes to who reached it first, then to the user id (a stable order) */
export function rankGroup<T extends Standing>(rows: readonly T[]): T[] {
  const at = (r: Standing) => r.xpAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return [...rows].sort(
    (a, b) =>
      b.xp - a.xp || at(a) - at(b) || (a.userId < b.userId ? -1 : a.userId > b.userId ? 1 : 0)
  );
}

export type Outcome = 'up' | 'stay' | 'down';

export function outcomeOf(rank: number, xp: number, groupSize: number): Outcome {
  if (rank <= PROMOTE_RANK) return xp > 0 ? 'up' : 'stay';
  return rank > DEMOTE_AFTER && groupSize >= DEMOTE_MIN_GROUP ? 'down' : 'stay';
}

export function nextLeague(league: number, outcome: Outcome): number {
  const step = outcome === 'up' ? 1 : outcome === 'down' ? -1 : 0;
  return Math.min(LEAGUE_COUNT - 1, Math.max(0, league + step));
}

/** FNV-1a: a different, repeatable shuffle of the groups each week */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return h >>> 0;
}

/** Each league's users in groups of 30 (groups are numbered from 0 within their league) */
export function planGroups(
  users: readonly { userId: string; league: number }[],
  seed: string
): { userId: string; league: number; groupNo: number }[] {
  const ordered = users
    .map((u) => ({ ...u, order: hash(`${seed}:${u.userId}`) }))
    .sort((a, b) => a.order - b.order);
  const sizes = new Map<number, number>();
  return ordered.map(({ userId, league }) => {
    const n = sizes.get(league) ?? 0;
    sizes.set(league, n + 1);
    return { userId, league, groupNo: Math.floor(n / LEAGUE_GROUP_SIZE) };
  });
}

/** 🔐 What others see of a username: its first two characters, upper-cased */
export function initialsOf(username: string): string {
  return username.slice(0, 2).toUpperCase();
}
