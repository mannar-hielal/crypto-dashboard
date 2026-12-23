/**
 * What the "Name your price" tour accepts on its two form steps (UX spec 2026-12-19, task 8). Pure:
 * the overlay reads the field's text and the live price and asks. The form's own prefilled price is
 * the bid, which is never "under the market" in a useful way, so Next waits for a real one.
 */

import { roundToTick } from '@/lib/tradeLines';
import { fmtMktPrice } from '@/lib/utils';

/** The band a limit buy's price must sit in, as a share under the last price (owner default, Q2) */
export const BAND = { min: 0.01, max: 0.1, suggest: 0.03 } as const;

export type PriceGuardReason =
  | 'empty'
  | 'not-below'
  | 'too-close'
  | 'too-far'
  | 'stop-not-below'
  | 'target-not-above'
  | 'exit-too-close'
  | 'exit-too-far';

export interface PriceGuard {
  ok: boolean;
  reason: PriceGuardReason | null;
  /** About 3% under `last`, rounded to the tick, formatted to type: "61207" (the price field takes digits, no thousands separators) */
  suggest: string;
}

/** A typed number, commas allowed (react.md): NaN when it isn't one */
export function parseTyped(text: string): number {
  const clean = text.replace(/,/g, '').trim();
  // Plain decimals only: Number() would take '4.9e4', '0x10' and 'Infinity'
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : NaN;
}

/** A limit buy waits for the market only when its price is 1% to 10% under the last price */
export function limitBuyGuard(input: {
  value: string;
  last: number | null;
  tick?: number | null;
}): PriceGuard {
  const { value, last, tick } = input;
  const suggest =
    last && last > 0
      ? fmtMktPrice(roundToTick(last * (1 - BAND.suggest), tick), { useGrouping: false })
      : '';
  const price = parseTyped(value);
  if (!Number.isFinite(price) || price <= 0) return { ok: false, reason: 'empty', suggest };
  // No live price yet: nothing to compare against, so nothing to refuse
  if (!last || last <= 0) return { ok: true, reason: null, suggest };
  if (price >= last) return { ok: false, reason: 'not-below', suggest };
  // A hair of slack so a price exactly on the 1% or 10% edge is not refused by float drift
  const under = (last - price) / last;
  if (under < BAND.min - 1e-9) return { ok: false, reason: 'too-close', suggest };
  if (under > BAND.max + 1e-9) return { ok: false, reason: 'too-far', suggest };
  return { ok: true, reason: null, suggest };
}

/**
 * A practice exit on a buy: a stop 1% to 10% under the last price, a take-profit 1% to 10% over it
 * (further out, the form asks the learner to confirm a "suspicious" value)
 */
export function exitGuard(input: {
  side: 'stop' | 'target';
  value: string;
  last: number | null;
  tick?: number | null;
}): PriceGuard {
  const { side, value, last, tick } = input;
  const sign = side === 'stop' ? -1 : 1;
  const suggest =
    last && last > 0
      ? fmtMktPrice(roundToTick(last * (1 + sign * BAND.suggest), tick), { useGrouping: false })
      : '';
  const price = parseTyped(value);
  if (!Number.isFinite(price) || price <= 0) return { ok: false, reason: 'empty', suggest };
  if (!last || last <= 0) return { ok: true, reason: null, suggest };
  const away = (sign * (price - last)) / last;
  if (away <= 0) {
    const reason = side === 'stop' ? 'stop-not-below' : 'target-not-above';
    return { ok: false, reason, suggest };
  }
  if (away < BAND.min - 1e-9) return { ok: false, reason: 'exit-too-close', suggest };
  if (away > BAND.max + 1e-9) return { ok: false, reason: 'exit-too-far', suggest };
  return { ok: true, reason: null, suggest };
}

/** The amount step: the USDT unit is pressed and the value is 100 */
export function usdt100Guard(input: { unitPressed: boolean; value: string }): { ok: boolean } {
  return { ok: input.unitPressed && parseTyped(input.value) === 100 };
}

/** The line shown under a type step that is not valid yet, or null when it is */
export function guardMessage(reason: PriceGuardReason | null): string | null {
  switch (reason) {
    case 'empty':
      return 'Type a price first.';
    case 'not-below':
      return 'That is not under the market price, so it would buy at once. Type a lower one.';
    case 'too-close':
      return 'That is only a hair under the market price, so it may buy at once. Type a lower one.';
    case 'too-far':
      return 'Too far below: the order may never fill. Try about 3% under.';
    case 'stop-not-below':
      return 'A stop on a buy goes under the price. Type a lower one.';
    case 'target-not-above':
      return 'A take-profit on a buy goes over the price. Type a higher one.';
    case 'exit-too-close':
      return 'That is only a hair from the price, so it may fire at once. Move it further away.';
    case 'exit-too-far':
      return 'That is very far from the price. Try about 3% away.';
    default:
      return null;
  }
}
