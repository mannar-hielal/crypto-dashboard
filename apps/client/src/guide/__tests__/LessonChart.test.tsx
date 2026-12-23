import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({
  setData: vi.fn(),
  setMarkers: vi.fn(),
  remove: vi.fn(),
  range: vi.fn(),
  getCandles: vi.fn(),
  createPriceLine: vi.fn(),
  removePriceLine: vi.fn(),
  removeSeries: vi.fn(),
  seriesOptions: vi.fn(),
  seriesPane: vi.fn(),
  stretch: vi.fn(),
  applyOptions: vi.fn(),
  createChart: vi.fn(),
}));

vi.mock('lightweight-charts', () => ({
  CandlestickSeries: {},
  LineSeries: {},
  HistogramSeries: {},
  LineStyle: { Dashed: 2 },
  TickMarkType: { Year: 0, Month: 1, DayOfMonth: 2, Time: 3, TimeWithSeconds: 4 },
  createChart: () => {
    h.createChart();
    return {
      panes: () => [{ setStretchFactor: h.stretch }],
      addSeries: (_type: unknown, options: unknown, pane?: number) => {
        h.seriesOptions(options);
        h.seriesPane(pane);
        return {
          setData: h.setData,
          createPriceLine: h.createPriceLine,
          removePriceLine: h.removePriceLine,
          applyOptions: h.applyOptions,
        };
      },
      removeSeries: h.removeSeries,
      timeScale: () => ({ setVisibleLogicalRange: h.range }),
      remove: h.remove,
    };
  },
  createSeriesMarkers: () => ({ setMarkers: h.setMarkers }),
}));
vi.mock('@crypto-dashboard/sdk', () => ({
  marketApi: { getCandles: (...a: unknown[]) => h.getCandles(...a) },
}));

import { LessonChart } from '@/guide/LessonChart';
import { clearLessonChartCache } from '@/guide/lessonChartLoader';
import type { ChartScene } from '@/guide/lessons';

const DAY = 86_400_000;
const scene: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2024-01-23',
  bars: 40,
  markers: [
    { date: '2024-01-10', text: 'Funds approved', position: 'above' },
    { date: '2024-01-23', text: '−14.5%', position: 'below' },
  ],
  freezeAt: '2024-01-10',
  label: 'A test chart',
  fallback: 'etf',
};

/** 40 daily candles ending 23 Jan 2024, as the server sends them (ms, oldest first) */
function candles() {
  const end = Date.UTC(2024, 0, 23);
  return Array.from({ length: 40 }, (_, i) => ({
    timestamp: end - (39 - i) * DAY,
    open: 100,
    high: 110,
    low: 90,
    close: 105,
  }));
}

let reduced = true;
const lastData = () => h.setData.mock.calls.at(-1)?.[0] as unknown[] | undefined;
const lastMarkers = () => h.setMarkers.mock.calls.at(-1)?.[0] as { text: string }[] | undefined;

describe('LessonChart', () => {
  beforeEach(() => {
    clearLessonChartCache();
    for (const fn of Object.values(h)) fn.mockReset();
    h.getCandles.mockResolvedValue({ candles: candles() });
    reduced = true;
    window.matchMedia = ((q: string) => ({ matches: reduced, media: q })) as never;
  });
  afterEach(() => cleanup());

  it('should ask for the scene’s daily perpetual history, ending on its last day', async () => {
    render(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    expect(h.getCandles).toHaveBeenCalledWith('BTCUSDT', '1d', 40, 'linear', Date.UTC(2024, 0, 23));
    expect(screen.getByRole('img', { name: 'A test chart' })).toBeTruthy();
  });

  it('should ask for spot history when the scene quotes spot prices, cached apart from the perpetual', async () => {
    const spot: ChartScene = { ...scene, category: 'spot' };
    const first = render(<LessonChart scene={spot} revealed fallback={null} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    expect(h.getCandles).toHaveBeenCalledWith('BTCUSDT', '1d', 40, 'spot', Date.UTC(2024, 0, 23));
    first.unmount();
    render(<LessonChart scene={scene} revealed fallback={null} />);
    await waitFor(() => expect(h.getCandles).toHaveBeenCalledTimes(2));
    expect(h.getCandles).toHaveBeenLastCalledWith(
      'BTCUSDT',
      '1d',
      40,
      'linear',
      Date.UTC(2024, 0, 23)
    );
  });

  it('should leave room for labels on the first candles and for stacked level tags (2026-12-21)', async () => {
    // A marker on the first candle (15 Dec 2023) needs room on the left, and four levels on the right
    const crowded: ChartScene = {
      ...scene,
      freezeAt: undefined,
      markers: [{ date: '2023-12-15', text: 'Start', position: 'below' }],
      levels: [
        { price: 100, label: 'A' },
        { price: 101, label: '' },
        { price: 105, label: 'B' },
        { price: 106, label: '' },
      ],
    };
    render(<LessonChart scene={crowded} revealed fallback={null} />);
    await waitFor(() => expect(h.range).toHaveBeenCalled());
    // 40 bars: from −12, to 39 + 12 + 6
    expect(h.range).toHaveBeenLastCalledWith({ from: -12, to: 57 });
    cleanup();
    h.range.mockReset();
    render(<LessonChart scene={{ ...scene, freezeAt: undefined }} revealed fallback={null} />);
    await waitFor(() => expect(h.range).toHaveBeenCalled());
    // The plain scene keeps its four slots on the left and twelve on the right
    expect(h.range).toHaveBeenLastCalledWith({ from: -4, to: 51 });
  });

  it('should widen the right-hand room only on a long scene whose last marker is within 11% of the end (2026-12-23)', async () => {
    const end = Date.UTC(2024, 0, 23);
    h.getCandles.mockResolvedValue({
      candles: Array.from({ length: 120 }, (_, i) => ({
        timestamp: end - (119 - i) * DAY,
        open: 100,
        high: 110,
        low: 90,
        close: 105,
      })),
    });
    const long: ChartScene = {
      ...scene,
      bars: 120,
      freezeAt: undefined,
      markers: [{ date: '2024-01-13', text: 'Ten days out', position: 'above' }],
    };
    render(<LessonChart scene={long} revealed fallback={null} />);
    await waitFor(() => expect(h.range).toHaveBeenCalled());
    // 120 bars, marker 10 days from the end: ceil(120 × 0.11) = 14 slots on the right
    expect(h.range).toHaveBeenLastCalledWith({ from: -4, to: 119 + 14 });
    cleanup();
    h.range.mockReset();
    render(
      <LessonChart
        scene={{ ...long, markers: [{ date: '2023-12-01', text: 'Far', position: 'above' }] }}
        revealed
        fallback={null}
      />
    );
    await waitFor(() => expect(h.range).toHaveBeenCalled());
    // A marker far from the end keeps the plain twelve
    expect(h.range).toHaveBeenLastCalledWith({ from: -4, to: 119 + 12 });
  });

  it('should draw two charts side by side, each with its coin’s name, when a scene has one beside it (Lesson 18)', async () => {
    const pair: ChartScene = {
      ...scene,
      symbol: 'SOLUSDT',
      freezeAt: undefined,
      beside: { ...scene, freezeAt: undefined, label: 'Bitcoin beside' },
    };
    render(<LessonChart scene={pair} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.createChart).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('group', { name: 'A test chart' })).toBeTruthy();
    expect(screen.getByText('Solana')).toBeTruthy();
    expect(screen.getByText('Bitcoin')).toBeTruthy();
    expect(h.getCandles.mock.calls.map((c) => c[0]).sort()).toEqual(['BTCUSDT', 'SOLUSDT']);
  });

  it('should not rebuild a pair’s charts or reload on a re-render of the same scene', async () => {
    const pair: ChartScene = { ...scene, symbol: 'SOLUSDT', beside: { ...scene, label: 'B' } };
    const { rerender } = render(<LessonChart scene={pair} revealed={false} fallback={null} />);
    await waitFor(() => expect(h.createChart).toHaveBeenCalledTimes(2));
    const loads = h.getCandles.mock.calls.length;
    rerender(<LessonChart scene={pair} revealed={false} fallback={null} />);
    expect(h.createChart).toHaveBeenCalledTimes(2);
    expect(h.getCandles.mock.calls.length).toBe(loads);
  });

  it('should keep the drawn picture for a pair when either history fails to load', async () => {
    h.getCandles.mockRejectedValue(new Error('down'));
    const pair: ChartScene = { ...scene, beside: { ...scene, symbol: 'SOLUSDT' } };
    render(<LessonChart scene={pair} revealed={false} fallback={<p>picture</p>} />);
    await screen.findByText('picture');
  });

  it('should stop on the freeze day, with only the markers so far, until the answer', async () => {
    const { rerender } = render(
      <LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(lastData()?.length).toBe(27)); // 15 Dec … 10 Jan
    expect(lastMarkers()?.map((m) => m.text)).toEqual(['Funds approved']);

    rerender(<LessonChart scene={scene} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(lastData()?.length).toBe(40));
    expect(lastMarkers()?.map((m) => m.text)).toEqual(['Funds approved', '−14.5%']);
  });

  it('should play on a candle at a time when motion is welcome', async () => {
    reduced = false;
    const { rerender } = render(
      <LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(lastData()?.length).toBe(27));
    rerender(<LessonChart scene={scene} revealed fallback={<p>picture</p>} />);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });
    const n = lastData()?.length ?? 0;
    expect(n).toBeGreaterThan(27);
    expect(n).toBeLessThan(40);
  });

  it('should freeze again when the question is asked again (Try again), the outcome hidden', async () => {
    reduced = false;
    const { rerender } = render(
      <LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(lastData()?.length).toBe(27));
    rerender(<LessonChart scene={scene} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(lastData()?.length).toBe(40), { timeout: 3000 });
    rerender(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(lastData()?.length).toBe(27));
  });

  it('should keep the drawn picture when the history can’t be loaded, and try again next time', async () => {
    h.getCandles.mockRejectedValueOnce(new Error('offline'));
    render(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(screen.getByText('picture')).toBeTruthy());
    cleanup();

    render(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    expect(h.getCandles).toHaveBeenCalledTimes(2);
  });

  it('should load a scene once for the card and the question that share it, and tidy up', async () => {
    const first = render(<LessonChart scene={scene} revealed={false} fallback={null} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    first.unmount();
    expect(h.remove).toHaveBeenCalled();
    render(<LessonChart scene={scene} revealed fallback={null} />);
    await waitFor(() => expect(lastData()?.length).toBe(40));
    expect(h.getCandles).toHaveBeenCalledTimes(1);
  });

  it('should draw a Choose buy or sell plan as a dashed price line with its label', async () => {
    const withPlan: ChartScene = { ...scene, planLine: { price: 41_000, label: 'Your plan' } };
    render(<LessonChart scene={withPlan} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.createPriceLine).toHaveBeenCalled());
    expect(h.createPriceLine).toHaveBeenCalledWith(
      expect.objectContaining({ price: 41_000, title: 'Your plan', lineStyle: 2 })
    );
  });

  it('should draw each flat level as a dashed price line with its label, and no more than six', async () => {
    const levels = Array.from({ length: 8 }, (_, i) => ({ price: 100 + i, label: `Level ${i}` }));
    h.createPriceLine.mockClear();
    render(<LessonChart scene={{ ...scene, levels }} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.createPriceLine).toHaveBeenCalledTimes(6));
    expect(h.createPriceLine).toHaveBeenCalledWith(
      expect.objectContaining({ price: 100, title: 'Level 0', lineStyle: 2 })
    );
    expect(h.createPriceLine).not.toHaveBeenCalledWith(expect.objectContaining({ price: 106 }));
  });

  it('should widen the price range to hold a level beyond the candles, and only widen it (Lesson 54, 2026-12-22)', async () => {
    h.applyOptions.mockClear();
    const levels = [{ price: 500, label: 'Far' }];
    render(<LessonChart scene={{ ...scene, levels }} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() =>
      expect(h.applyOptions).toHaveBeenCalledWith(
        expect.objectContaining({ autoscaleInfoProvider: expect.any(Function) })
      )
    );
    const call = h.applyOptions.mock.calls.find((c) => c[0]?.autoscaleInfoProvider);
    const provider = call?.[0].autoscaleInfoProvider as (
      base: () => { priceRange: { minValue: number; maxValue: number } } | null
    ) => { priceRange: { minValue: number; maxValue: number } } | null;
    expect(provider(() => ({ priceRange: { minValue: 90, maxValue: 110 } }))?.priceRange).toEqual({
      minValue: 90,
      maxValue: 500,
    });
    expect(provider(() => ({ priceRange: { minValue: 90, maxValue: 600 } }))?.priceRange).toEqual({
      minValue: 90,
      maxValue: 600,
    });
    expect(provider(() => null)).toBeNull();
  });

  it('should switch the widening off with a pass-through when the levels go, as the library ignores undefined (Lesson 54, 2026-12-22)', async () => {
    h.applyOptions.mockClear();
    const view = render(
      <LessonChart
        scene={{ ...scene, levels: [{ price: 500, label: 'Far' }] }}
        revealed={false}
        fallback={<p>picture</p>}
      />
    );
    await waitFor(() =>
      expect(h.applyOptions).toHaveBeenCalledWith(
        expect.objectContaining({ autoscaleInfoProvider: expect.any(Function) })
      )
    );
    view.rerender(
      <LessonChart scene={{ ...scene, levels: [] }} revealed={false} fallback={<p>picture</p>} />
    );
    const providers = h.applyOptions.mock.calls
      .map((c) => c[0]?.autoscaleInfoProvider)
      .filter((p): p is (b: () => unknown) => unknown => typeof p === 'function');
    const last = providers[providers.length - 1];
    expect(last(() => ({ priceRange: { minValue: 90, maxValue: 110 } }))).toEqual({
      priceRange: { minValue: 90, maxValue: 110 },
    });
  });

  it('should draw a trend line as a two-point line series over the candles, and take it off with the chart', async () => {
    const withLine: ChartScene = {
      ...scene,
      trendLine: {
        from: { date: '2024-01-05', price: 95 },
        to: { date: '2024-01-20', price: 105 },
      },
    };
    const view = render(<LessonChart scene={withLine} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData.mock.calls.length).toBeGreaterThan(1));
    const two = h.setData.mock.calls
      .map((c) => c[0] as { time: number; value?: number }[])
      .find((d) => d.length === 2 && d[0].value === 95);
    expect(two?.map((p) => [p.time, p.value])).toEqual([
      [Date.UTC(2024, 0, 5) / 1000, 95],
      [Date.UTC(2024, 0, 20) / 1000, 105],
    ]);
    // Unmounting removes the chart itself: the line is not removed from a chart that is gone
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
    expect(h.removeSeries).not.toHaveBeenCalled();
  });

  it('should take the old trend line off a live chart when the scene’s line changes', async () => {
    const line = (price: number): ChartScene => ({
      ...scene,
      trendLine: {
        from: { date: '2024-01-05', price },
        to: { date: '2024-01-20', price: 105 },
      },
    });
    const view = render(<LessonChart scene={line(95)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData.mock.calls.length).toBeGreaterThan(1));
    expect(h.removeSeries).not.toHaveBeenCalled();
    view.rerender(<LessonChart scene={line(96)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(1));
    const drawn = h.setData.mock.calls
      .map((c) => c[0] as { value?: number }[])
      .filter((d) => d.length === 2);
    expect(drawn.at(-1)?.[0].value).toBe(96);
  });

  it('should draw two sloped lines from `trendLines`, keep `trendLine` first, cap them at two, and take both off a live chart on a change', async () => {
    const pt = (date: string, price: number) => ({ date, price });
    const two = (low: number): ChartScene => ({
      ...scene,
      trendLine: { from: pt('2024-01-05', 95), to: pt('2024-01-20', 105) },
      trendLines: [
        { from: pt('2024-01-06', 120), to: pt('2024-01-21', low) },
        { from: pt('2024-01-07', 130), to: pt('2024-01-22', 100) },
      ],
    });
    const view = render(<LessonChart scene={two(110)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData.mock.calls.length).toBeGreaterThan(2));
    // The candle series plus two lines: the third line is not drawn
    expect(h.seriesOptions).toHaveBeenCalledTimes(3);
    const lines = h.setData.mock.calls
      .map((c) => c[0] as { time: number; value?: number }[])
      .filter((d) => d.length === 2);
    expect(lines.map((d) => d[0].value)).toEqual([95, 120]);
    // A changed line takes the old ones off (no stale series), then draws three again
    view.rerender(<LessonChart scene={two(111)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(5));
    // Unmounting removes the chart itself, not the lines one by one
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
    expect(h.removeSeries).toHaveBeenCalledTimes(2);
  });

  it('should draw moving-average lines over the candles as the app’s SMA, in the indicator colours, and take them off on a change (2026-12-22)', async () => {
    // 44 closes of 1, 2, 3 … 44 ending 23 Jan 2024: the scene shows the last 40, a 5-day line needs 4 before them
    const ramp = (limit: number) => {
      const end = Date.UTC(2024, 0, 23);
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: end - (limit - 1 - i) * DAY,
        open: 100,
        high: 110,
        low: 90,
        close: 45 - limit + i,
      }));
    };
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({ candles: ramp(limit) })
    );
    const withLines = (length: number): ChartScene => ({
      ...scene,
      freezeAt: undefined,
      lines: [
        { kind: 'sma', length, label: `${length}-day line` },
        { kind: 'sma', length: 3, label: '3-day line' },
        { kind: 'sma', length: 2, label: '2-day line' },
        { kind: 'sma', length: 1, label: 'a fourth line is not drawn' },
      ],
    });
    const view = render(<LessonChart scene={withLines(5)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(4));
    // The candles (40) and the lines (44, for the longest window of 5) are two requests, shared when equal
    expect(h.getCandles).toHaveBeenCalledWith('BTCUSDT', '1d', 40, 'linear', Date.UTC(2024, 0, 23));
    expect(h.getCandles).toHaveBeenCalledWith('BTCUSDT', '1d', 44, 'linear', Date.UTC(2024, 0, 23));
    // The candle series, then a line each in the blue and orange indicator tokens, titled with its label
    expect(h.seriesOptions.mock.calls[1][0]).toMatchObject({
      color: '#3b82f6',
      title: '5-day line',
    });
    expect(h.seriesOptions.mock.calls[2][0]).toMatchObject({
      color: '#f97316',
      title: '3-day line',
    });
    expect(h.seriesOptions.mock.calls[3][0]).toMatchObject({
      color: '#9c27b0',
      title: '2-day line',
    });
    const lineData = () =>
      h.setData.mock.calls
        .map((c) => c[0] as { time: number; value?: number }[])
        .filter((d) => d.length === 40 && d[0].value !== undefined && d[0].value < 10);
    await waitFor(() => expect(lineData().length).toBeGreaterThanOrEqual(2));
    // The 5-day SMA of 1…44's last 40 closes (5 … 44) starts at (1 + 2 + 3 + 4 + 5) ÷ 5 = 3 and ends at (40 … 44) ÷ 5 = 42
    expect(lineData().some((d) => d[0].value === 3 && d.at(-1)?.value === 42)).toBe(true);
    // The 3-day line starts at (3 + 4 + 5) ÷ 3 = 4 and ends at (42 + 43 + 44) ÷ 3 = 43
    expect(lineData().some((d) => d[0].value === 4 && d.at(-1)?.value === 43)).toBe(true);
    // A changed line takes the old ones off (no stale series), then draws three again
    view.rerender(<LessonChart scene={withLines(4)} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(7));
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
    expect(h.removeSeries).toHaveBeenCalledTimes(3);
  });

  it('should draw Momentum and RSI in panes under the candles, with their own dashed lines, and take them off on a change (Lesson 55, 2026-12-22)', async () => {
    // 440 closes of 1, 2, 3 … 440 ending 23 Jan 2024 (40 bars and a 400-candle warm-up)
    const ramp = (limit: number) => {
      const end = Date.UTC(2024, 0, 23);
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: end - (limit - 1 - i) * DAY,
        open: 100,
        high: 110,
        low: 90,
        close: 441 - limit + i,
      }));
    };
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({ candles: ramp(limit) })
    );
    const withPanes = (kinds: ('momentum' | 'rsi')[]): ChartScene => ({
      ...scene,
      freezeAt: undefined,
      panes: kinds.map((kind) => ({ kind })),
    });
    const view = render(
      <LessonChart scene={withPanes(['momentum', 'rsi'])} revealed fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(3));
    // The candles, then a pane each, the first under the candles (pane 1), the second under that (pane 2)
    expect(h.getCandles).toHaveBeenCalledWith(
      'BTCUSDT',
      '1d',
      440,
      'linear',
      Date.UTC(2024, 0, 23)
    );
    expect(h.seriesPane.mock.calls.map((c) => c[0])).toEqual([undefined, 1, 2]);
    expect(h.seriesOptions.mock.calls[1][0]).toMatchObject({ title: 'Momentum (10)' });
    expect(h.seriesOptions.mock.calls[2][0]).toMatchObject({ title: 'RSI (14)' });
    // RSI reads on 0 to 100 whatever the candles do
    const scale = (
      h.seriesOptions.mock.calls[2][0] as {
        autoscaleInfoProvider: () => { priceRange: { minValue: number; maxValue: number } };
      }
    ).autoscaleInfoProvider();
    expect(scale.priceRange).toEqual({ minValue: 0, maxValue: 100 });
    // Zero for Momentum, 30, 50 and 70 for RSI (created on the pane's own line, never on the candles)
    expect(h.createPriceLine.mock.calls.map((c) => (c[0] as { price: number }).price)).toEqual([
      0, 30, 50, 70,
    ]);
    expect(h.stretch).toHaveBeenCalledWith(3); // two panes: the candles keep three shares to their one each
    // A rising ramp: Momentum is 10 every day, RSI 100 (no loss)
    const paneData = () =>
      h.setData.mock.calls
        .map((c) => c[0] as { time: number; value?: number }[])
        .filter((d) => d.length === 40 && d[0].value !== undefined);
    await waitFor(() => expect(paneData().length).toBeGreaterThanOrEqual(2));
    expect(paneData().some((d) => d.every((p) => p.value === 10))).toBe(true);
    expect(paneData().some((d) => d.every((p) => p.value === 100))).toBe(true);
    // A changed pane takes the old ones off (no stale series), then draws again
    view.rerender(<LessonChart scene={withPanes(['rsi'])} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(4));
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
    expect(h.removeSeries).toHaveBeenCalledTimes(2);
  });

  it('should show a pane only up to the last candle shown, so a frozen scene hides its outcome (Lesson 55)', async () => {
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({
        candles: Array.from({ length: limit }, (_, i) => ({
          timestamp: Date.UTC(2024, 0, 23) - (limit - 1 - i) * DAY,
          open: 100,
          high: 110,
          low: 90,
          close: 100 + (i % 7),
        })),
      })
    );
    render(
      <LessonChart
        scene={{ ...scene, panes: [{ kind: 'momentum' }] }}
        revealed={false}
        fallback={<p>picture</p>}
      />
    );
    // Frozen on 10 Jan: 40 bars end 23 Jan, so 27 are shown, and the pane has no more points than that
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(2));
    await waitFor(() => {
      const lengths = h.setData.mock.calls.map((c) => (c[0] as unknown[]).length);
      expect(lengths.filter((n) => n === 27).length).toBeGreaterThanOrEqual(2);
    });
    expect(h.setData.mock.calls.every((c) => (c[0] as unknown[]).length <= 27)).toBe(true);
  });

  it('should draw MACD as bars and two lines in one pane with a dashed zero, and take all three off on a change (Lesson 56, 2026-12-22)', async () => {
    // A wave so the MACD and its signal both have values on every shown day
    const wave = (limit: number) => {
      const end = Date.UTC(2024, 0, 23);
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: end - (limit - 1 - i) * DAY,
        open: 100,
        high: 110,
        low: 90,
        close: 100 + Math.sin(i / 3) * 10 + i * 0.1,
      }));
    };
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({ candles: wave(limit) })
    );
    const macdScene: ChartScene = { ...scene, freezeAt: undefined, panes: [{ kind: 'macd' }] };
    const view = render(<LessonChart scene={macdScene} revealed fallback={<p>picture</p>} />);
    // The candles, then the gap bars, the MACD line and the signal line, all in the pane under them
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(4));
    expect(h.seriesPane.mock.calls.map((c) => c[0])).toEqual([undefined, 1, 1, 1]);
    expect(h.seriesOptions.mock.calls[2][0]).toMatchObject({ title: 'MACD (12, 26, 9)' });
    expect(h.seriesOptions.mock.calls[3][0]).toMatchObject({ title: 'Signal' });
    // One dashed line, at zero, on the pane's own line
    expect(h.createPriceLine.mock.calls.map((c) => (c[0] as { price: number }).price)).toEqual([0]);
    // 40 days of each, the bars with a colour of the app's own
    const shown = () =>
      h.setData.mock.calls
        .map((c) => c[0] as { time: number; value?: number; color?: string }[])
        .filter((d) => d.length === 40 && d[0].value !== undefined);
    await waitFor(() => expect(shown().length).toBeGreaterThanOrEqual(3));
    expect(shown().some((d) => d.every((p) => typeof p.color === 'string'))).toBe(true);
    view.rerender(
      <LessonChart
        scene={{ ...macdScene, panes: [{ kind: 'rsi' }] }}
        revealed
        fallback={<p>picture</p>}
      />
    );
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(3));
    view.unmount();
    // The chart is removed whole on unmount, so its series are not taken off one by one
    expect(h.remove).toHaveBeenCalled();
    expect(h.removeSeries).toHaveBeenCalledTimes(3);
  });

  it('should draw RSI and MACD together, the MACD pane under the RSI one, and take every series off on unmount (Lesson 57, 2026-12-22)', async () => {
    const wave = (limit: number) => {
      const end = Date.UTC(2024, 0, 23);
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: end - (limit - 1 - i) * DAY,
        open: 100,
        high: 110,
        low: 90,
        close: 100 + Math.sin(i / 3) * 10 + i * 0.1,
      }));
    };
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({ candles: wave(limit) })
    );
    const both: ChartScene = {
      ...scene,
      freezeAt: undefined,
      panes: [{ kind: 'rsi' }, { kind: 'macd' }],
    };
    const view = render(<LessonChart scene={both} revealed fallback={<p>picture</p>} />);
    // The candles, the RSI line in pane 1, then the gap bars, the MACD line and the signal line in pane 2
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(5));
    expect(h.seriesPane.mock.calls.map((c) => c[0])).toEqual([undefined, 1, 2, 2, 2]);
    expect(h.seriesOptions.mock.calls[1][0]).toMatchObject({ title: 'RSI (14)' });
    expect(h.seriesOptions.mock.calls[3][0]).toMatchObject({ title: 'MACD (12, 26, 9)' });
    // The RSI's 30, 50 and 70, then the MACD's zero
    expect(h.createPriceLine.mock.calls.map((c) => (c[0] as { price: number }).price)).toEqual([
      30, 50, 70, 0,
    ]);
    view.rerender(
      <LessonChart
        scene={{ ...both, panes: [{ kind: 'rsi' }] }}
        revealed
        fallback={<p>picture</p>}
      />
    );
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(4));
    view.unmount();
  });

  it('should keep the card’s drawn picture when a scene’s panes cannot be loaded (Lesson 55)', async () => {
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      limit === 40 ? Promise.resolve({ candles: candles() }) : Promise.reject(new Error('down'))
    );
    render(
      <LessonChart
        scene={{ ...scene, panes: [{ kind: 'rsi' }] }}
        revealed
        fallback={<p>picture</p>}
      />
    );
    expect(await screen.findByText('picture')).toBeTruthy();
    expect(h.seriesOptions).not.toHaveBeenCalled();
  });

  it('should draw ATR as one line in a pane under the candles in whole coins, and keep the candles when only that pane cannot load (Lesson 60, 2026-12-22)', async () => {
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({
        candles: Array.from({ length: limit }, (_, i) => ({
          timestamp: Date.UTC(2024, 0, 23) - (limit - 1 - i) * DAY,
          open: 100,
          high: 5000 + i,
          low: 4000,
          close: 4500,
        })),
      })
    );
    const withAtr: ChartScene = { ...scene, freezeAt: undefined, panes: [{ kind: 'atr' }] };
    const view = render(<LessonChart scene={withAtr} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(2));
    expect(h.seriesPane.mock.calls.map((c) => c[0])).toEqual([undefined, 1]);
    expect(h.seriesOptions.mock.calls[1][0]).toMatchObject({
      title: 'ATR (14)',
      priceFormat: { precision: 0, minMove: 1 },
    });
    // No dashed line: ATR is never below zero
    expect(h.createPriceLine).not.toHaveBeenCalled();
    // A changed scene takes the pane off (no stale series), and an unmount leaves none behind
    view.rerender(
      <LessonChart scene={{ ...withAtr, panes: undefined }} revealed fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(1));
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
    // Only the pane's request fails: the candles stay, the pane is left out, the picture is not used
    cleanup();
    vi.clearAllMocks();
    clearLessonChartCache();
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      limit === 40 ? Promise.resolve({ candles: candles() }) : Promise.reject(new Error('down'))
    );
    render(<LessonChart scene={withAtr} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('picture')).toBeNull();
  });

  it('should keep the card’s drawn picture when a scene’s lines cannot be loaded (2026-12-22)', async () => {
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      limit === 40 ? Promise.resolve({ candles: candles() }) : Promise.reject(new Error('down'))
    );
    const withLine: ChartScene = {
      ...scene,
      lines: [{ kind: 'sma', length: 5, label: '5-day line' }],
    };
    render(<LessonChart scene={withLine} revealed fallback={<p>picture</p>} />);
    expect(await screen.findByText('picture')).toBeTruthy();
    expect(h.seriesOptions).not.toHaveBeenCalled();
  });

  it('should draw Bollinger Bands as three lines from one request, each to the nearest coin, and take them off on a change (Lesson 58, 2026-12-22)', async () => {
    // Closes alternate 90 and 110, so any 20 in a row average 100 with a population standard deviation of 10
    const swing = (limit: number) => {
      const end = Date.UTC(2024, 0, 23);
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: end - (limit - 1 - i) * DAY,
        open: 100,
        high: 115,
        low: 85,
        close: i % 2 ? 110 : 90,
      }));
    };
    h.getCandles.mockImplementation((_s: string, _i: string, limit: number) =>
      Promise.resolve({ candles: swing(limit) })
    );
    const withBands = (mult: 2): ChartScene => ({
      ...scene,
      freezeAt: undefined,
      bands: { length: 20, mult },
    });
    const view = render(<LessonChart scene={withBands(2)} revealed fallback={<p>picture</p>} />);
    // The candle series and three lines
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(4));
    // One request for the bars and the 19 candles before them, never two
    expect(h.getCandles).toHaveBeenCalledTimes(1);
    expect(h.getCandles).toHaveBeenCalledWith('BTCUSDT', '1d', 59, 'linear', Date.UTC(2024, 0, 23));
    // Upper and lower in the purple token, thin; the middle in the SMA's blue, thicker; prices to the coin
    expect(h.seriesOptions.mock.calls.slice(1).map((c) => c[0])).toMatchObject([
      { color: '#9c27b0', lineWidth: 1, lastValueVisible: true, priceFormat: { precision: 2 } },
      { color: '#3b82f6', lineWidth: 2, lastValueVisible: true },
      { color: '#9c27b0', lineWidth: 1, lastValueVisible: true },
    ]);
    const lineData = () =>
      h.setData.mock.calls
        .map((c) => c[0] as { time: number; value?: number }[])
        .filter((d) => d.length === 40 && d[0].value !== undefined && d[0].value !== 100);
    await waitFor(() => expect(lineData().length).toBeGreaterThanOrEqual(2));
    // 100 plus and minus two gaps of 10: 120 and 80, from the first candle shown
    expect(lineData().some((d) => d.every((p) => p.value === 120))).toBe(true);
    expect(lineData().some((d) => d.every((p) => p.value === 80))).toBe(true);
    expect(
      h.setData.mock.calls.some((c) => (c[0] as { value?: number }[]).every((p) => p.value === 100))
    ).toBe(true);
    // A new scene takes the three lines off (no stale series under StrictMode's second mount), then draws three again (the candle series stays)
    view.rerender(
      <LessonChart scene={{ ...withBands(2), end: '2024-01-22' }} revealed fallback={null} />
    );
    await waitFor(() => expect(h.removeSeries).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(h.seriesOptions.mock.calls.length).toBeGreaterThanOrEqual(7));
    view.unmount();
    expect(h.remove).toHaveBeenCalled();
  });

  it('should keep the drawn picture, and draw nothing, when a scene’s bands cannot be loaded (Lesson 58)', async () => {
    h.getCandles.mockRejectedValue(new Error('down'));
    render(
      <LessonChart
        scene={{ ...scene, bands: { length: 20, mult: 2 } }}
        revealed
        fallback={<p>picture</p>}
      />
    );
    expect(await screen.findByText('picture')).toBeTruthy();
    expect(h.seriesOptions).not.toHaveBeenCalled();
    // One request failed, so one was made: the bands are not a second one that could fail alone
    expect(h.getCandles).toHaveBeenCalledTimes(1);
  });

  it('should show half a chart’s bands without price tags, and tell two charts of one coin apart by their last day (Lesson 58)', async () => {
    const quiet: ChartScene = {
      ...scene,
      freezeAt: undefined,
      bands: { length: 20, mult: 2 },
      beside: { ...scene, freezeAt: undefined, end: '2024-01-10', bands: { length: 20, mult: 2 } },
    };
    render(<LessonChart scene={quiet} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.createChart).toHaveBeenCalledTimes(2));
    expect(screen.getByText('Bitcoin, to 23 Jan 2024')).toBeTruthy();
    expect(screen.getByText('Bitcoin, to 10 Jan 2024')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Bitcoin, to 23 Jan 2024 daily candles' })).toBeTruthy();
    // Two charts, each with its candles and three lines; none of the six lines carries a price tag
    await waitFor(() => expect(h.seriesOptions).toHaveBeenCalledTimes(8));
    const lines = h.seriesOptions.mock.calls
      .map((c) => c[0] as { lastValueVisible?: boolean; color?: string })
      .filter((o) => o.color === '#9c27b0' || o.color === '#3b82f6');
    expect(lines).toHaveLength(6);
    for (const o of lines) expect(o.lastValueVisible).toBe(false);
  });

  it('should add no line series on a scene without a trend line', async () => {
    render(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    expect(h.seriesOptions).toHaveBeenCalledTimes(1);
  });

  it('should draw no price line on a scene without a plan', async () => {
    render(<LessonChart scene={scene} revealed={false} fallback={<p>picture</p>} />);
    await waitFor(() => expect(h.setData).toHaveBeenCalled());
    expect(h.createPriceLine).not.toHaveBeenCalled();
  });

  it('should show cents below $1,000 and whole dollars above it, on the same chart', async () => {
    const format = () =>
      (h.applyOptions.mock.calls.at(-1)?.[0] as { priceFormat: { precision: number } }).priceFormat
        .precision;
    // The test candles trade around $100: cents
    const { rerender } = render(<LessonChart scene={scene} revealed fallback={<p>picture</p>} />);
    await waitFor(() => expect(format()).toBe(2));
    // Another scene in the thousands: whole dollars, on the same chart (its data and plan line stay)
    h.getCandles.mockResolvedValue({
      candles: candles().map((c) => ({
        ...c,
        open: 50_000,
        high: 51_000,
        low: 49_000,
        close: 50_500,
      })),
    });
    rerender(
      <LessonChart scene={{ ...scene, end: '2024-03-01' }} revealed fallback={<p>picture</p>} />
    );
    await waitFor(() => expect(format()).toBe(0));
    expect(h.createChart).toHaveBeenCalledTimes(1);
  });
});
