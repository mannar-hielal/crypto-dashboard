/**
 * The pure half of a lesson's mini chart (guide/LessonChart.tsx): turning a scene into a history
 * request, the server's candles into chart bars, and working out how much to show before and after
 * the learner answers. No React, no chart library, so the tests need neither.
 */

import { simpleMovingAverage } from '@/lib/indicators/primitives/moving-average-calculation';
import { calculateMomentumIndicatorValues } from '@/lib/indicators/primitives/momentum-calculation';
import { calculateMacd, macdHistogramColor } from '@/lib/indicators/primitives/macd-calculation';
import type { UTCTimestamp } from 'lightweight-charts';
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

// ─── Lines under the candles (Lesson 55, 2026-12-22) ─────────────────────────────

/** The most panes one scene draws under its candles */
export const MAX_SCENE_PANES = 2;

/** The Indicators menu's Momentum default, and Wilder's RSI period */
export const MOMENTUM_LENGTH = 10;
export const RSI_LENGTH = 14;

/** The Indicators menu's MACD defaults: Fast, Slow and Signal length (Lesson 56) */
export const MACD_INPUTS = {
  fast: 12,
  slow: 26,
  signalLength: 9,
  source: 'close',
  oscMaType: 'ema',
  signalMaType: 'ema',
} as const;

/** Candles asked for before the first bar, so the RSI's smoothing has settled (the full history gives the same values to 10 decimals) */
const PANE_WARMUP = 400;

/**
 * Wilder's RSI: the first value (on candle `length`) is the average gain over the average loss of the first
 * `length` changes; after that each average is (previous × (length − 1) + now) ÷ length. RSI = 100 − 100 ÷ (1 + RS),
 * and 100 when there was no loss. Blank before candle `length`. The lessons only; the Indicators menu has no RSI.
 */
export function calcRsi(closes: number[], length = RSI_LENGTH): (number | undefined)[] {
  const out: (number | undefined)[] = closes.map(() => undefined);
  if (closes.length <= length) return out;
  const value = (gain: number, loss: number) => (loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= length; i++) {
    const change = closes[i] - closes[i - 1];
    gain += Math.max(change, 0);
    loss += Math.max(-change, 0);
  }
  gain /= length;
  loss /= length;
  out[length] = value(gain, loss);
  for (let i = length + 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    gain = (gain * (length - 1) + Math.max(change, 0)) / length;
    loss = (loss * (length - 1) + Math.max(-change, 0)) / length;
    out[i] = value(gain, loss);
  }
  return out;
}

/** Wilder's ATR period (Lesson 60) */
export const ATR_LENGTH = 14;

/**
 * Wilder's average true range: the true range of a day is the biggest of high − low, high − yesterday's close and
 * yesterday's close − low (the first day has only high − low); the first ATR (on candle `length`, counting from 1) is the
 * plain mean of the first `length` true ranges, then each is (previous × (length − 1) + today's true range) ÷ length.
 * Blank before that. Not in the Indicators menu: the lessons draw it from the same candles.
 */
export function calcAtr(
  candles: { high: number; low: number; close: number }[],
  length = ATR_LENGTH
): (number | undefined)[] {
  const out: (number | undefined)[] = candles.map(() => undefined);
  if (candles.length < length) return out;
  const range = (i: number) => {
    const { high, low } = candles[i];
    if (i === 0) return high - low;
    const before = candles[i - 1].close;
    return Math.max(high - low, high - before, before - low);
  };
  let atr = 0;
  for (let i = 0; i < length; i++) atr += range(i);
  atr /= length;
  out[length - 1] = atr;
  for (let i = length; i < candles.length; i++) {
    atr = (atr * (length - 1) + range(i)) / length;
    out[i] = atr;
  }
  return out;
}

/** One pane's line, ready to draw: a point for each shown candle that has a value */
export interface ScenePane {
  kind: NonNullable<ChartScene['panes']>[number]['kind'];
  /** The pane's legend title */
  label: string;
  points: { time: number; value: number }[];
  /** MACD only (Lesson 56): the signal line, and the gap bars each with the app's own colour */
  signal?: { time: number; value: number }[];
  histogram?: { time: number; value: number; color: string }[];
  /** ATR only (Lesson 60): decimals on the pane's scale, whole coins for a price in the hundreds or more */
  precision?: number;
}

/** How many candles a scene's panes need: its bars and the warm-up before them */
export function scenePaneCandles(scene: ChartScene): number {
  return Math.min(1000, scene.bars + PANE_WARMUP);
}

/**
 * The scene's panes from candles that begin before its first bar: Momentum is the app's own
 * `calculateMomentumIndicatorValues` (Length 10, on the closes), RSI is `calcRsi`; only the last
 * `scene.bars` days are kept.
 */
export function scenePanes(
  scene: ChartScene,
  candles: { timestamp: number; close: number; high?: number; low?: number }[]
): ScenePane[] {
  const closes = candles.map((c) => c.close);
  const first = Math.max(0, candles.length - scene.bars);
  return (scene.panes ?? []).slice(0, MAX_SCENE_PANES).map(({ kind }) => {
    const at = (i: number) => Math.floor(candles[i].timestamp / 1000);
    if (kind === 'macd') {
      // The app's own MACD (Fast 12, Slow 26, Signal 9, on the closes) and its bar colours
      const { macd, signal, histogram } = calculateMacd(
        candles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as UTCTimestamp,
          open: c.close,
          high: c.close,
          low: c.close,
          close: c.close,
        })),
        MACD_INPUTS
      );
      const lines: ScenePane = {
        kind,
        label: `MACD (${MACD_INPUTS.fast}, ${MACD_INPUTS.slow}, ${MACD_INPUTS.signalLength})`,
        points: [],
        signal: [],
        histogram: [],
      };
      for (let i = first; i < candles.length; i++) {
        const [m, s, h] = [macd[i], signal[i], histogram[i]];
        if (m !== undefined) lines.points.push({ time: at(i), value: m });
        if (s !== undefined) lines.signal?.push({ time: at(i), value: s });
        if (h !== undefined)
          lines.histogram?.push({
            time: at(i),
            value: h,
            color: macdHistogramColor(histogram[i - 1], h),
          });
      }
      return lines;
    }
    if (kind === 'atr') {
      // Wilder's ATR (14) from the highs, lows and closes (Lesson 60); a candle with no high or low counts as flat
      const values = calcAtr(
        candles.map((c) => ({ high: c.high ?? c.close, low: c.low ?? c.close, close: c.close }))
      );
      const points: ScenePane['points'] = [];
      for (let i = first; i < candles.length; i++) {
        const value = values[i];
        if (value !== undefined) points.push({ time: at(i), value });
      }
      const top = points.reduce((t, p) => Math.max(t, p.value), 0);
      return {
        kind,
        label: `ATR (${ATR_LENGTH})`,
        points,
        precision: top >= 100 ? 0 : top >= 1 ? 2 : 4,
      };
    }
    let values: (number | undefined)[];
    if (kind === 'momentum') {
      values = calculateMomentumIndicatorValues(
        candles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as UTCTimestamp,
          close: c.close,
        })),
        { length: MOMENTUM_LENGTH, source: 'close' }
      ).map((p) => ('value' in p ? p.value : undefined));
    } else {
      values = calcRsi(closes);
    }
    const points: ScenePane['points'] = [];
    for (let i = first; i < candles.length; i++) {
      const value = values[i];
      if (value !== undefined) points.push({ time: at(i), value });
    }
    return {
      kind,
      label: kind === 'momentum' ? `Momentum (${MOMENTUM_LENGTH})` : `RSI (${RSI_LENGTH})`,
      points,
    };
  });
}

// ─── Bollinger Bands over the candles (Lesson 58, 2026-12-22) ─────────────────────

/** The only band setting a lesson draws: the middle line is the 20-day SMA, the outer ones two usual gaps either side */
export const BAND_LENGTH = 20;
export const BAND_MULT = 2;

/** One day's three lines: the middle (the app's own SMA), and the middle plus and minus `mult` standard deviations */
export interface BandPoint {
  middle: number;
  upper: number;
  lower: number;
}

/**
 * Bollinger Bands: the middle line is the app's own `simpleMovingAverage` of the closes (Length 20, today's
 * included), the outer ones sit `mult` population standard deviations above and below it (the sum divided by
 * `length`, not `length - 1`, as Bollinger's own default and TradingView's `ta.bb` do). Blank before candle
 * `length`. Not in the Indicators menu: the lessons draw it from the same closes.
 */
export function calcBollinger(
  closes: number[],
  length = BAND_LENGTH,
  mult = BAND_MULT
): (BandPoint | undefined)[] {
  const middles = simpleMovingAverage(closes, length);
  return closes.map((_, i) => {
    const middle = middles[i];
    if (middle === undefined) return undefined;
    let squares = 0;
    for (let j = i - length + 1; j <= i; j++) squares += (closes[j] - middle) ** 2;
    const gap = Math.sqrt(squares / length);
    return { middle, upper: middle + mult * gap, lower: middle - mult * gap };
  });
}

/** The three lines of one scene, ready to draw: a point for each shown candle that has a full window */
export interface SceneBands {
  upper: { time: number; value: number }[];
  middle: { time: number; value: number }[];
  lower: { time: number; value: number }[];
}

/** How many candles a scene's bands need: its bars and the window before them */
export function sceneBandCandles(scene: ChartScene): number {
  return Math.min(1000, scene.bars + (scene.bands ? scene.bands.length - 1 : 0));
}

/** The scene's bars from the bands' candles: only the last `scene.bars` days */
export function sceneBandBars(
  scene: ChartScene,
  candles: { timestamp: number; open: number; high: number; low: number; close: number }[]
): LessonBar[] {
  return toBars(candles.slice(-scene.bars));
}

/**
 * The scene's bands from candles that begin `length - 1` days before its first bar, so the lines are full
 * from the first candle shown; only the last `scene.bars` days are kept
 */
export function sceneBands(
  scene: ChartScene,
  candles: { timestamp: number; close: number }[]
): SceneBands {
  const { length, mult } = scene.bands ?? { length: BAND_LENGTH, mult: BAND_MULT };
  const values = calcBollinger(
    candles.map((c) => c.close),
    length,
    mult
  );
  const out: SceneBands = { upper: [], middle: [], lower: [] };
  for (let i = Math.max(0, candles.length - scene.bars); i < candles.length; i++) {
    const v = values[i];
    if (!v) continue;
    const time = Math.floor(candles[i].timestamp / 1000);
    out.upper.push({ time, value: v.upper });
    out.middle.push({ time, value: v.middle });
    out.lower.push({ time, value: v.lower });
  }
  return out;
}
