/**
 * The guided tour: a ring around the real control and a bubble beside it (owner's visual Q&A
 * 2026-10-11 — the page is not dimmed, the learner clicks the real thing). A step moves on when the
 * learner does it: a click on the control, a value typed into it, the pointer on the candle a
 * `hover` step asks for (guide/chartHover.ts), or the Next button on a step that only reads. The overlay changes nothing in the app: when a control isn't on screen it says
 * what to open.
 */

import { AnswerResult } from './AnswerResult';
import { useTourWide } from './useTourWide';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, X } from 'lucide-react';
import { priceTickSize } from '@crypto-dashboard/sdk';
import { guide, guideSelector, type GuideAnchor } from '@/lib/guideAnchors';
import { usePaperStore } from '@/store/paperStore';
import { useLayoutStore } from '@/store/layoutStore';
import { paneStores } from '@/store/paneStore';
import { fmtMktPrice } from '@/lib/utils';
import { findNewOrder, orderFate } from './tourOrder';
import { exitGuard, guardMessage, limitBuyGuard, usdt100Guard } from './priceGuard';
import { placeBubble, type Box, type Placement } from './bubblePlacement';
import { matchesHover, newestCandleBox, onHover } from './chartHover';
import { skipContext, useTourStore } from './tourStore';
import {
  backIndex,
  getTour,
  isNameYourPriceTour,
  stepKey,
  stepSkipped,
  type TourStep,
  tourSteps,
} from './tours';
import styles from './GuideOverlay.module.css';

const RING_PAD = 3;
const ARROW_SIZE = 30;
/** Gap between the ring and the arrow, so the two never merge into one shape */
const ARROW_GAP = 10;

type ArrowSide = 'left' | 'right' | 'above' | 'below';
const ARROW_CLASS = {
  left: 'arrowLeft',
  right: 'arrowRight',
  above: 'arrowAbove',
  below: 'arrowBelow',
} as const;

/** Beside the control, in the free space (never over the text above it); above or below only
 *  when the control has no room at either side. A candle is pointed at from above (below when
 *  it's at the top of the chart), like a marker on the chart. */
function arrowSideFor(rect: Box, bubble: Placement['placement'], candle = false): ArrowSide {
  const room = ARROW_GAP + ARROW_SIZE + RING_PAD + 8;
  if (candle) return rect.top >= room ? 'above' : 'below';
  if (rect.left >= room) return 'left';
  if (rect.left + rect.width + room <= window.innerWidth) return 'right';
  return bubble === 'above' || rect.top < room ? 'below' : 'above';
}

function arrowPosition(rect: Box, side: ArrowSide): { top: number; left: number } {
  const offset = RING_PAD + ARROW_GAP + ARROW_SIZE;
  const midX = rect.left + rect.width / 2 - ARROW_SIZE / 2;
  const midY = rect.top + rect.height / 2 - ARROW_SIZE / 2;
  if (side === 'left') return { top: midY, left: rect.left - offset };
  if (side === 'right') return { top: midY, left: rect.left + rect.width + RING_PAD + ARROW_GAP };
  if (side === 'above') return { top: rect.top - offset, left: midX };
  return { top: rect.top + rect.height + RING_PAD + ARROW_GAP, left: midX };
}
const BUBBLE_WIDTH = 340;
/** After a submit click, how long to wait for the order to be accepted before giving up */
const ACCEPT_TIMEOUT_MS = 15_000;
/** A `hover: 'last'` step: how long the pointer rests on the newest candle (a pass-over isn't reading) */
const HOVER_HOLD_MS = 1000;
/** How long "Done ✓" shows before a checked task moves on */
const DONE_PAUSE_MS = 700;

const sameBox = (a: Box | null, b: Box | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height);

interface Tracked {
  rect: Box | null;
  /** The value of the target if it is an input, else '' */
  value: string;
  /** The value of the `doneWhenEmpty` input; null while it is not on screen */
  doneValue: string | null;
  /** `rect` is the newest candle (a `hover: 'last'` step), not the whole anchor */
  candle: boolean;
  /** `doneWhenVisible` is on screen (the confirm box after a drop) */
  visible: boolean;
  /** The live price of the active pane, for a step with a price guard; null if none or unknown */
  last: number | null;
  /** The USDT unit of the amount field is pressed (a step with the `usdt-100` guard) */
  unitPressed: boolean;
}

const NONE: Tracked = {
  rect: null,
  value: '',
  doneValue: null,
  candle: false,
  visible: false,
  last: null,
  unitPressed: false,
};

/** One control the ring may go around */
interface Target {
  anchor: GuideAnchor;
  key?: string;
}

const shown = (el: Element | null): el is HTMLElement => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

/**
 * Follows the step's control every frame (the form animates open, panes resize, tabs switch).
 * `alts`: the controls of the step's other route, the first of them on screen (the learner chose it)
 */
function useTracked(step: TourStep, orderId: string | null, alts: Target[] | null): Tracked {
  const [tracked, setTracked] = useState<Tracked>(NONE);
  const key = stepKey(step, orderId);
  const selectors = alts
    ? alts.map((t) => guideSelector(t.anchor, stepKey(t, orderId)))
    : step.anchor
      ? [guideSelector(step.anchor, key)]
      : [];
  const selectorList = selectors.join('|');
  const doneSelector = step.doneWhenEmpty ? guideSelector(step.doneWhenEmpty) : null;
  const visibleSelector = step.doneWhenVisible ? guideSelector(step.doneWhenVisible) : null;
  const pointAtNewest = step.kind === 'hover' && step.hover === 'last';
  const valid = step.valid;

  useEffect(() => {
    let raf = 0;
    // Per control, not per step: the other route's controls appear later and need it too
    let scrolledTo: HTMLElement | null = null;
    const list = selectorList ? selectorList.split('|') : [];
    const tick = () => {
      // The first control of the list that is on screen; else the first (missing)
      let el: HTMLElement | null = null;
      for (const sel of list) {
        const found = document.querySelector<HTMLElement>(sel);
        if (shown(found)) {
          el = found;
          break;
        }
        el ??= found;
      }
      let rect: Box | null = null;
      let value = '';
      let candle = false;
      if (el) {
        const r = el.getBoundingClientRect();
        // Zero-size = present but hidden (the order form is mounted while closed)
        if (r.width > 0 && r.height > 0) {
          rect = { top: r.top, left: r.left, width: r.width, height: r.height };
          if (el !== scrolledTo) {
            scrolledTo = el;
            // Only when it can't be seen: off the screen, or clipped by a box that scrolls (the
            // account summary on a phone, the practice wallet's list); a step already in view
            // never moves the page
            if (r.top < 0 || r.bottom > window.innerHeight || clippedByScroller(el, r)) {
              el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
            }
          }
        }
        if (el instanceof HTMLInputElement) value = el.value;
        // The newest candle, when it's on screen; else the whole chart, as before
        const newest = rect && pointAtNewest ? newestCandleBox(el) : null;
        if (newest) {
          rect = newest;
          candle = true;
        }
      }
      const doneEl = doneSelector ? document.querySelector<HTMLInputElement>(doneSelector) : null;
      const doneValue = doneEl ? doneEl.value : null;
      const visible = visibleSelector ? shown(document.querySelector(visibleSelector)) : false;
      const last =
        valid && valid !== 'usdt-100'
          ? (paneStores[useLayoutStore.getState().activePane].getState().latestPrice ?? null)
          : null;
      const unitPressed =
        valid === 'usdt-100' &&
        document
          .querySelector(guideSelector('trade.amount-unit', 'usdt'))
          ?.getAttribute('aria-pressed') === 'true';
      setTracked((prev) =>
        sameBox(prev.rect, rect) &&
        prev.value === value &&
        prev.doneValue === doneValue &&
        prev.candle === candle &&
        prev.visible === visible &&
        prev.last === last &&
        prev.unitPressed === unitPressed
          ? prev
          : { rect, value, doneValue, candle, visible, last, unitPressed }
      );
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [selectorList, doneSelector, visibleSelector, pointAtNewest, valid]);

  return tracked;
}

function StepView({ stepIndex }: { stepIndex: number }) {
  const activeId = useTourStore((s) => s.activeId);
  const quizAnswer = useTourStore((s) => s.quizAnswer);
  const { next, back, close, answerQuiz } = useTourStore.getState();
  const wide = useTourStore((s) => s.wide);
  const passed = useTourStore((s) => s.passed);
  const tour = activeId ? getTour(activeId) : null;
  const steps = tour ? tourSteps(tour, wide) : [];
  const step = steps[stepIndex];
  // Back only where it goes somewhere (never onto a phone step already done)
  const canGoBack =
    backIndex(steps, stepIndex, passed, (st) => stepSkipped(st, skipContext())) !== null;

  if (!tour || !step) return null;
  return (
    <TourBubble
      key={step.id}
      title={tour.title}
      step={step}
      index={stepIndex}
      total={steps.length}
      chains={!!tour.next}
      quizAnswer={quizAnswer}
      onNext={next}
      onBack={back}
      canGoBack={canGoBack}
      onClose={close}
      onAnswer={answerQuiz}
    />
  );
}

interface BubbleProps {
  title: string;
  step: TourStep;
  index: number;
  total: number;
  /** Another chapter follows this one */
  chains: boolean;
  quizAnswer: number | null;
  onNext: () => void;
  onBack: () => void;
  /** Back goes somewhere from this step */
  canGoBack: boolean;
  onClose: () => void;
  onAnswer: (index: number) => void;
}

function TourBubble({
  title,
  step,
  index,
  total,
  chains,
  quizAnswer,
  onNext,
  onBack,
  canGoBack,
  onClose,
  onAnswer,
}: BubbleProps) {
  const tourOrder = useTourStore((s) => s.tourOrder);
  const orderId = tourOrder?.id ?? null;
  /** The learner chose the step's other route ("Use the pencil instead"): the ring and words follow it */
  const [altOn, setAltOn] = useState(false);
  const alt = step.alt && altOn ? step.alt : null;
  const tracked = useTracked(step, orderId, alt ? alt.anchors : null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: BUBBLE_WIDTH, height: 180 });
  const [viewport, setViewport] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  /** After the click on a `doneWhenEmpty` step: waiting for the order to be accepted */
  const [awaiting, setAwaiting] = useState<{ since: number; hadValue: boolean } | null>(null);
  /** A `hover` step's task is done: "Done ✓" shows, then the tour moves on */
  const [hoverDone, setHoverDone] = useState(false);
  /** The tour's order moved (a drop confirmed, or the edit panel): "Order moved." shows, then on */
  const [movedDone, setMovedDone] = useState(false);
  /** The orders resting when Place was pressed: what makes the new one findable (`placesOrder`) */
  const beforeRef = useRef<string[]>([]);
  /** The history rows there were then: a fill at once is a new filled row, not just a missing order */
  const beforeHistoryRef = useRef<string[]>([]);

  const onScreen = tracked.rect !== null;
  const hasTarget = step.anchor !== undefined;
  const missing = hasTarget && !onScreen;

  // ── Measure the bubble and the viewport ───────────────────────────────────
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((s) =>
        s.width === r.width && s.height === r.height ? s : { width: r.width, height: r.height }
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [missing, quizAnswer]);

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ── Esc closes; a click on the step's control advances a `click` step ─────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const advance = useCallback(() => {
    // After the click's own handlers have run, so the app has done what the control does
    window.setTimeout(onNext, 0);
  }, [onNext]);

  useEffect(() => {
    if (step.kind !== 'click' || !step.anchor) return;
    const selector = step.clickAnchor
      ? guideSelector(step.clickAnchor)
      : guideSelector(step.anchor, stepKey(step, orderId));
    const onClick = (e: MouseEvent) => {
      // A step with its own click control takes any of them (a Revoke on either permission); the
      // others, the first match, the one the ring is on
      if (step.clickAnchor) {
        if (!(e.target instanceof Element) || !e.target.closest(selector)) return;
      } else {
        const el = document.querySelector(selector);
        if (!el || !(e.target instanceof Node) || !el.contains(e.target)) return;
      }
      // The step's own signal decides, not the click: a refused edit or cancel must not move on
      if (step.doneWhenOrderMoved || step.doneWhenOrderGone || step.doneWhenNoteSaved) return;
      if (step.doneWhenEmpty) {
        const input = document.querySelector<HTMLInputElement>(guideSelector(step.doneWhenEmpty));
        if (step.placesOrder) {
          beforeRef.current = usePaperStore.getState().pendingOrders.map((o) => o.id);
          beforeHistoryRef.current = usePaperStore.getState().orders.map((o) => o.id);
        }
        setAwaiting({ since: Date.now(), hadValue: !!input && input.value !== '' });
      } else {
        advance();
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [step, orderId, advance]);

  // A `hover` step: done when the pointer is on the asked-for candle (held a moment on the newest)
  useEffect(() => {
    if (step.kind !== 'hover' || !step.hover || hoverDone) return;
    const want = step.hover;
    let hold: number | undefined;
    const unsubscribe = onHover((bar) => {
      if (!matchesHover(want, bar)) {
        window.clearTimeout(hold);
        hold = undefined;
        return;
      }
      if (want !== 'last') setHoverDone(true);
      else if (hold === undefined)
        hold = window.setTimeout(() => setHoverDone(true), HOVER_HOLD_MS);
    });
    return () => {
      unsubscribe();
      window.clearTimeout(hold);
    };
  }, [step, hoverDone]);

  useEffect(() => {
    if (!hoverDone) return;
    const t = window.setTimeout(onNext, DONE_PAUSE_MS);
    return () => window.clearTimeout(t);
  }, [hoverDone, onNext]);

  // An accepted order empties the amount field (the form's own signal); a refused one doesn't
  useEffect(() => {
    if (!awaiting) return;
    if (awaiting.hadValue && tracked.doneValue === '') {
      if (step.placesOrder) {
        // 🔐 Only the order made in this run becomes "your order": an older resting one stays plain
        const symbol = useLayoutStore.getState().panes[useLayoutStore.getState().activePane].symbol;
        const found = findNewOrder(
          beforeRef.current,
          usePaperStore.getState().pendingOrders,
          symbol
        );
        if (!found) {
          // Only a new filled row on this symbol proves it filled at once (the price crossed the
          // market between typing and Place); a snapshot sync or a symbol change proves nothing
          const filled = usePaperStore
            .getState()
            .orders.some(
              (o) =>
                !beforeHistoryRef.current.includes(o.id) &&
                o.category === 'spot' &&
                o.symbol === symbol &&
                o.status === 'filled'
            );
          if (filled) useTourStore.getState().finishWith('filled-at-once');
          else useTourStore.getState().setInterrupt('not-seen');
          return;
        }
        useTourStore.getState().setTourOrder({ id: found.id, price: found.triggerPrice });
      }
      // The step is replaced (and this bubble unmounted) by the move on
      advance();
      return;
    }
    const t = window.setTimeout(() => setAwaiting(null), ACCEPT_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [awaiting, tracked.doneValue, step.placesOrder, advance]);

  // A `drag` step: done when the confirm box shows, or when the order's price changed (the edit
  // panel's route). A `click` step that waits on the order's price, or on its leaving, is done by that
  const doneRef = useRef(false);
  const isMovedStep = step.doneWhenOrderMoved === true;
  useEffect(() => {
    if (step.kind !== 'drag' || !tracked.visible || doneRef.current) return;
    doneRef.current = true;
    advance();
  }, [step.kind, tracked.visible, advance]);

  useEffect(() => {
    if (!isMovedStep || !tourOrder) return;
    const find = () => usePaperStore.getState().pendingOrders.find((p) => p.id === tourOrder.id);
    // The price the move chapter starts from is the one the drag step finds on mount: the order may
    // have been moved already (the pencil in the "see" chapter), and that must not finish this step.
    // It is kept in the store, since every step is a fresh mount
    const start = find();
    if (step.kind === 'drag' && start && start.triggerPrice !== tourOrder.price) {
      useTourStore.getState().setTourOrder({ id: tourOrder.id, price: start.triggerPrice });
      return;
    }
    const moved = () => {
      const o = find();
      return !!o && o.triggerPrice !== tourOrder.price;
    };
    const done = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      // The drag step moves on at once; the Confirm step says so first
      if (step.kind === 'drag') advance();
      else setMovedDone(true);
    };
    if (moved()) done();
    return usePaperStore.subscribe(() => {
      if (moved()) done();
    });
  }, [isMovedStep, tourOrder, step.kind, advance]);

  useEffect(() => {
    if (!movedDone) return;
    const t = window.setTimeout(onNext, DONE_PAUSE_MS);
    return () => window.clearTimeout(t);
  }, [movedDone, onNext]);

  // A journal step: done when a note of the learner's own appears that wasn't there before
  useEffect(() => {
    if (!step.doneWhenNoteSaved) return;
    const notes = () => usePaperStore.getState().journal.filter((e) => e.isUserNote);
    const before = new Set(notes().map((e) => e.id));
    const unsubscribe = usePaperStore.subscribe(() => {
      if (!notes().some((e) => !before.has(e.id))) return;
      unsubscribe();
      advance();
    });
    return unsubscribe;
  }, [step.doneWhenNoteSaved, advance]);

  // Cancelling is done when the order has left the waiting list as cancelled (a fill is the card's)
  const goneStep = step.doneWhenOrderGone === true;
  useEffect(() => {
    if (!goneStep || !tourOrder) return;
    const check = () => {
      const s = usePaperStore.getState();
      if (s.isSyncing || s.pendingOrders.some((p) => p.id === tourOrder.id)) return false;
      if (orderFate(tourOrder.id, s.orders) === 'filled') return false;
      advance();
      return true;
    };
    if (check()) return;
    const unsubscribe = usePaperStore.subscribe(() => {
      if (check()) unsubscribe();
    });
    return unsubscribe;
  }, [goneStep, tourOrder, advance]);

  const placement = placeBubble(missing || !hasTarget ? null : tracked.rect, size, viewport);

  // A guarded type step: the price under the market, or USDT with 100 (guide/priceGuard.ts)
  const symbolNow = useLayoutStore((s) => s.panes[s.activePane]);
  const priceInput = () => ({
    value: tracked.value,
    last: tracked.last,
    tick: priceTickSize(symbolNow.category, symbolNow.symbol),
  });
  const priceGuard =
    step.valid === 'limit-buy-below'
      ? limitBuyGuard(priceInput())
      : step.valid === 'stop-below' || step.valid === 'target-above'
        ? exitGuard({ side: step.valid === 'stop-below' ? 'stop' : 'target', ...priceInput() })
        : null;
  const guardOk = priceGuard
    ? priceGuard.ok
    : step.valid === 'usdt-100'
      ? usdt100Guard({ unitPressed: tracked.unitPressed, value: tracked.value }).ok
      : true;
  const canNext =
    step.kind === 'observe' ||
    (step.kind === 'type' && tracked.value.trim() !== '' && guardOk) ||
    (step.kind === 'quiz' && quizAnswer !== null);
  const isLast = index === total - 1;
  const nextLabel =
    // "Finish" only when nothing follows: a chapter that chains on says Next, so the walkthrough
    // doesn't seem over before it is
    step.kind === 'quiz' ? 'Finish' : (step.nextLabel ?? (isLast && !chains ? 'Finish' : 'Next →'));

  // The learner has to act on this step (click, type or point), not just read it
  const isAction =
    step.kind === 'click' || step.kind === 'type' || step.kind === 'hover' || step.kind === 'drag';
  const arrowSide = tracked.rect
    ? arrowSideFor(tracked.rect, placement.placement, tracked.candle)
    : 'left';

  return createPortal(
    <>
      {onScreen && tracked.rect && (
        <div
          className={isAction ? `${styles.ring} ${styles.ringAction}` : styles.ring}
          aria-hidden="true"
          data-tour-ring={tracked.candle ? 'candle' : ''}
          style={{
            top: tracked.rect.top - RING_PAD,
            left: tracked.rect.left - RING_PAD,
            width: tracked.rect.width + RING_PAD * 2,
            height: tracked.rect.height + RING_PAD * 2,
          }}
        />
      )}
      {isAction && onScreen && tracked.rect && (
        <div
          className={`${styles.arrow} ${styles[ARROW_CLASS[arrowSide]]}`}
          aria-hidden="true"
          data-tour-arrow={arrowSide}
          style={arrowPosition(tracked.rect, arrowSide)}
        >
          {arrowSide === 'left' && <ArrowRight size={ARROW_SIZE} strokeWidth={3} />}
          {arrowSide === 'right' && <ArrowLeft size={ARROW_SIZE} strokeWidth={3} />}
          {arrowSide === 'above' && <ArrowDown size={ARROW_SIZE} strokeWidth={3} />}
          {arrowSide === 'below' && <ArrowUp size={ARROW_SIZE} strokeWidth={3} />}
        </div>
      )}
      <div
        ref={bubbleRef}
        className={styles.bubble}
        role="dialog"
        aria-label={title}
        style={{ top: placement.top, left: placement.left }}
        {...guide('tour.bubble')}
      >
        {isAction && <p className={styles.turn}>Your turn</p>}
        <div className={styles.head}>
          <span className={styles.counter}>
            {title} · Step {index + 1} of {total}
          </span>
          <button
            type="button"
            className={styles.close}
            aria-label="Close the tour"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {step.kind === 'quiz' && step.quiz ? (
          <>
            <p className={styles.question}>{step.quiz.question}</p>
            <div className={styles.options}>
              {step.quiz.options.map((option, i) => {
                const answered = quizAnswer !== null;
                const cls = !answered
                  ? styles.option
                  : i === step.quiz!.correct
                    ? `${styles.option} ${styles.right}`
                    : i === quizAnswer
                      ? `${styles.option} ${styles.wrong}`
                      : styles.option;
                return (
                  <button
                    key={option}
                    type="button"
                    className={cls}
                    disabled={answered}
                    onClick={() => onAnswer(i)}
                    {...guide('tour.quiz-option', String(i))}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {quizAnswer !== null && (
              <AnswerResult
                right={quizAnswer === step.quiz.correct}
                explain={step.quiz.explain}
                className={styles.explain}
              />
            )}
          </>
        ) : (
          <>
            <p className={styles.text}>{alt ? alt.text : stepText(step)}</p>
            {step.suggest && step.kind === 'type' && (
              <p className={styles.suggest}>Try {step.suggest}.</p>
            )}
            {priceGuard && !missing && (
              <>
                {priceGuard.suggest && tracked.last && (
                  <p className={styles.live}>
                    Try {priceGuard.suggest}, which is 3%{' '}
                    {step.valid === 'target-above' ? 'over' : 'under'} {fmtMktPrice(tracked.last)}.
                  </p>
                )}
                {priceGuard.reason && priceGuard.reason !== 'empty' && (
                  <p className={styles.missing} role="status">
                    {guardMessage(priceGuard.reason)}
                  </p>
                )}
              </>
            )}
            {step.liveNote && !missing && (
              <p className={styles.live}>You should see: {step.liveNote}</p>
            )}
            {missing && (
              <p className={styles.missing}>
                {step.missingHint ?? 'This part of the app is not on screen yet.'}
              </p>
            )}
            {awaiting && <p className={styles.live}>Waiting for the order to go through…</p>}
            {movedDone && (
              <p className={styles.done} role="status" aria-live="polite" {...guide('tour.moved')}>
                Order moved.
              </p>
            )}
            {hoverDone && (
              <p className={styles.done} role="status" {...guide('tour.done')}>
                Done ✓
              </p>
            )}
          </>
        )}

        <div className={styles.foot}>
          {canGoBack && (
            <button type="button" className={styles.link} onClick={onBack} {...guide('tour.back')}>
              ← Back
            </button>
          )}
          <button type="button" className={styles.link} onClick={onClose} {...guide('tour.skip')}>
            Skip tour
          </button>
          {step.alt && (
            // Always offered, never hidden behind a failure: the chart line is a canvas a keyboard
            // or a screen reader can't reach (UX spec 2026-12-19, decision 2)
            <button
              type="button"
              className={styles.link}
              onClick={() => setAltOn((on) => !on)}
              {...guide('tour.alt')}
            >
              {altOn ? 'Drag the line instead' : step.alt.label}
            </button>
          )}
          {step.kind === 'hover' && !hoverDone && (
            // Pointing needs a mouse; a keyboard or touch learner moves on without it
            <button
              type="button"
              className={styles.link}
              onClick={onNext}
              {...guide('tour.skip-step')}
            >
              Skip this step
            </button>
          )}
          <span className={styles.spacer} />
          {(step.kind === 'observe' || step.kind === 'type' || step.kind === 'quiz') && (
            <button
              type="button"
              className={styles.primary}
              disabled={!canNext}
              onClick={onNext}
              {...guide('tour.next')}
            >
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </>,
    document.body
  );
}

/** A drag step's words for a touch screen, when they differ from the mouse's */
function stepText(step: TourStep): string {
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return coarse && step.touchText ? step.touchText : step.text;
}

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';

/**
 * Cut off by an ancestor that scrolls: sideways, or up and down when the control could fit in it
 * (the practice wallet's permissions on a phone)
 */
function clippedByScroller(el: Element, r: DOMRect): boolean {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(p);
    if (!scrolls(overflowX) && !scrolls(overflowY)) continue;
    const box = p.getBoundingClientRect();
    if (scrolls(overflowX) && (r.left < box.left || r.right > box.right)) return true;
    if (scrolls(overflowY) && r.height <= box.height && (r.top < box.top || r.bottom > box.bottom))
      return true;
  }
  return false;
}

/**
 * "Name your price": the guide watches the tour's own order. It filled, or left the waiting list
 * some other way: a card replaces the step (UX spec 2026-12-19, task 9). Cancelling is the last
 * chapter's own job, so a cancel there is no interruption. Reads the stores; changes nothing in the app
 */
function useOrderWatch() {
  const activeId = useTourStore((s) => s.activeId);
  const tourOrder = useTourStore((s) => s.tourOrder);
  const interrupted = useTourStore((s) => s.interrupt !== null);
  useEffect(() => {
    if (!isNameYourPriceTour(activeId) || !tourOrder || interrupted) return;
    const check = () => {
      const paper = usePaperStore.getState();
      // A snapshot being loaded is not an order leaving
      if (paper.isSyncing || paper.pendingOrders.some((o) => o.id === tourOrder.id)) return;
      const fate = orderFate(tourOrder.id, paper.orders);
      const now = useTourStore.getState().activeId;
      if (fate === 'gone' && (now === 'name-your-price-cancel' || now === 'review-limit')) return;
      useTourStore.getState().setInterrupt(fate);
    };
    check();
    return usePaperStore.subscribe(check);
  }, [activeId, tourOrder, interrupted]);
}

const CARDS = {
  filled:
    'Your order filled: the price came down to your number. That is how a limit order works. The Bitcoin is in Assets now. The tour ends here.',
  gone: 'Your order is no longer waiting. The tour ends here. You can start it again from the map.',
  'not-seen':
    'We could not see your order on this chart. Check the Orders tab: if it is waiting there, you can move or cancel it by hand. Choose Start again to try once more.',
  'filled-at-once':
    'It bought right away, because the price you named was not under the market. That is a taker order, not a waiting one. Choose Start again to try a lower price.',
} as const;

/** The card that replaces a step when the order filled, left, or filled at once */
function InterruptCard({ kind }: { kind: keyof typeof CARDS }) {
  const close = useTourStore((s) => s.close);
  // The stop that placed the order: chapter 3's map stop, or its practice twin from a lesson card
  const [from] = useState<'practice-limit' | 'name-your-price'>(() => {
    const id = useTourStore.getState().activeId;
    return id === 'practice-limit' || id === 'review-limit' ? 'practice-limit' : 'name-your-price';
  });
  const [viewport] = useState({ width: window.innerWidth, height: window.innerHeight });
  // Esc closes this card, as it does the step bubble
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);
  const placement = placeBubble(null, { width: BUBBLE_WIDTH, height: 200 }, viewport);
  return createPortal(
    <div
      className={styles.bubble}
      role="dialog"
      aria-label={getTour(from).title}
      style={{ top: placement.top, left: placement.left }}
      {...guide('tour.bubble')}
    >
      <p className={styles.text} role="status">
        {from === 'practice-limit' && kind === 'gone'
          ? 'Your order is no longer waiting. The tour ends here.'
          : CARDS[kind]}
      </p>
      <div className={styles.foot}>
        <span className={styles.spacer} />
        {(kind === 'filled-at-once' || kind === 'not-seen') && (
          <button
            type="button"
            className={styles.link}
            onClick={() => useTourStore.getState().start(from)}
            {...guide('tour.alt')}
          >
            Start again
          </button>
        )}
        <button type="button" className={styles.primary} onClick={close} {...guide('tour.next')}>
          {kind === 'filled-at-once' || kind === 'not-seen' ? 'Close' : 'Done'}
        </button>
      </div>
    </div>,
    document.body
  );
}

export function GuideOverlay() {
  const activeId = useTourStore((s) => s.activeId);
  const stepIndex = useTourStore((s) => s.stepIndex);
  const interrupt = useTourStore((s) => s.interrupt);
  // A rotation or resize across the tours' width mid-tour: that layout's steps, from this one on
  const wide = useTourWide();
  useEffect(() => {
    if (activeId) useTourStore.getState().setWide(wide);
  }, [activeId, wide]);
  useOrderWatch();
  if (!activeId) return null;
  if (interrupt) return <InterruptCard kind={interrupt} />;
  return <StepView key={activeId} stepIndex={stepIndex} />;
}
