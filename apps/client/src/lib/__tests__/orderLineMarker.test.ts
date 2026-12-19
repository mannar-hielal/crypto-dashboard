/** The guide's invisible marker on an order's chart line (UX spec 2026-12-19, task 5) */

import { afterEach, describe, expect, it } from 'vitest';
import { createOrderLineMarkers, MAX_ORDER_MARKERS, pickMarkerIds } from '../orderLineMarker';

afterEach(() => {
  document.body.innerHTML = '';
});

const find = (id: string) =>
  document.querySelector<HTMLElement>(`[data-guide="chart.order-line"][data-guide-key="${id}"]`);

describe('createOrderLineMarkers()', () => {
  it('should put a hidden-from-readers, pointer-transparent box on the line, keyed by the order', () => {
    const m = createOrderLineMarkers(document.body);
    m.place('o1', 300, 600, 800);
    const el = find('o1')!;
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.style.pointerEvents).toBe('none');
    expect(el.style.display).toBe('block');
    // The last 140 px of the plot, 28 px tall on a fine pointer, centred on the line
    expect(el.style.left).toBe('460px');
    expect(el.style.width).toBe('140px');
    expect(el.style.top).toBe('286px');
    expect(el.style.height).toBe('28px');
  });

  it('should hide the marker when the line is off the chart or has no coordinate', () => {
    const m = createOrderLineMarkers(document.body);
    m.place('o1', 300, 600, 800);
    m.place('o1', null, 600, 800);
    expect(find('o1')!.style.display).toBe('none');
    m.place('o1', 900, 600, 800);
    expect(find('o1')!.style.display).toBe('none');
    m.place('o1', -5, 600, 800);
    expect(find('o1')!.style.display).toBe('none');
    m.place('o1', 10, 600, 800);
    expect(find('o1')!.style.display).toBe('block');
  });

  it('should remove one marker, and clear them all', () => {
    const m = createOrderLineMarkers(document.body);
    m.place('o1', 10, 600, 800);
    m.place('o2', 20, 600, 800);
    m.remove('o1');
    expect(find('o1')).toBeNull();
    expect(m.ids()).toEqual(['o2']);
    m.clear();
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(0);
  });

  it('should keep at most five markers', () => {
    const m = createOrderLineMarkers(document.body);
    for (let i = 0; i < MAX_ORDER_MARKERS + 3; i++) m.place(`o${i}`, 10 + i, 600, 800);
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(5);
  });

  it('should leave no stale marker after a mount, a clear and a second mount (StrictMode)', () => {
    const first = createOrderLineMarkers(document.body);
    first.place('o1', 10, 600, 800);
    first.clear();
    const second = createOrderLineMarkers(document.body);
    second.place('o1', 10, 600, 800);
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(1);
  });

  it('should be taller for a finger', () => {
    window.matchMedia = ((q: string) => ({ matches: q === '(pointer: coarse)' })) as never;
    try {
      const m = createOrderLineMarkers(document.body);
      m.place('o1', 300, 600, 800);
      expect(find('o1')!.style.height).toBe('40px');
    } finally {
      // @ts-expect-error test cleanup of the stub
      delete window.matchMedia;
    }
  });
});

describe('pickMarkerIds()', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  it('should cap at the limit, newest first', () => {
    expect(pickMarkerIds(ids, null)).toEqual(['g', 'f', 'e', 'd', 'c']);
    expect(pickMarkerIds(ids, null)).toHaveLength(MAX_ORDER_MARKERS);
  });
  it('should always keep the priority order, even an old one', () => {
    expect(pickMarkerIds(ids, 'a')).toEqual(['a', 'g', 'f', 'e', 'd']);
  });
  it('should ignore a priority id that is not resting', () => {
    expect(pickMarkerIds(['a', 'b'], 'zzz')).toEqual(['b', 'a']);
  });
});
