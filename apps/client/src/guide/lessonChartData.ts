/**
 * The pure half of a lesson's mini chart (guide/LessonChart.tsx): turning a scene into a history
 * request, the server's candles into chart bars, and working out how much to show before and after
 * the learner answers. No React, no chart library, so the tests need neither.
 */

import { simpleMovingAverage } from '@/lib/indicators/primitives/moving-average-calculation';
import type { ChartMarker, ChartScene } from './lessons';

export interface LessonBar {
  /** Candle open time, seconds (UTC) */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

/** A YYYY-MM-DD date as UTC seconds */
export function daySeconds(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 1000;
}

/** The `end` for the history request: the newest candle's open time, in ms */
export function sceneEndMs(scene: ChartScene): number {
  return daySeconds(scene.end) * 1000;
}

/** The server's candles (ms timestamps, oldest first) as chart bars */
export function toBars(
  candles: { timestamp: number; open: number; high: number; low: number; close: number }[]
): LessonBar[] {
  return candles.map((c) => ({
    time: Math.floor(c.timestamp / 1000),
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
  }));
}

/** How many bars to show before the reveal: up to and including `freezeAt`, else all of them */
export function frozenCount(bars: LessonBar[], scene: ChartScene): number {
  if (!scene.freezeAt) return bars.length;
  const until = daySeconds(scene.freezeAt);
  const n = bars.filter((b) => b.time <= until).length;
  return n > 0 ? n : bars.length;
}

/** The markers that sit on a bar already shown */
export function markersUpTo(markers: ChartMarker[], lastShown: number | undefined): ChartMarker[] {
  if (lastShown === undefined) return [];
  return markers.filter((m) => daySeconds(m.date) <= lastShown);
}

/**
 * Decimals for a chart's prices, by their level: whole dollars from $1,000 (Bitcoin's "$57,459"),
 * cents from $1 (Solana's "$182.57"), and below $1 enough places for the price's first digits to
 * show (a coin at $0.00002 never reads $0.00); at most 8
 */
export function pricePrecision(top: number): number {
  if (top >= 1000) return 0;
  if (top >= 1 || top <= 0) return 2;
  return Math.min(8, Math.ceil(-Math.log10(top)) + 3);
}

/** The most moving-average lines one scene draws (Lesson 49 draws two, Lesson 50's first scene three) */
export const MAX_SCENE_LINES = 3;

/** One moving-average line, ready to draw: a point for each shown candle that has a full window */
export interface SceneLine {
  label: string;
  points: { time: number; value: number }[];
}

/**
 * The scene's moving-average lines from candles that begin `length - 1` days before its first bar
 * (Lesson 49): each is the app's own `simpleMovingAverage` of the closes, with only the last
 * `scene.bars` days kept. A day with fewer than `length` candles behind it has no point, as in the
 * Indicators menu.
 */
export function sceneLines(
  scene: ChartScene,
  candles: { timestamp: number; close: number }[]
): SceneLine[] {
  const closes = candles.map((c) => c.close);
  const first = Math.max(0, candles.length - scene.bars);
  return (scene.lines ?? []).slice(0, MAX_SCENE_LINES).map((line) => {
    const values = simpleMovingAverage(closes, line.length);
    const points: SceneLine['points'] = [];
    for (let i = first; i < candles.length; i++) {
      const value = values[i];
      if (value !== undefined)
        points.push({ time: Math.floor(candles[i].timestamp / 1000), value });
    }
    return { label: line.label, points };
  });
}

/** How many candles a scene's lines need: its bars and the longest line's window before them */
export function sceneLineCandles(scene: ChartScene): number {
  const longest = Math.max(
    1,
    ...(scene.lines ?? []).slice(0, MAX_SCENE_LINES).map((l) => l.length)
  );
  return Math.min(1000, scene.bars + longest - 1);
}
