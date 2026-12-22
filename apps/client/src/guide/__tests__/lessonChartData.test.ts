import { describe, expect, it } from 'vitest';
import type { UTCTimestamp } from 'lightweight-charts';
import { calculateMacd, macdHistogramColor } from '@/lib/indicators/primitives/macd-calculation';
import {
  daySeconds,
  frozenCount,
  markersUpTo,
  sceneEndMs,
  sceneLineCandles,
  sceneLines,
  scenePaneCandles,
  scenePanes,
  calcRsi,
  MACD_INPUTS,
  toBars,
  pricePrecision,
} from '@/guide/lessonChartData';
import type { ChartScene } from '@/guide/lessons';

const scene: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2024-01-12',
  bars: 3,
  markers: [{ date: '2024-01-11', text: 'x', position: 'above' }],
  freezeAt: '2024-01-11',
  label: 'l',
  fallback: 'etf',
};
const bars = toBars(
  ['2024-01-10', '2024-01-11', '2024-01-12'].map((d) => ({
    timestamp: Date.parse(`${d}T00:00:00Z`),
    open: 1,
    high: 2,
    low: 0.5,
    close: 1.5,
  }))
);

describe('lessonChartData', () => {
  it('should turn dates and candles into chart time (UTC seconds)', () => {
    expect(daySeconds('2024-01-10')).toBe(Date.UTC(2024, 0, 10) / 1000);
    expect(sceneEndMs(scene)).toBe(Date.UTC(2024, 0, 12));
    expect(bars[0]).toEqual({
      time: Date.UTC(2024, 0, 10) / 1000,
      open: 1,
      high: 2,
      low: 0.5,
      close: 1.5,
    });
  });

  it('should freeze on the freeze day, or show everything without one', () => {
    expect(frozenCount(bars, scene)).toBe(2);
    expect(frozenCount(bars, { ...scene, freezeAt: undefined })).toBe(3);
    // A freeze day before the data: show it all rather than nothing
    expect(frozenCount(bars, { ...scene, freezeAt: '2020-01-01' })).toBe(3);
  });

  it('should show only the markers on candles already drawn', () => {
    expect(markersUpTo(scene.markers, undefined)).toEqual([]);
    expect(markersUpTo(scene.markers, bars[0].time)).toEqual([]);
    expect(markersUpTo(scene.markers, bars[1].time)).toHaveLength(1);
  });

  it('should give prices the decimals their level needs (never $0.00 for a sub-cent coin)', () => {
    expect(pricePrecision(57_459)).toBe(0);
    expect(pricePrecision(182.57)).toBe(2);
    expect(pricePrecision(0.5)).toBe(4); // $0.5000
    expect(pricePrecision(0.00002)).toBe(8);
  });
});

describe('sceneLines (Lesson 49, 2026-12-22)', () => {
  const day = 86_400_000;
  const candles = (closes: number[]) =>
    closes.map((close, i) => ({ timestamp: Date.UTC(2024, 0, 1) + i * day, close }));
  const withLines: ChartScene = {
    ...scene,
    bars: 3,
    lines: [
      { kind: 'sma', length: 3, label: '3-day line' },
      { kind: 'sma', length: 2, label: '2-day line' },
    ],
  };

  it('should ask for the bars and the longest window before them', () => {
    expect(sceneLineCandles(withLines)).toBe(5);
    expect(sceneLineCandles(scene)).toBe(3);
    expect(sceneLineCandles({ ...scene, bars: 1000, lines: withLines.lines })).toBe(1000);
  });

  it('should average the last N closes, today’s included, and keep only the shown days', () => {
    const lines = sceneLines(withLines, candles([10, 20, 30, 40, 50]));
    // The shown days are the last three: 3 Jan, 4 Jan, 5 Jan
    expect(lines.map((l) => l.label)).toEqual(['3-day line', '2-day line']);
    expect(lines[0].points.map((p) => p.value)).toEqual([20, 30, 40].map((v) => v + 0));
    expect(lines[0].points.map((p) => p.time)).toEqual(
      [3, 4, 5].map((d) => Date.UTC(2024, 0, d) / 1000)
    );
    expect(lines[1].points.map((p) => p.value)).toEqual([25, 35, 45]);
  });

  it('should leave a day without a full window blank, as the Indicators menu does', () => {
    const lines = sceneLines(withLines, candles([30, 40, 50]));
    expect(lines[0].points.map((p) => p.value)).toEqual([40]);
    expect(lines[1].points.map((p) => p.value)).toEqual([35, 45]);
  });

  it('should draw at most three lines', () => {
    const four: ChartScene = {
      ...withLines,
      lines: [
        ...withLines.lines!,
        { kind: 'sma', length: 1, label: 'one' },
        { kind: 'sma', length: 4, label: 'four' },
      ],
    };
    expect(sceneLines(four, candles([1, 2, 3, 4, 5]))).toHaveLength(3);
  });
});

describe('calcRsi and scenePanes (Lesson 55, 2026-12-22)', () => {
  const day = 86_400_000;
  const candles = (closes: number[]) =>
    closes.map((close, i) => ({ timestamp: Date.UTC(2024, 0, 1) + i * day, close }));

  it('should work out Wilder’s RSI: the first value from plain averages, then (previous × 13 + now) ÷ 14', () => {
    // 14 changes of +2, −1 alternating from 100: 7 gains of 2 and 7 losses of 1
    const closes = [100];
    for (let i = 0; i < 14; i++) closes.push(closes[i] + (i % 2 === 0 ? 2 : -1));
    const rsi = calcRsi(closes);
    expect(rsi.slice(0, 14).every((v) => v === undefined)).toBe(true);
    // Average gain 14 ÷ 14 = 1, average loss 7 ÷ 14 = 0.5, so RS = 2 and RSI = 100 − 100 ÷ 3
    expect(rsi[14]).toBeCloseTo(66.6667, 4);
    // One more day, +3: gain (1 × 13 + 3) ÷ 14, loss (0.5 × 13 + 0) ÷ 14
    closes.push(closes[14] + 3);
    const gain = (13 + 3) / 14;
    const loss = 6.5 / 14;
    expect(calcRsi(closes)[15]).toBeCloseTo(100 - 100 / (1 + gain / loss), 10);
  });

  it('should read 100 with no loss, 0 with no gain, and stay blank on a short history', () => {
    expect(calcRsi(Array.from({ length: 20 }, (_, i) => 10 + i)).at(-1)).toBe(100);
    expect(calcRsi(Array.from({ length: 20 }, (_, i) => 30 - i)).at(-1)).toBe(0);
    expect(calcRsi([1, 2, 3])).toEqual([undefined, undefined, undefined]);
  });

  it('should ask for the bars and a warm-up before them, never more than the server gives', () => {
    expect(scenePaneCandles(scene)).toBe(403);
    expect(scenePaneCandles({ ...scene, bars: 900 })).toBe(1000);
  });

  it('should draw Momentum as the app does, a close minus the close ten days back, and keep only the shown days', () => {
    const closes = Array.from({ length: 30 }, (_, i) => i * i);
    const [momentum] = scenePanes(
      { ...scene, bars: 5, panes: [{ kind: 'momentum' }] },
      candles(closes)
    );
    expect(momentum.label).toBe('Momentum (10)');
    expect(momentum.points.map((p) => p.value)).toEqual(
      [25, 26, 27, 28, 29].map((i) => closes[i] - closes[i - 10])
    );
    expect(momentum.points).toHaveLength(5);
  });

  it('should draw RSI over the last bars, with at most two panes', () => {
    const closes = Array.from({ length: 60 }, (_, i) => 100 + Math.sin(i) * 5 + i * 0.2);
    const panes = scenePanes(
      {
        ...scene,
        bars: 4,
        panes: [{ kind: 'rsi' }, { kind: 'momentum' }, { kind: 'rsi' }],
      },
      candles(closes)
    );
    expect(panes.map((p) => p.kind)).toEqual(['rsi', 'momentum']);
    expect(panes[0].label).toBe('RSI (14)');
    expect(panes[0].points.map((p) => p.value)).toEqual(calcRsi(closes).slice(-4));
  });
});

describe('the MACD pane (Lesson 56, 2026-12-22)', () => {
  const day = 86_400_000;
  const closes = Array.from({ length: 80 }, (_, i) => 100 + Math.sin(i / 4) * 8 + i * 0.3);
  const candles = closes.map((close, i) => ({ timestamp: Date.UTC(2024, 0, 1) + i * day, close }));
  const appMacd = (values: number[]) =>
    calculateMacd(
      values.map((c, i) => ({ time: i as UTCTimestamp, open: c, high: c, low: c, close: c })),
      MACD_INPUTS
    );

  it('should draw the app’s own MACD: the line, the signal and the gap bars, each from the first shown day', () => {
    const [pane] = scenePanes({ ...scene, bars: 10, panes: [{ kind: 'macd' }] }, candles);
    const app = appMacd(closes);
    expect(pane.kind).toBe('macd');
    expect(pane.label).toBe('MACD (12, 26, 9)');
    expect(pane.points.map((p) => p.value)).toEqual(app.macd.slice(-10));
    expect(pane.signal?.map((p) => p.value)).toEqual(app.signal.slice(-10));
    expect(pane.histogram?.map((p) => p.value)).toEqual(app.histogram.slice(-10));
    // The bars are the line minus the signal
    pane.histogram?.forEach((b, i) =>
      expect(b.value).toBeCloseTo(pane.points[i].value - (pane.signal?.[i].value ?? 0), 10)
    );
  });

  it('should colour each bar as the app does, the first shown bar judged against the day before it', () => {
    const [pane] = scenePanes({ ...scene, bars: 10, panes: [{ kind: 'macd' }] }, candles);
    const all = appMacd(closes).histogram;
    pane.histogram?.forEach((b, i) => {
      const at = all.length - 10 + i;
      expect(b.color).toBe(macdHistogramColor(all[at - 1], b.value));
    });
  });

  it('should keep a MACD of a short history blank rather than invent values', () => {
    const [pane] = scenePanes(
      { ...scene, bars: 10, panes: [{ kind: 'macd' }] },
      candles.slice(0, 20)
    );
    expect(pane.points).toEqual([]);
    expect(pane.histogram).toEqual([]);
  });
});
