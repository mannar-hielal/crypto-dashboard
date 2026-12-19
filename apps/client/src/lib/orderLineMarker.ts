/**
 * An invisible marker on a resting order's chart line, for the guided tour and the tests (UX spec
 * 2026-12-19, task 5). The line itself is a lightweight-charts price line on a canvas: no DOM
 * element, so nothing the guide could ring. This puts an empty, pointer-transparent box on it, in
 * the chart's wrapper, `data-guide="chart.order-line"` with the order's id as its key.
 *
 * Pure DOM, no React state: a mark-price tick or a pan moves it without a render (react.md), and
 * `clear()` leaves no stale node behind a StrictMode double mount. No user data in the anchor but the
 * order id, which `orders.row` already carries as its key.
 */

import { guide } from '@/lib/guideAnchors';

/** At most this many markers: an account with more resting orders still draws all its lines */
export const MAX_ORDER_MARKERS = 5;
/**
 * The order ids that get a marker: at most MAX_ORDER_MARKERS, the priority one (the tour's order)
 * always among them, then the rest newest first (the list holds them oldest first)
 */
export function pickMarkerIds(ids: string[], priorityId: string | null): string[] {
  const rest = ids.filter((id) => id !== priorityId).reverse();
  const picked = priorityId && ids.includes(priorityId) ? [priorityId, ...rest] : rest;
  return picked.slice(0, MAX_ORDER_MARKERS);
}
/** The marked stretch of the line, next to the price axis: the last this many px of the plot */
export const MARKER_WIDTH = 140;
/** The box's height, by pointer: a finger needs more to aim at */
export const MARKER_HEIGHT = { fine: 28, coarse: 40 } as const;

export interface OrderLineMarkers {
  /**
   * Put (or move) the marker of `orderId` on the line at `y` (px from the top of the chart), in a
   * plot `plotWidth` px wide and `height` px tall. A `y` of null, or outside the chart, hides it:
   * the line is off the visible price range, so there is nothing to ring.
   */
  place: (orderId: string, y: number | null, plotWidth: number, height: number) => void;
  remove: (orderId: string) => void;
  clear: () => void;
  /** The order ids that have a marker (visible or hidden), for the tests */
  ids: () => string[];
}

const coarse = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

export function createOrderLineMarkers(host: HTMLElement): OrderLineMarkers {
  const markers = new Map<string, HTMLDivElement>();

  const make = (orderId: string): HTMLDivElement => {
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    for (const [name, value] of Object.entries(guide('chart.order-line', orderId))) {
      el.setAttribute(name, value);
    }
    Object.assign(el.style, {
      position: 'absolute',
      pointerEvents: 'none',
      display: 'none',
      zIndex: '5',
    });
    host.appendChild(el);
    return el;
  };

  return {
    place(orderId, y, plotWidth, height) {
      let el = markers.get(orderId);
      if (!el) {
        if (markers.size >= MAX_ORDER_MARKERS) return;
        el = make(orderId);
        markers.set(orderId, el);
      }
      if (y === null || !Number.isFinite(y) || y < 0 || y > height) {
        if (el.style.display !== 'none') el.style.display = 'none';
        return;
      }
      const h = coarse() ? MARKER_HEIGHT.coarse : MARKER_HEIGHT.fine;
      const w = Math.min(MARKER_WIDTH, Math.max(0, plotWidth));
      // Written only when it changed: no layout work for a line that did not move
      const top = `${Math.round(y - h / 2)}px`;
      const left = `${Math.max(0, Math.round(plotWidth - w))}px`;
      if (el.style.display !== 'block') el.style.display = 'block';
      if (el.style.top !== top) el.style.top = top;
      if (el.style.left !== left) el.style.left = left;
      if (el.style.width !== `${w}px`) el.style.width = `${w}px`;
      if (el.style.height !== `${h}px`) el.style.height = `${h}px`;
    },
    remove(orderId) {
      markers.get(orderId)?.remove();
      markers.delete(orderId);
    },
    clear() {
      for (const el of markers.values()) el.remove();
      markers.clear();
    },
    ids: () => [...markers.keys()],
  };
}
