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
  calcAtr,
  calcBollinger,
  sceneBandBars,
  sceneBandCandles,
  sceneBands,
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

describe('sceneLines (Lesson 51, 2026-12-22)', () => {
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

describe('calcRsi and scenePanes (Lesson 57, 2026-12-22)', () => {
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

describe('the MACD pane (Lesson 58, 2026-12-22)', () => {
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

describe('Bollinger Bands (Lesson 60, 2026-12-22)', () => {
  // Bitcoin's 20 closes from 27 July to 15 August 2026 (Bybit spot): they add up to 1,277,764.50
  const august = [
    63_753.2, 63_930.0, 63_978.1, 64_780.2, 62_885.8, 62_823.3, 63_571.0, 63_529.1, 64_105.5,
    64_655.0, 64_320.4, 64_916.0, 64_956.1, 64_901.0, 63_971.9, 63_595.2, 63_482.9, 63_485.5,
    63_039.2, 63_085.1,
  ];

  it('should work out the 15 August lines as the lesson’s sum does: the SMA, and two population gaps either side', () => {
    expect(august.reduce((a, b) => a + b, 0)).toBeCloseTo(1_277_764.5, 6);
    const [last] = calcBollinger(august).slice(-1);
    expect(last?.middle).toBeCloseTo(63_888.225, 6);
    // The usual gap divides the squares by 20 (the sample's 19 would give 689.08)
    expect(((last?.upper ?? 0) - (last?.middle ?? 0)) / 2).toBeCloseTo(671.63, 2);
    expect(last?.upper).toBeCloseTo(65_231.48, 2);
    expect(last?.lower).toBeCloseTo(62_544.97, 2);
    // To the nearest coin, as the card shows them
    expect([last?.upper, last?.middle, last?.lower].map((v) => Math.round(v ?? 0))).toEqual([
      65_231, 63_888, 62_545,
    ]);
    const width = Math.round(last?.upper ?? 0) - Math.round(last?.lower ?? 0);
    expect([width, (width / Math.round(last?.middle ?? 1)).toFixed(3)]).toEqual([2686, '0.042']);
  });

  it('should leave the first 19 days blank, as the Indicators menu’s SMA does, and make a flat run a single line', () => {
    const out = calcBollinger(Array.from({ length: 25 }, () => 50));
    expect(out.slice(0, 19).every((v) => v === undefined)).toBe(true);
    expect(out[19]).toEqual({ middle: 50, upper: 50, lower: 50 });
  });

  it('should take the usual gap of four closes as the card’s sum does: 96 and 104 round 100 give 4', () => {
    const [last] = calcBollinger([96, 104, 96, 104], 4, 2).slice(-1);
    expect(last).toEqual({ middle: 100, upper: 108, lower: 92 });
    // 99, 101 and 90, 110: usual gaps of 1 and 10
    expect(calcBollinger([99, 101, 99, 101], 4, 2)[3]?.upper).toBe(102);
    expect(calcBollinger([90, 110, 90, 110], 4, 2)[3]?.upper).toBe(120);
  });

  it('should ask for the bars and the 19 candles before them, and keep only the bars’ days', () => {
    const withBands: ChartScene = { ...scene, bars: 5, bands: { length: 20, mult: 2 } };
    expect(sceneBandCandles(withBands)).toBe(24);
    expect(sceneBandCandles(scene)).toBe(3);
    const closes = Array.from({ length: 24 }, (_, i) => 100 + (i % 2) * 10);
    const rows = closes.map((close, i) => ({
      timestamp: Date.UTC(2024, 0, 1) + i * 86_400_000,
      open: close,
      high: close + 1,
      low: close - 1,
      close,
    }));
    const lines = sceneBands(withBands, rows);
    expect(lines.middle).toHaveLength(5);
    expect(lines.upper.map((p) => p.time)).toEqual(
      rows.slice(-5).map((r) => Math.floor(r.timestamp / 1000))
    );
    // Closes alternate 100 and 110: mean 105, population gap 5, so lines at 115 and 95
    expect(lines.upper.every((p) => p.value === 115)).toBe(true);
    expect(lines.lower.every((p) => p.value === 95)).toBe(true);
    expect(lines.middle.every((p) => p.value === 105)).toBe(true);
    expect(sceneBandBars(withBands, rows)).toHaveLength(5);
    expect(sceneBandBars(withBands, rows)[0].close).toBe(rows[19].close);
  });

  it('should leave a short history blank rather than invent lines', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({
      timestamp: i * 86_400_000,
      close: 100 + i,
    }));
    const lines = sceneBands({ ...scene, bars: 10, bands: { length: 20, mult: 2 } }, rows);
    expect(lines).toEqual({ upper: [], middle: [], lower: [] });
  });
});

describe('the band figures of Lesson 61 (2026-12-22)', () => {
  const bandwidth = (v: { middle: number; upper: number; lower: number } | undefined) =>
    v ? ((v.upper - v.lower) / v.middle) * 100 : NaN;

  // Bitcoin's closes 30 July to 19 August 2026 (Bybit spot): the jump day, 19 August, is the last
  const august = [
    64_780.2, 62_885.8, 62_823.3, 63_571.0, 63_529.1, 64_105.5, 64_655.0, 64_320.4, 64_916.0,
    64_956.1, 64_901.0, 63_971.9, 63_595.2, 63_482.9, 63_485.5, 63_039.2, 63_085.1, 62_900.5,
    64_533.2, 64_726.0, 69_338.4,
  ];
  // Bitcoin's closes 9 to 29 May 2023: the 28 May close is over the top line, the 29 May close back inside
  const may = [
    27_631.21, 27_594.7, 26_971.09, 26_791.53, 26_770.21, 26_915.95, 27_158.95, 27_029.06,
    27_400.82, 26_821.21, 26_885.02, 27_105.97, 26_746.01, 26_848.1, 27_220.05, 26_328.6, 26_474.63,
    26_709.43, 26_855.74, 28_064.09, 27_737.11,
  ];

  it('should widen the lines on the jump day itself: 4.66% on 18 August, 8.68% on 19 August', () => {
    const out = calcBollinger(august);
    expect(bandwidth(out[19]).toFixed(2)).toBe('4.66');
    expect(bandwidth(out[20]).toFixed(2)).toBe('8.68');
    // 18 August's top line, then 19 August's: the 69,338.40 close is over the second
    expect(out[19]?.upper).toBeCloseTo(65_401.41, 2);
    expect(out[20]?.upper).toBeCloseTo(66_923.77, 2);
    expect(69_338.4).toBeGreaterThan(out[20]?.upper ?? Infinity);
    expect(64_726.0).toBeLessThan(out[19]?.upper ?? 0);
  });

  it('should put 28 May 2023 over the top line and 29 May 2023 back under it', () => {
    const out = calcBollinger(may);
    expect(out[19]?.upper).toBeCloseTo(27_815.44, 2);
    expect(out[20]?.upper).toBeCloseTo(27_838.18, 2);
    expect(28_064.09).toBeGreaterThan(out[19]?.upper ?? Infinity);
    expect(27_737.11).toBeLessThan(out[20]?.upper ?? 0);
  });
});

describe('the ATR pane (Lesson 62, 2026-12-22)', () => {
  const day = 86_400_000;
  /** Made-up days: the last one gaps far over yesterday's close, so its true range is not high minus low */
  const days = Array.from({ length: 20 }, (_, i) => ({
    timestamp: Date.UTC(2024, 0, 1) + i * day,
    open: 100,
    high: 104 + (i % 3),
    low: 98 - (i % 2),
    close: 100 + (i % 4),
  }));

  it('should take the biggest of three distances, the plain mean of 14 to start, then smooth by 13 parts and one', () => {
    const atr = calcAtr(days);
    const range = (i: number) =>
      i === 0
        ? days[0].high - days[0].low
        : Math.max(
            days[i].high - days[i].low,
            days[i].high - days[i - 1].close,
            days[i - 1].close - days[i].low
          );
    const first = Array.from({ length: 14 }, (_, i) => range(i)).reduce((a, b) => a + b, 0) / 14;
    expect(atr.slice(0, 13).every((v) => v === undefined)).toBe(true);
    expect(atr[13]).toBeCloseTo(first, 10);
    expect(atr[14]).toBeCloseTo(((atr[13] as number) * 13 + range(14)) / 14, 10);
    expect(calcAtr(days.slice(0, 13))).toEqual(Array(13).fill(undefined));
  });

  it('should count a jump over yesterday’s close, and let a distance below zero lose (SunCoin: 6.00, not 4.00)', () => {
    const two = [
      { high: 51, low: 49, close: 50 },
      { high: 56, low: 52, close: 55 },
    ];
    // High minus low 4, high minus yesterday's close 6, yesterday's close minus low −2: the biggest is 6
    expect(calcAtr(two, 2)[1]).toBeCloseTo((2 + 6) / 2, 10);
  });

  it('should draw the last shown days in the coin’s own units, whole coins for a price in the hundreds', () => {
    const [pane] = scenePanes(
      { ...scene, bars: 5, panes: [{ kind: 'atr' }] },
      days.map((c) => ({ timestamp: c.timestamp, close: c.close, high: c.high, low: c.low }))
    );
    expect(pane.kind).toBe('atr');
    expect(pane.label).toBe('ATR (14)');
    expect(pane.points.map((p) => p.value)).toEqual(calcAtr(days).slice(-5));
    expect(pane.points[0].time).toBe(Math.floor(days[15].timestamp / 1000));
    expect(pane.precision).toBe(2);
    const big = scenePanes(
      { ...scene, bars: 2, panes: [{ kind: 'atr' }] },
      days.map((c) => ({
        timestamp: c.timestamp,
        close: c.close * 1000,
        high: c.high * 1000,
        low: c.low * 1000,
      }))
    );
    expect(big[0].precision).toBe(0);
  });
});
