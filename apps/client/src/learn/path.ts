/**
 * The learning map, "Crypto trading path" (owner's visual Q&A 2026-10-24; renamed 2026-11-12, the
 * zig-zag kept): chapters of nodes walked in order — a lesson, then practice on the real screen, then the chapter's checkpoint.
 * A node opens once the one before it is done; a practice tour skipped on a phone counts as passed,
 * so a small screen never blocks the path. The checkpoint is always open: passing it early ("test
 * out") opens the rest of the chapter and the next one, without ticking what was skipped.
 *
 * Two kinds of lock never look alike: `locked` (not reached yet: a padlock) and `pro` (not on the
 * plan: a gem). Nothing is paid today. Pure data and logic: no React, no store.
 */

import { getLesson, lessonScreens, type LessonId } from '@/guide/lessons';
import { getTour, type PathTourId } from '@/guide/tours';
import { canOpen, FREE, type Entitlement } from './access';
import { getCheckpoint, type CheckpointId } from './checkpoints';

export type BuiltNode =
  | { kind: 'lesson'; id: LessonId; access: Entitlement }
  | { kind: 'tour'; id: PathTourId; access: Entitlement }
  | { kind: 'checkpoint'; id: CheckpointId; access: Entitlement };

export type NodeKind = BuiltNode['kind'];

/** A node of a chapter that isn't written yet: a title only, never tappable */
export interface SoonNode {
  kind: NodeKind;
  title: string;
}

/** The chapter band's colour: a token in `lib/tokens.ts` (`color.*`) */
export type ChapterTone = 'purpleDark' | 'green' | 'amber' | 'purple';

interface ChapterBase {
  id: string;
  number: number;
  title: string;
  tone: ChapterTone;
  access: Entitlement;
}

export type Chapter =
  // `soon`: the stops still to write, shown after the built ones as locked "coming soon" titles
  // (owner 2026-11-19: a chapter is built lesson by lesson, one PR each)
  | (ChapterBase & { status: 'open'; nodes: BuiltNode[]; soon?: SoonNode[] })
  | (ChapterBase & { status: 'soon'; preview: SoonNode[] });

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'ch1',
    number: 1,
    // Owner 2026-11-16: our own title (the old one was too close to the benchmark's unit name)
    title: 'Start here: crypto and trading basics',
    tone: 'purpleDark',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-01', access: FREE },
      { kind: 'lesson', id: 'lesson-ownership', access: FREE },
      { kind: 'lesson', id: 'lesson-02', access: FREE },
      // The practical stops, one job each (owner 2026-11-17): Lesson 1's Try runs the Buy lesson
      // (and its look), so a learner who did it finds Buy done; Sell is its own stop, locked until
      // Buy is done (NEEDS_DONE). Where the practical stops sit is still the owner's call
      // (lesson-authoring skill: the path keeps its order until the owner places them)
      { kind: 'tour', id: 'buy-first-coin', access: FREE },
      { kind: 'tour', id: 'sell-and-review', access: FREE },
      // Lesson 4, trader or investor (owner 2026-11-18): after the practical stops
      { kind: 'lesson', id: 'lesson-04', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch1', access: FREE },
    ],
  },
  {
    // Chapter 2 (owner 2026-11-19): the benchmark's topic order, our own title and lesson titles. It
    // replaces the "Trade with a plan" placeholder, whose topics (limit orders, stop-loss and
    // take-profit, risk, scams) move to a later chapter. Built stop by stop (owner 2026-11-19)
    id: 'ch2',
    number: 2,
    title: 'Your crypto toolbox: coins, wallets and the networks behind them',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-coins', access: FREE },
      { kind: 'lesson', id: 'lesson-stablecoins', access: FREE },
      { kind: 'lesson', id: 'lesson-wallets', access: FREE },
      { kind: 'lesson', id: 'lesson-hot-cold', access: FREE },
      { kind: 'lesson', id: 'lesson-fees', access: FREE },
      // The practical stop after the fees lesson (owner 2026-11-28): a practice buy, then its fee
      { kind: 'tour', id: 'find-the-fee', access: FREE },
      { kind: 'lesson', id: 'lesson-dapps', access: FREE },
      { kind: 'lesson', id: 'lesson-dapp-safety', access: FREE },
      // The practical stop after DApps (owner 2026-11-28): a swap with a practice wallet, simulated
      { kind: 'tour', id: 'try-a-swap', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch2', access: FREE },
    ],
  },
  {
    // Chapter 3 (owner 2026-11-30): our own title and lesson titles, amber. Built stop by stop; a stop
    // still to write shows as a locked "coming soon" title (`soon`; none today)
    id: 'ch3',
    number: 3,
    title: 'From your money to your order',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-first-buy', access: FREE },
      { kind: 'lesson', id: 'lesson-pairs', access: FREE },
      { kind: 'lesson', id: 'lesson-order-book', access: FREE },
      { kind: 'lesson', id: 'lesson-orders', access: FREE },
      // The practical stop after market and limit orders (owner 2026-11-30, UX spec 2026-12-19): place a
      // limit order, see it wait, move it, cancel it. Open once Lesson 15 is done by the path's own order
      { kind: 'tour', id: 'name-your-price', access: FREE },
      { kind: 'lesson', id: 'lesson-slippage', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch3', access: FREE },
    ],
  },
  {
    // Chapter 4 (owner 2026-11-30, outline notes 57): our own title and lesson titles, violet. Built
    // lesson by lesson; its checkpoint closes it (2026-12-19)
    id: 'ch4',
    number: 4,
    title: 'Avoiding beginner traps',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-hype-trap', access: FREE },
      { kind: 'lesson', id: 'lesson-too-many-coins', access: FREE },
      { kind: 'lesson', id: 'lesson-position-size', access: FREE },
      { kind: 'lesson', id: 'lesson-bigger-picture', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch4', access: FREE },
    ],
  },
  {
    // Chapter 5 (outline notes 58, 2026-12-19): the sprint plan's "Market mechanics". Green again: the
    // tones cycle after chapter 4's violet, and green sits furthest from it. Built lesson by lesson; its
    // checkpoint closes it (2026-12-19)
    id: 'ch5',
    number: 5,
    title: 'Market mechanics',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-quiet-hours', access: FREE },
      { kind: 'lesson', id: 'lesson-chain-reaction', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch5', access: FREE },
    ],
  },
  {
    // Chapter 6 (outline notes 59, 2026-12-19): our own title, amber again (the tones cycle after chapter
    // 5's green, and amber is the one furthest from it). Built lesson by lesson; its checkpoint closes it
    // (2026-12-19)
    id: 'ch6',
    number: 6,
    title: 'Order types',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-stop-orders', access: FREE },
      { kind: 'lesson', id: 'lesson-order-plan', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch6', access: FREE },
    ],
  },
  {
    // Chapter 7 (outline notes 60, 2026-12-19): our own title, purple again (the tones cycle; purple is the
    // one furthest from chapter 6's amber). Built lesson by lesson; its checkpoint closes it (2026-12-19)
    id: 'ch7',
    number: 7,
    title: 'Risk and your account',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-total-exposure', access: FREE },
      { kind: 'lesson', id: 'lesson-volatility-sizing', access: FREE },
      { kind: 'lesson', id: 'lesson-spread-risk', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch7', access: FREE },
    ],
  },
  {
    // Chapter 8 (outline notes 61, 2026-12-19): our own title, green again (the tones cycle after chapter
    // 7's purple, as chapter 5's green followed chapter 4's). Built lesson by lesson; its checkpoint closes it
    // (2026-12-19)
    id: 'ch8',
    number: 8,
    title: 'Trading styles and planning',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-trading-speeds', access: FREE },
      { kind: 'lesson', id: 'lesson-style-fit', access: FREE },
      { kind: 'lesson', id: 'lesson-trade-plan', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch8', access: FREE },
    ],
  },
  {
    // Chapter 9 (outline notes 122, 2026-12-21): our own title, amber again (the tones cycle after chapter
    // 8's green, as chapter 6's amber followed chapter 5's green). Built lesson by lesson; its checkpoint
    // closes it (2026-12-21)
    id: 'ch9',
    number: 9,
    title: 'Reading the chart',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-chart-ideas', access: FREE },
      { kind: 'lesson', id: 'lesson-read-candle', access: FREE },
      { kind: 'lesson', id: 'lesson-swings-trends', access: FREE },
      { kind: 'lesson', id: 'lesson-read-chart', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch9', access: FREE },
    ],
  },
  {
    // Chapter 10 (outline notes 123, 2026-12-21): our own title, purple again (the tones cycle after chapter
    // 9's amber, as chapter 7's purple followed chapter 6's amber). Built lesson by lesson; its checkpoint
    // closes it (2026-12-21)
    id: 'ch10',
    number: 10,
    title: 'Candle patterns',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-doji-pause', access: FREE },
      { kind: 'lesson', id: 'lesson-hammer-star', access: FREE },
      { kind: 'lesson', id: 'lesson-engulfing', access: FREE },
      { kind: 'lesson', id: 'lesson-volume-check', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch10', access: FREE },
    ],
  },
  {
    // Chapter 11 (outline notes 146, 2026-12-21): our own title, green again (the tones cycle after chapter
    // 10's purple, as chapter 8's green followed chapter 7's purple). Built lesson by lesson; its checkpoint
    // closes it (2026-12-21)
    id: 'ch11',
    number: 11,
    title: 'Floors and ceilings',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-floors-ceilings', access: FREE },
      { kind: 'lesson', id: 'lesson-level-bands', access: FREE },
      { kind: 'lesson', id: 'lesson-breakouts', access: FREE },
      { kind: 'lesson', id: 'lesson-level-plan', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch11', access: FREE },
    ],
  },
  {
    // Chapter 12 (outline notes 147, 2026-12-21): our own title, amber again (the tones cycle after chapter 11's
    // green). Built lesson by lesson; its checkpoint closes it (2026-12-21)
    id: 'ch12',
    number: 12,
    title: 'Dips, bounces and cycles',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-dip-bounce', access: FREE },
      { kind: 'lesson', id: 'lesson-market-cycle', access: FREE },
      { kind: 'lesson', id: 'lesson-lean', access: FREE },
      { kind: 'lesson', id: 'lesson-three-charts', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch12', access: FREE },
    ],
  },
  {
    // Chapter 13 (outline notes 168, 2026-12-21): our own title, purple (the tones cycle after chapter 12's amber).
    // Built lesson by lesson; its checkpoint closes it (2026-12-21)
    id: 'ch13',
    number: 13,
    title: 'Chart patterns',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-turn-shapes', access: FREE },
      { kind: 'lesson', id: 'lesson-pause-shapes', access: FREE },
      { kind: 'lesson', id: 'lesson-triangles', access: FREE },
      { kind: 'lesson', id: 'lesson-pattern-fails', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch13', access: FREE },
    ],
  },
  {
    // Chapter 14 (outline notes 169, 2026-12-22): our own title, green again (the tones cycle after chapter 13's
    // purple). Built lesson by lesson, one PR each; its checkpoint closes it (2026-12-22)
    id: 'ch14',
    number: 14,
    title: 'Indicators in plain words',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-indicators', access: FREE },
      { kind: 'lesson', id: 'lesson-early-late', access: FREE },
      { kind: 'lesson', id: 'lesson-price-volume', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch14', access: FREE },
    ],
  },
  {
    // Chapter 15 (outline notes 194, 2026-12-22): our own title, amber (the tones cycle green, amber, purple).
    // Built lesson by lesson, one PR each; its checkpoint closes it (2026-12-22)
    id: 'ch15',
    number: 15,
    title: 'Fibonacci levels',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-fib-retracement', access: FREE },
      { kind: 'lesson', id: 'lesson-fib-lineup', access: FREE },
      { kind: 'lesson', id: 'lesson-fib-targets', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch15', access: FREE },
    ],
  },
  {
    // Chapter 16 (outline notes 195, 2026-12-22): our own title, purple (the tones cycle green, amber, purple).
    // Built lesson by lesson, one PR each; its checkpoint closes it (2026-12-22)
    id: 'ch16',
    number: 16,
    title: 'How fast is price moving?',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-momentum-rsi', access: FREE },
      { kind: 'lesson', id: 'lesson-macd', access: FREE },
      { kind: 'lesson', id: 'lesson-speed-together', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch16', access: FREE },
    ],
  },
  {
    // Chapter 17 (outline notes 214, 2026-12-22): our own title, green (the tones cycle green, amber, purple).
    // Built lesson by lesson, one PR each; its checkpoint closes it (2026-12-22)
    id: 'ch17',
    number: 17,
    title: 'How wide are the swings?',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-bollinger-bands', access: FREE },
      { kind: 'lesson', id: 'lesson-squeeze', access: FREE },
      { kind: 'lesson', id: 'lesson-atr', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch17', access: FREE },
    ],
  },
  {
    // Chapter 18 (outline notes 215, 2026-12-22): our own title, amber (the tones cycle green, amber, purple).
    id: 'ch18',
    number: 18,
    title: 'Choosing your entry',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-entry-styles', access: FREE },
      { kind: 'lesson', id: 'lesson-early-or-proof', access: FREE },
      { kind: 'lesson', id: 'lesson-style-to-order', access: FREE },
      { kind: 'lesson', id: 'lesson-entry-traps', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch18', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 19 (outline notes 236, 2026-12-22): our own title, purple (the tones cycle green, amber, purple). Built
    // lesson by lesson, one PR each; Lessons 67 to 69 and the checkpoint close it
    id: 'ch19',
    number: 19,
    title: 'Choosing your exit',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-stop-room', access: FREE },
      { kind: 'lesson', id: 'lesson-exit-plan', access: FREE },
      { kind: 'lesson', id: 'lesson-trailing-stop', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch19', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 20 (outline notes 237, 2026-12-22): our own title, green (the tones cycle green, amber, purple).
    // Built lesson by lesson, one PR each; Lessons 70 to 73 and the checkpoint close it
    id: 'ch20',
    number: 20,
    title: 'When clues agree',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-divergence', access: FREE },
      { kind: 'lesson', id: 'lesson-divergence-places', access: FREE },
      { kind: 'lesson', id: 'lesson-confluence', access: FREE },
      { kind: 'lesson', id: 'lesson-read-setup', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch20', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 21 (outline notes 256, 2026-12-22): our own title, amber (the tones cycle green, amber, purple). Built
    // lesson by lesson, one PR each; Lessons 74 to 77 and the checkpoint close it
    id: 'ch21',
    number: 21,
    title: 'What sits behind the price',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-behind-the-price', access: FREE },
      { kind: 'lesson', id: 'lesson-supply-rules', access: FREE },
      { kind: 'lesson', id: 'lesson-token-unlocks', access: FREE },
      { kind: 'lesson', id: 'lesson-real-use', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch21', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 22 (outline notes 257, 2026-12-22): our own title, purple (the tones cycle green, amber, purple). Built lesson
    // by lesson, one PR each; Lessons 78 to 80 and the checkpoint close it
    id: 'ch22',
    number: 22,
    title: 'What the chain shows',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-public-ledger', access: FREE },
      { kind: 'lesson', id: 'lesson-holder-costs', access: FREE },
      { kind: 'lesson', id: 'lesson-coin-profit', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch22', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 23 (outline notes 281, 2026-12-22): our own title, green (the tones cycle green, amber, purple). Built lesson by
    // lesson, one PR each; Lessons 81 to 85 and the checkpoint close it
    id: 'ch23',
    number: 23,
    title: 'Learn from your own trades',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-why-journal', access: FREE },
      { kind: 'lesson', id: 'lesson-what-to-write', access: FREE },
      { kind: 'lesson', id: 'lesson-your-numbers', access: FREE },
      { kind: 'lesson', id: 'lesson-break-even', access: FREE },
      { kind: 'lesson', id: 'lesson-pattern-or-luck', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch23', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 24 (outline notes 282, 2026-12-22): our own title, amber (the tones cycle green, amber, purple). Built lesson by
    // lesson, one PR each; the stops still to write show as locked "coming soon" titles
    id: 'ch24',
    number: 24,
    title: 'Your rules, tested',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-rule-sheet', access: FREE },
      { kind: 'lesson', id: 'lesson-backtest', access: FREE },
      { kind: 'lesson', id: 'lesson-hold-up', access: FREE },
      { kind: 'lesson', id: 'lesson-forward-test', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch24', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 25 (outline notes 283, 2026-12-22): our own title, purple (the tones cycle green, amber, purple). Built lesson by
    // lesson, one PR each; the stops still to write show as locked "coming soon" titles
    id: 'ch25',
    number: 25,
    title: 'Your feelings and your trades',
    tone: 'purple',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-after-a-loss', access: FREE },
      { kind: 'lesson', id: 'lesson-too-sure-too-busy', access: FREE },
      { kind: 'lesson', id: 'lesson-stories-we-tell', access: FREE },
      { kind: 'lesson', id: 'lesson-steady-hands', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch25', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 26 (outline notes 284, 2026-12-22): our own title, green (the tones cycle green, amber, purple). Written in
    // full on 2026-12-22: Lessons 94 to 97 and the checkpoint
    id: 'ch26',
    number: 26,
    title: 'Before real money',
    tone: 'green',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-practice-vs-real', access: FREE },
      { kind: 'lesson', id: 'lesson-ready-check', access: FREE },
      { kind: 'lesson', id: 'lesson-money-rules', access: FREE },
      { kind: 'lesson', id: 'lesson-platform-check', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch26', access: FREE },
    ],
    soon: [],
  },
  {
    // Chapter 27 (outline notes 285, 2026-12-23): our own title, amber (the tones cycle green, amber, purple). The last chapter: Lessons 98 to 100
    // and the final challenge, written in full on 2026-12-23
    id: 'ch27',
    number: 27,
    title: 'Your plan, start to finish',
    tone: 'amber',
    access: FREE,
    status: 'open',
    nodes: [
      { kind: 'lesson', id: 'lesson-plan-page', access: FREE },
      { kind: 'lesson', id: 'lesson-bad-day', access: FREE },
      { kind: 'lesson', id: 'lesson-first-run', access: FREE },
      { kind: 'checkpoint', id: 'checkpoint-ch27', access: FREE },
    ],
    soon: [],
  },
];

/**
 * A practical lesson that needs another one done first, whatever else opened the path (owner
 * 2026-11-17): Sell sells the Bitcoin Buy bought, so it stays locked until Buy is done, even with
 * Buy skipped or the chapter tested out. (Its first steps still say to buy first, for a learner who
 * reaches it some other way with nothing to sell.)
 */
// (Applied where Sell is offered: the map's stop and a checkpoint's Review, which starts Buy
// first while Buy isn't done. A tour started any other way meets its first step's hint to buy first)
export const NEEDS_DONE: Partial<Record<PathTourId, PathTourId>> = {
  'sell-and-review': 'buy-first-coin',
};

/** The tour a stop still needs done first (NEEDS_DONE), or null: the one rule the map and a
 * checkpoint's Review both read */
export function missingPrerequisite(
  id: PathTourId,
  toursDone: Partial<Record<PathTourId, boolean>>
): PathTourId | null {
  const needs = NEEDS_DONE[id];
  return needs && toursDone[needs] !== true ? needs : null;
}

/** Whether passing this checkpoint opens a chapter that is written (an `open` one after its own) */
export function opensAnotherChapter(
  id: CheckpointId,
  chapters: readonly Chapter[] = CHAPTERS
): boolean {
  const at = chapters.findIndex(
    (c) => c.status === 'open' && c.nodes.some((n) => n.kind === 'checkpoint' && n.id === id)
  );
  return at !== -1 && chapters[at + 1]?.status === 'open';
}

// ─── State ───────────────────────────────────────────────────────────────────

/**
 * - `done`: finished (a checkpoint: passed)
 * - `current`: the next step on the path (one at most)
 * - `open`: may be started, but isn't the next step (tested out, or a checkpoint taken early)
 * - `skipped`: a practice tour skipped for now; it no longer blocks the path
 * - `locked`: not reached yet
 * - `pro`: not on the learner's plan
 */
export type NodeState = 'done' | 'current' | 'open' | 'skipped' | 'locked' | 'pro';

export interface NodeView {
  node: BuiltNode;
  key: string;
  title: string;
  minutes: number;
  state: NodeState;
  /**
   * How much of a started lesson is done, 0–1 (owner 2026-11-12, Duolingo's ring): the furthest
   * screen reached over the lesson's screens. Null for a tour, a checkpoint, or a lesson not begun
   */
  fraction: number | null;
}

interface ChapterViewBase {
  /** Stops in the chapters before this one: the map's zig-zag carries on across chapters */
  firstIndex: number;
}

export type ChapterView =
  | (ChapterViewBase & {
      chapter: Chapter & { status: 'open' };
      locked: boolean;
      nodes: NodeView[];
      done: number;
    })
  | (ChapterViewBase & { chapter: Chapter & { status: 'soon' }; locked: true; nodes: []; done: 0 });

export interface PathProgress {
  lessons: Partial<Record<LessonId, true>>;
  tours: Partial<Record<PathTourId, true>>;
  /** Tours skipped for now (the server's `dismissed`) */
  skippedTours: Partial<Record<PathTourId, true>>;
  checkpoints: Partial<Record<CheckpointId, true>>;
  /** The furthest screen (0-based) reached in each lesson, synced through the server */
  reached?: Partial<Record<LessonId, number>>;
}

export interface PathView {
  chapters: ChapterView[];
  /**
   * Finished nodes over all built nodes, 0–100. A built lesson of a chapter that is only partly
   * written counts too, so the figure can drop below 100 when a new lesson ships (owner 2026-11-19).
   */
  percent: number;
  /** The next step's key, if any */
  current: string | null;
}

/** The map's zig-zag (owner 2026-11-12: back, it breaks the monotony): a stop's sideways offset */
export function nodeOffset(index: number): number {
  return Math.round(Math.sin(index * 0.9) * 40);
}

/** A started, unfinished lesson's share done; null when there's nothing to show */
export function lessonFraction(
  id: LessonId,
  reached: number | undefined,
  done: boolean
): number | null {
  if (done || reached === undefined) return null;
  const screens = lessonScreens(getLesson(id)).length;
  // On the last screen without a Finish the ring is full but the lesson isn't done: it stays, so
  // the bubble still says Continue
  return Math.min(reached + 1, screens) / screens;
}

export const nodeKey = (node: { kind: NodeKind; id: string }): string => `${node.kind}:${node.id}`;

export function nodeTitle(node: BuiltNode): string {
  switch (node.kind) {
    case 'lesson':
      return getLesson(node.id).title;
    case 'tour':
      return getTour(node.id).title;
    case 'checkpoint':
      return getCheckpoint(node.id).title;
  }
}

/**
 * A stop done on the real chart: practice, or a lesson whose "Try it" is a tour there (Lesson 3).
 * Not the practice swap, which is simulated in its own panel and never touches the chart
 */
export function onChart(node: BuiltNode): boolean {
  if (node.kind === 'tour') return node.id !== 'try-a-swap';
  return node.kind === 'lesson' && getLesson(node.id).tour !== undefined;
}

function nodeMinutes(node: BuiltNode): number {
  switch (node.kind) {
    case 'lesson':
      return getLesson(node.id).minutes;
    case 'tour':
      return getTour(node.id).minutes;
    case 'checkpoint':
      // About half a minute a question
      return Math.max(1, Math.round(getCheckpoint(node.id).questions.length / 2));
  }
}

function isDone(node: BuiltNode, p: PathProgress): boolean {
  switch (node.kind) {
    case 'lesson':
      return p.lessons[node.id] === true;
    case 'tour':
      return p.tours[node.id] === true;
    case 'checkpoint':
      return p.checkpoints[node.id] === true;
  }
}

const checkpointOf = (chapter: Chapter & { status: 'open' }) =>
  chapter.nodes.find((n): n is BuiltNode & { kind: 'checkpoint' } => n.kind === 'checkpoint');

export function pathState(
  progress: PathProgress,
  granted: readonly Entitlement[] = [],
  chapters: readonly Chapter[] = CHAPTERS
): PathView {
  let current: string | null = null;
  let built = 0;
  let finished = 0;
  let stops = 0;
  // The first chapter is open; each later one opens when the one before it has its checkpoint passed
  let chapterOpen = true;

  const views = chapters.map((chapter): ChapterView => {
    const firstIndex = stops;
    if (chapter.status === 'soon') {
      chapterOpen = false;
      stops += chapter.preview.length;
      return { chapter, firstIndex, locked: true, nodes: [], done: 0 };
    }
    stops += chapter.nodes.length + (chapter.soon?.length ?? 0);
    const locked = !chapterOpen;
    const checkpoint = checkpointOf(chapter);
    // Passes from before the Lessons 1–3 rewrite were cleared with its questions (owner 2026-11-17,
    // migration 20261117090000_reset_checkpoint_ch1): a pass here is of today's checkpoint
    const testedOut = checkpoint ? isDone(checkpoint, progress) : false;
    // Every node before this one is done or skipped
    let reached = !locked;
    let done = 0;

    const nodes = chapter.nodes.map((node): NodeView => {
      const key = nodeKey(node);
      const view = {
        node,
        key,
        title: nodeTitle(node),
        minutes: nodeMinutes(node),
        fraction:
          node.kind === 'lesson'
            ? lessonFraction(node.id, progress.reached?.[node.id], isDone(node, progress))
            : null,
      };
      built += 1;
      if (!canOpen(node.access, granted) || !canOpen(chapter.access, granted)) {
        // Not on the plan: never blocks what comes after it (a free path never ends at a paywall)
        return { ...view, state: 'pro' };
      }
      if (isDone(node, progress)) {
        finished += 1;
        done += 1;
        return { ...view, state: 'done' };
      }
      if (locked) return { ...view, state: 'locked' };
      // Its prerequisite not done: locked, without holding up the stops after it
      if (node.kind === 'tour' && missingPrerequisite(node.id, progress.tours)) {
        return { ...view, state: 'locked' };
      }
      if (node.kind === 'tour' && progress.skippedTours[node.id]) {
        return { ...view, state: 'skipped' };
      }
      // Tested out: what's left here is open to revisit, and the next step is in the next chapter
      if (testedOut) return { ...view, state: 'open' };
      if (reached) {
        reached = false;
        if (current === null) {
          current = key;
          return { ...view, state: 'current' };
        }
        return { ...view, state: 'open' };
      }
      // Past the next step: the checkpoint stays open, so anyone may test out
      return { ...view, state: node.kind === 'checkpoint' ? 'open' : 'locked' };
    });

    chapterOpen = !locked && testedOut;
    return { chapter, firstIndex, locked, nodes, done };
  });

  return {
    chapters: views,
    percent: built === 0 ? 0 : Math.round((finished / built) * 100),
    current,
  };
}

/** Keys of the nodes the learner may start now: what the Route button's dot compares */
export function openKeys(view: PathView): string[] {
  return view.chapters.flatMap((c) =>
    c.nodes.filter((n) => n.state === 'current' || n.state === 'open').map((n) => n.key)
  );
}
