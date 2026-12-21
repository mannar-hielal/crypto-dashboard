import { describe, expect, it } from 'vitest';
import {
  daySeconds,
  frozenCount,
  markersUpTo,
  sceneEndMs,
  sceneLineCandles,
  sceneLines,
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
