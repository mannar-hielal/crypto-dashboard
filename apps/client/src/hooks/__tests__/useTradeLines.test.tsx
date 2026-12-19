/**
 * Chart position / order lines (BP-3): drawn on the pane's candle series, kept in sync with the
 * account, and a dragged TP line is sent as an amend only after it is confirmed.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import { useTradeLines } from '../useTradeLines';
import { usePaperStore, type PendingOrder, type Position } from '@/store/paperStore';
import { useAuthStore } from '@/store/authStore';
import { useLayoutStore } from '@/store/layoutStore';
import { paneStores } from '@/store/paneStore';
import { useTourStore } from '@/guide/tourStore';
import { emptyState, fakePaperApi, resetFakePaperApi } from '@/test/fakePaperApi';

vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  paperApi: (await import('@/test/fakePaperApi')).fakePaperApi,
  marketApi: {
    getInstruments: vi.fn(async () => ({
      instruments: [{ symbol: 'BTCUSDT', tickSize: 0.1, qtyStep: 0.001 }],
    })),
  },
}));

/** A price line as the fake series keeps it */
interface FakeLine {
  opts: { price: number; title: string };
  options: () => { price: number };
  applyOptions: (o: Partial<FakeLine['opts']>) => void;
}

/** Fake candle series: 1 px per 10 USDT, price 50,000 at y = 500 (higher price → smaller y). */
function fakeSeries() {
  const lines: FakeLine[] = [];
  const series = {
    lines,
    createPriceLine: vi.fn((opts: FakeLine['opts']) => {
      const line: FakeLine = {
        opts: { ...opts },
        options: () => line.opts,
        applyOptions: (o) => Object.assign(line.opts, o),
      };
      lines.push(line);
      return line;
    }),
    removePriceLine: vi.fn((line: FakeLine) => lines.splice(lines.indexOf(line), 1)),
    priceToCoordinate: (p: number) => 500 - (p - 50_000) / 10,
    coordinateToPrice: (y: number) => 50_000 + (500 - y) * 10,
  };
  return series;
}

const position: Position = {
  id: 'p1',
  category: 'linear',
  symbol: 'BTCUSDT',
  side: 'long',
  quantity: 0.1,
  entryPrice: 50_000,
  entryUsdtAmount: 500,
  leverage: 10,
  entryFee: 2.75,
  closeFeeReserve: 2.475,
  extraMargin: 0,
  liqPrice: 45_148.99,
  bustPrice: 45_000,
  positionIM: 502.475,
  positionMM: 18.975,
  cumFunding: 0,
  openedAt: 1,
  takeProfit: 55_000,
};

/** Every hook a test rendered: unmounted after it, so none keeps listening on the window */
const mounted: Array<{ unmount: () => void }> = [];

function setup(toolActive = false) {
  const series = fakeSeries();
  const container = document.createElement('div');
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  document.body.appendChild(container);
  container.getBoundingClientRect = () => ({ top: 0, left: 0 }) as DOMRect;
  const chart = { applyOptions: vi.fn() };
  const hook = renderHook(() =>
    useTradeLines({
      paneIndex: 0,
      chartRef: { current: chart as unknown as IChartApi },
      candleRef: { current: series as unknown as ISeriesApi<'Candlestick'> },
      containerRef: { current: container },
      toolActive,
    })
  );
  mounted.push(hook);
  const pointer = (type: string, clientY: number) =>
    act(() => {
      const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientY, button: 0 });
      canvas.dispatchEvent(e);
    });
  return { series, chart, container, hook, pointer };
}

beforeEach(() => {
  usePaperStore.getState().clear();
  usePaperStore.getState().hydrate(emptyState());
  useAuthStore.setState({ accessToken: 'test-token' });
  resetFakePaperApi();
  useLayoutStore.setState((s) => ({
    activePane: 0,
    showMarkPriceLine: true,
    panes: s.panes.map((p, i) => (i === 0 ? { ...p, symbol: 'BTCUSDT', category: 'linear' } : p)),
  }));
  paneStores[0].setState({ markPrice: 50_400 });
  usePaperStore.setState({ positions: [position] });
});

afterEach(() => {
  for (const h of mounted.splice(0)) h.unmount();
  document.body.innerHTML = '';
});

describe('useTradeLines', () => {
  it('draws the position’s lines and follows the mark price', () => {
    const { series } = setup();
    expect(series.lines.map((l) => l.opts.title)).toEqual([
      'Long 0.1  +$40.00',
      'TP',
      'Liq.',
      'Mark',
    ]);
    act(() => paneStores[0].setState({ markPrice: 50_500 }));
    expect(series.lines[0].opts.title).toBe('Long 0.1  +$50.00');
    expect(series.lines.find((l) => l.opts.title === 'Mark')?.opts.price).toBe(50_500);
  });

  it('removes the lines when the position closes', () => {
    const { series } = setup();
    act(() => usePaperStore.setState({ positions: [] }));
    expect(series.lines.map((l) => l.opts.title)).toEqual(['Mark']);
  });

  it('[14.6.12] drag a TP line → confirm → the amend is sent at the dropped price (tick-rounded)', async () => {
    const { series, chart, hook, pointer } = setup();
    // TP 55,000 is at y = 0; drop it at y = 12.34 → 54,876.6
    pointer('pointerdown', 1);
    expect(chart.applyOptions).toHaveBeenCalledWith({ handleScroll: false, handleScale: false });
    pointer('pointermove', 12.34);
    pointer('pointerup', 12.34);
    expect(hook.result.current.amend).toMatchObject({ label: 'take-profit', price: 54_876.6 });
    expect(series.lines.find((l) => l.opts.title === 'TP')?.opts.price).toBe(54_876.6);
    expect(fakePaperApi.updatePositionExits).not.toHaveBeenCalled();

    await act(() => hook.result.current.confirmAmend());
    expect(fakePaperApi.updatePositionExits).toHaveBeenCalledWith(
      'p1',
      { takeProfit: '54876.6', stopLoss: null },
      'test-token'
    );
    await waitFor(() => expect(hook.result.current.amend).toBeNull());
  });

  it('cancel puts the line back and sends nothing', () => {
    const { series, hook, pointer } = setup();
    pointer('pointerdown', 0);
    pointer('pointermove', 20);
    pointer('pointerup', 20);
    act(() => hook.result.current.cancelAmend());
    expect(series.lines.find((l) => l.opts.title === 'TP')?.opts.price).toBe(55_000);
    expect(fakePaperApi.updatePositionExits).not.toHaveBeenCalled();
  });

  it('lines take no pointer while a drawing tool is active', () => {
    const { chart, hook, pointer } = setup(true);
    pointer('pointerdown', 0);
    pointer('pointermove', 20);
    pointer('pointerup', 20);
    expect(chart.applyOptions).not.toHaveBeenCalled();
    expect(hook.result.current.amend).toBeNull();
  });
});

const order: PendingOrder = {
  id: 'o1',
  category: 'linear',
  symbol: 'BTCUSDT',
  side: 'buy',
  type: 'limit',
  usdtAmount: 100,
  reserved: 100,
  triggerPrice: 49_000,
  qty: 0.002,
  leverage: 1,
  placedAt: 1,
};

describe('useTradeLines, touch and the order marker (UX spec 2026-12-19)', () => {
  /** A pointer event with a pointer type (jsdom has no PointerEvent) */
  const touch = (canvas: Element, type: string, clientY: number, pointerType: string) =>
    act(() => {
      const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientY, button: 0 });
      Object.defineProperty(e, 'pointerType', { value: pointerType });
      canvas.dispatchEvent(e);
    });

  it('[14.6.16] grabs a line 20 px away with a finger, not with a mouse', () => {
    const { chart, container } = setup();
    const canvas = container.querySelector('canvas')!;
    // TP is at y = 0
    touch(canvas, 'pointerdown', 20, 'mouse');
    expect(chart.applyOptions).not.toHaveBeenCalled();
    touch(canvas, 'pointerdown', 20, 'touch');
    expect(chart.applyOptions).toHaveBeenCalledWith({ handleScroll: false, handleScale: false });
  });

  it('[14.6.16] a cancelled gesture opens no confirmation and the line goes back', () => {
    const { series, chart, container, hook } = setup();
    const canvas = container.querySelector('canvas')!;
    touch(canvas, 'pointerdown', 0, 'touch');
    touch(canvas, 'pointermove', 40, 'touch');
    expect(series.lines.find((l) => l.opts.title === 'TP')?.opts.price).not.toBe(55_000);
    touch(canvas, 'pointercancel', 40, 'touch');
    expect(hook.result.current.amend).toBeNull();
    expect(series.lines.find((l) => l.opts.title === 'TP')?.opts.price).toBe(55_000);
    expect(chart.applyOptions).toHaveBeenLastCalledWith({ handleScroll: true, handleScale: true });
    expect(container.dataset.tradeLineDrag).toBe('false');
  });

  it('puts a marker on an order’s line, keyed by its id, and takes it away with the order', () => {
    const { container, hook } = setup();
    Object.defineProperty(container, 'clientHeight', { value: 800 });
    Object.defineProperty(container, 'clientWidth', { value: 600 });
    act(() => useTourStore.setState({ activeId: 'name-your-price-move' }));
    act(() => usePaperStore.setState({ pendingOrders: [order] }));
    const marker = () => document.querySelector('[data-guide="chart.order-line"]');
    expect(marker()?.getAttribute('data-guide-key')).toBe('o1');
    // 49,000 is at y = 600; the marker is centred on it
    expect((marker() as HTMLElement).style.top).toBe('586px');
    expect(container.style.touchAction).toBe('none');
    // The line moves with the price scale, with no store change: the frame loop follows it
    act(() => usePaperStore.setState({ pendingOrders: [{ ...order, triggerPrice: 48_000 }] }));
    expect((marker() as HTMLElement).style.top).toBe('686px');
    act(() => usePaperStore.setState({ pendingOrders: [] }));
    expect(marker()).toBeNull();
    // The position's TP line still drags, so the chart keeps taking touch
    expect(container.style.touchAction).toBe('none');
    hook.unmount();
  });

  it('takes touch for any draggable line (a TP with no resting order), and gives it back with none', () => {
    const { container } = setup();
    expect(container.style.touchAction).toBe('none');
    act(() => usePaperStore.setState({ positions: [] }));
    expect(container.style.touchAction).toBe('');
  });

  it('always marks the tour’s order, even behind five older resting orders', () => {
    const { container } = setup();
    Object.defineProperty(container, 'clientHeight', { value: 800 });
    const many = ['a', 'b', 'c', 'd', 'e', 'tour'].map((id, i) => ({
      ...order,
      id,
      triggerPrice: 49_000 - i * 100,
    }));
    act(() => useTourStore.setState({ activeId: 'name-your-price-move' }));
    act(() => useTourStore.getState().setTourOrder({ id: 'tour', price: 48_500 }));
    act(() => usePaperStore.setState({ pendingOrders: many.slice().reverse() }));
    const keys = [...document.querySelectorAll('[data-guide="chart.order-line"]')].map((e) =>
      e.getAttribute('data-guide-key')
    );
    expect(keys).toHaveLength(5);
    expect(keys).toContain('tour');
    act(() => useTourStore.getState().reset());
  });

  it('leaves no marker behind an unmount, or a StrictMode double mount', () => {
    const { container, hook } = setup();
    Object.defineProperty(container, 'clientHeight', { value: 800 });
    act(() => useTourStore.setState({ activeId: 'name-your-price-move' }));
    act(() => usePaperStore.setState({ pendingOrders: [order] }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(1);
    hook.unmount();
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(0);
  });

  it('makes no marker and runs no frame loop when no Name your price tour is active', () => {
    act(() => useTourStore.getState().reset());
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    const { container } = setup();
    Object.defineProperty(container, 'clientHeight', { value: 800 });
    act(() => usePaperStore.setState({ pendingOrders: [order] }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(0);
    expect(raf).not.toHaveBeenCalled();
    // The tour starts: the marker appears; it ends: gone again
    act(() => useTourStore.setState({ activeId: 'name-your-price-move' }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(1);
    act(() => useTourStore.setState({ activeId: null }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(0);
    raf.mockRestore();
  });

  it('marks only the active pane, so two panes on one symbol never share an anchor', () => {
    const { container } = setup();
    Object.defineProperty(container, 'clientHeight', { value: 800 });
    act(() => useTourStore.setState({ activeId: 'name-your-price-move' }));
    act(() => useLayoutStore.setState({ activePane: 1 }));
    act(() => usePaperStore.setState({ pendingOrders: [order] }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(0);
    act(() => useLayoutStore.setState({ activePane: 0 }));
    expect(document.querySelectorAll('[data-guide="chart.order-line"]')).toHaveLength(1);
  });
});
