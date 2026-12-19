/**
 * Which order is "your order" in the "Name your price" tour (UX spec 2026-12-19, task 7). Pure.
 * Only the order made in this run is ever keyed, ringed or cancelled by the guide: an older resting
 * order (a previous run, the learner's own) stays an ordinary line.
 */

import type { HistoricalOrder, PendingOrder } from '@/store/paperStore';

/** The tour's order: its id, and the price it was placed at (a different one later = it moved) */
export interface TourOrder {
  id: string;
  price: number;
}

/**
 * The newest resting spot limit order on `symbol` that was not there before the learner pressed
 * Place (`before`: the ids at that moment), or null: it filled at once, or was refused
 */
export function findNewOrder(
  before: readonly string[],
  now: readonly PendingOrder[],
  symbol: string
): PendingOrder | null {
  let newest: PendingOrder | null = null;
  for (const o of now) {
    if (o.category !== 'spot' || o.symbol !== symbol || o.type !== 'limit') continue;
    if (before.includes(o.id)) continue;
    if (newest === null || o.placedAt >= newest.placedAt) newest = o;
  }
  return newest;
}

/** What became of the tour's order once it left the waiting list */
export type OrderFate = 'filled' | 'gone';

export function orderFate(id: string, orders: readonly HistoricalOrder[]): OrderFate {
  // The engine records a fill of a resting order as `o-<order id>`
  return orders.some((o) => (o.id === id || o.id === `o-${id}`) && o.status === 'filled')
    ? 'filled'
    : 'gone';
}
