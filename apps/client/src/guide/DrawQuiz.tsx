/**
 * Draw a line (owner's visual Q&A, 2026-11-18): the learner draws one freehand line over the
 * question's dated chart, from the buy to the sell, then taps Check. A round trash button clears the
 * whole line; "Stuck? Use a hint" names where it starts and ends, never its shape. Graded against the
 * two dated prices (closes; the two lows for a `straight` draw, or the two highs for `straight: 'high'`, Lesson 45), and for a freehand line against the
 * path between them, the closes or, for a straight draw, the straight line (`drawGrade.ts`): after
 * "Right." our dotted path shows beside theirs, after "Not quite." and the Why comes Try again, which
 * clears the line, like every other question. A keyboard or screen-reader learner can't draw a line,
 * so the area is focusable: Left and Right move a marker over the days, Enter places the buy and then
 * the sell, and the same grading applies to those two ends (a straight draw's ends are placed on the days' lows, or highs for `straight: 'high'`).
 */

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Lightbulb, Trash } from '@phosphor-icons/react';
import { guide } from '@/lib/guideAnchors';
import { bg, color, font } from '@/lib/tokens';
import { BoardFooter } from './BoardFooter';
import { LessonArt } from './LessonArt';
import { LessonChart, type LessonChartApi } from './LessonChart';
import { daySeconds } from './lessonChartData';
import { gradeLine, type DrawTarget, type Pt } from './drawGrade';
import type { LessonQuestion } from './lessons';
import styles from './DrawQuiz.module.css';

/** A line shorter than this across the chart can't be checked (a tap, a slip of the finger) */
const MIN_LINE_PX = 40;

/** After this many wrong checks the right path is shown for them (owner 2026-11-18) */
const MAX_MISSES = 3;

/** A freehand line never holds more points than this (a memory cap: a finger can run a long time) */
const MAX_POINTS = 600;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "8 April", as a reader says a day */
function dayWords(time: number): string {
  const d = new Date(time * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** A day's price as a point on the chart, in pixels; null until the chart has laid out */
function placeAt(api: LessonChartApi, time: number, price: number): Pt | null {
  const x = api.chart.timeScale().timeToCoordinate(time as never);
  const y = api.series.priceToCoordinate(price);
  return x === null || y === null ? null : { x, y };
}

/** The buy, the sell and the closes between them, in pixels; null until the chart has laid out */
function targetOf(
  api: LessonChartApi,
  draw: NonNullable<LessonQuestion['draw']>,
  height: number
): DrawTarget | null {
  const { bars } = api;
  const from = daySeconds(draw.buy.date);
  const to = daySeconds(draw.sell.date);
  const buy = placeAt(api, from, draw.buy.price);
  const sell = placeAt(api, to, draw.sell.price);
  const closes = bars
    .filter((b) => b.time >= from && b.time <= to)
    .map((b) => placeAt(api, b.time, b.close))
    .filter((p): p is Pt => p !== null);
  const first = bars.length > 0 ? placeAt(api, bars[0].time, bars[0].close) : null;
  const next = bars.length > 1 ? placeAt(api, bars[1].time, bars[1].close) : null;
  if (!buy || !sell || !first || !next || closes.length < 2) return null;
  // A straight draw (two lows, Lesson 34; two highs for 'high', Lesson 45) is graded against the straight line between its two
  // points, sampled at each candle: the closes in between sit well above a line through lows
  const path = draw.straight
    ? closes.map((c) => ({
        x: c.x,
        y: buy.y + ((sell.y - buy.y) * (c.x - buy.x)) / Math.max(sell.x - buy.x, 1),
      }))
    : closes;
  return { buy, sell, path, spacing: Math.abs(next.x - first.x), height };
}

/** "16 Apr", for a marked day */
const shortDay = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

const toPoints = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

export function DrawQuiz({
  q,
  answer,
  onAnswer,
  onRetry,
}: {
  q: LessonQuestion;
  answer: number | undefined;
  onAnswer: (i: number) => void;
  /** "Try again" after a wrong check: the line is cleared, then the answer */
  onRetry?: () => void;
}) {
  const draw = q.draw;
  const scene = q.chart;
  const stageRef = useRef<HTMLDivElement>(null);
  // The chart's handles and the stage's height when it last laid out (read once, in the callback)
  const [ready, setReady] = useState<{ api: LessonChartApi; height: number } | null>(null);
  // The stage's height after a resize (null: not resized yet): the candles have moved, so the
  // target is read again
  const [resized, setResized] = useState<number | null>(null);
  const onReady = useCallback(
    (a: LessonChartApi) => setReady({ api: a, height: stageRef.current?.clientHeight ?? 240 }),
    []
  );
  const api = ready?.api ?? null;
  const [points, setPoints] = useState<Pt[]>([]);
  // The pointer drawing the line (null: none); a second finger or another button is ignored
  const drawing = useRef<number | null>(null);
  // The keyboard way: a marker over the days, the buy then the sell placed with Enter
  const [cursor, setCursor] = useState(0);
  const [placed, setPlaced] = useState<{ buy?: number; sell?: number }>({});
  const [byKeyboard, setByKeyboard] = useState(false);
  const [hint, setHint] = useState(false);
  const [say, setSay] = useState('');
  // Wrong checks so far, kept through Try again; the third shows the answer (owner 2026-11-18)
  const [misses, setMisses] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const answered = answer !== undefined;
  // Read by the resize watcher, which must not wipe a line the answer already refers to
  const answeredRef = useRef(false);
  useEffect(() => {
    answeredRef.current = answered;
  }, [answered]);
  const right = answer === q.correct;
  // Answered on an earlier visit: no line in memory, so our path is shown on its own
  const revisit = right && points.length === 0;

  const clear = () => {
    setPoints([]);
    setPlaced({});
    setByKeyboard(false);
    setSay('');
  };

  // A new size moves every candle: a line drawn before it would sit in the wrong place
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let first = true;
    const watch = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      // After the check the line stays: "Not quite." and "Right." are about it
      if (answeredRef.current) return;
      // A finger still down ends its stroke: its next moves would be in the new coordinates
      drawing.current = null;
      setPoints([]);
      setPlaced({});
      setByKeyboard(false);
      setResized(el.clientHeight);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The chart finishes laying out a frame after its first candles: read the target again then, so
  // Check never waits on coordinates that were not there yet
  useEffect(() => {
    if (!ready) return;
    const id = requestAnimationFrame(() => setResized(stageRef.current?.clientHeight ?? null));
    return () => cancelAnimationFrame(id);
  }, [ready]);

  const height = ready?.height ?? 240;
  const target = useMemo(
    () => (ready && draw ? targetOf(ready.api, draw, resized ?? ready.height) : null),
    // A new `ready` or a resized stage means fresh coordinates
    [ready, draw, resized]
  );

  if (!draw || !scene) return null;

  const at = (e: { clientX: number; clientY: number }): Pt => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const bars = api?.bars ?? [];
  // The keyboard's two ends sit where the grading looks: the close, the low for a straight draw, the high for a `'high'` one
  const closePt = (i: number): Pt | null =>
    api
      ? placeAt(
          api,
          api.bars[i].time,
          draw.straight === 'high'
            ? api.bars[i].high
            : draw.straight
              ? api.bars[i].low
              : api.bars[i].close
        )
      : null;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (answered || bars.length === 0) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(
        Math.max(cursor + (e.key === 'ArrowRight' ? 1 : -1), 0),
        bars.length - 1
      );
      setCursor(next);
      setSay(dayWords(bars[next].time));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (placed.buy === undefined) {
        setPlaced({ buy: cursor });
        setPoints([]);
        setSay(
          `${draw.buy.label} placed on ${dayWords(bars[cursor].time)}. Now move to the sell day and press Enter.`
        );
      } else if (placed.sell === undefined && cursor > placed.buy) {
        const a = closePt(placed.buy);
        const b = closePt(cursor);
        if (a && b) {
          setPlaced({ buy: placed.buy, sell: cursor });
          setPoints([a, b]);
          setByKeyboard(true);
          setSay(`${draw.sell.label} placed on ${dayWords(bars[cursor].time)}. Press Check.`);
        }
      } else if (placed.sell !== undefined) {
        setSay('Both days are placed. Press Check, or clear the line to start again.');
      } else {
        setSay('Move to a later day for the sell, then press Enter.');
      }
    }
  };

  const check = () => {
    if (!api) return;
    // Read again now: the chart may have resized since the last layout
    const fresh = targetOf(api, draw, stageRef.current?.clientHeight ?? height);
    if (!fresh) return;
    if (gradeLine(points, fresh, !byKeyboard)) {
      onAnswer(q.correct);
    } else if (misses + 1 >= MAX_MISSES) {
      // Three tries: show our path, and let them on (the lesson counts the answer as given)
      setMisses(misses + 1);
      setRevealed(true);
      onAnswer(q.correct);
    } else {
      setMisses(misses + 1);
      onAnswer(-1);
    }
  };
  const markerX =
    api && bars[cursor] ? api.chart.timeScale().timeToCoordinate(bars[cursor].time as never) : null;
  const showModel = (right || revealed) && target !== null;
  // A tap or a tiny scribble isn't a line: it must run at least this far across
  const xs = points.map((p) => p.x);
  const spans = points.length > 1 && Math.max(...xs) - Math.min(...xs) >= MIN_LINE_PX;
  const keyboardPhase = placed.sell === undefined && !answered;

  return (
    <>
      <p className={styles.question}>{q.question}</p>
      <p className={styles.sr} role="status">
        {say}
      </p>
      <div className={styles.stage} ref={stageRef}>
        <LessonChart
          scene={scene}
          tall
          revealed={false}
          onReady={onReady}
          fallback={<LessonArt id={scene.fallback} />}
        />
        <div
          className={styles.overlay}
          role="group"
          tabIndex={0}
          aria-label="Drawing area. Draw one line from the buy to the sell. With a keyboard, move over the days with Left and Right, and press Enter to place the buy, then the sell."
          onPointerDown={(e) => {
            // Only the primary pointer's main button draws: a right-click, or a second finger,
            // must not wipe the line in progress
            if (answered || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drawing.current = e.pointerId;
            setPlaced({});
            setByKeyboard(false);
            setPoints([at(e)]);
          }}
          onPointerMove={(e) => {
            if (drawing.current !== e.pointerId || answered) return;
            const p = at(e);
            // Past the cap the last point follows the finger, so the line still ends where it does
            setPoints((cur) => (cur.length >= MAX_POINTS ? [...cur.slice(0, -1), p] : [...cur, p]));
          }}
          onPointerUp={(e) => {
            if (drawing.current === e.pointerId) drawing.current = null;
          }}
          onPointerCancel={(e) => {
            if (drawing.current === e.pointerId) drawing.current = null;
          }}
          onKeyDown={onKeyDown}
          {...guide('lesson.draw-area')}
        >
          <svg className={styles.svg} aria-hidden="true" focusable="false">
            {/* The two days the line runs between, marked (not their prices: finding those is the task) */}
            {target &&
              !showModel &&
              [
                [draw.buy.date, target.buy.x],
                [draw.sell.date, target.sell.x],
              ].map(([date, x]) => (
                <g key={date} data-draw-day={date}>
                  <line
                    x1={x}
                    x2={x}
                    y1={18}
                    y2={height}
                    stroke={color.muted}
                    strokeDasharray="3 5"
                  />
                  <text
                    x={x}
                    y={13}
                    textAnchor="middle"
                    fill={color.white}
                    stroke={bg.page}
                    strokeWidth={3}
                    paintOrder="stroke"
                    fontFamily={font.sans}
                    fontSize={12}
                  >
                    {shortDay(String(date))}
                  </text>
                </g>
              ))}
            {keyboardPhase && markerX !== null && (
              <line
                x1={markerX}
                x2={markerX}
                y1={0}
                y2={height}
                stroke={color.amber}
                strokeDasharray="4 4"
              />
            )}
            {points.length > 1 && (
              <polyline
                points={toPoints(points)}
                fill="none"
                stroke={color.purpleLight}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                // Under the answer the learner's own line steps back, so the answer reads first
                opacity={showModel ? 0.35 : 1}
              />
            )}
            {showModel && target && (
              <g data-draw-answer="">
                {/* A dark halo under the green line keeps it clear of the candles */}
                <polyline
                  points={toPoints(target.path)}
                  fill="none"
                  stroke={bg.page}
                  strokeWidth={9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.85}
                />
                <polyline
                  points={toPoints(target.path)}
                  fill="none"
                  stroke={color.green}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {(
                  [
                    [draw.buy.label, target.buy, 22],
                    [draw.sell.label, target.sell, -12],
                  ] as const
                ).map(([label, p, dy]) => (
                  <g key={label}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={6}
                      fill={color.green}
                      stroke={bg.page}
                      strokeWidth={2}
                    />
                    <text
                      x={p.x}
                      y={Math.min(Math.max(p.y + dy, 14), height - 6)}
                      textAnchor="middle"
                      fill={color.white}
                      stroke={bg.page}
                      strokeWidth={3}
                      paintOrder="stroke"
                      fontFamily={font.sans}
                      fontSize={13}
                      fontWeight={700}
                    >
                      {label}
                    </text>
                  </g>
                ))}
              </g>
            )}
          </svg>
        </div>
      </div>
      <div className={styles.tools}>
        <button
          type="button"
          className={styles.trash}
          aria-label="Clear the line"
          disabled={answered || (points.length === 0 && placed.buy === undefined)}
          onClick={clear}
          {...guide('lesson.draw-clear')}
        >
          <Trash aria-hidden="true" size={22} weight="duotone" />
        </button>
      </div>
      <button
        type="button"
        className={styles.hint}
        aria-expanded={hint}
        onClick={() => setHint((h) => !h)}
        {...guide('lesson.draw-hint')}
      >
        <Lightbulb aria-hidden="true" size={20} weight="duotone" />
        <span>Stuck? Use a hint</span>
      </button>
      {hint && <p className={styles.hintText}>{draw.hint}</p>}
      <BoardFooter
        right={answered ? right : undefined}
        ready={spans && target !== null}
        onCheck={check}
        revealed={revealed}
        revisit={revisit}
        revisitLabel="The path, in green:"
        explain={showModel ? `The green line is the path to draw. ${q.explain}` : q.explain}
        onRetry={
          onRetry &&
          (() => {
            clear();
            onRetry();
          })
        }
      />
    </>
  );
}
