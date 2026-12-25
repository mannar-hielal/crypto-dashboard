/**
 * A real mini chart on a lesson card (owner's visual Q&A 2026-10-23): it takes the drawn picture's
 * slot, shows Bybit daily candles from our market history with dated markers, and has no
 * interaction of its own. A scene with `freezeAt` stops on that day until the learner has answered,
 * then plays on a candle at a time (all at once with reduced motion). If the history can't be loaded
 * the card keeps its drawn picture, so a lesson never waits on data.
 */

import { pricePrecision } from './lessonChartData';
import { BASE_MARGIN, layoutMarkers } from './markerLayout';
import { useEffect, useRef, useState, type ReactNode, useMemo } from 'react';
import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
  createSeriesMarkers,
  LineSeries,
  LineStyle,
  TickMarkType,
} from 'lightweight-charts';
import type {
  AutoscaleInfo,
  IChartApi,
  ISeriesApi,
  ISeriesMarkersPluginApi,
  Time,
  UTCTimestamp,
} from 'lightweight-charts';
import { guide } from '@/lib/guideAnchors';
import { border, chart as chartColors, font } from '@/lib/tokens';
import {
  daySeconds,
  frozenCount,
  markersUpTo,
  type LessonBar,
  type SceneBands,
  type SceneLine,
  type ScenePane,
} from './lessonChartData';
import { loadScene, loadSceneBands, loadSceneLines, loadScenePanes } from './lessonChartLoader';
import type { ChartScene } from './lessons';
import styles from './LessonChart.module.css';

/** One candle every so often while the chart plays on after an answer */
const REVEAL_STEP_MS = 150;
/** The price scale's width before the chart has measured it, and the time axis under the plot */
const AXIS_WIDTH = 68;
const TIME_AXIS_HEIGHT = 26;
/** Empty candle slots either side, so a marker's label on the first or last days isn't cut off */
const EDGE_ROOM = 4;
/** More room on the right: a marker's label on the last candle is centred on it and needs the width */
const RIGHT_ROOM = 12;
/** A label on one of the first candles is centred on it and needs more room on the left (2026-12-21) */
const LEFT_LABEL_ROOM = 12;
/** A label on the last candles of a long scene needs a share of the width, not a fixed slot count */
const LAST_LABEL_SHARE = 0.11;
/** Three or more flat levels stack wide axis tags over the right side: that many slots more room */
const LEVELS_ROOM = 6;
/** Two charts side by side are half as wide, so their end labels need more slots each side */
const HALF_ROOM = 11;

/** The most flat levels one scene draws (a band is two) */
const MAX_LEVELS = 6;

/** The most sloped lines one scene draws (chapter 13's wedges and triangles use two) */
const MAX_TREND_LINES = 2;

/** The moving-average lines' colours, in order: the app's own indicator tokens (Lesson 51; a third from Lesson 52) */
const LINE_COLORS = [chartColors.ema20, chartColors.vwap, chartColors.ema200] as const;

/** The series one pane draws: its line, and for MACD the signal line and the gap bars (Lesson 58) */
interface PaneSeries {
  line: ISeriesApi<'Line'>;
  signal?: ISeriesApi<'Line'>;
  bars?: ISeriesApi<'Histogram'>;
}

/** An RSI pane's three dashed lines: the two marks and the even split (Lesson 57) */
const RSI_LINES = [30, 50, 70] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Axis dates as a reader says them: "2024", "Feb", "8 Feb" */
function tickLabel(time: Time, type: TickMarkType): string {
  const d = new Date(Number(time) * 1000);
  if (type === TickMarkType.Year) return String(d.getUTCFullYear());
  if (type === TickMarkType.Month) return MONTHS[d.getUTCMonth()];
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** What a drawing card needs from the chart, to turn dates and prices into pixels (owner 2026-11-18) */
export interface LessonChartApi {
  chart: IChartApi;
  series: ISeriesApi<'Candlestick'>;
  bars: LessonBar[];
}

interface LessonChartProps {
  scene: ChartScene;
  /** Taller than the usual picture slot (a Draw a line card, owner's visual Q&A 2026-11-18) */
  tall?: boolean;
  /**
   * Called each time the candles are (re)drawn, with what it takes to place a point on them. Pass a
   * stable callback (`useCallback`): it is a dependency of the drawing effect
   */
  onReady?: (api: LessonChartApi) => void;
  /** The learner has answered: a frozen scene plays on to its end */
  revealed: boolean;
  /** Shown while loading fails: the card's drawn picture */
  fallback: ReactNode;
}

/** The coin's name under a pair's chart (Lesson 20's two charts, 2026-12-19) */
const COIN_NAMES: Record<ChartScene['symbol'], string> = {
  BTCUSDT: 'Bitcoin',
  SOLUSDT: 'Solana',
  LINKUSDT: 'Chainlink',
};

/** A day as a reader says it ("15 Aug 2026") */
function dayLabel(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * The name under a pair's chart: the coin, and for two charts of one coin (Lesson 60's quiet and wild
 * month) the day each ends on, so the two are told apart
 */
function pairCaption(scene: ChartScene, a: ChartScene, b: ChartScene): string {
  const name = COIN_NAMES[scene.symbol];
  return a.symbol === b.symbol ? `${name}, to ${dayLabel(scene.end)}` : name;
}

/**
 * A scene with a `beside` shows two charts side by side, each with its coin's name (Lesson 20, owner's
 * visual Q&A answered by the UX role 2026-12-19). If either history can't load, the card keeps its
 * drawn picture, as with one chart.
 */
export function LessonChart(props: LessonChartProps) {
  const { scene, fallback } = props;
  const beside = scene.beside;
  // The pair that failed: a different scene or beside is a new try, so the flag resets itself
  const [failedPair, setFailedPair] = useState<[ChartScene, ChartScene] | null>(null);
  // A stable left scene: a new object each render would reload its chart every time
  const left = useMemo<ChartScene>(() => ({ ...scene, beside: undefined }), [scene]);
  useEffect(() => {
    if (!beside) return;
    let cancelled = false;
    // One request each, shared with the two charts below through the loader's cache
    Promise.all([loadScene(scene), loadScene(beside)]).catch(() => {
      if (!cancelled) setFailedPair([scene, beside]);
    });
    return () => {
      cancelled = true;
    };
  }, [scene, beside]);
  if (!beside) return <SingleChart {...props} />;
  if (failedPair && failedPair[0] === scene && failedPair[1] === beside) return <>{fallback}</>;
  return (
    <div className={styles.pair} role="group" aria-label={scene.label}>
      {[left, beside].map((s) => (
        <figure key={`${s.symbol}:${s.end}`} className={styles.pairItem}>
          <SingleChart
            scene={s}
            revealed={props.revealed}
            fallback={null}
            half
            halfName={pairCaption(s, left, beside)}
          />
          <figcaption className={styles.pairName}>{pairCaption(s, left, beside)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function SingleChart({
  scene,
  revealed,
  fallback,
  tall,
  half,
  halfName,
  onReady,
}: LessonChartProps & { half?: boolean; halfName?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const [bars, setBars] = useState<LessonBar[] | null>(null);
  const [lineData, setLineData] = useState<SceneLine[]>([]);
  const [paneData, setPaneData] = useState<ScenePane[]>([]);
  const [bandData, setBandData] = useState<SceneBands | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(0);

  // ── Load the history ───────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    // A scene with lines or panes needs them too: without its line the card's words don't match the picture
    Promise.all([
      loadScene(scene),
      scene.lines?.length ? loadSceneLines(scene) : [],
      // An ATR pane that cannot be loaded leaves the candles and their markers, which carry its figures (Lesson 62);
      // any other pane still sends the card to its drawn picture
      scene.panes?.length
        ? loadScenePanes(scene).catch((err: unknown) => {
            if (scene.panes?.every((p) => p.kind === 'atr')) return [];
            throw err;
          })
        : [],
      // The same request as the candles (Lesson 60): both load or both fail
      scene.bands ? loadSceneBands(scene).then((r) => r.bands) : null,
    ])
      .then(([loaded, lines, panes, bands]) => {
        if (cancelled) return;
        setBars(loaded);
        setLineData(lines);
        setPaneData(panes);
        setBandData(bands);
        setShown(frozenCount(loaded, scene));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [scene]);

  // ── Play on after the answer ───────────────────────────────────────────────
  const target = bars ? (revealed ? bars.length : frozenCount(bars, scene)) : 0;
  // With reduced motion the chart jumps straight to where it's going
  const reduced = prefersReducedMotion();
  // (never past the target: asked again, the outcome is hidden at once, not a moment later)
  const count = reduced ? target : Math.min(shown, target);
  useEffect(() => {
    // Asked again (Try again): back to the frozen moment, the outcome hidden until the next answer
    if (shown > target) {
      const back = window.setTimeout(() => setShown(target), 0);
      return () => window.clearTimeout(back);
    }
    if (!bars || reduced || shown >= target) return;
    const t = window.setTimeout(() => setShown((n) => Math.min(n + 1, target)), REVEAL_STEP_MS);
    return () => window.clearTimeout(t);
  }, [bars, reduced, shown, target]);

  // ── The chart itself, once there is data ───────────────────────────────────
  const ready = bars !== null;
  // Decimals by the coin's price level, not its name (pricePrecision), once per data load
  // (From all the scene's candles, so the revealed ones read right too. Weighed, review after #311:
  // a format taken from the frozen part alone misprinted an outcome crossing a band; no lesson's
  // scene crosses $1 or $1,000 between its freeze and its end, so the axis gives nothing away)
  const precision = useMemo(() => {
    const top = bars ? bars.reduce((t, b) => Math.max(t, b.high), 0) : 0;
    return pricePrecision(top);
  }, [bars]);
  useEffect(() => {
    const el = containerRef.current;
    if (!ready || !el) return;
    const chart = createChart(el, {
      autoSize: true,
      layout: {
        background: { color: chartColors.bg },
        textColor: chartColors.textColor,
        fontFamily: font.sans,
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: border.divider },
      },
      // Room above and below the candles for the markers
      // `entireTextOnly` drops a tick label that a pane's edge would cut in half
      rightPriceScale: {
        borderVisible: false,
        entireTextOnly: true,
        scaleMargins: { top: 0.2, bottom: 0.2 },
      },
      timeScale: { borderVisible: false, tickMarkFormatter: tickLabel },
      crosshair: { vertLine: { visible: false }, horzLine: { visible: false } },
      handleScroll: false,
      handleScale: false,
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: chartColors.candleUp,
      downColor: chartColors.candleDown,
      wickUpColor: chartColors.candleUp,
      wickDownColor: chartColors.candleDown,
      borderVisible: false,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    chartRef.current = chart;
    seriesRef.current = series;
    markersRef.current = createSeriesMarkers(series, []);
    return () => {
      markersRef.current = null;
      seriesRef.current = null;
      chartRef.current = null;
      chart.remove();
    };
  }, [ready]);

  // The price format follows the scene's coin on the same series (a new chart would drop its data
  // and its plan line)
  useEffect(() => {
    seriesRef.current?.applyOptions({
      priceFormat: { type: 'price', precision, minMove: 10 ** -precision },
    });
  }, [ready, precision]);

  // ── A Choose buy or sell plan's price, as a dashed line (owner 2026-11-16) ──
  const planPrice = scene.planLine?.price;
  const planLabel = scene.planLine?.label;
  useEffect(() => {
    const series = seriesRef.current;
    if (!ready || !series || planPrice === undefined) return;
    const line = series.createPriceLine({
      price: planPrice,
      color: chartColors.lessonMarker,
      lineStyle: LineStyle.Dashed,
      lineWidth: 1,
      axisLabelVisible: true,
      title: planLabel ?? '',
    });
    return () => {
      // The series may already be gone with its chart (the creating effect's cleanup runs too)
      if (seriesRef.current === series) series.removePriceLine(line);
    };
  }, [ready, planPrice, planLabel]);

  // ── Flat levels across the candles (Lesson 40, 2026-12-21): dashed lines, two make a band ──
  const levelsKey = scene.levels ? JSON.stringify(scene.levels.slice(0, MAX_LEVELS)) : '';
  useEffect(() => {
    const series = seriesRef.current;
    if (!ready || !series || levelsKey === '') return;
    const levels = JSON.parse(levelsKey) as { price: number; label: string }[];
    // A line is only seen if the scale holds it: price lines never move the autoscale themselves, so a level beyond
    // the candles (Lesson 56's far targets, 2026-12-22) widens the range here
    const prices = levels.map((l) => l.price);
    series.applyOptions({
      autoscaleInfoProvider: (base: () => AutoscaleInfo | null) => {
        const info = base();
        if (!info?.priceRange) return info;
        return {
          ...info,
          priceRange: {
            minValue: Math.min(info.priceRange.minValue, ...prices),
            maxValue: Math.max(info.priceRange.maxValue, ...prices),
          },
        };
      },
    });
    const lines = levels.map((l) =>
      series.createPriceLine({
        price: l.price,
        color: chartColors.lessonMarker,
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        // Half a chart cannot hold five wide price tags: its lines go without them (2026-12-22)
        axisLabelVisible: !(half && levels.length > 2),
        title: l.label,
      })
    );
    return () => {
      // The series may already be gone with its chart (the creating effect's cleanup runs too)
      if (seriesRef.current === series) {
        for (const line of lines) series.removePriceLine(line);
        // 🛈 the library's merge skips an `undefined` value, so a pass-through is what switches the widening off
        series.applyOptions({
          autoscaleInfoProvider: (base: () => AutoscaleInfo | null) => base(),
        });
      }
    };
  }, [ready, levelsKey, half]);

  // ── Trend lines over the candles (Lesson 34, 2026-12-21; two of them from chapter 13, 2026-12-21): two dated
  // prices each, drawn straight. `trendLine` is the single one; `trendLines` adds more, at most two in all ──
  const trendKey = JSON.stringify(
    [...(scene.trendLine ? [scene.trendLine] : []), ...(scene.trendLines ?? [])].slice(
      0,
      MAX_TREND_LINES
    )
  );
  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || trendKey === '[]') return;
    const trends = JSON.parse(trendKey) as NonNullable<ChartScene['trendLine']>[];
    const drawn = trends.map((trend) => {
      const line = chart.addSeries(LineSeries, {
        color: chartColors.candleUp,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });
      line.setData([
        { time: daySeconds(trend.from.date) as UTCTimestamp, value: trend.from.price },
        { time: daySeconds(trend.to.date) as UTCTimestamp, value: trend.to.price },
      ]);
      return line;
    });
    return () => {
      // The chart may already be gone (the creating effect's cleanup runs too)
      if (chartRef.current === chart) for (const line of drawn) chart.removeSeries(line);
    };
  }, [ready, trendKey]);

  // ── Moving-average lines over the candles (Lesson 51, 2026-12-22): the app's own SMA of the closes ──
  const linesRef = useRef<ISeriesApi<'Line'>[]>([]);
  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || lineData.length === 0) return;
    const drawn = lineData.map((line, i) =>
      chart.addSeries(LineSeries, {
        color: LINE_COLORS[i % LINE_COLORS.length],
        lineWidth: 2,
        title: line.label,
        priceLineVisible: false,
        lastValueVisible: true,
        crosshairMarkerVisible: false,
      })
    );
    linesRef.current = drawn;
    return () => {
      linesRef.current = [];
      // The chart may already be gone (the creating effect's cleanup runs too)
      if (chartRef.current === chart) for (const line of drawn) chart.removeSeries(line);
    };
  }, [ready, lineData]);

  // ── Bollinger Bands over the candles (Lesson 60, 2026-12-22): the middle line and the two outer ones, each its own series ──
  const bandsRef = useRef<ISeriesApi<'Line'>[]>([]);
  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || !bandData) return;
    // Prices to the nearest coin, as the card's sum reads; half a chart has no room for three price tags
    const make = (color: string, outer: boolean) =>
      chart.addSeries(LineSeries, {
        color,
        lineWidth: outer ? 1 : 2,
        priceLineVisible: false,
        lastValueVisible: !half,
        crosshairMarkerVisible: false,
        priceFormat: { type: 'price', precision, minMove: 10 ** -precision },
      });
    // Upper, middle, lower: the middle in the SMA's own blue, the outer two in purple
    const drawn = [
      make(chartColors.ema200, true),
      make(chartColors.ema20, false),
      make(chartColors.ema200, true),
    ];
    bandsRef.current = drawn;
    return () => {
      bandsRef.current = [];
      // The chart may already be gone (the creating effect's cleanup runs too)
      if (chartRef.current === chart) for (const line of drawn) chart.removeSeries(line);
    };
  }, [ready, bandData, half, precision]);

  // ── Lines in panes under the candles (Lesson 57, 2026-12-22): Momentum, RSI or MACD, each in a pane of its own ──
  const panesRef = useRef<PaneSeries[]>([]);
  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || paneData.length === 0) return;
    const dashed = (series: ISeriesApi<'Line'>, price: number) =>
      series.createPriceLine({
        price,
        color: chartColors.lessonMarker,
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        axisLabelVisible: false,
        title: '',
      });
    const drawn: PaneSeries[] = paneData.map((pane, i) => {
      // MACD: the gap bars first so both lines draw over them (Lesson 58, 2026-12-22)
      const bars =
        pane.kind === 'macd'
          ? chart.addSeries(
              HistogramSeries,
              {
                priceLineVisible: false,
                lastValueVisible: false,
                priceFormat: { type: 'price' as const, precision: 2, minMove: 0.01 },
              },
              i + 1
            )
          : undefined;
      const line = chart.addSeries(
        LineSeries,
        {
          color: pane.kind === 'macd' ? chartColors.macdLine : chartColors.vwap,
          lineWidth: 2,
          title: pane.label,
          priceLineVisible: false,
          lastValueVisible: true,
          crosshairMarkerVisible: false,
          // RSI always reads on its own 0 to 100 scale, Momentum and MACD round zero, ATR in the coin's own units
          ...(pane.kind === 'atr'
            ? {
                priceFormat: {
                  type: 'price' as const,
                  precision: pane.precision ?? 2,
                  minMove: 10 ** -(pane.precision ?? 2),
                },
              }
            : {}),
          ...(pane.kind === 'rsi'
            ? {
                autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }),
                priceFormat: { type: 'price' as const, precision: 1, minMove: 0.1 },
              }
            : {}),
          ...(pane.kind === 'macd'
            ? { priceFormat: { type: 'price' as const, precision: 2, minMove: 0.01 } }
            : {}),
        },
        i + 1
      );
      const signal =
        pane.kind === 'macd'
          ? chart.addSeries(
              LineSeries,
              {
                color: chartColors.macdSignal,
                lineWidth: 2,
                title: 'Signal',
                priceLineVisible: false,
                lastValueVisible: true,
                crosshairMarkerVisible: false,
                priceFormat: { type: 'price' as const, precision: 2, minMove: 0.01 },
              },
              i + 1
            )
          : undefined;
      // Dashed lines: 30, 50 and 70 for RSI, zero for Momentum and MACD
      // (ATR has none: it is never below zero)
      for (const price of pane.kind === 'rsi' ? RSI_LINES : pane.kind === 'atr' ? [] : [0])
        dashed(line, price);
      return { line, signal, bars };
    });
    // The candles keep the larger share, the panes share the rest
    const panes = chart.panes();
    panes[0]?.setStretchFactor(drawn.length > 1 ? 3 : 2);
    panesRef.current = drawn;
    return () => {
      panesRef.current = [];
      // The chart may already be gone (the creating effect's cleanup runs too)
      if (chartRef.current === chart)
        for (const { line, signal, bars } of drawn) {
          for (const series of [line, signal, bars]) if (series) chart.removeSeries(series);
        }
    };
  }, [ready, paneData]);

  // ── Push what's shown, and the markers on it ───────────────────────────────
  useEffect(() => {
    const series = seriesRef.current;
    if (!bars || !series) return;
    const visible = bars.slice(0, count);
    series.setData(
      visible.map((b) => ({
        time: b.time as UTCTimestamp,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      }))
    );
    // A line shows no further than the last candle shown (a frozen scene keeps its outcome hidden)
    const lastTime = visible[visible.length - 1]?.time ?? 0;
    lineData.forEach((line, i) =>
      linesRef.current[i]?.setData(
        line.points
          .filter((p) => p.time <= lastTime)
          .map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
      )
    );
    if (bandData) {
      const [upper, middle, lower] = bandsRef.current;
      for (const [line, points] of [
        [upper, bandData.upper],
        [middle, bandData.middle],
        [lower, bandData.lower],
      ] as const) {
        line?.setData(
          points
            .filter((p) => p.time <= lastTime)
            .map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
        );
      }
    }
    paneData.forEach((pane, i) => {
      const upTo = <T extends { time: number }>(points: T[] | undefined) =>
        (points ?? []).filter((p) => p.time <= lastTime);
      const drawn = panesRef.current[i];
      drawn?.line.setData(
        upTo(pane.points).map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
      );
      drawn?.signal?.setData(
        upTo(pane.signal).map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
      );
      drawn?.bars?.setData(
        upTo(pane.histogram).map((p) => ({
          time: p.time as UTCTimestamp,
          value: p.value,
          color: p.color,
        }))
      );
    });
    // A frozen scene keeps its full width, so the candles still to come have room
    const first = bars[0]?.time ?? 0;
    const last = bars[bars.length - 1]?.time ?? 0;
    const nearFirst = scene.markers.some((m) => daySeconds(m.date) <= first + 2 * 86_400);
    // A long scene squeezes each candle to about a pixel, so a label up to 11% of the days before the end still needs the room
    const lastDays = bars.length >= 100 ? Math.ceil(bars.length * LAST_LABEL_SHARE) : 2;
    const nearLast = scene.markers.some((m) => daySeconds(m.date) >= last - lastDays * 86_400);
    const leftRoom = half ? HALF_ROOM : nearFirst ? LEFT_LABEL_ROOM : EDGE_ROOM;
    const rightRoom = half
      ? HALF_ROOM
      : Math.max(RIGHT_ROOM, nearLast ? Math.ceil(bars.length * LAST_LABEL_SHARE) : 0) +
        ((scene.levels?.length ?? 0) > 2 ? LEVELS_ROOM : 0);
    // Labels that would be cut off or print over each other move apart (narrow charts)
    const shown = markersUpTo(scene.markers, visible[visible.length - 1]?.time);
    const width = containerRef.current?.clientWidth ?? 0;
    const axis = chartRef.current?.priceScale?.('right').width() || AXIS_WIDTH;
    const levels = scene.levels?.map((l) => l.price) ?? [];
    const plan = scene.planLine ? [scene.planLine.price] : [];
    // Laid out over every marker and candle, so nothing jumps while a frozen scene plays on
    const layout = layoutMarkers({
      markers: scene.markers.flatMap((m) => {
        const index = bars.findIndex((c) => c.time === daySeconds(m.date));
        if (index < 0) return [];
        const price = m.position === 'above' ? bars[index].high : bars[index].low;
        return [{ index, side: m.position, text: m.text, price }];
      }),
      bars: bars.length,
      plotWidth: width > 0 ? width - axis : 0,
      plotHeight: (containerRef.current?.clientHeight ?? 0) - TIME_AXIS_HEIGHT,
      leftRoom,
      rightRoom,
      minPrice: Math.min(...bars.map((c) => c.low), ...levels, ...plan),
      maxPrice: Math.max(...bars.map((c) => c.high), ...levels, ...plan),
    });
    const stepsFor = new Map(
      scene.markers
        .filter((m) => bars.some((c) => c.time === daySeconds(m.date)))
        .map((m, i) => [m, layout.steps[i]])
    );
    markersRef.current?.setMarkers(
      shown.flatMap((m) => {
        const marker = {
          time: daySeconds(m.date) as UTCTimestamp,
          position: m.position === 'above' ? ('aboveBar' as const) : ('belowBar' as const),
          shape: m.position === 'above' ? ('arrowDown' as const) : ('arrowUp' as const),
          color: chartColors.lessonMarker,
          text: m.text,
        };
        // An unseen marker under it on the same day lifts the label one step
        const spacer = { ...marker, color: 'transparent', text: ' ' };
        return [...Array.from({ length: stepsFor.get(m) ?? 0 }, () => spacer), marker];
      })
    );
    if (layout.top !== BASE_MARGIN || layout.bottom !== BASE_MARGIN) {
      chartRef.current?.priceScale?.('right').applyOptions({
        scaleMargins: { top: layout.top, bottom: layout.bottom },
      });
    }
    chartRef.current?.timeScale().setVisibleLogicalRange({
      from: -layout.leftRoom,
      to: bars.length - 1 + layout.rightRoom,
    });
    if (chartRef.current) onReady?.({ chart: chartRef.current, series, bars });
  }, [bars, count, scene, onReady, half, lineData, paneData, bandData]);

  if (failed) return <>{fallback}</>;
  return (
    <div
      ref={containerRef}
      className={
        tall
          ? `${styles.chart} ${styles.tall}`
          : half
            ? `${styles.chart} ${styles.half}`
            : paneData.length > 0
              ? `${styles.chart} ${styles.paned}`
              : styles.chart
      }
      role="img"
      aria-label={half ? `${halfName ?? COIN_NAMES[scene.symbol]} daily candles` : scene.label}
      {...guide('lesson.chart')}
    />
  );
}
