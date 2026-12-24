import { describe, expect, it } from 'vitest';
import {
  CHECKPOINT_VERSIONS,
  LESSON_FIRST_STEPS,
  LESSON_VERSION_SPAN,
} from '@crypto-dashboard/sdk';
import { CHECKPOINTS } from '@/learn/checkpoints';
import {
  ART_LABELS,
  LESSON_IDS,
  LESSON_LABELS,
  LESSONS,
  cardTermIds,
  cardWords,
  getLesson,
  isLessonId,
  lessonScreenOfStep,
  lessonScreens,
  lessonStepId,
  questionGuide,
  type LessonQuestion,
  lessonOwnsTour,
  screenTour,
} from '@/guide/lessons';
import { daySeconds } from '@/guide/lessonChartData';
import { getTour, isTourId, PRACTICE_REVIEW_IDS, PRACTICE_TOUR_IDS, TOUR_IDS } from '@/guide/tours';
import { ARTICLES } from '@/blog/posts';
import { FREE } from '@/learn/access';
import { termIds } from '@/learn/terms';

const isWidgetId = (id: string) =>
  [
    'suncoin-notebook',
    'nora-cheats',
    'nora-edits',
    'order-book',
    'mailbox-steps',
    'stamp-check',
    'block-chain',
    'gossip',
    'node-jobs',
    'eat-the-queue',
  ].includes(id);

/** Hype the education reports rule out (reports/: "trust is the product") */
const HYPE = [
  /trade like a pro/i,
  /get rich/i,
  /guaranteed/i,
  /to the moon/i,
  /explode/i,
  /(?<![\d.])\d{3,}%/, // "200–400% a week" (not the tail of a fee such as 0.055%)
  /easy money/i,
];

// Lessons that may ask more than six questions, each with the owner's date
const QUESTION_CAP_EXCEPTIONS: Partial<Record<string, number>> = {
  'lesson-wallets': 8, // owner 2026-11-22: two persona questions and the phrase quizzes
  'lesson-04': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-spread-risk': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-read-candle': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-swings-trends': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-read-chart': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-divergence': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-holder-costs': 7, // owner 2026-12-23: the quiz the review asked for
  'lesson-backtest': 7, // owner 2026-12-23: the quiz the review asked for
};

describe('lessons', () => {
  it('should never use * as a times sign in lesson copy (× is; * marks emphasis)', () => {
    // Emphasis markers sit flush against their text: a * with spaces on both sides ("(2 + 3) * 4",
    // "price * 2") or flush between digits ("5*3") is a times sign
    for (const lesson of LESSONS) {
      expect(JSON.stringify(lesson), lesson.id).not.toMatch(/\s\*\s|\d\*\d/);
    }
  });

  // (Articles, checkpoints and the tours' quiz Whys render through RichText; tour step text is plain,
  // where a times-sign * is harmless but still wrong: one rule for all the copy)
  it('should never use * as a times sign in articles, checkpoints or tours either', () => {
    const tours = [...TOUR_IDS, ...PRACTICE_TOUR_IDS, ...PRACTICE_REVIEW_IDS].map(getTour);
    for (const [name, data] of [
      ['articles', ARTICLES],
      ['checkpoints', CHECKPOINTS],
      ['tours', tours],
    ] as const) {
      expect(JSON.stringify(data), name).not.toMatch(/\s\*\s|\d\*\d/);
    }
  });

  it('should take a spaced or digit-flush * for a times sign, never an emphasis marker', () => {
    const timesSign = /\s\*\s|\d\*\d/;
    for (const sum of ['(2 + 3) * 4', '10% * 3', 'price * 2', '5*3']) {
      expect(sum).toMatch(timesSign);
    }
    for (const markup of ['**19%**', 'a *word* here', 'about **$459**, before']) {
      expect(markup).not.toMatch(timesSign);
    }
  });

  it('should define every lesson id once, numbered in order', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([...LESSON_IDS]);
    expect(LESSONS.map((l) => l.number)).toEqual(LESSONS.map((_, i) => i + 1));
    expect(isLessonId('lesson-02')).toBe(true);
    expect(isLessonId('primer')).toBe(false);
  });

  for (const lesson of LESSONS) {
    describe(lesson.id, () => {
      it('should have at most 16 teaching cards (plus an opening and its quizzes) of at most 80 words each', () => {
        // The opening (a cold open, "meet your guides") hooks and a quiz card checks; the rest
        // teach. Owner 2026-11-16: the caps are raised to the benchmark's length (was 6)
        const teaching = lesson.cards.filter((c) => !c.beats && !c.meet && !c.quiz && !c.preview);
        expect(teaching.length).toBeGreaterThan(0);
        expect(teaching.length).toBeLessThanOrEqual(16);
        for (const card of lesson.cards) {
          expect(cardWords(card), card.title).toBeLessThanOrEqual(80);
          expect(
            !!card.text ||
              !!card.lines?.length ||
              !!card.beats?.length ||
              !!card.meet ||
              !!card.preview ||
              !!card.quiz,
            card.title
          ).toBe(true);
        }
      });

      it('should open with a sneak peek, never the guides’ chat (owner 2026-11-22)', () => {
        // Lesson 1's "Meet your guides" card is its peek (it already lists what you will learn);
        // every other lesson has a "What you will learn" card as card 1 or 2, drawn from its recap
        if (lesson.id === 'lesson-01') {
          expect(lesson.cards[1].meet?.list.length).toBeGreaterThanOrEqual(3);
          return;
        }
        const at = lesson.cards.findIndex((c) => c.preview);
        expect([0, 1], lesson.id).toContain(at);
        const peek = lesson.cards[at];
        expect(peek.title).toBe('What you will learn');
        // Its own graphic, derived from the lesson's topics, with a guide pointing at it (owner 2026-11-22)
        expect(peek.art, 'the picture on top').toMatch(/^peek[A-Z]/);
        expect(peek.presenter?.pose, 'a guide points at it').toBe('point');
        expect(peek.preview!.length).toBeGreaterThanOrEqual(3);
        expect(peek.preview!.length).toBeLessThanOrEqual(4);
        for (const line of peek.preview!) {
          expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(16);
        }
        // The opening card is never the guides' back-and-forth
        expect(lesson.cards[0].lines, lesson.id).toBeUndefined();
      });

      it('should ask 2 to 6 questions (the moment, the checks, the quizzes between cards), each with a valid answer and a why', () => {
        // Owner 2026-11-16: up to six, and the quizzes may sit between the cards. Lesson 7 may ask
        // eight (owner 2026-11-22: the wallet lesson's two persona questions and its phrase quizzes)
        const questions = [
          lesson.moment,
          ...lesson.checks,
          ...lesson.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
        ];
        expect(questions.length).toBeGreaterThanOrEqual(2);
        expect(questions.length).toBeLessThanOrEqual(QUESTION_CAP_EXCEPTIONS[lesson.id] ?? 6);
        expect(lesson.checks.length).toBeLessThanOrEqual(3);
        for (const q of questions) {
          expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
          // Drag and drop, Match boxes, Pick and Draw a line grade the whole board (checked in their own rules)
          if (['order', 'match', 'pick', 'draw'].includes(q.format ?? '')) continue;
          expect(q.correct, q.question).toBeGreaterThanOrEqual(0);
          expect(q.correct, q.question).toBeLessThan(q.options.length);
          expect(new Set(q.options).size, q.question).toBe(q.options.length);
        }
      });

      it('should have every card presented by a guide or a real photo, worried only for a warning', () => {
        for (const card of lesson.cards) {
          // A photo stands alone (owner 2026-11-08), as does a cold open's drawing (Lesson 3's
          // flash crash, 2026-11-12) and a quiz card (its question has its guide); every other
          // card has its guide
          if (!card.presenter) {
            expect(
              card.photo ?? (card.beats && card.art) ?? card.quiz ?? (card.preview && card.art),
              card.title
            ).toBeDefined();
            continue;
          }
          expect(['tick', 'tock'], card.title).toContain(card.presenter.who);
          // Worried only for a real warning (owner 2026-10-24): a short's open-ended loss,
          // liquidation, a rug pull or a scam, never sharing a key
          if (card.presenter.mood === 'worried') {
            // In its text or its guide's line (The catch: Berwyn's line, after the math, 2026-11-17)
            const said = [card.text ?? '', ...(card.lines ?? []).map((l) => l.text)].join(' ');
            expect(said, card.title).toMatch(/liquidation|scam|rug pull|stop|share|warning/i);
          }
        }
        for (const q of [lesson.moment, ...lesson.checks]) {
          if (q.presenter?.mood === 'worried') {
            expect(q.question, 'a worried guide warns').toMatch(/recovery phrase|share|support/i);
          }
        }
      });

      it('should work every sum in numbered steps, one operation each, by a guide (owner 2026-11-17)', () => {
        for (const card of lesson.cards) {
          if (!card.math) continue;
          const { who, steps, answer } = card.math;
          expect(['tick', 'tock'], card.title).toContain(who);
          expect(steps.length, card.title).toBeGreaterThanOrEqual(2);
          expect(steps.length, card.title).toBeLessThanOrEqual(6);
          for (const step of steps) {
            // A short label, then one operation and its result
            expect(step.label.length, step.label).toBeLessThanOrEqual(24);
            expect(step.sum, step.label).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
          }
          expect(answer.trim(), card.title).not.toBe('');
          // A worked sum sits on a teaching card, never a quiz
          expect(card.quiz, card.title).toBeUndefined();
        }
      });

      it('should tell an analogy by one guide, on a card without the guides’ chit-chat (owner 2026-11-17)', () => {
        for (const card of lesson.cards) {
          if (!card.analogy) continue;
          expect(['tick', 'tock'], card.title).toContain(card.analogy.who);
          expect(card.lines, card.title).toBeUndefined();
          expect(card.analogy.text, card.title).toMatch(/^Think of it as /);
        }
      });

      it('should have one "Try it": a tour on the real screen, or a piece inside the sheet', () => {
        // A Try it screen always has its intro line
        if (lesson.tour || lesson.tryWidget)
          expect(lesson.tryIntro?.trim(), lesson.id).toBeTruthy();
        // Lessons 4 to 6 have no Try it screen (owner 2026-11-18); Lesson 6 offers its practice buy on a card
        if (
          lesson.id === 'lesson-04' ||
          lesson.id === 'lesson-coins' ||
          lesson.id === 'lesson-stablecoins' ||
          lesson.id === 'lesson-wallets' ||
          lesson.id === 'lesson-fees' ||
          lesson.id === 'lesson-dapps' ||
          lesson.id === 'lesson-first-buy' ||
          lesson.id === 'lesson-pairs' ||
          lesson.id === 'lesson-orders' ||
          lesson.id === 'lesson-slippage' ||
          lesson.id === 'lesson-hype-trap' ||
          lesson.id === 'lesson-too-many-coins' ||
          lesson.id === 'lesson-position-size' ||
          lesson.id === 'lesson-bigger-picture' ||
          lesson.id === 'lesson-quiet-hours' ||
          lesson.id === 'lesson-chain-reaction' ||
          lesson.id === 'lesson-stop-orders' ||
          lesson.id === 'lesson-order-plan' ||
          lesson.id === 'lesson-total-exposure' ||
          lesson.id === 'lesson-volatility-sizing' ||
          lesson.id === 'lesson-spread-risk' ||
          lesson.id === 'lesson-trading-speeds' ||
          lesson.id === 'lesson-style-fit' ||
          lesson.id === 'lesson-trade-plan' ||
          lesson.id === 'lesson-chart-ideas' ||
          lesson.id === 'lesson-read-candle' ||
          lesson.id === 'lesson-swings-trends' ||
          lesson.id === 'lesson-read-chart' ||
          lesson.id === 'lesson-doji-pause' ||
          lesson.id === 'lesson-hammer-star' ||
          lesson.id === 'lesson-engulfing' ||
          lesson.id === 'lesson-volume-check' ||
          lesson.id === 'lesson-floors-ceilings' ||
          lesson.id === 'lesson-level-bands' ||
          lesson.id === 'lesson-breakouts' ||
          lesson.id === 'lesson-level-plan' ||
          lesson.id === 'lesson-dip-bounce' ||
          lesson.id === 'lesson-market-cycle' ||
          lesson.id === 'lesson-lean' ||
          lesson.id === 'lesson-three-charts' ||
          lesson.id === 'lesson-turn-shapes' ||
          lesson.id === 'lesson-pause-shapes' ||
          lesson.id === 'lesson-triangles' ||
          lesson.id === 'lesson-pattern-fails' ||
          lesson.id === 'lesson-indicators' ||
          lesson.id === 'lesson-early-late' ||
          lesson.id === 'lesson-price-volume' ||
          lesson.id === 'lesson-fib-retracement' ||
          lesson.id === 'lesson-fib-lineup' ||
          lesson.id === 'lesson-fib-targets' ||
          lesson.id === 'lesson-momentum-rsi' ||
          lesson.id === 'lesson-macd' ||
          lesson.id === 'lesson-speed-together' ||
          lesson.id === 'lesson-bollinger-bands' ||
          lesson.id === 'lesson-squeeze' ||
          lesson.id === 'lesson-atr' ||
          lesson.id === 'lesson-entry-styles' ||
          lesson.id === 'lesson-early-or-proof' ||
          lesson.id === 'lesson-style-to-order' ||
          lesson.id === 'lesson-entry-traps' ||
          lesson.id === 'lesson-stop-room' ||
          lesson.id === 'lesson-exit-plan' ||
          lesson.id === 'lesson-trailing-stop' ||
          lesson.id === 'lesson-divergence' ||
          lesson.id === 'lesson-divergence-places' ||
          lesson.id === 'lesson-confluence' ||
          lesson.id === 'lesson-read-setup' ||
          lesson.id === 'lesson-behind-the-price' ||
          lesson.id === 'lesson-supply-rules' ||
          lesson.id === 'lesson-token-unlocks' ||
          lesson.id === 'lesson-real-use' ||
          lesson.id === 'lesson-public-ledger' ||
          lesson.id === 'lesson-holder-costs' ||
          lesson.id === 'lesson-coin-profit' ||
          lesson.id === 'lesson-why-journal' ||
          lesson.id === 'lesson-what-to-write' ||
          lesson.id === 'lesson-your-numbers' ||
          lesson.id === 'lesson-pattern-or-luck' ||
          lesson.id === 'lesson-rule-sheet' ||
          lesson.id === 'lesson-backtest' ||
          lesson.id === 'lesson-hold-up' ||
          lesson.id === 'lesson-forward-test' ||
          lesson.id === 'lesson-after-a-loss' ||
          lesson.id === 'lesson-too-sure-too-busy' ||
          lesson.id === 'lesson-stories-we-tell' ||
          lesson.id === 'lesson-steady-hands' ||
          lesson.id === 'lesson-practice-vs-real' ||
          lesson.id === 'lesson-ready-check' ||
          lesson.id === 'lesson-money-rules' ||
          lesson.id === 'lesson-platform-check' ||
          lesson.id === 'lesson-plan-page' ||
          lesson.id === 'lesson-bad-day' ||
          lesson.id === 'lesson-first-run'
        ) {
          expect([lesson.tour, lesson.tryWidget, lesson.tryIntro]).toEqual([
            undefined,
            undefined,
            undefined,
          ]);
          return;
        }
        expect(!!lesson.tour !== !!lesson.tryWidget).toBe(true);
        if (lesson.tour) expect(isTourId(lesson.tour)).toBe(true);
        if (lesson.tryWidget) expect(isWidgetId(lesson.tryWidget)).toBe(true);
      });

      it('should lead to a real next lesson, and say no hype', () => {
        if (lesson.next) {
          expect(isLessonId(lesson.next)).toBe(true);
          expect(lesson.next).not.toBe(lesson.id);
        }
        // A worked sum's real result may pass 100% (Lesson 1's long: 166%, owner 2026-11-17): the
        // percent rule reads everything else, the other words the math too
        const cards = lesson.cards.map((card) => ({ ...card, math: undefined }));
        const all = JSON.stringify({ ...lesson, cards });
        for (const h of HYPE) expect(all, String(h)).not.toMatch(h);
        const sums = JSON.stringify(lesson.cards.map((c) => c.math ?? null));
        for (const h of HYPE.filter((x) => !x.source.includes('%'))) {
          expect(sums, String(h)).not.toMatch(h);
        }
      });

      it('should mark at most two terms a card, and end on two or three things the learner can do', () => {
        // Its text and its guides' lines together (both open the peek since 2026-11-17)
        for (const card of lesson.cards) {
          expect(cardTermIds(card).length, card.title).toBeLessThanOrEqual(2);
        }
        // A lesson with a recap sums up there (its can-do list may be empty)
        if (!lesson.recap) {
          expect(lesson.canDo.length).toBeGreaterThanOrEqual(2);
          expect(lesson.canDo.length).toBeLessThanOrEqual(3);
        }
        expect(lesson.access).toBe(FREE);
      });

      it('should give every chart a sane window: markers and the freeze day inside it', () => {
        const scenes = [
          ...lesson.cards.flatMap((c) => (c.chart ? [c.chart] : [])),
          ...[
            lesson.moment,
            ...lesson.checks,
            ...lesson.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
          ].flatMap((q) => (q.chart ? [q.chart] : [])),
        ];
        // A scene with a chart beside it (Lesson 18) holds both to the same rules
        for (const scene of scenes.flatMap((s) => (s.beside ? [s, s.beside] : [s]))) {
          const end = daySeconds(scene.end);
          const start = end - (scene.bars - 1) * 86_400;
          expect(scene.bars, scene.label).toBeGreaterThan(0);
          expect(scene.bars, scene.label).toBeLessThanOrEqual(1000);
          for (const m of scene.markers) {
            expect(daySeconds(m.date), m.text).toBeGreaterThanOrEqual(start);
            expect(daySeconds(m.date), m.text).toBeLessThanOrEqual(end);
          }
          if (scene.freezeAt) {
            expect(daySeconds(scene.freezeAt)).toBeGreaterThanOrEqual(start);
            expect(daySeconds(scene.freezeAt)).toBeLessThan(end);
          }
        }
      });

      it('should walk cards → moment → (cards) → try → questions → summary → close', () => {
        const kinds = lessonScreens(lesson).map((s) => s.kind);
        const split = (lesson.momentAfter ?? lesson.cards.length - 1) + 1;
        expect(kinds).toEqual([
          ...lesson.cards.slice(0, split).map(() => 'card'),
          'moment',
          ...lesson.cards.slice(split).map(() => 'card'),
          ...(lesson.tour || lesson.tryWidget ? ['try'] : []),
          ...lesson.checks.map(() => 'check'),
          'summary',
          'close',
        ]);
      });
    });
  }

  it('should number the lessons in order, keeping the stored ids (owner 2026-11-08)', () => {
    expect(LESSONS.map((l) => [l.id, l.number, l.title])).toEqual([
      ['lesson-01', 1, 'Up, down and your first trade'],
      ['lesson-ownership', 2, 'Money nobody controls'],
      ['lesson-02', 3, 'News, swings and traps'],
      ['lesson-04', 4, 'Trader or investor? Find your style'],
      ['lesson-coins', 5, 'Coins and tokens: who has their own road'],
      ['lesson-stablecoins', 6, 'Stablecoins: the coins that try to sit still'],
      ['lesson-wallets', 7, 'Your wallet, your keys: who holds them?'],
      ['lesson-fees', 8, 'Why sending crypto costs a fee'],
      ['lesson-dapps', 9, 'Trading without a middleman: DApps and pools'],
      ['lesson-first-buy', 10, 'Your first buy, from cash to coin'],
      ['lesson-pairs', 11, 'BTC/USDT: what the slash tells you'],
      ['lesson-order-book', 12, 'Two queues and a price'],
      ['lesson-orders', 13, 'Now, or at your price?'],
      ['lesson-slippage', 14, 'The price you saw, the price you got'],
      ['lesson-hype-trap', 15, 'The coin everyone is talking about'],
      ['lesson-too-many-coins', 16, 'Ten coins, no plan'],
      ['lesson-position-size', 17, 'How much to put in'],
      ['lesson-bigger-picture', 18, 'One chart is not the whole story'],
      ['lesson-quiet-hours', 19, 'When the crowd goes home'],
      ['lesson-chain-reaction', 20, 'When selling feeds selling'],
      ['lesson-stop-orders', 21, 'A trigger, not a price'],
      ['lesson-order-plan', 22, 'In, out with a gain, out with a loss'],
      ['lesson-total-exposure', 23, 'Several trades, one account'],
      ['lesson-volatility-sizing', 24, 'Wild coins, smaller bets'],
      ['lesson-spread-risk', 25, 'Many bets, one storm'],
      ['lesson-trading-speeds', 26, 'Four speeds of trading'],
      ['lesson-style-fit', 27, 'Which speed fits your life?'],
      ['lesson-trade-plan', 28, 'Plan the trade, then trade the plan'],
      ['lesson-chart-ideas', 29, 'What a chart can and cannot tell you'],
      ['lesson-read-candle', 30, 'Reading one candle'],
      ['lesson-swings-trends', 31, 'Highs, lows and which way it is going'],
      ['lesson-read-chart', 32, 'Read first, then act'],
      ['lesson-doji-pause', 33, 'When a candle stands still'],
      ['lesson-hammer-star', 34, 'Long tails at a turn'],
      ['lesson-engulfing', 35, 'Two candles, one story'],
      ['lesson-volume-check', 36, 'Did the crowd show up?'],
      ['lesson-floors-ceilings', 37, 'Where price keeps turning back'],
      ['lesson-level-bands', 38, 'A level is a band, not a line'],
      ['lesson-breakouts', 39, 'Through the level, or back again?'],
      ['lesson-level-plan', 40, 'A plan built on a level'],
      ['lesson-dip-bounce', 41, 'Dips in a climb, bounces in a fall'],
      ['lesson-market-cycle', 42, 'Four seasons of a market'],
      ['lesson-lean', 43, 'Which way do you lean?'],
      ['lesson-three-charts', 44, 'Three charts, one read'],
      ['lesson-turn-shapes', 45, 'Tops, bottoms and shoulders'],
      ['lesson-pause-shapes', 46, 'Boxes and wedges: a pause in the move'],
      ['lesson-triangles', 47, 'Squeezed between two lines'],
      ['lesson-pattern-fails', 48, 'When a shape does not play out'],
      ['lesson-indicators', 49, 'Lines worked out from the chart'],
      ['lesson-early-late', 50, 'Early, late or noisy'],
      ['lesson-price-volume', 51, 'Price and the crowd, together'],
      ['lesson-fib-retracement', 52, 'How deep was the dip?'],
      ['lesson-fib-lineup', 53, 'When a level lines up'],
      ['lesson-fib-targets', 54, 'Aiming past the old high'],
      ['lesson-momentum-rsi', 55, 'How hard is price pushing?'],
      ['lesson-macd', 56, 'Two averages and the gap between them'],
      ['lesson-speed-together', 57, 'Speed lines in a plan'],
      ['lesson-bollinger-bands', 58, 'Two lines round the average'],
      ['lesson-squeeze', 59, 'After the calm'],
      ['lesson-atr', 60, 'How far a day usually travels'],
      ['lesson-entry-styles', 61, 'Four ways to get in'],
      ['lesson-early-or-proof', 62, 'Go early, or wait for proof'],
      ['lesson-style-to-order', 63, 'From a way to an order'],
      ['lesson-entry-traps', 64, 'Traps before you buy'],
      ['lesson-stop-room', 65, 'Room behind the stop'],
      ['lesson-exit-plan', 66, 'Four ways out'],
      ['lesson-trailing-stop', 67, 'Moving the stop up'],
      ['lesson-divergence', 68, 'When price and the line disagree'],
      ['lesson-divergence-places', 69, 'Where a disagreement happens'],
      ['lesson-confluence', 70, 'Stacking clues'],
      ['lesson-read-setup', 71, 'Reading a whole chart'],
      ['lesson-behind-the-price', 72, 'What sits behind a price'],
      ['lesson-supply-rules', 73, 'How many coins exist'],
      ['lesson-token-unlocks', 74, 'Locked coins and the day they open'],
      ['lesson-real-use', 75, 'Is anyone using it?'],
      ['lesson-public-ledger', 76, 'What anyone can look up'],
      ['lesson-holder-costs', 77, 'What holders paid'],
      ['lesson-coin-profit', 78, 'Coins, profit and value locked'],
      ['lesson-why-journal', 79, 'What memory forgets'],
      ['lesson-what-to-write', 80, 'What to write down'],
      ['lesson-your-numbers', 81, 'Your numbers'],
      ['lesson-pattern-or-luck', 82, 'Pattern or luck?'],
      ['lesson-rule-sheet', 83, 'Rules you can count'],
      ['lesson-backtest', 84, 'Test it on the past'],
      ['lesson-hold-up', 85, 'Will it hold up?'],
      ['lesson-forward-test', 86, 'Paper first, rules fixed'],
      ['lesson-after-a-loss', 87, 'After a loss'],
      ['lesson-too-sure-too-busy', 88, 'Too sure, too busy'],
      ['lesson-stories-we-tell', 89, 'Stories we tell ourselves'],
      ['lesson-steady-hands', 90, 'Staying steady'],
      ['lesson-practice-vs-real', 91, 'Practice money, real money'],
      ['lesson-ready-check', 92, 'A fair check of your practice log'],
      ['lesson-money-rules', 93, 'Money rules, written first'],
      ['lesson-platform-check', 94, 'Check the place before the trade'],
      ['lesson-plan-page', 95, 'One page, eight lines'],
      ['lesson-bad-day', 96, 'Rules for a bad day'],
      ['lesson-first-run', 97, 'Your first run of trades'],
    ]);
  });

  it('should teach Lesson 1’s trading basics in the approved order, and lead to Lesson 2 (owner 2026-11-16)', () => {
    const l = getLesson('lesson-01');
    expect(l.tour).toBe('buy-first-coin');
    expect(l.tryWidget).toBeUndefined();
    expect(l.next).toBe('lesson-ownership');
    expect(l.cards.map((c) => c.title)).toEqual([
      'Two pizzas',
      'Meet your guides',
      'Up or down, you can win',
      'Buy and Sell',
      'Quick check',
      'Quick check',
      'Going long',
      'A real long',
      'The result',
      'Close it to keep it',
      'Going short',
      'Quick check',
      'A real short',
      'The catch',
      'Quick check',
      'The market never sleeps',
      'Smaller coins swing harder',
      'Big swings, big risks',
    ]);
    // 22 screens with the close's streak (the benchmark's Lesson 1: about 23)
    expect(lessonScreens(l)).toHaveLength(22);
    // The short is checked right after it is taught
    const short = l.cards[l.cards.findIndex((c) => c.title === 'Going short') + 1].quiz!;
    expect(short.options[short.correct]).toBe('Sell, which opens a short');
    // Your call follows the long-short-or-stay-out quiz
    expect(lessonScreens(l)[l.momentAfter! + 1]).toEqual({ kind: 'moment' });
    expect(l.cards[l.momentAfter!].quiz?.options[l.cards[l.momentAfter!].quiz!.correct]).toBe(
      'Stay out for now'
    );
  });

  it('should work out Lesson 1’s long and short in numbered steps, from the cards’ own prices', () => {
    const l = getLesson('lesson-01');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // The result (owner 2026-11-17): rewritten around the math, the hindsight line dropped
    const result = card('The result');
    expect(result.lines).toBeUndefined();
    expect(JSON.stringify(result)).not.toMatch(/hindsight/i);
    // A spot buy, so Bybit's spot closes (fact check 2026-11-17): 27,499.97 → 73,079.40
    const long = card('A real long');
    expect(result.text).toMatch(/\$27,500.*\$73,079/);
    expect(long.text).toMatch(/spot market.*\$27,500.*\$73,079/);
    expect(long.chart?.category).toBe('spot');
    expect(long.chart?.markers.map((m) => m.text)).toEqual(['Buy $27,500', 'Sell $73,079']);
    expect(result.math?.steps.map((x) => x.sum)).toEqual([
      '73,079 − 27,500 = 45,579',
      '45,579 ÷ 27,500 = 1.657',
      '1.657 × 100 = 165.7%',
      '$1,000 × 1.657 = $1,657',
      '$1,000 + $1,657 = $2,657',
      '$2,657 × 0.998 ≈ $2,652',
    ]);
    expect(result.math?.answer).toMatch(/about 166%.*\$2,652.*\$1,652 profit/);
    // Every other scene stays on the perpetual
    const scenes = l.cards.flatMap((c) => [c.chart, c.quiz?.chart]).filter((x) => x !== undefined);
    expect(scenes.filter((x) => x !== long.chart).every((x) => x.category === undefined)).toBe(
      true
    );
    // The catch: the short's numbers match the chart's markers and the card before it
    const short = card('A real short');
    expect(short.text).toMatch(/\$64,894.*0\.01 BTC.*\$18,965/);
    const caught = card('The catch');
    expect(caught.math?.steps.map((x) => x.sum)).toEqual([
      '0.01 × 64,894 = $648.94',
      '0.01 × 18,965 = $189.65',
      '$648.94 − $189.65 = $459.29',
      '459.29 ÷ 648.94 = 0.708',
      '0.708 × 100 = 70.8%',
    ]);
    expect(caught.lines?.[0].text).toMatch(/^Now the catch/);
    // One phrase for closing a position, as the practice reviews say it (fact check 2026-11-17)
    expect(card('Close it to keep it').text).toContain(
      'In our app that’s the ✕ (Close) at the end of your position row.'
    );
    // Fact check 2026-11-17: liquidation comes before the margin runs out, and the margin is lost
    expect(caught.lines?.[0].text).toContain(
      'the exchange closes a losing short before your margin runs out. That is liquidation, and the margin is lost.'
    );
    // Going short: the borrowing analogy, by one guide, in place of the guides' exchange
    const short2 = card('Going short');
    expect(short2.analogy?.text).toMatch(/borrow.*give it back.*keep \$20/);
    // Fact check 2026-11-17: where the analogy stops matching names the margin and the funding fee
    expect(short2.analogy?.text).toMatch(
      /Here nothing is borrowed\. You hold a perpetual, a deal that follows the price\. You put down a deposit, called margin\. While it is open, you pay or get a small funding fee\.$/
    );
    expect(cardWords(short2)).toBeLessThanOrEqual(80);
    expect(short2.practice?.tour).toBe('practice-short');
  });

  it('should add the math wherever the lessons work out a gain, a loss or a percent', () => {
    const titles = LESSONS.flatMap((l) => l.cards.filter((c) => c.math).map((c) => c.title));
    expect(titles).toEqual([
      'The result',
      'The catch',
      'Smaller coins swing harder',
      'Big swings, both ways',
      'Up, then down',
      'A trader’s day',
      'An investor’s year',
      'Two assets, one week',
      'Park your profit',
      'Is it worth it?',
      'Scoop a token, move the price',
      'Read the last screen',
      'How much is that?',
      'Two trades, two fees',
      'The spread',
      'Walking the book',
      'Math: there and back',
      'Math: on an order book',
      'Math: the least you accept',
      'What a late buyer loses',
      'Fees follow the money, not the count',
      'Same move, two sizes',
      'A bad run',
      'One percent of $1,000',
      'Size from your risk',
      'Fees come on top',
      'Which fell more?',
      'Math: a day’s range',
      'Math: ten round trips',
      'Math: how far can it fall?',
      'Math: same fall, two sizes',
      'Math: where a 5% stop sits',
      'Math: a real-exchange case',
      'Math: 2 to 1',
      'Math: breaking even',
      'Math: total at risk',
      'Math: is the liquidation past the stop?',
      'Math: the two sizes',
      'Math: a bad day for the mix',
      'Perpetuals: cheaper, not free',
      'Math: the same goal on two account sizes',
      'Math: expected, then a surprise',
      'Math: how far did it climb',
      'Trends end too',
      'Math: body and wicks',
      'Math: the wick as a share',
      'Math: is each step higher?',
      'Math: stop, distance, size',
      'Math: is the tail long enough?',
      'Math: how much bigger',
      'Math: a wide stop, a small size',
      'Math: how many times its usual',
      'Math: how much room',
      'Math: how wide is the band',
      'Math: how far, and back',
      'Math: floor against middle',
      'Math: how much it gave back',
      'Math: how much of the fall came back',
      'Math: how far it climbed',
      'Math: how far under',
      'Case 1: what came next',
      'Case 2: a 23% bounce',
      'Case 2: what came next',
      'Case 3: what came next',
      'Math: the SOL target',
      'Where the stop goes',
      'A nearer stop',
      'The way out, and a measure',
      'The way out, and a target',
      'Math: how far was the wrong price?',
      'Math: one day’s line',
      'Math: one day’s pull',
      'Math: five days of the running total',
      'Math: VWAP against a plain average',
      'Math: the ladder',
      'Math: where to put the stop',
      'Math: the plan at a line-up',
      'Math: three targets',
      'Math: one exit or two',
      'Math: two days, one coin',
      'Math: 14 days of Bitcoin',
      'Math: fast minus slow',
      'Math: the 12 May gap',
      'Math: the size does not change',
      'Math: one usual gap',
      'Math: the lines on 15 August',
      'Math: how big was the first big day?',
      'Math: one day moves the line',
      'Math: stop, distance, size',
      'Math: a closer stop',
      'Math: how many coins',
      'Math: the price of waiting',
      'Math: two pieces, one average',
      'Math: chase and wait in February',
      'Math: a small clock’s close stop',
      'Math: room and coins',
      'Math: three exits, one trade',
      'Math: gain and give-back',
      'Math: the cost of the entry stop',
      'Math: how far apart',
      'Math: how big was the pause?',
      'Math: do the two clues overlap',
      'Math: the stop, the reward, the ratio',
      'Math: SunCoin, out and not out',
      'Math: a schedule',
      'Math: big or small?',
      'Math: two starts, one fall',
      'Math: six real blocks',
      'Math: one group, many addresses',
      'Math: share on exchanges',
      'Math: three piles',
      'Math: market cap and realized cap',
      'Math: three coins',
      'Math: same coins, fewer dollars',
      'Math: what she forgot',
      'Math: win rate and sizes',
      'Math: three trades in R',
      'Math: expectancy',
      'Math: the range',
      'Math: the fall',
      'Math: the trade in R',
      'Math: profit factor',
      'Math: fees in R',
      'Reading a batch',
      'Math: a bet that feels bad',
      'Math: doubling after each loss',
      'Math: three wins by luck',
      'Math: a busy week’s fees',
      'Math: counting one group',
      'Math: luck makes a list',
      'Math: down since she bought',
      'Math: a day’s line',
      'Math: paper or real, the same sum',
      'Math: under half wins, still pays',
      'Math: the worst fall, real',
      'Math: one rule, two sizes',
      'Math: a flat cost hurts small',
      'Money out, decided early',
      'Math: what a micro-test costs',
      'Math: fill the size line',
      'Math: size from a far stop',
      'Math: a batch’s score',
    ]);
  });

  it('should keep Lesson 3’s math only where it teaches the card’s percent (owner review 2026-11-17)', () => {
    const l = getLesson('lesson-02');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // Kept: the text never gives the percent; the sum gives "a third", the sizing rule's number
    const swings = card('Big swings, both ways');
    expect(swings.text).not.toMatch(/\d+%/);
    expect(swings.text).toMatch(/drop by a third/);
    expect(swings.math?.answer).toMatch(/33%.*a third/);
    // Kept: the text says "more than half"; the sum proves it from the two closes
    const peak = card('Up, then down');
    expect(peak.text).toMatch(/more than half/);
    expect(peak.math?.steps.at(-1)?.sum).toBe('0.532 × 100 = 53.2%');
    // Removed: the text already states the 23%, and the card is about one company shaking the market
    const shock = card('A market shock');
    expect(shock.math).toBeUndefined();
    expect(shock.text).toMatch(/down about 23%/);
  });

  it('should give the cards a picture that tells them where one helps (owner 2026-11-17)', () => {
    const art = (id: 'lesson-01' | 'lesson-ownership' | 'lesson-02') =>
      Object.fromEntries(getLesson(id).cards.flatMap((c) => (c.art ? [[c.title, c.art]] : [])));
    expect(art('lesson-01')).toEqual({
      'Up or down, you can win': 'threePaths',
      'Buy and Sell': 'buySell',
      'Close it to keep it': 'closeToKeep',
      'Going short': 'shortGame',
      'The market never sleeps': 'alwaysOpen',
    });
    expect(art('lesson-ownership')).toEqual({
      'A headline in the first block': 'bitcoin',
      'What you will learn': 'peekOwnership',
      'One record, many copies': 'ledger',
      'Sealed by hard work': 'sealBroken',
      'The hash links the chain': 'hashChain',
    });
    // Lesson 3 keeps its pictures as they were
    expect(art('lesson-02')).toEqual({
      'One Bitcoin for $8,200': 'flashCrash',
      'What you will learn': 'peekSwings',
      'Thousands of deals, one candle': 'candleAnatomy',
      'Wicks: the highest and lowest': 'candleAnatomy',
      'Thin or deep': 'deepThin',
      'The $8,200 moment': 'staircase',
      'Check before you trust': 'checkCoin',
    });
    // Going short's picture matches its analogy's numbers
    const short = getLesson('lesson-01').cards.find((c) => c.title === 'Going short')!;
    expect(short.analogy?.text).toMatch(/\$60.*\$40.*keep \$20/);
  });

  it('should offer the exit, speed and journal practices on their cards (2026-12-23)', () => {
    const offers = (id: Parameters<typeof getLesson>[0]) =>
      getLesson(id).cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []));
    expect(offers('lesson-stop-orders')).toEqual([['Where to find it here', 'practice-stop']]);
    expect(offers('lesson-order-plan')).toEqual([
      ['Our exits attach to the buy', 'practice-exits'],
    ]);
    expect(offers('lesson-style-fit')).toEqual([
      ['Test a speed with practice money', 'practice-buy'],
    ]);
    expect(offers('lesson-trade-plan')).toEqual([
      ['The Journal tab holds your plan', 'practice-journal'],
    ]);
  });

  it('should offer a practice trade from the Buy, long and short cards', () => {
    const l = getLesson('lesson-01');
    const practice = Object.fromEntries(
      l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))
    );
    expect(practice).toEqual({
      'Buy and Sell': 'practice-buy',
      'Going long': 'practice-long',
      'Going short': 'practice-short',
    });
  });

  it('should make Lesson 1’s buy-or-sell quizzes follow a stated plan, never a guess', () => {
    const [first, second] = getLesson('lesson-01').cards.flatMap((c) =>
      c.quiz?.format === 'buy-sell' ? [c.quiz] : []
    );
    expect(first.plan).toMatch(/buy if a day closes above \$31,000.*closed at \$33,093/);
    expect(first.options[first.correct]).toBe('Buy');
    expect(first.chart?.planLine?.price).toBe(31_000);
    expect(second.plan).toMatch(/sell if a day closes below \$58,000.*closed at \$53,988/);
    expect(second.options[second.correct]).toBe('Sell');
    expect(second.chart?.planLine?.price).toBe(58_000);
    // The reveal is honest: it recovered, but not to the price paid
    expect(second.explain).toMatch(/about \$64,000.*still below the \$67,500/);
  });

  it('should teach Lesson 2’s why and how of Bitcoin in the approved order (owner 2026-11-16)', () => {
    const l = getLesson('lesson-ownership');
    expect(l.tryWidget).toBe('block-chain');
    expect(l.next).toBe('lesson-02');
    expect(l.cards.map((c) => c.title)).toEqual([
      'A headline in the first block',
      'What you will learn',
      'From the price to the thing',
      '2008: trust broke',
      'A paper, then a block',
      'One record, many copies',
      'Sending bitcoin',
      'Two checks, then a block',
      'Sealed by hard work',
      'The hash links the chain',
      'Quick check',
      'No one in charge',
      'Quick check',
      'No borders',
      'Money that runs code',
      'NFTs, briefly',
      'Quick check',
    ]);
    // 21 screens (the sneak peek is card 2, owner 2026-11-22): the moment follows the shared ledger card, so the first answer comes early
    expect(lessonScreens(l)).toHaveLength(21);
    expect(l.cards[l.momentAfter!].title).toBe('One record, many copies');
    expect(lessonScreens(l)[l.momentAfter! + 1]).toEqual({ kind: 'moment' });
    // The cold open: the genesis block's headline, and the lesson's own length
    expect(l.cards[0].beats?.[0].text).toBe('3 January 2009 · The first block');
    // The cold open no longer announces what you will learn: the sneak peek next does (2026-11-22)
    expect(JSON.stringify(l.cards[0].beats)).not.toMatch(/In the next \d+ minutes/);
    // The quizzes: a payment's journey in order, then two Match boxes
    const quizzes = l.cards.flatMap((c) => (c.quiz ? [c.quiz] : []));
    expect(quizzes.map((q) => q.format)).toEqual(['order', 'match', 'match']);
    expect(quizzes[0].steps?.[0]).toBe('You sign the payment');
    // What the features quiz tests is taught first (fact check 2026-11-16)
    const charge = l.cards.find((c) => c.title === 'No one in charge')!;
    expect(charge.text).toMatch(/never be more than 21 million/);
    expect(charge.text).toMatch(/anyone can read the whole ledger/);
    // The summary: plain points, no staged birth story (owner 2026-11-17); the actual why first
    // (fact check 2026-11-17); no article links since 2026-11-18
    expect(l.recap?.title).toBe('Why Bitcoin exists');
    expect(l.recap?.points.map((p) => p.text)).toEqual([
      'Bitcoin was made so people can pay each other online without trusting a bank in the middle.',
      'Bitcoin keeps one ledger, copied on thousands of computers.',
      'Nodes check every payment, and blocks are linked by their hash.',
      'No one is in charge: the network agrees.',
    ]);
    expect(Object.keys(l.recap ?? {})).toEqual(['title', 'points']);
  });

  it('should tease each next lesson on its close', () => {
    // A concrete 2008: Lehman Brothers, on Lesson 2's own card
    expect(
      getLesson('lesson-ownership').cards.find((c) => c.title === '2008: trust broke')?.text
    ).toMatch(/Lehman Brothers, a bank founded in 1850/);
    expect(getLesson('lesson-01').teaser).toMatch(/^Next: where Bitcoin came from/);
    expect(getLesson('lesson-ownership').teaser).toMatch(/^Next: why prices swing/);
    expect(getLesson('lesson-02').teaser).toBeUndefined();
  });

  it('should name the ledger, nodes, mining, the blockchain and decentralized in Lesson 2', () => {
    const l2 = getLesson('lesson-ownership');
    const terms = l2.cards.flatMap((c) => termIds(c.text ?? ''));
    for (const id of ['ledger', 'node', 'mining', 'blockchain', 'decentralized']) {
      expect(terms, id).toContain(id);
    }
    // Liquidity is defined where Lesson 3 uses it (2026-12-23)
    const deep = getLesson('lesson-02').cards.find((c) => c.title === 'Thin or deep')!;
    expect(deep.text).toMatch(/^How easily you can buy or sell without moving the price/);
    expect(termIds(deep.text ?? '')).toContain('liquidity');
    // Proof of work, not "impossible to fake" (fact check 2026-11-16)
    const sealed = l2.cards.find((c) => c.title === 'Sealed by hard work')!;
    expect(sealed.text).toMatch(/redo that work/);
  });

  it('should give every Choose buy or sell question Buy and Sell, a plan and a chart to reveal (owner 2026-11-16)', () => {
    // The plan decides the answer, never a guess: the plan is stated, and the chart freezes until
    // the answer, then shows what came next
    for (const l of LESSONS) {
      const questions = [
        l.moment,
        ...l.checks,
        ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
      ];
      for (const q of questions.filter((x) => x.format === 'buy-sell')) {
        expect(q.options, `${l.id}: ${q.question}`).toEqual(['Buy', 'Sell']);
        expect(q.plan?.trim(), `${l.id}: ${q.question}`).toBeTruthy();
        expect(q.chart?.freezeAt, `${l.id}: ${q.question}`).toBeTruthy();
        expect([0, 1]).toContain(q.correct);
      }
    }
  });

  it('should give every Drag and drop or Match boxes question 3+ items, no options and correct 0 (owner 2026-11-16)', () => {
    for (const l of LESSONS) {
      const questions = [
        l.moment,
        ...l.checks,
        ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
      ];
      for (const q of questions.filter((x) => x.format === 'order' || x.format === 'match')) {
        const items = q.format === 'order' ? q.steps : q.pairs?.map((p) => p.term);
        expect(items?.length ?? 0, `${l.id}: ${q.question}`).toBeGreaterThanOrEqual(3);
        expect(new Set(items).size, `${l.id}: ${q.question}`).toBe(items?.length);
        expect([q.options, q.correct], `${l.id}: ${q.question}`).toEqual([[], 0]);
      }
    }
  });

  it('should give every Pick question 4+ tiles with 2+ right ones, no options and correct 0 (owner 2026-11-18)', () => {
    for (const l of LESSONS) {
      const questions = [
        l.moment,
        ...l.checks,
        ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
      ];
      for (const q of questions.filter((x) => x.format === 'pick')) {
        const tiles = q.tiles ?? [];
        expect(tiles.length, `${l.id}: ${q.question}`).toBeGreaterThanOrEqual(4);
        expect(
          tiles.filter((t) => t.right).length,
          `${l.id}: ${q.question}`
        ).toBeGreaterThanOrEqual(2);
        expect(
          tiles.filter((t) => !t.right).length,
          `${l.id}: ${q.question}`
        ).toBeGreaterThanOrEqual(1);
        expect(new Set(tiles.map((t) => t.label)).size, `${l.id}: ${q.question}`).toBe(
          tiles.length
        );
        expect([q.options, q.correct], `${l.id}: ${q.question}`).toEqual([[], 0]);
      }
    }
  });

  it('should give every Draw a line question a chart that holds its buy and sell days, a hint and no options (owner 2026-11-18)', () => {
    for (const l of LESSONS) {
      const questions = [
        l.moment,
        ...l.checks,
        ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
      ];
      for (const q of questions.filter((x) => x.format === 'draw')) {
        const where = `${l.id}: ${q.question}`;
        expect(q.draw, where).toBeDefined();
        expect(q.chart, where).toBeDefined();
        expect(q.draw?.hint.trim(), where).toBeTruthy();
        expect([q.options, q.correct], where).toEqual([[], 0]);
        const end = daySeconds(q.chart!.end);
        const start = end - (q.chart!.bars - 1) * 86_400;
        const buy = daySeconds(q.draw!.buy.date);
        const sell = daySeconds(q.draw!.sell.date);
        expect(buy, where).toBeGreaterThanOrEqual(start);
        expect(sell, where).toBeLessThanOrEqual(end);
        expect(sell, where).toBeGreaterThan(buy);
        // The chart gives nothing away: no markers on the days to find
        expect(q.chart!.markers, where).toEqual([]);
      }
    }
  });

  it('should keep Lesson 4’s worked sums true to the dated prices on its cards (fact check 2026-11-18)', () => {
    const l = getLesson('lesson-04');
    const pct = (from: number, to: number) => ((to - from) / from) * 100;
    // A trader's day: 22 Apr 2025, low 87,013.60, high 94,000.00
    expect(pct(87_013.6, 94_000)).toBeCloseTo(8.03, 2);
    // An investor's year: closes 1 Nov 2024 and 1 Nov 2025
    expect(pct(69_495.5, 110_046)).toBeCloseTo(58.35, 2);
    // The traced trade: closes 8 and 22 Apr 2025
    expect(pct(76_286.9, 93_400)).toBeCloseTo(22.43, 2);
    const day = l.cards.find((c) => c.title === 'A trader’s day')!;
    expect(day.math?.steps.map((s) => s.sum)).toEqual([
      '94,000.00 − 87,013.60 = 6,986.40',
      '6,986.40 ÷ 87,013.60 = 0.0803',
      '0.0803 × 100 = 8.03%',
    ]);
    const year = l.cards.find((c) => c.title === 'An investor’s year')!;
    expect(year.math?.steps.map((s) => s.sum)).toEqual([
      '110,046.00 − 69,495.50 = 40,550.50',
      '40,550.50 ÷ 69,495.50 = 0.5835',
      '0.5835 × 100 = 58.35%',
    ]);
    // Each marker's price is the figure its card quotes
    expect(day.chart?.markers.map((m) => m.text)).toEqual(['High $94,000.00', 'Low $87,013.60']);
    expect(year.chart?.markers.map((m) => m.text)).toEqual(['$69,495.50', '$110,046.00']);
  });

  it('should have Lesson 4 teach trading and investing, with Lena and Zoe each on one quiz (owner 2026-11-18)', () => {
    const l = getLesson('lesson-04');
    // The two friends' questions are plain multiple choice (no format of their own)
    expect(l.cards.flatMap((c) => (c.quiz ? [c.quiz.format ?? 'choice'] : []))).toEqual([
      'draw',
      'choice',
      'pick',
      'choice',
      'choice',
      'choice',
    ]);
    const habit = l.cards[l.cards.findIndex((c) => c.title === 'Two ways to study') + 1].quiz!;
    expect(habit.options[habit.correct]).toMatch(/^Studying charts/);
    const friends = l.cards.filter((c) => c.quiz?.art);
    expect(friends.map((c) => c.quiz?.art)).toEqual(['lena', 'zoe']);
    // Pulin speaks for the trader mood, Berwyn for the investor mood
    expect(l.cards.find((c) => c.title === 'What trading is')?.presenter?.who).toBe('tick');
    expect(l.cards.find((c) => c.title === 'What investing is')?.presenter?.who).toBe('tock');
    // Chapter 1's stored ids and this lesson's first step agree with the server's floor (100 since
    // the sneak peek card, 2026-11-22)
    expect(l.stepBase).toBe(140);
  });

  it('should keep a card that is a quiz to its question alone (no text, lines, beats or meeting)', () => {
    for (const l of LESSONS) {
      for (const c of l.cards.filter((x) => x.quiz)) {
        expect([c.text, c.lines, c.beats, c.meet], `${l.id}: ${c.title}`).toEqual([
          undefined,
          undefined,
          undefined,
          undefined,
        ]);
      }
    }
  });

  it('should start each lesson’s steps where the server expects its current version', () => {
    // The server refuses a start or finish below it (a client on an earlier version): the SDK's
    // LESSON_FIRST_STEPS is the shared number, and a server test holds its copy to it too
    for (const l of LESSONS) expect((l.stepBase ?? 0) + 1, l.id).toBe(LESSON_FIRST_STEPS[l.id]);
  });

  it('should fit each lesson’s screens in one version’s span, which the server refuses past', () => {
    for (const l of LESSONS)
      expect(lessonScreens(l).length, l.id).toBeLessThanOrEqual(LESSON_VERSION_SPAN);
  });

  it('should start each lesson’s steps above every step its earlier versions used', () => {
    // An earlier version's step in the current range would count as today's (its rows, its
    // finishes). On a rebuild, record the version replaced here (stepBase + its screens) and raise
    // stepBase above it. Measured on main before the 2026-11-16 rewrite
    const EARLIER_LAST_STEPS: Record<string, number> = {
      'lesson-01': 32,
      'lesson-ownership': 34,
      'lesson-02': 54,
    };
    // The sneak peek card (owner 2026-11-22) moved Lessons 2 to 4 again: the versions replaced then,
    // stepBase 60 plus their screens (21, 21 and 19), now start from 100
    Object.assign(EARLIER_LAST_STEPS, { 'lesson-ownership': 81, 'lesson-02': 81, 'lesson-04': 79 });
    // The card moves (owner 2026-12-23): the last step of each version replaced then
    Object.assign(EARLIER_LAST_STEPS, {
      'lesson-market-cycle': 77,
      'lesson-fib-targets': 80,
      'lesson-divergence': 79,
      'lesson-holder-costs': 78,
    });
    // The card moves (owner 2026-12-23): the last step of each version replaced then
    Object.assign(EARLIER_LAST_STEPS, {
      'lesson-01': 81,
      'lesson-ownership': 122,
      'lesson-02': 122,
      'lesson-04': 120,
      'lesson-wallets': 85,
      'lesson-dapps': 82,
      'lesson-first-buy': 76,
      'lesson-pairs': 78,
      'lesson-slippage': 120,
      'lesson-order-book': 81,
      'lesson-quiet-hours': 79,
      'lesson-chain-reaction': 79,
      'lesson-order-plan': 78,
      'lesson-total-exposure': 76,
      'lesson-spread-risk': 77,
      'lesson-trading-speeds': 79,
      'lesson-style-fit': 79,
      'lesson-chart-ideas': 80,
      'lesson-read-candle': 78,
      'lesson-swings-trends': 79,
      'lesson-read-chart': 76,
      'lesson-doji-pause': 75,
      'lesson-hammer-star': 79,
      'lesson-engulfing': 77,
      'lesson-breakouts': 77,
      'lesson-dip-bounce': 77,
      'lesson-three-charts': 76,
      'lesson-turn-shapes': 79,
      'lesson-pause-shapes': 77,
      'lesson-pattern-fails': 79,
      'lesson-indicators': 78,
      'lesson-early-late': 78,
      'lesson-fib-lineup': 76,
      'lesson-macd': 79,
      'lesson-bollinger-bands': 79,
      'lesson-squeeze': 76,
      'lesson-early-or-proof': 77,
      'lesson-style-to-order': 76,
      'lesson-divergence-places': 76,
      'lesson-confluence': 78,
      'lesson-supply-rules': 79,
      'lesson-what-to-write': 78,
      'lesson-your-numbers': 80,
      'lesson-pattern-or-luck': 80,
      'lesson-rule-sheet': 78,
      'lesson-backtest': 80,
      'lesson-hold-up': 81,
      'lesson-stories-we-tell': 77,
      'lesson-practice-vs-real': 76,
      'lesson-ready-check': 75,
      'lesson-platform-check': 77,
    });
    // The open review points (owner 2026-12-23): one screen fewer in Lesson 2, one more in 22
    Object.assign(EARLIER_LAST_STEPS, { 'lesson-ownership': 162, 'lesson-order-plan': 119 });
    for (const l of LESSONS) {
      expect((l.stepBase ?? 0) + 1, l.id).toBeGreaterThan(EARLIER_LAST_STEPS[l.id] ?? 0);
    }
  });

  it('should version each checkpoint as the SDK does, which the server holds its copy to', () => {
    // A pass carries it; the server ignores a pass from an earlier question set (owner 2026-11-17)
    for (const c of CHECKPOINTS) expect(c.version, c.id).toBe(CHECKPOINT_VERSIONS[c.id]);
  });

  it('should give each drag-and-drop step and each match a text of its own (their keys)', () => {
    for (const l of LESSONS) {
      for (const q of [
        ...l.checks,
        ...(l.cards.map((c) => c.quiz).filter(Boolean) as LessonQuestion[]),
      ]) {
        if (q.steps) expect(new Set(q.steps).size, q.question).toBe(q.steps.length);
        if (q.pairs) {
          expect(new Set(q.pairs.map((p) => p.term)).size, q.question).toBe(q.pairs.length);
          expect(new Set(q.pairs.map((p) => p.meaning)).size, q.question).toBe(q.pairs.length);
        }
      }
    }
  });

  it('should say which tours are a lesson’s own: its Try tour and its cards’ practice trades', () => {
    expect(lessonOwnsTour(getLesson('lesson-01'), 'buy-first-coin')).toBe(true);
    expect(lessonOwnsTour(getLesson('lesson-01'), 'practice-buy')).toBe(true);
    expect(lessonOwnsTour(getLesson('lesson-01'), 'primer')).toBe(false);
    expect(lessonOwnsTour(getLesson('lesson-02'), 'primer')).toBe(true);
    const l1 = getLesson('lesson-01');
    expect(
      screenTour(
        l1,
        lessonScreens(l1).find((s) => s.kind === 'try')
      )
    ).toBe('buy-first-coin');
    expect(screenTour(l1, { kind: 'close' })).toBeUndefined();
  });

  it('should only tease a next lesson that the close really offers', () => {
    // A teaser names what the close really offers (review #275): the next lesson. A close with no
    // way on has no teaser (Lesson 3 since the rewrite)
    for (const l of LESSONS) expect(!!l.teaser, l.id).toBe(!!l.next);
  });

  it('should give no card a button label of its own: Continue, Back and Finish lesson everywhere', () => {
    // Owner 2026-11-17 (replacing 2026-11-12's "Unlock …" first button and the question-style
    // labels): one label set, in the sheet (LESSON_LABELS); a card's data can't carry another
    for (const l of LESSONS) {
      for (const card of l.cards) expect(Object.keys(card), card.title).not.toContain('nextLabel');
    }
    expect(LESSON_LABELS).toEqual({
      next: 'Continue',
      back: 'Back',
      finish: 'Finish lesson',
      done: 'Done',
    });
  });

  it('should say "Lesson N" wherever a lesson reuses a term an earlier lesson taught', () => {
    const firstTaught = new Map<string, number>();
    for (const l of LESSONS) {
      for (const card of l.cards) {
        const ids = cardTermIds(card);
        const words = [card.text ?? '', ...(card.lines ?? []).map((x) => x.text)].join(' ');
        for (const id of ids) {
          const earlier = firstTaught.get(id);
          if (earlier !== undefined && earlier < l.number) {
            expect(words, `${l.id}: ${card.title}`).toMatch(
              new RegExp(`Lessons? (\\d and )?${earlier}`)
            );
          }
        }
        for (const id of ids) if (!firstTaught.has(id)) firstTaught.set(id, l.number);
      }
    }
    expect(firstTaught.get('ledger')).toBe(2);
  });

  it('should open Lesson 1 on the pizzas: prices move, a lot', () => {
    const l = getLesson('lesson-01');
    const open = l.cards[0];
    // The real photo, credited, with no drawing and no guide
    expect(open.photo).toMatchObject({ credit: 'Photo: Laszlo Hanyecz' });
    expect(open.photo?.alt).toMatch(/Laszlo Hanyecz/);
    expect(open.art).toBeUndefined();
    expect(open.presenter).toBeUndefined();
    expect(open.beats?.map((b) => b.kind)).toEqual(['kicker', 'headline', 'fact', 'headline']);
    // The fact check (2026-11-16): the coins, not the pizzas, were worth about $41
    expect(open.beats![2].text).toBe('Back then, those coins were worth about $41.');
    expect(open.beats!.at(-1)!.text).toMatch(/Prices move\. A lot\./);
    // The guides introduce themselves, then say what the lesson teaches, in its own length
    expect(l.cards[1].meet?.tick).toMatch(/^Hi, I’m Pulin\./);
    expect(l.cards[1].meet?.tock).toMatch(/I’m Berwyn\./);
    expect(l.cards[1].meet?.lead).toBe(`In the next ${l.minutes} minutes you’ll learn:`);
    expect(l.cards[1].meet?.list).toHaveLength(3);
  });

  it('should sum a lesson up in a few plain lines, with no link to an article (owner 2026-11-18)', () => {
    for (const lesson of LESSONS) {
      if (!lesson.recap) continue;
      expect(lesson.recap.points.length, lesson.id).toBeGreaterThanOrEqual(2);
      // Up to five: Lesson 1's approved draft (owner 2026-11-16)
      expect(lesson.recap.points.length, lesson.id).toBeLessThanOrEqual(5);
      for (const point of lesson.recap.points) {
        expect(Object.keys(point), point.text).toEqual(['text']);
      }
      expect(Object.keys(lesson.recap.highlight ?? { text: '' })).toEqual(['text']);
    }
    // Lesson 1's summary: five lines (owner 2026-11-16)
    const l = getLesson('lesson-01');
    expect(l.recap?.points).toHaveLength(5);
    expect(l.recap?.highlight?.text).toBe('Decide when and why before you click.');
  });

  it('should carry no article link anywhere in a lesson: no Read more, no can-do article (owner 2026-11-18)', () => {
    for (const lesson of LESSONS) {
      for (const card of lesson.cards) expect(Object.keys(card), card.title).not.toContain('more');
      for (const item of lesson.canDo) {
        expect(Object.keys(item), item.text).toEqual(['text']);
      }
    }
  });

  it('should teach Lesson 3’s swings, news and traps in the approved order, and end on the path (owner 2026-11-16)', () => {
    const l = getLesson('lesson-02');
    expect(l.tour).toBe('primer');
    // No way on from the close: Lesson 1's Try already ran the buy and sell tours (review 2026-11-16)
    expect(l.next).toBeUndefined();
    expect(l.cards.map((c) => c.title)).toEqual([
      'One Bitcoin for $8,200',
      'What you will learn',
      'Why so much?',
      'Big swings, both ways',
      'News moves it, fast',
      'Same news, either way',
      'The power of hype',
      'Thousands of deals, one candle',
      'Wicks: the highest and lowest',
      'Quick check',
      'A market shock',
      'A plan beats panic',
      'Quick check',
      'Up, then down',
      'Thin or deep',
      'The $8,200 moment',
      'Bitcoin is deep',
      'Quick check',
      'A rug pull',
      'Check before you trust',
      'Quick check',
    ]);
    expect(lessonScreens(l)).toHaveLength(25);
    // Fact check 2026-11-17: Bitcoin with a capital B throughout, the low's source named, and no
    // promise that a swing up is any easier to time
    const prose = JSON.stringify(l, (key: string, v: unknown) =>
      key === 'article' || key === 'art' || key === 'fallback' ? undefined : v
    );
    expect(prose).not.toMatch(/\bbitcoin\b/);
    expect(l.cards.find((c) => c.title === 'Big swings, both ways')?.text).toContain(
      'On 19 May 2021 Bitcoin fell from about $42,900 to as low as $28,800 on Bybit’s perpetual chart, then closed near $36,700. It can swing up just as hard, often without warning, so no one can reliably time it.'
    );
    expect(l.cards[0].art).toBe('flashCrash');
    // The cold open no longer announces what you will learn: the sneak peek next does (2026-11-22)
    expect(JSON.stringify(l.cards[0].beats)).not.toMatch(/In the next \d+ minutes/);
    // The benchmark's company and token are gone; the examples are ours
    expect(JSON.stringify(l)).not.toMatch(/Tesla|Squid/);
    // The quizzes: the candle's colour, the plan in a shock, Match boxes (situations), then the rug
    // pull's steps in order
    const quizzes = l.cards.flatMap((c) => (c.quiz ? [c.quiz] : []));
    expect(quizzes.map((q) => q.format ?? 'choice')).toEqual([
      'choice',
      'choice',
      'match',
      'order',
    ]);
    expect(quizzes[0].options[quizzes[0].correct]).toBe('Red: it closed below where it opened');
    expect(quizzes[1].options[quizzes[1].correct]).toBe('Get out where your plan said you would');
    expect(quizzes[3].steps?.at(-1)).toBe('The price collapses');
  });

  it('should put the moment after the halving card: the same news, either way', () => {
    const l = getLesson('lesson-02');
    expect(l.cards[l.momentAfter!].title).toBe('Same news, either way');
    expect(lessonScreens(l)[l.momentAfter! + 1]).toEqual({ kind: 'moment' });
    // Our numbers, from our candles (fact-checked 2026-11-16)
    expect(l.cards[l.momentAfter!].text).toMatch(/\$63,775.*\$58,299.*\$71,437/);
    expect(l.moment.explain).toMatch(/the halving went both ways/);
    // Volatility, both ways, and sizing for the fall
    const swing = l.cards[3];
    expect(termIds(swing.text ?? '')).toContain('volatility');
    expect(swing.text).toMatch(/size for the fall/i);
  });

  it('should praise the honest answer in Lesson 3’s moment, never a guessed direction', () => {
    const m = getLesson('lesson-02').moment;
    expect(m.options[m.correct]).toMatch(/know/i);
  });

  it('should not give the moment’s answer away on the card before it', () => {
    const l = getLesson('lesson-02');
    const before = l.cards[l.momentAfter ?? l.cards.length - 1];
    expect(before.text).not.toMatch(/15%|January 2024/i);
    // The question's chart stops on the day and plays on after the answer
    expect(l.moment.chart?.freezeAt).toBe('2024-01-10');
    expect(l.moment.context).toMatch(/stops on that day/);
  });

  it('should keep the guide who asks through the answer: a grin when right, calm (never worried) when not', () => {
    // Owner 2026-11-08: Berwyn asks, so Berwyn reacts, never a switch to Pulin
    // A made-up warning question (the rule, apart from any lesson)
    const q: LessonQuestion = {
      question: '“Support” asks for your recovery phrase. Do you share it?',
      options: ['Never', 'Only with support'],
      correct: 0,
      explain: 'Nobody genuine ever asks for it.',
      presenter: { who: 'tock', mood: 'worried' },
    };
    expect(questionGuide(q, undefined)).toEqual({ who: 'tock', mood: 'worried' });
    expect(questionGuide(q, q.correct)).toEqual({ who: 'tock', mood: 'grin' });
    expect(questionGuide(q, (q.correct + 1) % q.options.length)).toEqual({
      who: 'tock',
      mood: 'calm',
    });
    // And Pulin, asking, stays Pulin
    const pulin = { ...q, presenter: { who: 'tick', mood: 'curious' } } as const;
    expect(questionGuide(pulin, q.correct)).toEqual({ who: 'tick', mood: 'grin' });
    expect(questionGuide(pulin, (q.correct + 1) % q.options.length)).toEqual({
      who: 'tick',
      mood: 'calm',
    });
    // No presenter of its own: Berwyn thinks it over
    const match = getLesson('lesson-02').cards.find((c) => c.quiz?.format === 'match')!;
    expect(questionGuide(match.quiz!, undefined)).toEqual({
      who: 'tock',
      mood: 'thinking',
    });
  });

  it('should teach coins and tokens in the approved order, with the road and shop metaphor (owner 2026-11-19)', () => {
    const l = getLesson('lesson-coins');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'A coin has its own road',
      'The road needs upkeep',
      'The coins in our market',
      'What does a coin have?',
      'A token uses a road that exists',
      'A token you can trade here',
      'Token job 1: utility',
      'Token job 2: security',
      'Token job 3: governance',
      'Match each token to its job',
      'Altcoins',
      'Two assets, one week',
      'What is LINK?',
      'Who pays the fee?',
    ]);
    // The new peeks, one per idea, and no practice trade (nothing here is a buy or a sell)
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['coin', 'staking', 'token', 'altcoin']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // The analogy is Berwyn's and says where it stops matching
    const analogy = l.cards.find((c) => c.title === 'A token uses a road that exists')!.analogy;
    expect(analogy?.who).toBe('tock');
    expect(analogy?.text).toMatch(/shop.*One difference/);
    // Stablecoins come next, so the altcoin card says they try not to swing
    expect(l.cards.find((c) => c.title === 'Altcoins')?.text).toMatch(/Stablecoins are altcoins/);
    // Your call: the honest answer is to find out who made it
    expect(l.moment.options[l.moment.correct]).toMatch(/who made it/);
    // No project's logo, and no link to a lesson that is not written yet
    expect(l.recap?.highlight?.text).toMatch(/Next up: stablecoins/);
    expect(l.next).toBeUndefined();
  });

  it('should keep the coin-traits pick to three right tiles of six, and name the eight coins (fact check 2026-11-19)', () => {
    const l = getLesson('lesson-coins');
    const pick = l.cards.find((c) => c.title === 'What does a coin have?')!.quiz!;
    expect(pick.format).toBe('pick');
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.question).toMatch(/Pick three/);
    const market = l.cards.find((c) => c.title === 'The coins in our market')!.text!;
    for (const t of ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'AVAX', 'DOGE']) {
      expect(market).toContain(t);
    }
    // LINK is the token, not a coin: set apart on the card
    expect(market).toMatch(/LINK.*not a coin/);
  });

  it('should keep the coins-and-tokens sums true to the dated closes (fact check 2026-11-19)', () => {
    // Bybit USDT perpetual daily closes, 29 Jul and 5 Aug 2024, UTC
    const closes = { BTC: [66_757.7, 53_988.2], LINK: [13.524, 9.475] } as const;
    const l = getLesson('lesson-coins');
    const card = l.cards.find((c) => c.title === 'Two assets, one week')!;
    const steps = card.math!.steps.map((s) => s.sum);
    const fmt = (n: number, d: number) =>
      (n < 0 ? '−' : '') +
      Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    const expected: string[] = [];
    for (const [from, to] of [closes.BTC, closes.LINK]) {
      const change = Number((to - from).toFixed(4));
      const ratio = Number((change / from).toFixed(3));
      const decimals = from > 1000 ? 1 : 3;
      expected.push(
        `${fmt(to, decimals)} − ${fmt(from, decimals)} = ${fmt(change, decimals)}`,
        `${fmt(change, decimals)} ÷ ${fmt(from, decimals)} = ${fmt(ratio, 3)}`,
        `${fmt(ratio, 3)} × 100 = ${fmt(Number((ratio * 100).toFixed(1)), 1)}%`
      );
    }
    expect(steps).toEqual(expected);
    // The chart's markers carry the same LINK figures
    expect(card.chart?.markers.map((m) => m.text)).toEqual(['$13.524', '−29.9%']);
    expect(card.math?.answer).toMatch(/LINK.*fell more than bitcoin.*only one example/);
  });

  it('should teach stablecoins in the approved order, with the cloakroom metaphor (owner 2026-11-19)', () => {
    const l = getLesson('lesson-stablecoins');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'The steady coin',
      'A ticket for a dollar',
      'Kind 1: dollar-backed',
      'Kind 2: crypto-backed',
      'Kind 3: rule-based',
      'What stands behind the ticket?',
      'Why traders keep them',
      'Park your profit',
      'Parking a profit, in order',
      'The catch: the peg can slip',
      '“Stable” is a goal',
      'A stablecoin at $0.92',
      'A key advantage',
    ]);
    // The analogy is Berwyn's, starts the approved way and says where it stops matching
    const analogy = l.cards.find((c) => c.title === 'A ticket for a dollar')!.analogy;
    expect(analogy?.who).toBe('tock');
    expect(analogy?.text).toMatch(/^Think of it as a cloakroom ticket.*One difference/);
    // Quizzes: match the three kinds, put a profit's steps in order, then two multiple choice
    const quiz = (title: string) => l.cards.find((c) => c.title === title)!.quiz!;
    expect(quiz('What stands behind the ticket?').format).toBe('match');
    expect(quiz('What stands behind the ticket?').pairs).toHaveLength(3);
    expect(quiz('Parking a profit, in order').format).toBe('order');
    expect(quiz('Parking a profit, in order').steps).toHaveLength(4);
    for (const title of ['A stablecoin at $0.92', 'A key advantage']) {
      expect(quiz(title).options).toHaveLength(4);
    }
    // One practice buy, on the card that says our markets are priced in USDT (Lesson 1's tour)
    const practice = l.cards.filter((c) => c.practice);
    expect(practice.map((c) => c.title)).toEqual(['Why traders keep them']);
    expect(practice[0].practice?.tour).toBe('practice-buy');
    // Your call: check what stands behind it
    expect(l.moment.options[l.moment.correct]).toMatch(/What stands behind it/);
    // The de-peg is a drawn picture, never a chart, and its number matches the fact check
    const peg = l.cards.find((c) => c.title === 'The catch: the peg can slip')!;
    expect(peg.art).toBe('pegDip');
    expect(peg.chart).toBeUndefined();
    expect(peg.text).toMatch(/March 2023.*about 87 cents over a weekend/);
    // The way on is written in the highlight only: wallets come next, with no lesson to link yet
    expect(l.recap?.highlight?.text).toMatch(/Next up: wallets/);
    expect(l.next).toBeUndefined();
  });

  it('should keep the parked-profit sum true (fact check 2026-11-19)', () => {
    const l = getLesson('lesson-stablecoins');
    const card = l.cards.find((c) => c.title === 'Park your profit')!;
    expect(card.math!.steps.map((s) => s.sum)).toEqual([
      '300 − 200 = 100',
      '100 ÷ 200 = 0.5',
      '0.5 × 100 = 50%',
    ]);
    expect(card.math?.answer).toMatch(/50% gain.*300 USDT.*Fees are left out/);
  });

  it('should teach wallets and keys in the approved order, with the mailbox metaphor (owner 2026-11-22)', () => {
    const l = getLesson('lesson-wallets');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'A wallet holds keys, not coins',
      'Address and private key',
      'Who is who?',
      'What a wallet is for',
      'Mira and Sneaky Sam',
      'The phone in the sea',
      'The recovery phrase',
      'Three rules for the phrase',
      'Where would you keep it?',
      'Setting up safely, in order',
      'Custodial: a company keeps your key',
      'The trade-off',
      'Non-custodial: you keep the key',
      'Control, privacy, no reset button',
      'Hot wallets',
      'Cold wallets',
      'Which wallet for which job?',
      'Lena: a long-term holder',
      'Zoe: trades every week',
      'A purse and a safe',
    ]);
    // 25 screens: 21 cards, Your call, the phrase check, the summary and the close
    expect(lessonScreens(l)).toHaveLength(25);
    // Your call follows the card on the missing reset button
    expect(l.cards[l.momentAfter!].title).toBe('Control, privacy, no reset button');
    expect(l.moment.options[l.moment.correct]).toBe('Only the exchange user');
    // Quiz formats: two Match boxes, a Pick, a Drag and drop, two persona questions
    const quiz = (title: string) => l.cards.find((c) => c.title === title)!.quiz!;
    expect(quiz('Who is who?').format).toBe('match');
    expect(quiz('Who is who?').pairs).toHaveLength(4);
    expect(quiz('Which wallet for which job?').format).toBe('match');
    expect(quiz('Which wallet for which job?').pairs).toHaveLength(3);
    const pick = quiz('Where would you keep it?');
    expect(pick.format).toBe('pick');
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(quiz('Setting up safely, in order').format).toBe('order');
    expect(quiz('Setting up safely, in order').steps).toHaveLength(5);
    // Lena's and Zoe's questions each have their picture and one right answer
    expect(quiz('Lena: a long-term holder').art).toBe('lena');
    expect(quiz('Lena: a long-term holder').options[1]).toMatch(/hardware wallet.*on paper/);
    expect(quiz('Zoe: trades every week').art).toBe('zoe');
    expect(quiz('Zoe: trades every week').options[1]).toMatch(/only what she trades/);
    // The phrase check refuses to share, and its worried guide warns about support
    expect(l.checks).toHaveLength(1);
    expect(l.checks[0].options[l.checks[0].correct]).toMatch(/^Never share them/);
    // No practice trade: a wallet has no trade, and card 11 says the paper account is not a wallet
    expect(l.cards.filter((c) => c.practice)).toEqual([]);
    expect(l.cards.find((c) => c.title === 'Control, privacy, no reset button')?.text).toMatch(
      /practice money in an account we hold/
    );
    // The fact check (2026-11-22): the analogy is a bank account (a safe-deposit box teaches it wrong),
    // the phrase may be typed to restore a wallet, FTX froze withdrawals and went bankrupt
    expect(
      l.cards.find((c) => c.title === 'Custodial: a company keeps your key')?.analogy?.text
    ).toMatch(/bank account/);
    expect(l.cards.find((c) => c.title === 'Three rules for the phrase')?.text).toMatch(
      /type it only to restore your own wallet/
    );
    expect(l.cards.find((c) => c.title === 'The trade-off')?.text).toMatch(
      /November 2022 FTX.*froze withdrawals and went bankrupt/
    );
    // Lesson 6 said wallets come next, and this one says fees do
    expect(l.recap?.highlight?.text).toMatch(/Next up: why sending crypto costs a fee/);
    expect(l.next).toBeUndefined();
  });

  it('should teach network fees in the approved order, with the bus metaphor (owner goal 2026-11-22)', () => {
    const l = getLesson('lesson-fees');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'Sending has a price',
      'A block is a bus',
      'Who picks the passengers?',
      'From send to confirmed',
      'Why a fee exists',
      'Why the fee moves',
      'Who is who?',
      'A real fee spike',
      'Is it worth it?',
      'Cheap chains and pricey chains',
      'A plain send or a swap',
      'What makes a fee higher?',
      'Busy days',
      'Plan before you send',
      'Two different fees',
      'Which costs the most?',
    ]);
    // 20 screens: 17 cards, Your call after "Plan before you send", the summary and the close
    expect(lessonScreens(l)).toHaveLength(20);
    expect(l.cards[l.momentAfter!].title).toBe('Plan before you send');
    expect(l.moment.options[l.moment.correct]).toMatch(/^Check whether waiting/);
    // Quizzes: order, match, pick, then two multiple choice; no practice trade
    const quiz = (title: string) => l.cards.find((c) => c.title === title)!.quiz!;
    expect(quiz('From send to confirmed').format).toBe('order');
    expect(quiz('From send to confirmed').steps).toHaveLength(4);
    expect(quiz('Who is who?').format).toBe('match');
    expect(quiz('Who is who?').pairs).toHaveLength(4);
    const pick = quiz('What makes a fee higher?');
    expect(pick.format).toBe('pick');
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    for (const title of ['Busy days', 'Which costs the most?']) {
      const q = quiz(title);
      expect(q.options[q.correct], title).toBeTruthy();
    }
    expect(l.cards.filter((c) => c.practice)).toEqual([]);
    // The bus is Berwyn's analogy, and says where it stops matching
    const bus = l.cards.find((c) => c.title === 'A block is a bus')!.analogy;
    expect(bus?.who).toBe('tock');
    expect(bus?.text).toMatch(/^Think of it as a bus.*One difference/);
    // Our real example: bitcoin's average fee, April 2024 (about $5, $128 on 20 April, $35 on 21 April)
    const spike = l.cards.find((c) => c.title === 'A real fee spike')!;
    expect(spike.text).toMatch(/few dollars, about \$4.*20 April.*about \$128.*about \$35/);
    expect(spike.chart).toBeUndefined();
    // The sum is true: a $200 send, a $4 fee and a $128 fee
    const math = l.cards.find((c) => c.title === 'Is it worth it?')!.math!;
    expect(math.steps.map((s) => s.sum)).toEqual([
      '4 ÷ 200 = 0.02',
      '0.02 × 100 = 2%',
      '128 ÷ 200 = 0.64',
      '0.64 × 100 = 64%',
    ]);
    expect(math.answer).toMatch(/2%.*64%/);
    // The paper account's fee is the exchange's Commission, not a network fee
    expect(l.cards.find((c) => c.title === 'Two different fees')?.text).toMatch(
      /Commission.*exchange.*network fee is different/
    );
    // The sneak peek matches the summary: four lines each
    expect(l.cards[0].preview).toHaveLength(4);
    expect(l.recap?.points).toHaveLength(4);
    expect(l.recap?.highlight?.text).toMatch(/Next up: trading without a middleman/);
  });

  it('should teach DApps and pools in the approved order, with the vending machine and jars (owner 2026-11-28)', () => {
    const l = getLesson('lesson-dapps');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'The exchange in the middle',
      'What you hand over',
      'Withdrawals paused',
      'A machine with no shopkeeper',
      'What is a DApp?',
      'Web2 and Web3',
      'A swap with no order desk',
      'Your swap, in order',
      'Two jars instead of a queue',
      'Scoop a token, move the price',
      'Big pool, tiny pool',
      'Who fills the jars?',
      'What a swap costs',
      'Who does what?',
      'Same app, other chains',
      'No help desk',
      'Read before you sign',
      'Signatures and revoking',
      'What should make you stop?',
    ]);
    // 23 screens: 20 cards, Your call after "Signatures and revoking", the summary and the close
    expect(lessonScreens(l)).toHaveLength(23);
    expect(l.cards[l.momentAfter!].title).toBe('Signatures and revoking');
    expect(l.moment.options[l.moment.correct]).toMatch(/^Close it, and check/);
    const quiz = (title: string) => l.cards.find((c) => c.title === title)!.quiz!;
    expect(quiz('Withdrawals paused').options[quiz('Withdrawals paused').correct]).toMatch(
      /^No: the company holds the keys/
    );
    expect(quiz('Your swap, in order').format).toBe('order');
    expect(quiz('Your swap, in order').steps).toHaveLength(4);
    expect(quiz('Who does what?').format).toBe('match');
    expect(quiz('Who does what?').pairs).toHaveLength(4);
    expect(quiz('Big pool, tiny pool').options[0]).toBe('The tiny pool moves your price more');
    const pick = quiz('What should make you stop?');
    expect(pick.format).toBe('pick');
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    // No practice trade on a card: the paper account has no wallet and no swap
    expect(l.cards.filter((c) => c.practice)).toEqual([]);
    // Two analogies, Berwyn's, each saying where it stops matching
    for (const title of ['A machine with no shopkeeper', 'Two jars instead of a queue']) {
      const analogy = l.cards.find((c) => c.title === title)!.analogy;
      expect(analogy?.who, title).toBe('tock');
      expect(analogy?.text, title).toMatch(/^Think of it as .*One difference/);
    }
    // The new terms; a reused one names its lesson (the "Lesson N" rule checks it)
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual([
      'custody',
      'smart-contract',
      'dapp',
      'wallet',
      'liquidity-pool',
      'liquidity-provider',
      'network-fee',
    ]);
    // Fact check 2026-11-28: tokens in pools, a permit can approve, disconnecting revokes nothing,
    // a confirmed payment, and no phrase ever on a website
    const text = (title: string) => l.cards.find((c) => c.title === title)!.text!;
    expect(text('Read before you sign')).toMatch(/approve.*no limit.*set a limit/);
    expect(text('Signatures and revoking')).toMatch(
      /free signature.*permit.*Disconnecting does not cancel an approval.*revoke/
    );
    expect(text('No help desk')).toMatch(
      /never type it into a website\. A confirmed payment usually cannot be reversed/
    );
    expect(text('Who fills the jars?')).toMatch(/impermanent loss.*fees may not cover it/);
    // The coverage check: other chains, and switching between them
    expect(text('Same app, other chains')).toMatch(/you can switch.*bridge/);
    expect(text('What a swap costs')).toMatch(/between 0\.01% and 1%.*slippage/);
    // The sneak peek matches the summary: four lines each, and the way on is what the map shows next
    expect(l.cards[0].preview).toHaveLength(4);
    expect(l.recap?.points).toHaveLength(4);
    expect(l.recap?.highlight?.text).toMatch(/Next up: try a swap with a practice wallet/);
    expect(l.next).toBeUndefined();
  });

  it('should work out the pool’s price from x × y = k, on the card’s own pool (2026-11-28)', () => {
    const math = getLesson('lesson-dapps').cards.find(
      (c) => c.title === 'Scoop a token, move the price'
    )!.math!;
    const [eth, usdc] = [10, 20_000];
    const k = eth * usdc;
    const needed = Math.round(k / (eth - 1));
    const fmt = (n: number) => n.toLocaleString('en-US');
    expect(math.steps.map((s) => s.sum)).toEqual([
      `${eth} × ${fmt(usdc)} = ${fmt(k)}`,
      `${eth} − 1 = ${eth - 1}`,
      `${fmt(k)} ÷ ${eth - 1} ≈ ${fmt(needed)}`,
      `${fmt(needed)} − ${fmt(usdc)} = ${fmt(needed - usdc)}`,
    ]);
    expect(math.answer).toContain(`**${fmt(needed - usdc)} USDC**`);
    expect(math.answer).toMatch(/price impact.*Fees are left out/);
  });

  it('should teach Lesson 10’s route from cash to coin and back, in order (2026-11-30)', () => {
    const l = getLesson('lesson-first-buy');
    expect(l.stage).toBe('From money to order');
    expect(l.cards.map((c) => c.title)).toEqual([
      'What you will learn',
      'Five stops from cash to coin',
      'Stop 1: who holds the key?',
      'A lost password',
      'Stop 2: pick a place',
      'Stop 3: show who you are',
      'Stops 4 and 5: pay, then order',
      'Two ways to pay',
      'The other door: a swap app',
      'Read the last screen',
      'The way back',
      'Zoe cashes out',
      'Hurry is the trick',
      'Before you press confirm',
    ]);
    // 17 screens: 14 cards, Your call after the warning, the summary and the close
    expect(lessonScreens(l)).toHaveLength(17);
    expect(l.cards[l.momentAfter!].title).toBe('Hurry is the trick');
    expect(l.cards[l.momentAfter!].presenter?.mood).toBe('worried');
    expect(l.moment.options[l.moment.correct]).toMatch(/^Leave it, and check calmly/);
    const quiz = (title: string) => l.cards.find((c) => c.title === title)!.quiz!;
    expect(quiz('Two ways to pay').options[quiz('Two ways to pay').correct]).toBe(
      'The bank transfer: $1 instead of $6'
    );
    expect(quiz('Zoe cashes out').format).toBe('order');
    expect(quiz('A lost password').options[quiz('A lost password').correct]).toMatch(
      /^With a custodial account/
    );
    expect(
      quiz('Before you press confirm')
        .tiles!.filter((t) => t.right)
        .map((t) => t.icon)
    ).toEqual(['link', 'coins', 'eye']);
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual([
      'custody',
      'exchange',
      'dapp',
      'stablecoin',
    ]);
    // No practice trade and no Try it: chapter 1's Buy stop covers the click
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Fact check 2026-11-30: crypto can lose everything, registered is not protected, send before
    // cashing out of a wallet, approve only what is understood, selling may be taxed
    const text = (title: string) => l.cards.find((c) => c.title === title)!.text!;
    expect(text('Five stops from cash to coin')).toMatch(/can lose value, even all of it/);
    expect(text('Stop 2: pick a place')).toMatch(
      /does not always mean your money is protected\. We do not rank or recommend/
    );
    expect(text('The other door: a swap app')).toMatch(/approve only what you understand/);
    expect(text('The way back')).toMatch(
      /From your own wallet, you first send it.*lose its peg\. Selling or swapping may be taxed\./
    );
    expect(text('Hurry is the trick')).toMatch(/Real support will never ask for your password/);
    // The sneak peek matches the summary: four lines each
    expect(l.cards[0].preview).toHaveLength(4);
    expect(l.recap?.points).toHaveLength(4);
    expect(l.recap?.highlight?.text).toMatch(/Next up: what the two names in a trading pair mean/);
    expect(l.next).toBeUndefined();
  });

  it('should have Lessons 11 and 14 check what their sums and floors teach, where they are taught', () => {
    const after = (id: 'lesson-pairs' | 'lesson-slippage', title: string) => {
      const l = getLesson(id);
      return l.cards[l.cards.findIndex((c) => c.title === title) + 1].quiz!;
    };
    // Converting: quote to base divides (300 ÷ 150)
    const convert = after('lesson-pairs', 'How much is that?');
    expect(convert.options[convert.correct]).toBe(`${300 / 150} SOL`);
    // Above the floor the swap goes through at what the pool gives, not at the floor
    const floor = after('lesson-slippage', 'Math: the least you accept');
    expect(floor.options[floor.correct]).toBe('The swap is completed and you receive 0.09852 ETH');
    expect(floor.explain).toMatch(/0\.09426.*refused.*network fee/);
    for (const id of ['lesson-pairs', 'lesson-slippage'] as const) {
      const l = getLesson(id);
      expect(l.cards[l.momentAfter!].title, id).toBe(
        id === 'lesson-pairs' ? 'Where would you find it?' : 'Here, in practice'
      );
    }
  });

  it('should work out Lesson 10’s last screen from the card’s own example (2026-11-30)', () => {
    const math = getLesson('lesson-first-buy').cards.find(
      (c) => c.title === 'Read the last screen'
    )!.math!;
    const [paid, cardRate, tradeRate, price] = [200, 0.03, 0.001, 60_000];
    const cardFee = paid * cardRate;
    const left = paid - cardFee;
    const tradeFee = Math.round(left * tradeRate * 100) / 100;
    const spent = left - tradeFee;
    expect(math.steps.map((s) => s.sum)).toEqual([
      `${paid} × ${cardRate} = ${cardFee}`,
      `${paid} − ${cardFee} = ${left}`,
      `${left} × ${tradeRate} ≈ ${tradeFee}`,
      `${left} − ${tradeFee} = ${spent}`,
      `${spent} ÷ 60,000 ≈ ${(spent / price).toFixed(5)}`,
    ]);
    expect(math.answer).toContain(`$${(cardFee + tradeFee).toFixed(2)}`);
  });

  it('should ask and reveal in the reviewed order in Lessons 23 to 39', () => {
    const titles = (id: Parameters<typeof getLesson>[0]) => getLesson(id).cards.map((c) => c.title);
    const inOrder = (id: Parameters<typeof getLesson>[0], ...wanted: string[]) => {
      const all = titles(id);
      const at = wanted.map((t) => all.indexOf(t));
      expect(at, `${id}: ${wanted.join(' > ')}`).not.toContain(-1);
      expect(at, `${id}: ${wanted.join(' > ')}`).toEqual([...at].sort((a, b) => a - b));
    };
    inOrder('lesson-total-exposure', 'What is your total risk?', 'Math: total at risk');
    inOrder(
      'lesson-total-exposure',
      'Leverage does not set your risk',
      'What changes at 10x?',
      'The stop must come first'
    );
    inOrder(
      'lesson-spread-risk',
      'Storms pull coins together',
      'Match: kind of holding, how it behaves',
      'A stablecoin cushion'
    );
    inOrder(
      'lesson-trading-speeds',
      'Position trading: weeks to months',
      'Which one is a position trade?',
      'Swing trading: days to weeks'
    );
    inOrder(
      'lesson-style-fit',
      'Four questions to ask yourself',
      'Test a speed with practice money'
    );
    inOrder(
      'lesson-trade-plan',
      'The trade plan',
      'Match: plan part and its question',
      'Think of it as a pre-flight check',
      'Which answer says “do not trade”?'
    );
    inOrder('lesson-chart-ideas', 'What does it study?', 'Think of it as footprints');
    inOrder('lesson-chart-ideas', 'Which sentence is honest?', 'Trends end too');
    inOrder(
      'lesson-read-candle',
      'What does the body say?',
      'The wicks: where it went and came back'
    );
    inOrder(
      'lesson-swings-trends',
      'Which marked candle is a swing high?',
      'A swing is known late'
    );
    inOrder('lesson-swings-trends', 'The break', 'Then a lower swing low');
    inOrder('lesson-read-chart', 'What does the plan say?', 'When the line breaks');
    inOrder('lesson-hammer-star', 'Math: is the tail long enough?', 'Which one is the hammer?');
    inOrder('lesson-engulfing', 'Confirm, then place the stop', 'Pick 3: what deserves attention');
    inOrder(
      'lesson-engulfing',
      'What does the plan say on 30 August?',
      'Two that did not follow through'
    );
    inOrder('lesson-breakouts', 'Buy or sell: 14 August', 'Through the door, and back');
    const body = getLesson('lesson-read-candle').cards.find(
      (c) => c.title === 'What does the body say?'
    )!.quiz!;
    expect(body.options[body.correct]).toMatch(/closed well above where it opened/);
    const leverage = getLesson('lesson-total-exposure').cards.find(
      (c) => c.title === 'What changes at 10x?'
    )!.quiz!;
    expect(leverage.options[leverage.correct]).toMatch(/from \$200 to \$40/);
    const position = getLesson('lesson-trading-speeds').cards.find(
      (c) => c.title === 'Which one is a position trade?'
    )!.quiz!;
    expect(position.options[position.correct]).toMatch(/holds for months/);
  });

  it('should keep Lesson 32’s chart figures and its SunCoin sums true to each other (2026-12-21)', () => {
    const l = getLesson('lesson-read-chart');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // The draw card joins two lows (the day's low, graded as a straight line), 13 days apart
    const draw = card('Draw the line').quiz!.draw!;
    expect(draw).toMatchObject({ straight: true });
    expect([draw.buy, draw.sell].map((p) => [p.date, p.price])).toEqual([
      ['2026-04-16', 73_292],
      ['2026-04-29', 74_936.6],
    ]);
    const slope = (draw.sell.price - draw.buy.price) / 13;
    expect(slope).toBeCloseTo(126.5077, 4);
    // The line over the break chart runs through the same two lows, to 18 May's 77,340.25
    const line = card('When the line breaks').chart!.trendLine!;
    expect(line.from).toEqual({ date: '2026-04-16', price: draw.buy.price });
    expect(line.to.date).toBe('2026-05-18');
    expect(line.to.price).toBeCloseTo(draw.buy.price + slope * 32, 2);
    expect(card('When the line breaks').text).toMatch(/76,999\.40.*340\.85 below it, 0\.44%/);
    expect(76_999.4 - line.to.price).toBeCloseTo(-340.85, 2);
    // Your plan's line is the 8 May swing low; 15 May closed 69.40 under it
    const plan = card('What does the plan say?').quiz!;
    expect(plan.chart?.planLine?.price).toBe(79_179.8);
    expect(plan.chart?.freezeAt).toBe('2026-05-15');
    expect(79_179.8 - 79_110.4).toBeCloseTo(69.4, 2);
    expect(plan.options[plan.correct]).toBe('Sell');
    // The sign card's chart reaches the 4 March close, 52 daily bars from 12 January
    const sign = card('Wait for a sign').chart!;
    expect(sign.bars).toBe(52);
    expect(sign.markers.map((m) => m.date)).toEqual(['2026-02-06', '2026-02-08', '2026-03-04']);
    expect(((72_668.2 / 60_000 - 1) * 100).toFixed(1)).toBe('21.1');
    // The fall: 14 to 25 January, down 10.6%, then the 6 February low 30.3% under 25 January's
    expect((((86_669.4 - 96_950.8) / 96_950.8) * 100).toFixed(1)).toBe('-10.6');
    expect((((60_000 - 86_080.7) / 86_080.7) * 100).toFixed(1)).toBe('-30.3');
    expect(l.moment.chart).toBe(card('It looks cheap').chart);
    // The SunCoin sums, worked from the card's own prices
    const [low, room, entry, loss] = [76, 0.5, 80, 9];
    const stop = low - room;
    const distance = entry - stop;
    const coins = loss / distance;
    expect(card('Math: stop, distance, size').math!.steps.map((x) => x.sum)).toEqual([
      '76.00 − 0.50 = 75.50',
      '80.00 − 75.50 = 4.50',
      '9.00 ÷ 4.50 = 2',
      '2 × 80.00 = 160.00',
      '2 × 4.50 = 9.00',
    ]);
    expect([stop, distance, coins, coins * entry, coins * distance]).toEqual([
      75.5, 4.5, 2, 160, 9,
    ]);
    // The quiz uses its own prices (not the sum's): the right stop is the 46.00 low less the
    // same 0.50 room; the sum's card offers a practice buy with a stop
    const stopQuiz = card('Where does the stop go?').quiz!;
    expect(46 - room).toBe(45.5);
    expect(stopQuiz.question).toMatch(/at 50\.00.*last swing low is 46\.00/);
    expect(stopQuiz.options[stopQuiz.correct]).toMatch(/^45\.50, a little under the low/);
    expect(l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))).toEqual([
      ['Math: stop, distance, size', 'practice-stop'],
    ]);
    expect(l.tour).toBeUndefined();
    // The order quiz's five steps; the pick's right three are not the first three tiles
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    const tiles = card('Ready to act when').quiz!.tiles!;
    expect(tiles.filter((t) => t.right)).toHaveLength(3);
    expect(tiles.slice(0, 3).every((t) => t.right)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the chapter checkpoint/);
  });

  it('should keep Lesson 33’s candle figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-doji-pause');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // The three real days (Bybit spot daily, UTC): range, body share and where the close sat
    const share = (a: number, b: number) => ((a / b) * 100).toFixed(1);
    expect(share(103_906.68 - 103_708.04, 106_885.83 - 101_251.41)).toBe('3.5');
    expect(share(84_348.33 - 78_259.6, 85_155.39 - 78_259.6)).toBe('88.3');
    expect(share(84_711.75 - 84_348.33, 85_155.39 - 78_259.6)).toBe('5.3');
    expect(share(13.2463 - 12.63, 13.2463 - 12.58)).toBe('92.5');
    expect(share(12.63 - 12.62, 13.2463 - 12.58)).toBe('1.5');
    expect((84_348.33 - 78_259.6).toFixed(2)).toBe('6088.73');
    expect((85_155.39 - 78_259.6).toFixed(2)).toBe('6895.79');
    // Five days before: a sideways stretch (-0.4%), then a fall (-12.2%)
    expect((((103_708.04 - 104_084.75) / 104_084.75) * 100).toFixed(1)).toBe('-0.4');
    expect((((84_711.75 - 96_524.54) / 96_524.54) * 100).toFixed(1)).toBe('-12.2');
    // The made-up coin: 12.00 range, 0.50 body, about 4%
    expect([46 - 34, 40.5 - 40, ((0.5 / 12) * 100).toFixed(0)]).toEqual([12, 0.5, '4']);
    const read = card('Read the numbers').quiz!;
    expect(read.options[read.correct]).toMatch(/far both ways/);
    // The scenes end on the days the text names; each falls back to a picture that is not a rise
    const jan = card('A busy day that went nowhere').chart!;
    expect([jan.symbol, jan.category, jan.end, jan.bars]).toEqual([
      'BTCUSDT',
      'spot',
      '2025-01-27',
      14,
    ]);
    expect(jan.markers).toEqual([{ date: '2025-01-23', text: 'Zoe’s candle', position: 'above' }]);
    const odd = card('Two odd shapes, two real days').chart!;
    expect([odd.end, odd.bars, odd.markers[0].date, odd.markers[0].position]).toEqual([
      '2025-03-03',
      12,
      '2025-02-28',
      'below',
    ]);
    expect([odd.beside!.symbol, odd.beside!.end, odd.beside!.markers[0].date]).toEqual([
      'LINKUSDT',
      '2025-04-17',
      '2025-04-14',
    ]);
    expect(odd.beside!.markers[0].position).toBe('above');
    const places = card('The same shape in two places').chart!;
    expect([places.markers[0].date, places.beside!.markers[0].date]).toEqual([
      '2025-01-23',
      '2025-02-28',
    ]);
    for (const c of [jan, odd, odd.beside!, places, places.beside!]) {
      expect(c.fallback).toBe('dojiFamily');
    }
    // The right answers sit first, third, second and (pick) on tiles; no practice, no Try it
    expect(card('What did the long line below report?').quiz!.correct).toBe(0);
    expect(l.moment.options[l.moment.correct]).toMatch(/Wait for the 00:00 UTC close/);
    // The place quiz follows the two-places card, and the Your call follows the quiz
    const place = card('Which place do traders watch?').quiz!;
    expect(place.options[place.correct]).toMatch(/^Coin A’s/);
    expect(l.cards[l.momentAfter!].title).toBe('Which place do traders watch?');
    expect(l.momentAfter).toBe(11);
    expect(card('Pick 2: true of a doji').quiz!.tiles!.filter((t) => t.right)).toHaveLength(2);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.tour).toBeUndefined();
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 34/);
  });

  it('should keep Lesson 34’s candle figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-hammer-star');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // 15 June 2022: down 26.4% in five days; the next close stays under the high
    expect(r(((22_150.09 - 30_102.09) / 30_102.09) * 100, 1)).toBe('-26.4');
    expect([20_401.2 < 22_804.62, 22_582.72 <= 22_804.62]).toEqual([true, true]);
    // 10 March 2023: body, lower wick, ratio; the next close passes the high; the stop and its share
    expect([r(20_365.8 - 20_150.39), r(20_150.39 - 19_555), r(595.39 / 215.41)]).toEqual([
      '215.41',
      '595.39',
      '2.76',
    ]);
    expect(20_457.85 - 20_365.81).toBeGreaterThan(0);
    expect([r(20_457.85 - 19_500), r(((20_457.85 - 19_500) / 20_457.85) * 100, 1)]).toEqual([
      '957.85',
      '4.7',
    ]);
    // 14 July 2025: up 9.3% in five days
    expect(r(((119_094 - 108_930.4) / 108_930.4) * 100, 1)).toBe('9.3');
    // The made-up candles: C is the only hammer (body 1.00, lower wick 5.00, upper wick 0.30)
    expect([50 - 49, 49 - 44, r(50.3 - 50)]).toEqual([1, 5, '0.30']);
    // The count: 8 of 19, 11 of 18, and the any-day baselines
    expect([r((8 / 19) * 100, 1), r((11 / 18) * 100, 1)]).toEqual(['42.1', '61.1']);
    expect([r((2_654 / 5_382) * 100, 1), r((2_715 / 5_382) * 100, 1)]).toEqual(['49.3', '50.4']);
    const guess = card('Before the count: a guess').quiz!;
    expect(guess.options[guess.correct]).toBe('8');
    // The scenes end on the days the text names, and fall back to pictures of their own shape
    const first = card('A fall, then a candle with a long tail below').chart!;
    expect([first.end, first.bars, first.freezeAt, first.fallback]).toEqual([
      '2022-06-19',
      14,
      '2022-06-15',
      'hammerShape',
    ]);
    const math = card('Math: is the tail long enough?');
    expect([math.chart!.end, math.chart!.markers[0].date, math.chart!.fallback]).toEqual([
      '2023-03-14',
      '2023-03-10',
      'hammerShape',
    ]);
    const star = card('The mirror: the shooting star').chart!;
    expect([star.end, star.markers[0].date, star.markers[0].position, star.fallback]).toEqual([
      '2025-07-18',
      '2025-07-14',
      'above',
      'starShape',
    ]);
    const two = card('Two hammers, two endings').chart!;
    expect([two.markers[0].date, two.beside!.markers[0].date]).toEqual([
      '2022-06-15',
      '2023-03-10',
    ]);
    // Answer positions: third, first, second; the moment is first, after the count
    expect(card('Which one is the hammer?').quiz!.correct).toBe(2);
    expect(card('Was it confirmed?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(0);
    expect(l.momentAfter).toBe(l.cards.findIndex((c) => c.title === 'We counted'));
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 35/);
  });

  it('should keep Lesson 35’s candle figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-engulfing');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // 26 and 27 July 2022: bodies, ratio, the fall before, the covering close, the confirming close
    expect([r(21_312.66 - 21_248.22), r(22_950.43 - 21_248.22), r(1_702.21 / 64.44, 1)]).toEqual([
      '64.44',
      '1702.21',
      '26.4',
    ]);
    expect(r(((21_248.22 - 23_147.78) / 23_147.78) * 100, 1)).toBe('-8.2');
    expect([22_950.43 > 21_312.66, 23_845.75 > 23_100]).toEqual([true, true]);
    // The stop just under the pair's low, the share of the entry and the size
    expect([20_700 < 20_710.36, r(23_845.75 - 20_700)]).toEqual([true, '3145.75']);
    expect(r(3_145.75 / 23_845.75, 4)).toBe('0.1319');
    expect([r(20 / 0.1319, 0), r((3_145.75 / 23_845.75) * 100, 0)]).toEqual(['152', '13']);
    // 25 and 26 August 2024: the red close passes the green open; up 8.8% in five days
    expect([62_834.75 < 64_153.5, r(((64_218.1 - 59_007.92) / 59_007.92) * 100, 1)]).toEqual([
      true,
      '8.8',
    ]);
    // The two that did not follow through: 1.5 times, 2.1 times; a close under the high, one over the low
    expect([r((20_293.48 - 19_555.66) / (20_043.3 - 19_555.66), 2), 19_811.52 < 20_427.41]).toEqual(
      ['1.51', true]
    );
    expect([r((111_698.4 - 107_312.7) / (111_698.4 - 109_640), 2), 107_763.1 > 106_796.7]).toEqual([
      '2.13',
      true,
    ]);
    // The count: 52 of 101, 44 of 106, against 2,654 and 2,715 of 5,382 (the same baseline as Lesson 34)
    expect([r((52 / 101) * 100, 1), r((44 / 106) * 100, 1)]).toEqual(['51.5', '41.5']);
    expect([r((2_654 / 5_382) * 100, 1), r((2_715 / 5_382) * 100, 1)]).toEqual(['49.3', '50.4']);
    // The scenes end on the days the text names, and fall back to pictures of their own shape
    const first = card('A small red day, then a big green one').chart!;
    expect([first.end, first.bars, first.freezeAt, first.markers, first.fallback]).toEqual([
      '2022-07-31',
      14,
      '2022-07-27',
      [],
      'bullEngulf',
    ]);
    const real = card('The real one').chart!;
    expect(real.markers.map((m) => [m.date, m.position])).toEqual([
      ['2022-07-26', 'below'],
      ['2022-07-27', 'above'],
    ]);
    const stop = card('Math: a wide stop, a small size').chart!;
    expect([stop.planLine, stop.markers[1].date, stop.fallback]).toEqual([
      { price: 20_700, label: 'Stop' },
      '2022-07-28',
      'engulfStop',
    ]);
    const bear = card('The bearish engulfing').chart!;
    expect([bear.end, bear.markers.map((m) => m.date), bear.fallback]).toEqual([
      '2024-08-30',
      ['2024-08-25', '2024-08-26'],
      'bearEngulf',
    ]);
    const two = card('Two that did not follow through').chart!;
    expect([two.end, two.markers.map((m) => m.date), two.fallback]).toEqual([
      '2022-09-02',
      ['2022-08-29', '2022-08-30'],
      'bullEngulf',
    ]);
    expect([two.beside!.end, two.beside!.markers.map((m) => m.date), two.beside!.fallback]).toEqual(
      ['2025-05-27', ['2025-05-23', '2025-05-24'], 'bearEngulf']
    );
    // Answer positions: second of four, third of three; the moment is first; the pick has three right
    expect(card('Does it cover?').quiz!.correct).toBe(1);
    expect(card('What does the plan say on 30 August?').quiz!.correct).toBe(2);
    expect(l.moment.correct).toBe(0);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(
      card('Pick 3: what deserves attention').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    // The count card draws the bars the text states, and no practice trade is offered
    expect(card('We counted, with a bigger sample').art).toBe('countBarsEngulf');
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 36/);
  });

  it('should keep Lesson 36’s volume figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-volume-check');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The five days before 10 March 2023, their usual, and the day against it
    const five = [1_523.83, 2_122.95, 3_734.62, 3_945.6, 7_793.09];
    const sum = five.reduce((a, b) => a + b, 0);
    expect([r(sum), r(sum / 5), r(11_758.19 / 3_824.02)]).toEqual(['19120.09', '3824.02', '3.07']);
    expect(card('Math: how many times its usual').math!.steps.map((s) => s.sum)).toEqual([
      '1,524 + 2,123 + 3,735 + 3,946 + 7,793 ≈ 19,120',
      '19,120 ÷ 5 = 3,824',
      '11,758 ÷ 3,824 ≈ 3.07',
    ]);
    // 4 and 13 March 2023, 5 and 6 February 2026, 28 February 2025
    expect([r(1_330.93 / 3_738.53), r(14_317.31 / 8_145.78)]).toEqual(['0.36', '1.76']);
    expect([r(((24_104.02 - 21_994.24) / 21_994.24) * 100, 1)]).toEqual(['9.6']);
    expect([r(((62_899 - 73_158.6) / 73_158.6) * 100, 1), r(33_557.22 / 14_631.47)]).toEqual([
      '-14.0',
      '2.29',
    ]);
    expect(r(((70_561.8 - 62_899) / 62_899) * 100, 1)).toBe('12.2');
    expect(r(681_186.44 / 887_940.77)).toBe('0.77');
    // The count: 10 of 17 and 31 of 60, 5 of 15 and 23 of 54, against 2,654 of 5,382 higher
    expect([10 / 17, 31 / 60, 5 / 15, 23 / 54].map((x) => r(x * 100, 1))).toEqual([
      '58.8',
      '51.7',
      '33.3',
      '42.6',
    ]);
    expect([r((2_654 / 5_382) * 100, 1), r((2_715 / 5_382) * 100, 1)]).toEqual(['49.3', '50.4']);
    // The scenes end on the days the text names and fall back to pictures that fit
    const v1 = card('Big moves bring a crowd').chart!;
    expect([v1.end, v1.bars, v1.markers.map((m) => m.date), v1.fallback]).toEqual([
      '2023-03-14',
      14,
      ['2023-03-04', '2023-03-13'],
      'volumeBars',
    ]);
    const v2 = card('Two hammers, two crowds').chart!;
    expect([v2.end, v2.markers[0].date, v2.beside!.end, v2.beside!.bars]).toEqual([
      '2023-03-14',
      '2023-03-10',
      '2025-03-04',
      12,
    ]);
    expect([v2.beside!.markers[0].date, v2.beside!.symbol]).toEqual(['2025-02-28', 'LINKUSDT']);
    const v3 = card('A busy day is not a verdict').chart!;
    expect([v3.end, v3.bars, v3.markers.map((m) => m.date)]).toEqual([
      '2026-02-09',
      12,
      ['2026-02-05', '2026-02-06'],
    ]);
    // Answer positions: second of four, third of four; the moment is first; the pick has three right
    expect(card('What does a tall green bar say?').quiz!.correct).toBe(1);
    expect(card('Which candle had a crowd behind it?').quiz!.correct).toBe(2);
    expect(card('Match: reading to meaning').quiz!.pairs).toHaveLength(4);
    expect(card('Before you trust a shape').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(l.moment.correct).toBe(0);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('We counted').art).toBe('countBarsVolume');
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the Candle patterns checkpoint/);
  });

  it('should keep Lesson 37’s level figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-floors-ceilings');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The ceiling and the floor, each within its spread (Bybit spot daily, UTC)
    expect(r(((120_957.7 - 119_800) / 119_800) * 100)).toBe('0.97');
    expect(r(((116_100.1 - 114_711.9) / 114_711.9) * 100)).toBe('1.21');
    // The room: the 17 July high over the 25 July low
    expect(card('Math: how much room').math!.steps.map((s) => s.sum)).toEqual([
      '120,957.70 − 114,711.90 = 6,245.80',
      '6,245.80 ÷ 114,711.90 ≈ 0.0544',
      '0.0544 × 100 = 5.44',
    ]);
    expect([
      r(120_957.7 - 114_711.9),
      r(6_245.8 / 114_711.9, 4),
      r((6_245.8 / 114_711.9) * 100),
    ]).toEqual(['6245.80', '0.0544', '5.44']);
    // 1 August: the close under the floor's lowest low
    expect([r(114_711.9 - 113_296.4), r(((114_711.9 - 113_296.4) / 114_711.9) * 100)]).toEqual([
      '1415.50',
      '1.23',
    ]);
    // The scenes end on the days the text names and fall back to a sideways picture
    const hook = l.cards[0].chart!;
    expect([hook.symbol, hook.category, hook.end, hook.bars, hook.markers]).toEqual([
      'BTCUSDT',
      'spot',
      '2025-07-31',
      24,
      [],
    ]);
    const flip = card('A floor can give way').chart!;
    expect([flip.end, flip.bars, flip.markers.map((m) => m.date), flip.fallback]).toEqual([
      '2025-08-01',
      25,
      ['2025-07-25', '2025-08-01'],
      'floorCeiling',
    ]);
    expect(card('A ceiling').chart!.markers.map((m) => m.date)).toEqual([
      '2025-07-17',
      '2025-07-22',
      '2025-07-28',
    ]);
    expect(card('A floor').chart!.markers.map((m) => m.date)).toEqual([
      '2025-07-15',
      '2025-07-22',
      '2025-07-25',
    ]);
    const which = card('Which candle is it?').quiz!;
    expect(which.chart!.markers.map((m) => [m.text, m.date])).toEqual([
      ['A', '2025-07-15'],
      ['B', '2025-07-17'],
      ['C', '2025-07-20'],
      ['D', '2025-07-25'],
    ]);
    // Answer positions: second of four, third of four; the moment is second; the pick has three right
    expect(which.correct).toBe(1);
    expect(card('What did that close tell you?').quiz!.correct).toBe(2);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Match: word to meaning').quiz!.pairs).toHaveLength(4);
    expect(card('What is worth marking?').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    // The two new terms are taught on their own cards; no practice, no Try it
    expect(termIds(card('A ceiling').text ?? '')).toEqual(['resistance']);
    expect(termIds(card('A floor').text ?? '')).toEqual(['support']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 38/);
  });

  it('should keep Lesson 38’s band, round-number and hold figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-level-bands');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The band: lowest to highest touch, as a share of the lowest
    expect(card('Math: how wide is the band').math!.steps.map((s) => s.sum)).toEqual([
      '120,957.70 − 119,800.00 = 1,157.70',
      '1,157.70 ÷ 119,800.00 ≈ 0.0097',
      '0.0097 × 100 = 0.97',
    ]);
    expect([r(120_957.7 - 119_800), r(1_157.7 / 119_800, 4), r((1_157.7 / 119_800) * 100)]).toEqual(
      ['1157.70', '0.0097', '0.97']
    );
    // The 14 July wick over the band's top, and the 0.10 stop on SunCoin
    expect(r(123_260.2 - 120_957.7)).toBe('2302.50');
    expect(r(((123_260.2 - 120_957.7) / 120_957.7) * 100, 1)).toBe('1.9');
    expect(r((0.1 / 60) * 100)).toBe('0.17');
    // SunCoin: the band holds the three highs, 0.80 wide
    expect(r(50.4 - 49.6)).toBe('0.80');
    // The flip: 7 August's close is over the zone's top, 1 August's under its bottom
    expect([r(117_456.7 - 116_100.1), r(114_711.9 - 113_296.4)]).toEqual(['1356.60', '1415.50']);
    // The scenes end on the days the text names, draw their bands and fall back to a matching picture
    const hair = card('Exactly 120,000?').chart!;
    expect([hair.end, hair.bars, hair.planLine, hair.fallback]).toEqual([
      '2025-07-31',
      24,
      { price: 120_000, label: 'Zoe’s line' },
      'levelBand',
    ]);
    const band = card('A band, not a line').chart!;
    expect(band.levels).toEqual([
      { price: 120_957.7, label: 'Zone top' },
      { price: 119_800, label: 'Zone bottom' },
    ]);
    expect(card('Wicks cross, closes decide').chart!.markers.map((m) => m.date)).toEqual([
      '2025-07-14',
    ]);
    const sixty = card('Round numbers: one striking case').chart!;
    expect([sixty.end, sixty.bars, sixty.planLine?.price, sixty.fallback]).toEqual([
      '2026-07-02',
      36,
      60_000,
      'roundNumber',
    ]);
    const flip = card('A floor becomes a ceiling').chart!;
    expect([flip.end, flip.bars, flip.fallback]).toEqual(['2025-08-08', 32, 'flipZone']);
    expect(flip.levels!.map((x) => x.price)).toEqual([116_100.1, 114_711.9]);
    expect(flip.markers.map((m) => m.date)).toEqual([
      '2025-08-01',
      '2025-08-04',
      '2025-08-05',
      '2025-08-06',
      '2025-08-07',
    ]);
    // Our counts, on the two count pictures
    expect(card('We counted: round numbers').art).toBe('countBarsRound');
    expect(card('We counted: did the level hold?').art).toBe('countBarsHold');
    // Answer positions: third of four, second of three; the moment is first; the match and order sizes
    expect(card('Which zone holds all three?').quiz!.correct).toBe(2);
    expect(card('What does the count say?').quiz!.correct).toBe(1);
    expect(l.moment.correct).toBe(0);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Match: description to name').quiz!.pairs).toHaveLength(4);
    expect(card('Draw a zone, in order').quiz!.steps).toHaveLength(5);
    // The three new terms are taught on their own cards, one each; no Try it until the tour exists
    expect(termIds(card('A band, not a line').text ?? '')).toEqual(['price-zone']);
    expect(termIds(card('Round numbers: one striking case').text ?? '')).toEqual(['round-number']);
    expect(termIds(card('A floor becomes a ceiling').text ?? '')).toEqual(['role-flip']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 39/);
  });

  it('should keep Lesson 39’s break figures true to each other and its scenes to their days (2026-12-21)', () => {
    const l = getLesson('lesson-breakouts');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The break and the way back: 13 and 14 August 2025 against the zone's top
    expect(card('Math: how far, and back').math!.steps.map((x) => x.sum)).toEqual([
      '123,319.00 − 120,957.70 = 2,361.30',
      '2,361.30 ÷ 120,957.70 ≈ 0.0195',
      '0.0195 × 100 ≈ 1.95',
      '118,292.80 − 120,957.70 = −2,664.90',
    ]);
    expect([
      r(123_319 - 120_957.7),
      r(2_361.3 / 120_957.7, 4),
      r((2_361.3 / 120_957.7) * 100),
      r(118_292.8 - 120_957.7),
    ]).toEqual(['2361.30', '0.0195', '1.95', '-2664.90']);
    // 12 August: 0.12% over Zoe's line, still under the zone's top
    expect(r(((120_146.4 - 120_000) / 120_000) * 100)).toBe('0.12');
    expect(120_146.4).toBeLessThan(120_957.7);
    // The loss by the rule, and 19 August against 13 August
    expect([r(123_319 - 118_292.8), r(((123_319 - 118_292.8) / 123_319) * 100, 1)]).toEqual([
      '5026.20',
      '4.1',
    ]);
    expect(r(((112_871.8 - 123_319) / 123_319) * 100, 1)).toBe('-8.5');
    // Solana: 18 September over the zone's top, the retest's low and the volume against the five days before
    expect([r(112.74 - 107.37), r(((112.74 - 107.37) / 107.37) * 100), r(107.42 - 107.37)]).toEqual(
      ['5.37', '5.00', '0.05']
    );
    expect(r(1_208_858 / ((267_581 + 528_736 + 552_530 + 468_849 + 504_557) / 5))).toBe('2.60');
    expect(r(9_927.5 / ((5_544.4 + 4_126.7 + 6_205.9 + 10_811.2 + 8_281.3) / 5))).toBe('1.42');
    // The counts: 45 of 95 false, 25 of 40 and 20 of 55, and the volume groups sum to 95
    expect([
      25 + 20,
      40 + 55,
      r((45 / 95) * 100, 0),
      r((25 / 40) * 100, 1),
      r((20 / 55) * 100, 1),
    ]).toEqual([45, 95, '47', '62.5', '36.4']);
    expect(53 + 15 + 27).toBe(95);
    expect(19 + 9 + 17).toBe(45);
    // SunCoin: the thin Sunday break and the card-5 break over the zone's top
    expect(r(((52.16 - 52) / 52) * 100, 1)).toBe('0.3');
    expect(card('Which day is a break?').quiz!.options[2]).toBe('A close at 40.90');
    // The scenes end on the days the text names and fall back to a picture of their own shape
    const hook = card('A close above the line').chart!;
    expect([hook.end, hook.bars, hook.planLine?.price, hook.fallback]).toEqual([
      '2025-08-12',
      16,
      120_000,
      'closeAbove',
    ]);
    const fake = card('Through the door, and back').chart!;
    expect([fake.end, fake.bars, fake.markers.map((m) => m.date), fake.fallback]).toEqual([
      '2025-08-14',
      18,
      ['2025-08-13', '2025-08-14'],
      'breakBack',
    ]);
    const buy = card('Buy or sell: 13 August').quiz!.chart!;
    const sell = card('Buy or sell: 14 August').quiz!.chart!;
    expect([buy.end, buy.bars, buy.freezeAt, sell.freezeAt]).toEqual([
      '2025-08-22',
      26,
      '2025-08-13',
      '2025-08-14',
    ]);
    // The SOL scene starts on 31 August (Lesson 40 shares it): 22 daily bars end on 21 September
    const sol = card('The retest').chart!;
    expect([sol.symbol, sol.end, sol.bars, sol.planLine?.price, sol.fallback]).toEqual([
      'SOLUSDT',
      '2026-09-21',
      22,
      107.37,
      'breakRetest',
    ]);
    expect((Date.parse(sol.end) - Date.parse('2026-08-31')) / 86_400_000 + 1).toBe(sol.bars);
    // Answer positions: third of four; Buy then Sell; the moment is second; the pick has three right
    expect(card('Which day is a break?').quiz!.correct).toBe(2);
    expect(card('Buy or sell: 13 August').quiz!.correct).toBe(0);
    expect(card('Buy or sell: 14 August').quiz!.correct).toBe(1);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(
      card('Which signs make a break more believable?').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(card('Handle a break, in order').quiz!.steps).toHaveLength(5);
    // The three new terms on their own cards; Lesson 36's relative volume linked once; no Try it until a tour exists
    expect(termIds(card('What counts as a break').text ?? '')).toEqual(['breakout']);
    expect(termIds(card('Through the door, and back').text ?? '')).toEqual(['false-breakout']);
    expect(termIds(card('The retest').text ?? '')).toEqual(['retest']);
    expect(termIds(card('A loud candle: one input').text ?? '')).toEqual(['relative-volume']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: a plan built on a level \(Lesson 40\)/);
  });

  it('should keep Lesson 40’s sums and scenes true to the data and to each other (2026-12-21)', () => {
    const l = getLesson('lesson-level-plan');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The plan's three prices sit just inside the zones' edges
    expect([116_100.1 - 116_000, 114_711.9 - 114_500, 119_800 - 119_500].map((n) => r(n))).toEqual([
      '100.10',
      '211.90',
      '300.00',
    ]);
    // Risk, reward and the ratio at the floor and in the middle
    expect(card('Math: floor against middle').math!.steps.map((x) => x.sum)).toEqual([
      '116,000.00 − 114,500.00 = 1,500.00',
      '119,500.00 − 116,000.00 = 3,500.00',
      '3,500.00 ÷ 1,500.00 ≈ 2.33',
      '117,500.00 − 114,500.00 = 3,000.00',
      '119,500.00 − 117,500.00 = 2,000.00',
      '2,000.00 ÷ 3,000.00 ≈ 0.67',
    ]);
    expect([r(3_500 / 1_500), r(2_000 / 3_000)]).toEqual(['2.33', '0.67']);
    // SunCoin: the right entry has the best ratio; the Your call is 1 to 1, and a wider stop is worse
    expect([
      r((48.5 - 40) / (40 - 38.5), 1),
      r((48.5 - 44.5) / (44.5 - 38.5)),
      r(0.5 / 9.5),
    ]).toEqual(['5.7', '0.67', '0.05']);
    expect([r(40 - 38.5), r(41.5 - 40), r(40 - 36), r(1.5 / 4, 3)]).toEqual([
      '1.50',
      '1.50',
      '4.00',
      '0.375',
    ]);
    // The three real fills: per coin, before fees
    expect([119_500 - 116_000, 119_500 - 116_000, 114_500 - 116_000]).toEqual([
      3_500, 3_500, -1_500,
    ]);
    // Solana: the retest's low is within 0.05 of the old top, and the next close is 7.0% over the 20 September close
    expect([r(107.42 - 107.37), r(((118.92 - 111.17) / 111.17) * 100, 1)]).toEqual(['0.05', '7.0']);
    // Bitcoin, December 2022 and January 2023: the margins over each ceiling's top and the climb
    expect([
      r(((17_778.49 - 17_415.91) / 17_415.91) * 100),
      r(((17_126.05 - 17_054.5) / 17_054.5) * 100),
      r(((20_949.31 - 17_126.05) / 17_126.05) * 100, 1),
    ]).toEqual(['2.08', '0.42', '22.3']);
    // Scenes: the Solana one starts on 31 August (as Lesson 39's), and every fallback matches its shape
    const sol = card('What is 107.37 now?').quiz!.chart!;
    expect((Date.parse(sol.end) - Date.parse('2026-08-31')) / 86_400_000 + 1).toBe(sol.bars);
    expect([sol.planLine?.price, sol.freezeAt, sol.fallback]).toEqual([
      107.37,
      '2026-09-18',
      'breakRetest',
    ]);
    expect(card('Buy or sell: the retest').quiz!.chart!.freezeAt).toBe('2026-09-20');
    const plan = card('The same plan on three real days').chart!;
    expect([plan.end, plan.bars, plan.levels?.length, plan.markers.length, plan.fallback]).toEqual([
      '2025-08-02',
      26,
      4,
      4,
      'levelTrade',
    ]);
    const pair = card('Two breaks, two endings').chart!;
    expect([pair.end, pair.bars, pair.beside?.end, pair.beside?.bars]).toEqual([
      '2022-12-17',
      17,
      '2023-01-14',
      28,
    ]);
    // Answer positions: third of four, first, Buy, the moment second; the order has five steps
    expect(card('Where would you rather buy?').quiz!.correct).toBe(2);
    expect(card('What is 107.37 now?').quiz!.correct).toBe(0);
    expect(card('Buy or sell: the retest').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Match: job to place').quiz!.pairs).toHaveLength(4);
    expect(card('Put the plan together').quiz!.steps).toHaveLength(5);
    // No new term: the lesson links only the two it names, and has no Try it until a tour exists
    expect(termIds(card('The same plan on three real days').text ?? '')).toEqual(['hindsight']);
    expect(termIds(card('A level that slopes').text ?? '')).toEqual(['trend-line']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the checkpoint on floors and ceilings/);
  });

  it('should keep Lesson 41’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-dip-bounce');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The dip: climb, dip and the share given back (4 November 2024 low, 22 November high, 26 November dip)
    expect(card('Math: how much it gave back').math!.steps.map((x) => x.sum)).toEqual([
      '99,593.20 − 66,830.44 = 32,762.76',
      '99,593.20 − 90,777.61 = 8,815.59',
      '8,815.59 ÷ 32,762.76 ≈ 0.269',
      '0.269 × 100 = 26.9',
    ]);
    expect([
      r(99_593.2 - 66_830.44),
      r(99_593.2 - 90_777.61),
      r(8_815.59 / 32_762.76, 3),
      r((99_593.2 / 66_830.44 - 1) * 100, 1),
    ]).toEqual(['32762.76', '8815.59', '0.269', '49.0']);
    // The bounce: the fall, the rise and the share that came back; the 17.2%, 32.1% and 20.4% on the cards
    expect(card('Math: how much of the fall came back').math!.steps.map((x) => x.sum)).toEqual([
      '81,195.70 − 55,120.00 = 26,075.70',
      '64,593.00 − 55,120.00 = 9,473.00',
      '9,473.00 ÷ 26,075.70 ≈ 0.363',
      '0.363 × 100 = 36.3',
    ]);
    expect([
      r(81_195.7 - 55_120),
      r(64_593 - 55_120),
      r(9_473 / 26_075.7, 3),
      r((26_075.7 / 81_195.7) * 100, 1),
      r((9_473 / 55_120) * 100, 1),
      r(((81_195.7 - 64_593) / 81_195.7) * 100, 1),
    ]).toEqual(['26075.70', '9473.00', '0.363', '32.1', '17.2', '20.4']);
    // Our count: 19 of 40 under again, 9 above the old peak, 12 neither
    expect([r(19 / 40, 3), 40 - 19 - 9]).toEqual(['0.475', 12]);
    // Scenes: the 2024 dip is 37 bars from 4 November; the 2026 scene is 39 bars from 28 October, frozen on 25 November
    const dip = card('A dip inside a climb').chart!;
    expect([dip.end, dip.bars, dip.markers.length, dip.fallback]).toEqual([
      '2024-12-10',
      37,
      4,
      'dipOrTurn',
    ]);
    expect((Date.parse(dip.end) - Date.parse('2024-11-04')) / 86_400_000 + 1).toBe(dip.bars);
    const bounce = card('The long line, then a bounce').chart!;
    expect([bounce.end, bounce.bars, bounce.freezeAt, bounce.fallback]).toEqual([
      '2026-12-05',
      39,
      '2026-11-25',
      'dipOrTurn',
    ]);
    expect((Date.parse(bounce.end) - Date.parse('2026-10-28')) / 86_400_000 + 1).toBe(bounce.bars);
    expect(card('A bounce inside a fall').chart!.markers).toHaveLength(4);
    const next = card('What happened next').chart!;
    expect([
      next.freezeAt,
      next.end,
      next.markers.map((m) => m.date),
      next.planLine?.price,
    ]).toEqual([undefined, '2026-12-05', ['2026-11-21', '2026-12-03'], 64_593]);
    expect(l.moment.chart!.freezeAt).toBe('2026-11-25');
    // Answer positions: third, first, second, the moment third; the match has four pairs, the pick three right
    expect(card('Dip or turn?').quiz!.correct).toBe(2);
    expect(card('Which one is the bounce?').quiz!.correct).toBe(0);
    expect(card('Before the count: a guess').quiz!.correct).toBe(1);
    expect(l.moment.correct).toBe(2);
    // The Your call comes before the reveal of what happened next, the last card
    expect(l.cards[l.momentAfter!].title).toBe('We counted');
    expect(l.cards[l.momentAfter! + 1].title).toBe('What happened next');
    expect(l.momentAfter).toBe(l.cards.length - 2);
    expect(card('Match: name to scene').quiz!.pairs).toHaveLength(4);
    expect(card('Which signs say “bounce”?').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    // The two new terms on their own cards, hindsight once, and no Try it or practice offer
    expect(termIds(card('A dip inside a climb').text ?? '')).toEqual(['pullback']);
    expect(termIds(card('A bounce inside a fall').text ?? '')).toEqual(['relief-rally']);
    expect(termIds(card('What happened next').text ?? '')).toEqual(['hindsight']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // The fence card is the lesson's one analogy, and the callbacks name lessons that say so
    expect(card('The fence').analogy?.who).toBe('tock');
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 42/);
  });

  it('should keep Lesson 42’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-market-cycle');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The climb: 18 August close to 21 September close (Bybit spot, UTC days)
    expect(card('Math: how far it climbed').math!.steps.map((x) => x.sum)).toEqual([
      '86,616.30 − 64,726.00 = 21,890.30',
      '21,890.30 ÷ 64,726.00 ≈ 0.3382',
      '0.3382 × 100 ≈ 33.8',
    ]);
    expect([
      r(86_616.3 - 64_726),
      r(21_890.3 / 64_726, 4),
      r((21_890.3 / 64_726) * 100, 1),
      r((76_257.4 / 81_463.2 - 1) * 100, 1),
      r(((77_984.2 - 46_444.3) / 77_984.2) * 100, 1),
      r((80_393.9 / 79_217.9 - 1) * 100, 2),
      r(14_490 / 7_308, 2),
      r(893 / 620, 2),
    ]).toEqual(['21890.30', '0.3382', '33.8', '-6.4', '40.4', '1.48', '1.98', '1.44']);
    // Scenes: each cut of the one chart starts on 5 July 2026 and its bars count the days to its end
    const days = (end: string) => (Date.parse(end) - Date.parse('2026-07-05')) / 86_400_000 + 1;
    const scenes = [
      card('One chart, four moods').chart!,
      card('Leaving the base upward').chart!,
      card('Math: how far it climbed').chart!,
      card('A stall after a climb').chart!,
      card('Leaving the stall downward').chart!,
    ];
    for (const s of scenes) expect(days(s.end), s.end).toBe(s.bars);
    expect(scenes.map((s) => [s.bars, s.markers.length, s.fallback])).toEqual([
      [169, 0, 'cycleLoop'],
      [79, 2, 'cycleLoop'],
      [79, 2, 'cycleLoop'],
      [116, 2, 'cycleLoop'],
      [169, 3, 'cycleLoop'],
    ]);
    // Phase lengths on the card: 45, 34, 37 and 53 days
    expect([
      days('2026-08-18'),
      days('2026-09-21') - days('2026-08-18'),
      days('2026-10-28') - days('2026-09-21'),
      days('2026-12-20') - days('2026-10-28'),
    ]).toEqual([45, 34, 37, 53]);
    // Answer positions: third, first, the moment second; the match has four pairs, the pick three right
    expect(card('What comes after a base?').quiz!.correct).toBe(2);
    expect(card('A stall, or only a pause?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Match: look to part').quiz!.pairs).toHaveLength(4);
    expect(
      card('What can you check to name a part?').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    // Terms: two on cards 3 and 6, one on 8, two on 10; hindsight credited to Lesson 15, no practice offer
    expect(termIds(card('A map in four parts').text ?? '')).toEqual([
      'market-cycle',
      'accumulation',
    ]);
    expect(termIds(card('Leaving the base upward').text ?? '')).toEqual(['breakout', 'markup']);
    expect(termIds(card('A stall after a climb').text ?? '')).toEqual(['distribution']);
    expect(termIds(card('Leaving the stall downward').text ?? '')).toEqual([
      'markdown',
      'hindsight',
    ]);
    expect(card('Leaving the stall downward').text).toMatch(/hindsight\]\], from Lesson 15/);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // The one analogy says where it stops matching; the real-number pictures carry the cards' figures
    expect(card('Think of it as seasons').analogy?.text).toMatch(/One difference/);
    // The volume card was cut (owner 2026-12-23): not in the peek or the recap, never quizzed
    expect(l.cards.some((c) => /volume/i.test(c.text ?? ''))).toBe(false);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 43/);
  });

  it('should keep Lesson 43’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-lean');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The two closes under their last swing low: the gap, the share and the percent (Bybit spot, UTC days)
    expect(card('Math: how far under').math!.steps.map((x) => x.sum)).toEqual([
      '62,304.06 − 60,104.47 = 2,199.59',
      '2,199.59 ÷ 62,304.06 ≈ 0.0353',
      '0.0353 × 100 ≈ 3.53',
      '62,676.36 − 60,812.41 = 1,863.95',
      '1,863.95 ÷ 62,676.36 ≈ 0.0297',
      '0.0297 × 100 ≈ 2.97',
    ]);
    expect([
      r(62_304.06 - 60_104.47),
      r(2_199.59 / 62_304.06, 4),
      r((2_199.59 / 62_304.06) * 100),
      r(62_676.36 - 60_812.41),
      r(1_863.95 / 62_676.36, 4),
      r((1_863.95 / 62_676.36) * 100),
    ]).toEqual(['2199.59', '0.0353', '3.53', '1863.95', '0.0297', '2.97']);
    // The falling line: 2,090.80 over 16 days, about 130.68 a day; our count's halves
    expect([
      r(86_996.9 - 84_906.1),
      r((86_996.9 - 84_906.1) / 16, 3),
      r(14 + 18, 0),
      r(37 + 35 + 1, 0),
    ]).toEqual(['2090.80', '130.675', '32', '73']);
    // Scenes: each window counts its days from its first date; the first card is frozen on the break day
    const days = (from: string, end: string) =>
      (Date.parse(end) - Date.parse(from)) / 86_400_000 + 1;
    const frozen = card('Same chart, two answers').chart!;
    const full = card('A false alarm').chart!;
    const real = card('A real one').chart!;
    const line = card('Draw it').quiz!.chart!;
    expect(days('2024-09-05', full.end)).toBe(full.bars);
    expect(days('2024-09-05', '2024-10-01')).toBe(27);
    expect(days('2021-11-01', real.end)).toBe(real.bars);
    expect(days('2026-09-28', line.end)).toBe(line.bars);
    // The swing low is a line, not a marker (its label crowded the close's, 2026-12-21)
    expect([frozen.freezeAt, frozen.planLine?.price, full.freezeAt, full.planLine?.price]).toEqual([
      '2024-10-01',
      62_676.36,
      undefined,
      62_676.36,
    ]);
    expect([real.planLine?.price, real.markers.length, line.markers.length]).toEqual([
      62_304.06, 2, 0,
    ]);
    // The draw card grades the two highs as a straight line, and its Try it is still pending
    expect(card('Draw it').quiz!.draw).toMatchObject({
      straight: 'high',
      buy: { date: '2026-10-05', price: 86_996.9 },
      sell: { date: '2026-10-21', price: 84_906.1 },
    });
    expect([l.tour, l.tryWidget]).toEqual([undefined, undefined]);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Answer positions: second, third, first, the moment second; the pick has three right
    expect(card('Name the lean').quiz!.correct).toBe(1);
    expect(card('Name the lean after a close').quiz!.correct).toBe(2);
    expect(card('Same rule, two endings').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('What changes a lean?').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(card('What changes a lean?').quiz!.tiles![0].right).toBe(false);
    // One new term, on its card; hindsight credited to Lesson 15; the analogy says where it stops matching
    expect(termIds(card('A lean, not a forecast').text ?? '')).toEqual(['bias']);
    expect(termIds(card('A real one').text ?? '')).toEqual(['hindsight']);
    expect(card('A real one').text).toMatch(/hindsight\]\] \(Lesson 15\)/);
    expect(card('A bend in the road').analogy?.text).toMatch(/One difference/);
    expect(card('A false alarm').text).toMatch(/slow false breakout \(Lesson 39\)/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 44/);
  });

  it('should keep Lesson 44’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-three-charts');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Case 1: 15.77 down to 7.97 (Bybit spot LINKUSDT, UTC days)
    expect(sums('Case 1: what came next')).toEqual([
      '15.77 − 7.97 = 7.80',
      '7.80 ÷ 15.77 ≈ 0.4946',
      '0.4946 × 100 ≈ 49.46',
    ]);
    // Case 2: the bounce from the low, and the fall from the 6 October high to the wick low (SOLUSDT)
    expect(sums('Case 2: a 23% bounce')).toEqual([
      '235.00 − 190.83 = 44.17',
      '44.17 ÷ 190.83 ≈ 0.2315',
      '0.2315 × 100 ≈ 23.15',
    ]);
    expect(sums('Case 2: what came next')).toEqual([
      '237.81 − 157.00 = 80.81',
      '80.81 ÷ 237.81 ≈ 0.3398',
      '0.3398 × 100 ≈ 33.98',
    ]);
    // Case 3: the rise from the 31 July close to the 22 August high, and the gap under the swing low
    expect(sums('Case 3: what came next')).toEqual([
      '12.61 − 8.17 = 4.44',
      '4.44 ÷ 8.17 ≈ 0.5435',
      '0.5435 × 100 ≈ 54.35',
    ]);
    expect([
      r(15.77 - 7.97),
      r((15.77 - 7.97) / 15.77, 4),
      r(235 - 190.83),
      r(44.17 / 190.83, 4),
      r(253.49 - 234.74),
      r(237.81 - 157),
      r(80.81 / 237.81, 4),
      r(12.61 - 8.17),
      r(4.44 / 8.17, 4),
      r(8.265 - 8.173, 3),
      r(((8.265 - 8.173) / 8.265) * 100, 1),
    ]).toEqual([
      '7.80',
      '0.4946',
      '44.17',
      '0.2315',
      '18.75',
      '80.81',
      '0.3398',
      '4.44',
      '0.5435',
      '0.092',
      '1.1',
    ]);
    // Scenes: each window counts its days from its first date; every case is frozen on its card and open on its reveal
    const days = (from: string, end: string) =>
      (Date.parse(end) - Date.parse(from)) / 86_400_000 + 1;
    const one = card('Case 1: which part?').chart!;
    const oneNext = card('Case 1: what came next').chart!;
    const two = card('Case 2: a 23% bounce').chart!;
    const twoNext = card('Case 2: what came next').chart!;
    const three = card('Case 3: a thin break').chart!;
    const threeNext = card('Case 3: what came next').chart!;
    expect(days('2026-09-21', oneNext.end)).toBe(oneNext.bars);
    expect(days('2025-09-01', twoNext.end)).toBe(twoNext.bars);
    expect(days('2026-07-01', threeNext.end)).toBe(threeNext.bars);
    expect([one.symbol, one.freezeAt, one.end, one.bars]).toEqual([
      'LINKUSDT',
      '2026-11-19',
      oneNext.end,
      oneNext.bars,
    ]);
    expect([two.symbol, two.freezeAt, two.end, two.planLine?.price]).toEqual([
      'SOLUSDT',
      '2025-10-02',
      twoNext.end,
      253.49,
    ]);
    expect([three.symbol, three.freezeAt, three.planLine?.price, three.bars]).toEqual([
      'LINKUSDT',
      '2026-07-31',
      8.265,
      threeNext.bars,
    ]);
    for (const next of [oneNext, twoNext, threeNext]) expect(next.freezeAt).toBeUndefined();
    // No marker on a frozen chart is later than its freeze day, so nothing is given away
    for (const frozen of [one, two, three]) {
      for (const m of frozen.markers) expect(m.date <= frozen.freezeAt!, m.text).toBe(true);
    }
    expect([oneNext.fallback, twoNext.fallback, threeNext.fallback]).toEqual([
      'downLine',
      'dipOrTurn',
      'zigzag',
    ]);
    expect(l.moment.chart!.freezeAt).toBe('2025-10-02');
    // Answer positions: fourth, second, first, the moment third; the pick has three right, none first
    expect(card('Name the part').quiz!.correct).toBe(3);
    expect(card('Bounce or turn?').quiz!.correct).toBe(1);
    expect(card('What does your lean say?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(2);
    expect(l.momentAfter).toBe(8);
    // Case 1 asks for the price that changes the lean, before its reveal
    const flip = card('Which price changes it?').quiz!;
    expect(flip.options[flip.correct]).toBe('A close above 9.41, the last swing high');
    expect(l.cards.findIndex((c) => c.title === 'Which price changes it?')).toBeLessThan(
      l.cards.findIndex((c) => c.title === 'Case 1: what came next')
    );
    // The routine comes before the cases, and the Your call before case 2's reveal (review 2026-12-21)
    expect(l.cards[2].title).toBe('The read, three questions longer');
    expect(l.cards[l.momentAfter!].title).toBe('Bounce or turn?');
    expect(l.cards[l.momentAfter! + 1].title).toBe('Case 2: what came next');
    const pick = card('The questions this chapter added').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles![0].right).toBe(false);
    // Callbacks name the built lessons’ words: four parts, hindsight from Lesson 15, relative volume from Lesson 36
    expect(card('Name the part').quiz!.question).toMatch(/a base, a climb, a stall and a fall/);
    expect(termIds(card('Case 1: what came next').text ?? '')).toEqual(['hindsight']);
    expect(card('Case 1: what came next').text).toMatch(/hindsight\]\], from Lesson 15/);
    expect(termIds(card('Case 3: a thin break').text ?? '')).toEqual(['relative-volume']);
    expect(card('Case 2: what came next').text).toMatch(
      /high was 237\.81, lower than the top of 253\.49.*157\.00.*did not close above 253\.49.*We name no cause/
    );
    // No new term, no practice offer, no Try it; the chapter’s checkpoint comes next
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget]).toEqual([undefined, undefined]);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the chapter checkpoint/);
  });

  it('should keep Lesson 45’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-turn-shapes');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The SOL target: the height of the double top, then the same distance under the neckline (Bybit spot, UTC days)
    expect(card('Math: the SOL target').math!.steps.map((x) => x.sum)).toEqual([
      '210.25 − 162.39 = 47.86',
      '162.39 − 47.86 = 114.53',
    ]);
    expect([r(210.25 - 162.39), r(162.39 - 47.86)]).toEqual(['47.86', '114.53']);
    // The BTC double bottom: two stops, one target
    expect(card('Where the stop goes').math!.steps.map((x) => x.sum)).toEqual([
      '93,444.20 − 74,500.00 = 18,944.20',
      '103,047.00 − 93,444.20 = 9,602.80',
      '9,602.80 ÷ 18,944.20 ≈ 0.51',
    ]);
    expect(card('A nearer stop').math!.steps.map((x) => x.sum)).toEqual([
      '93,444.20 − 88,773.50 = 4,670.70',
      '9,602.80 ÷ 4,670.70 ≈ 2.06',
    ]);
    expect([
      r(93_444.2 - 74_500),
      r(103_047 - 93_444.2),
      r(9_602.8 / 18_944.2),
      r(93_444.2 - 88_773.5),
      r(9_602.8 / 4_670.7),
      // Height, target, and the shares on the cards
      r(88_773.5 - 74_500),
      r(88_773.5 + (88_773.5 - 74_500)),
      r(((76_589.78 - 74_500) / 76_589.78) * 100),
      r(((93_444.2 - 88_773.5) / 88_773.5) * 100),
      r((4_670.7 / 93_444.2) * 100, 1),
      r(((210.25 - 204.51) / 210.25) * 100),
      r(((162.39 - 153.19) / 162.39) * 100),
      r((98.39 / 88.1 - 1) * 100, 1),
      r(((81.4 - 81.27) / 81.4) * 100),
      r(81.4 - (98.39 - 81.4)),
    ]).toEqual([
      '18944.20',
      '9602.80',
      '0.51',
      '4670.70',
      '2.06',
      '14273.50',
      '103047.00',
      '2.73',
      '5.26',
      '5.0',
      '2.73',
      '5.67',
      '11.7',
      '0.16',
      '64.41',
    ]);
    // Our count: 47 of 85 reached the target (55%), 35 of 85 came back (41%), 41 of 85 went the shape's way (48%)
    expect([r((47 / 85) * 100, 0), r((35 / 85) * 100, 0), r((41 / 85) * 100, 0)]).toEqual([
      '55',
      '41',
      '48',
    ]);
    const count = card('We counted: necklines').text ?? '';
    expect(count).toMatch(/85 closes beyond a neckline.*About half reached the measured target/);
    expect(count).toMatch(/A random day, with no shape, did just as well\..*not a rule/);
    expect(Math.round((47 / 85) * 10)).toBeGreaterThanOrEqual(5);
    expect(Math.round((47 / 85) * 10)).toBeLessThanOrEqual(6);
    expect(card('What does the count say?').quiz!.explain).toMatch(/55%.*56%.*48% against 50%/);
    // Scenes: bar counts by date arithmetic, the freeze day inside the window, a fallback that matches the shape
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart!;
    expect(scene('Twice at the same height').bars).toBe(days('2024-02-01', '2024-04-03'));
    expect(scene('Two tops and a dip').bars).toBe(days('2024-02-01', '2024-04-03'));
    expect(scene('The close that matters').bars).toBe(days('2024-02-01', '2024-04-12'));
    expect(scene('Math: the SOL target').bars).toBe(days('2024-02-01', '2024-04-14'));
    expect(scene('Turned upside down').bars).toBe(days('2025-03-01', '2025-05-15'));
    expect(scene('Where the stop goes').bars).toBe(days('2025-03-01', '2025-05-08'));
    expect(scene('A real one, and a catch').bars).toBe(days('2026-04-01', '2026-06-10'));
    expect(scene('Two tops and a dip').planLine).toEqual({ price: 162.39, label: 'Neckline' });
    expect(scene('Turned upside down').planLine?.price).toBe(88_773.5);
    expect(scene('A real one, and a catch').planLine?.price).toBe(81.4);
    expect(scene('Twice at the same height').fallback).toBe('measuredMove');
    expect(scene('Turned upside down').fallback).toBe('measuredMoveUp');
    expect(scene('A real one, and a catch').fallback).toBe('headShoulders');
    const plan = card('Buy or sell: 22 April').quiz!;
    expect([plan.chart!.freezeAt, plan.chart!.end, plan.correct]).toEqual([
      '2025-04-22',
      '2025-05-15',
      0,
    ]);
    expect(plan.plan).toMatch(/87,514\.40.*93,444\.20/);
    // Answer positions: second, third, second, the pick has three right and none first, the moment second
    expect(card('Which close counts?').quiz!.correct).toBe(1);
    expect(card('What does the count say?').quiz!.correct).toBe(2);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    const pick = card('What a close under the neckline tells you').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles!.slice(0, 3).filter((t) => t.right)).toHaveLength(1);
    expect(card('Match: shape to words').quiz!.pairs).toHaveLength(4);
    // The five new terms, each on its own card (two on the first), and no Try it or practice offer
    expect(termIds(card('Two tops and a dip').text ?? '')).toEqual(['double-top', 'neckline']);
    expect(termIds(card('How far might it go?').text ?? '')).toEqual(['measured-move']);
    expect(termIds(card('Turned upside down').text ?? '')).toEqual(['double-bottom']);
    expect(termIds(card('Three peaks').text ?? '')).toEqual(['head-and-shoulders']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's shelf. A wick is no break (Lesson 39); hindsight is Lesson 15's
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['The close that matters', 'tock'],
    ]);
    expect(card('The close that matters').text).toMatch(/a wick, not a break \(Lesson 39\)/);
    expect(card('Math: the SOL target').math!.answer).toMatch(/hindsight \(Lesson 15\)/);
    // Callbacks name the lessons that teach them: the stop (32), size (35), reward against risk (22), the plan (28)
    const stop = card('Where the stop goes');
    expect(stop.text).toMatch(/Lesson 32 puts it just beyond the last swing point/);
    expect(stop.math!.answer).toMatch(/Lesson 22.*Lesson 35/);
    const near = card('A nearer stop');
    expect(near.text).toMatch(/Lesson 28 asks for the price that proves the plan wrong/);
    expect(near.math!.answer).toMatch(/stop’s place sets what a shape pays.*Lesson 39/);
    expect(l.cards.indexOf(near)).toBe(l.cards.indexOf(stop) + 1);
    // Built text of those lessons backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-read-chart')).toMatch(/just beyond the swing point/);
    expect(built('lesson-engulfing')).toMatch(/Math: a wide stop, a small size/);
    expect(built('lesson-breakouts')).toMatch(/not a wick poking out of it/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 46/);
  });

  it('should keep Lesson 46’s sums, scenes, lines and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-pause-shapes');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The box: height, target, and the break's share (Bybit spot, UTC days)
    expect(card('The way out, and a measure').math!.steps.map((x) => x.sum)).toEqual([
      '66,968.50 − 61,308.80 = 5,659.70',
      '66,968.50 + 5,659.70 = 72,628.20',
      '69,338.40 − 66,968.50 = 2,369.90',
      '2,369.90 ÷ 66,968.50 ≈ 0.0354',
      '0.0354 × 100 ≈ 3.54',
    ]);
    expect([
      r(66_968.5 - 61_308.8),
      r(66_968.5 + 5_659.7),
      r(69_338.4 - 66_968.5),
      r(2_369.9 / 66_968.5, 4),
      r((2_369.9 / 66_968.5) * 100),
      r(40 - 34),
      r(40 + (40 - 34)),
      r(41.2 + 6),
      r(41.2 - 6),
    ]).toEqual([
      '5659.70',
      '72628.20',
      '2369.90',
      '0.0354',
      '3.54',
      '6.00',
      '46.00',
      '47.20',
      '35.20',
    ]);
    for (const step of card('The way out, and a measure').math!.steps)
      expect(step.label.length).toBeLessThanOrEqual(24);
    // Our counts, as the cards and pictures say them
    expect([
      r((22 / 42) * 100, 0),
      r((1_802 / 3_390) * 100, 0),
      r((17 / 22) * 100, 0),
      r((12 / 18) * 100, 0),
      r((23 / 40) * 100, 1),
      r((15 / 40) * 100, 1),
    ]).toEqual(['52', '53', '77', '67', '57.5', '37.5']);
    expect(card('We counted: do pauses carry on?').text).toMatch(
      /42 pauses.*About half broke the same way.*did not carry the move on more than chance.*not a rule/
    );
    expect(Math.round((22 / 42) * 10)).toBe(5);
    expect(card('We counted: wedges').text).toMatch(
      /17 times in 22.*12 times in 18.*Random days with lines just as far apart leaned the same way, only less.*can be luck.*not a rule/
    );
    // Scenes: bar counts by date arithmetic, a marker on every real candle's date, two sloped lines on the wedges
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart!;
    expect(scene('Six weeks going nowhere').bars).toBe(days('2026-07-05', '2026-08-18'));
    expect(scene('Six weeks going nowhere').freezeAt).toBeUndefined();
    expect(scene('Draw the box').bars).toBe(days('2026-07-05', '2026-08-18'));
    expect(scene('Draw the box').levels).toEqual([
      { price: 66_968.5, label: 'Ceiling' },
      { price: 61_308.8, label: 'Floor' },
    ]);
    expect(scene('The way out, and a measure').bars).toBe(days('2026-07-05', '2026-08-21'));
    expect(scene('The way out, and a measure').planLine).toEqual({
      price: 66_968.5,
      label: 'Ceiling',
    });
    const rising = scene('Both lines rise: a rising wedge');
    const falling = scene('Both lines fall: a falling wedge');
    expect(rising.bars).toBe(days('2024-08-25', '2024-10-10'));
    expect(falling.bars).toBe(days('2026-03-01', '2026-04-20'));
    for (const wedge of [rising, falling]) {
      expect(wedge.trendLine).toBeUndefined();
      expect(wedge.trendLines).toHaveLength(2);
      expect(wedge.fallback).toBe('pauseShapes');
    }
    // The lines are the ones the card says: the rising pair joins the 13 and 27 Sep highs and the 16 and 26 Sep lows,
    // pushed on to 30 Sep; the falling pair the 17 Mar and 1 Apr highs and the 22 Mar and 2 Apr lows, on to 5 Apr
    const line = (a: [number, number], b: [number, number], at: number) =>
      a[1] + ((b[1] - a[1]) / (b[0] - a[0])) * (at - a[0]);
    const [ru, rl] = rising.trendLines!;
    expect([ru.to.price, rl.to.price]).toEqual([
      Number(line([13, 60_628.71], [27, 66_586.26], 30).toFixed(2)),
      Number(line([16, 57_471.2], [26, 62_676.36], 30).toFixed(2)),
    ]);
    const [fu, fl] = falling.trendLines!;
    expect([fu.to.price, fl.to.price]).toEqual([
      Number(line([17, 76_030], [32, 69_335.1], 36).toFixed(2)),
      Number(line([22, 67_350], [33, 65_702.1], 36).toFixed(2)),
    ]);
    // The closes against those lines: 2.24% under, 2.20% over
    expect([
      r(((64_758.42 - 63_309.05) / 64_758.42) * 100),
      r(((69_035.3 - 67_549.79) / 67_549.79) * 100),
    ]).toEqual(['2.24', '2.20']);
    expect(rising.markers.map((m) => m.date)).toContain('2024-09-30');
    expect(falling.markers.map((m) => m.date)).toContain('2026-04-05');
    // Answer positions: third, fourth, the pick has three right and one in the first three, the Your call second
    expect(card('Where is the target?').quiz!.correct).toBe(2);
    expect(card('What does the count say?').quiz!.correct).toBe(3);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    const pick = card('What a pause can tell you').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles!.slice(0, 3).filter((t) => t.right)).toHaveLength(1);
    expect(card('Match: shape to words').quiz!.pairs).toHaveLength(4);
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    // The three new terms, each on its own card, and the reused ones named from their lessons
    expect(termIds(card('Draw the box').text ?? '')).toEqual(['rectangle']);
    expect(termIds(card('The way out, and a measure').text ?? '')).toEqual([
      'measured-move',
      'hindsight',
    ]);
    expect(termIds(card('Both lines rise: a rising wedge').text ?? '')).toEqual(['rising-wedge']);
    expect(termIds(card('Both lines fall: a falling wedge').text ?? '')).toEqual(['falling-wedge']);
    expect(termIds(card('Two lines side by side').text ?? '')).toEqual([]);
    // The order the last quiz asks for is shown first, on its own card (2026-12-23)
    expect(card('How to read a pause').text).toMatch(
      /swing highs and lows.*line.*level or squeeze.*prove your reading wrong.*wait for a close/
    );
    expect(l.cards.indexOf(card('How to read a pause'))).toBeLessThan(
      l.cards.indexOf(card('Put the steps in order'))
    );
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Pulin's steps. A close, not a wick (Lesson 39); hindsight is Lesson 15's
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Both lines rise: a rising wedge', 'tick'],
    ]);
    expect(card('The way out, and a measure').text).toMatch(/a close, not a wick \(Lesson 39\)/);
    expect(card('The way out, and a measure').text).toMatch(/from Lesson 15/);
    expect(card('The way out, and a measure').text).toMatch(/about 29% \(Lesson 42\)/);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-swings-trends')).toMatch(/sideways/);
    expect(built('lesson-market-cycle')).toMatch(/after a fall of about 29%/);
    expect(built('lesson-market-cycle')).toMatch(/66,968\.50/);
    expect(built('lesson-turn-shapes')).toMatch(
      /measure the same distance again from the neckline/
    );
    expect(built('lesson-dip-bounce')).toMatch(/pullback/);
    expect(built('lesson-breakouts')).toMatch(/not a wick poking out of it/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 47/);
  });

  it('should keep Lesson 47’s sums, scenes, lines, counts and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-triangles');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The BTC triangle: the gap at the start, the target, and the close's share over the ceiling (Bybit spot, UTC days)
    expect(card('The way out, and a target').math!.steps.map((x) => x.sum)).toEqual([
      '38,470.71 − 34,601.00 = 3,869.71',
      '38,470.71 + 3,869.71 = 42,340.42',
      '38,685.00 − 38,470.71 = 214.29',
      '214.29 ÷ 38,470.71 ≈ 0.0056',
      '0.0056 × 100 ≈ 0.56',
    ]);
    for (const step of card('The way out, and a target').math!.steps)
      expect(step.label.length).toBeLessThanOrEqual(24);
    expect([
      r(38_470.71 - 34_601),
      r(38_470.71 + 3_869.71),
      r(38_685 - 38_470.71),
      r(214.29 / 38_470.71, 4),
      r((214.29 / 38_470.71) * 100),
      // The touches' spread, the rising line's slope and its 30 November value, the 22 November low under it
      r(((38_470.71 - 37_960.09) / 38_470.71) * 100),
      r((36_704.02 - 34_601) / 13),
      r(34_601 + 16 * ((36_704.02 - 34_601) / 13)),
      r(34_601 + 8 * ((36_704.02 - 34_601) / 13) - 35_617),
      r(36_704.02 - 34_601),
      // SunCoin: the highs sit within 1%
      r(((50.5 - 50) / 50.5) * 100),
    ]).toEqual([
      '3869.71',
      '42340.42',
      '214.29',
      '0.0056',
      '0.56',
      '1.33',
      '161.77',
      '37189.33',
      '278.17',
      '2103.02',
      '0.99',
    ]);
    // SOL: the falling line (−0.264 a day from 17 April) at 5 May, and the close over it
    expect([r(90.74 + 18 * ((88.1 - 90.74) / 10)), r(86.31 - 85.99)]).toEqual(['85.99', '0.32']);
    // Our count, as the cards and the picture say it
    expect([r((8 / 19) * 100, 0), r((4 / 10) * 100, 0), r((23 / 36) * 100, 0)]).toEqual([
      '42',
      '40',
      '64',
    ]);
    expect(card('We counted: triangles').text).toMatch(
      /36 triangle breaks.*8 times in 19.*4 in 10.*A random day did a bit better.*64% of the time, against 56%.*our own test, not a rule/
    );
    expect(card('What does the count say?').quiz!.explain).toMatch(
      /8 times in 19.*4 in 10.*64% against 56%/
    );
    // Scenes: bar counts by date arithmetic, one flat line and one sloped line, a fallback that matches the shape
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart ?? card(title).quiz!.chart!;
    expect(scene('Two weeks of narrowing').bars).toBe(days('2023-10-20', '2023-11-30'));
    expect(scene('A flat ceiling, rising lows').bars).toBe(days('2023-10-20', '2023-11-30'));
    expect(scene('The way out, and a target').bars).toBe(days('2023-10-20', '2023-12-04'));
    expect(scene('Draw the rising line').bars).toBe(days('2023-10-20', '2023-11-30'));
    expect(scene('A flat floor, falling tops').bars).toBe(days('2026-04-01', '2026-05-15'));
    for (const title of ['A flat ceiling, rising lows', 'The way out, and a target']) {
      expect(scene(title).planLine).toEqual({ price: 38_470.71, label: 'Ceiling 38,470.71' });
      expect(scene(title).trendLine).toEqual({
        from: { date: '2023-11-14', price: 34_601 },
        to: { date: '2023-11-30', price: 37_189.33 },
      });
      expect(scene(title).trendLines).toBeUndefined();
    }
    expect(scene('Draw the rising line').planLine).toBeUndefined();
    expect(scene('Draw the rising line').trendLine).toBeUndefined();
    expect(scene('A flat floor, falling tops').planLine?.price).toBe(81.4);
    expect(scene('A flat floor, falling tops').trendLine?.to.price).toBe(85.99);
    // The card names three touches and three swing lows; the small chart labels the first and last of each (the middle ones crowd)
    expect(scene('A flat ceiling, rising lows').markers.map((m) => m.date)).toEqual([
      '2023-11-15',
      '2023-11-29',
      '2023-11-14',
      '2023-11-27',
    ]);
    expect(scene('The way out, and a target').markers.map((m) => m.text)).toEqual([
      'Close 38,685.00',
      'High 42,418.42',
    ]);
    for (const title of [
      'Two weeks of narrowing',
      'A flat ceiling, rising lows',
      'The way out, and a target',
      'A flat floor, falling tops',
    ])
      expect(scene(title).fallback).toBe('triangleTrio');
    // The draw: two swing lows, a straight line
    const draw = card('Draw the rising line').quiz!.draw!;
    expect([draw.buy.date, draw.buy.price, draw.sell.date, draw.sell.price, draw.straight]).toEqual(
      ['2023-11-14', 34_601, '2023-11-27', 36_704.02, true]
    );
    // Answer positions: third, first, the pick has three right and one in the first three, the Your call second
    expect(card('Name this triangle').quiz!.correct).toBe(2);
    expect(card('What does the count say?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    const pick = card('Which three make a triangle usable?').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles!.slice(0, 3).filter((t) => t.right)).toHaveLength(1);
    expect(card('Match: shape to lines').quiz!.pairs).toHaveLength(4);
    // The three new terms, each on its own card, and the reused ones named from their lessons
    expect(termIds(card('A flat ceiling, rising lows').text ?? '')).toEqual(['ascending-triangle']);
    expect(termIds(card('A flat floor, falling tops').text ?? '')).toEqual(['descending-triangle']);
    expect(termIds(card('Both lines lean in').text ?? '')).toEqual(['symmetrical-triangle']);
    expect(termIds(card('The way out, and a target').text ?? '')).toEqual([
      'breakout',
      'measured-move',
    ]);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's spring
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Both lines lean in', 'tock'],
    ]);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-swings-trends')).toMatch(/known as a swing high only after/);
    expect(built('lesson-read-chart')).toMatch(/a wick is not a close/);
    expect(built('lesson-floors-ceilings')).toMatch(
      /Each time price reaches it and turns away is a touch/
    );
    expect(built('lesson-breakouts')).toMatch(/25 of 40 against 20 of 55/);
    expect(built('lesson-breakouts')).toMatch(
      /loud breaks, 1\.5 times or more, failed about 4 in 10 times\. The rest failed about 6 in 10/
    );
    expect(built('lesson-volume-check')).toMatch(/only copies the candle/);
    expect(built('lesson-turn-shapes')).toMatch(
      /measure the same distance again from the neckline/
    );
    expect(built('lesson-pause-shapes')).toMatch(/Both lines rise/);
    expect(card('Two lines you already know').text).toMatch(
      /two lines from swing points, a close outside, and a stop and size written first/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 48/);
  });

  it('should keep Lesson 48’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-21)', () => {
    const l = getLesson('lesson-pattern-fails');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The wrong price's distance from the 15 September close (Bybit spot, UTC days)
    const math = card('Math: how far was the wrong price?').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '11.967 − 10.886 = 1.081',
      '1.081 ÷ 10.886 ≈ 0.0993',
      '0.0993 × 100 ≈ 9.9',
    ]);
    for (const step of math.steps) expect(step.label.length).toBeLessThanOrEqual(24);
    expect([
      r(11.967 - 10.886, 3),
      r(1.081 / 10.886, 4),
      r((1.081 / 10.886) * 100, 1),
      // The closes' shares under and over the lines, the three-quarters of a percent of SOL, the SunCoin close
      r(((10.91 - 10.886) / 10.91) * 100),
      r((11.059 / 10.91 - 1) * 100),
      r(((97.39 - 96.89) / 97.39) * 100),
      r(((110.58 - 107.37) / 110.58) * 100),
      r((24.07 / 24 - 1) * 100, 1),
    ]).toEqual(['1.081', '0.0993', '9.9', '0.22', '1.37', '0.51', '2.90', '0.3']);
    // 15 September: the four coins' falls, as the card rounds them
    expect([
      r((75_645 / 78_196.5 - 1) * 100, 1),
      r((2_398.13 / 2_515.74 - 1) * 100, 1),
      r((96.89 / 102.56 - 1) * 100, 1),
      r((10.886 / 11.519 - 1) * 100, 1),
    ]).toEqual(['-3.3', '-4.7', '-5.5', '-5.5']);
    // Our count, as the cards and the picture say it
    expect([
      r((65 / 165) * 100, 0),
      r((26 / 43) * 100, 0),
      r((39 / 122) * 100, 0),
      r((31 / 87) * 100, 0),
      r((33 / 75) * 100, 0),
      r((723 / 1_304) * 100, 0),
    ]).toEqual(['39', '60', '32', '36', '44', '55']);
    expect(26 + 39).toBe(65);
    expect(43 + 122).toBe(165);
    expect(card('We counted: did the breaks hold?').text).toMatch(
      /165 breaks.*4 in 10\*\* came back inside within five days.*less than 1% past the line.*6 in 10\*\*.*not a rule/
    );
    expect([(65 / 165) * 10, (26 / 43) * 10].map((n) => Math.round(n))).toEqual([4, 6]);
    expect(card('With or against the bigger move?').text).toMatch(
      /31 of 87 times \(36%\).*33 of 75 \(44%\).*Three breaks.*luck/
    );
    // Scenes: bar counts by date arithmetic, the freeze day inside the window, fallbacks that match the shape
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart!;
    expect(scene('Barely under the line').bars).toBe(days('2026-08-24', '2026-09-28'));
    expect(scene('Barely under the line').freezeAt).toBe('2026-09-15');
    expect(scene('It came back').bars).toBe(days('2026-08-24', '2026-09-16'));
    expect(scene('The price that proves it wrong').bars).toBe(days('2026-08-24', '2026-09-28'));
    expect(scene('Math: how far was the wrong price?').planLine?.price).toBe(11.967);
    expect(scene('Each shape has a wrong price').bars).toBe(days('2026-08-15', '2026-09-18'));
    expect(scene('Each shape has a wrong price').planLine?.price).toBe(97.39);
    // Every wrong price the match quiz asks for is shown first (2026-12-23)
    expect(card('Each shape has a wrong price').text).toMatch(
      /above the right shoulder.*above the higher top.*under the lower bottom.*under its rising line/
    );
    expect(scene('Two shapes, one market day').bars).toBe(days('2026-08-24', '2026-09-16'));
    expect(scene('Two shapes, one market day').beside!.bars).toBe(days('2026-08-15', '2026-09-16'));
    expect(scene('Barely under the line').fallback).toBe('headShoulders');
    expect(scene('Each shape has a wrong price').fallback).toBe('floorCeiling');
    expect(card('Faces in the clouds').text).toMatch(/double top.*Same candles, two readings/);
    // Answer positions: fourth, first, the pick has three right and one in the first three, third, the Your call second
    expect(card('Which close proves it wrong?').quiz!.correct).toBe(3);
    expect(card('What does the count say?').quiz!.correct).toBe(0);
    expect(card('What was it?').quiz!.correct).toBe(2);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(4);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    const pick = card('Signs a shape may be failing').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles!.slice(0, 3).filter((t) => t.right)).toHaveLength(1);
    expect(card('Match: shape to wrong price').quiz!.pairs).toHaveLength(4);
    // No new term: the two reused ones are named from their lessons, and no card offers a practice or a Try it
    expect(termIds(card('It came back').text ?? '')).toEqual(['false-breakout']);
    expect(termIds(card('The price that proves it wrong').text ?? '')).toEqual(['hindsight']);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's clouds
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Faces in the clouds', 'tock'],
    ]);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-position-size')).toMatch(/stop/i);
    expect(built('lesson-bigger-picture')).toMatch(
      /Before you judge your coin, look at Bitcoin’s chart for the same days/
    );
    expect(built('lesson-swings-trends')).toMatch(/known as a swing high only after/);
    expect(built('lesson-read-chart')).toMatch(/a wick is not a close/);
    expect(built('lesson-breakouts')).toMatch(
      /25 of 40 against 20 of 55|Of the 40 that closed under 1%/
    );
    expect(built('lesson-breakouts')).toMatch(/back under the top within three days/);
    expect(built('lesson-volume-check')).toMatch(/only copies the candle/);
    expect(built('lesson-three-charts')).toMatch(/three questions/);
    expect(built('lesson-turn-shapes')).toMatch(
      /Lesson 28 asks for the price that proves the plan wrong/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Checkpoint: chart patterns/);
  });

  it('should keep Lesson 49’s sums, scenes, lines, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-indicators');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The 20 closes of 17 March to 5 April 2026 (Bybit spot, UTC days), their sum, line and distance
    const closes = [
      73_906.3, 71_248.4, 69_923.3, 70_509.9, 68_919.7, 67_862.0, 70_898.7, 70_561.5, 71_336.7,
      68_820.1, 66_408.2, 66_372.0, 66_011.9, 66_795.9, 68_281.5, 68_119.0, 66_903.1, 66_965.0,
      67_300.7, 69_035.3,
    ];
    expect(closes).toHaveLength(20);
    const sum = closes.reduce((t, c) => t + c, 0);
    const line = sum / 20;
    expect([r(sum), r(line), r(69_035.3 - line), r((69_035.3 - line) / line, 4)]).toEqual([
      '1376179.20',
      '68808.96',
      '226.34',
      '0.0033',
    ]);
    const math = card('Math: one day’s line').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '73,906.30 + … + 69,035.30 = 1,376,179.20',
      '1,376,179.20 ÷ 20 = 68,808.96',
      '69,035.30 − 68,808.96 = 226.34',
    ]);
    for (const step of math.steps) expect(step.label.length).toBeLessThanOrEqual(24);
    // The 15 May close against its line (the mean of the 20 closes ending 15 May), the share the cards omit
    expect(r(79_352.085 - 79_110.4, 3)).toBe('241.685');
    // The two lines on 19 May, four days after the price crossed on 15 May
    // 18 May: the 10-day line still over the 20-day line; 19 May: under it
    expect([79_724.47 > 79_363.65, 79_341.44 < 79_416.45]).toEqual([true, true]);
    expect(Date.parse('2026-05-19') - Date.parse('2026-05-15')).toBe(4 * 86_400_000);
    // Our count, as the card and the picture say it
    expect([
      r((28 / 52) * 100, 1),
      r((30 / 52) * 100, 1),
      r((1_010 / 1_966) * 100, 1),
      r(((78_455 - 47_426.6) / 78_455) * 100, 1),
    ]).toEqual(['53.8', '57.7', '51.4', '39.5']);
    const count = card('We counted: lines crossing').text ?? '';
    expect(count).toMatch(
      /crossed under the 20-day line 52 times.*higher 58% of the time; any day, 51%.*no warning.*not a rule/is
    );
    // The golden cross has its own card, right after the count (2026-12-23)
    expect(card('The golden cross').text).toMatch(
      /golden cross.*we found 5.*After 4, price was higher 90 days later\. After the newest, it was 39\.5% lower.*not a rule/is
    );
    expect(l.cards.indexOf(card('The golden cross'))).toBe(
      l.cards.indexOf(card('We counted: lines crossing')) + 1
    );
    expect(count).toMatch(/no warning/);
    expect(card('Two lines').text).toMatch(/79,341\.44.*79,416\.45.*four days after/);
    // Review 2026-12-22: the quiz on what a line uses comes before the sum that shows it
    const t49 = l.cards.map((c) => c.title);
    expect(t49.indexOf('What does the line use?')).toBe(t49.indexOf('Math: one day’s line') - 1);
    // Scenes: bar counts by date arithmetic, the lines asked for, a fallback that matches the picture
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart!;
    expect(scene('A chart with a line on it').bars).toBe(days('2026-03-22', '2026-05-20'));
    expect(scene('A chart with a line on it').lines).toEqual([
      { kind: 'sma', length: 20, label: '20-day line' },
    ]);
    expect(scene('Math: one day’s line').bars).toBe(days('2026-03-17', '2026-04-05'));
    expect(scene('Math: one day’s line').lines).toBeUndefined();
    expect(scene('A close across the line').markers.map((m) => m.date)).toEqual([
      '2026-04-05',
      '2026-05-15',
    ]);
    expect(scene('A close across the line').freezeAt).toBeUndefined();
    expect(scene('Two lines').lines?.map((x) => x.length)).toEqual([20, 10]);
    expect(scene('Two lines').markers.map((m) => m.date)).toEqual(['2026-05-19']);
    expect(days('2026-04-05', '2026-05-14')).toBe(40);
    expect(scene('A chart with a line on it').fallback).toBe('windowSlide');
    // Answer positions: second, first, match, the pick has three right and one in the first three, the Your call third
    expect(card('What does the line use?').quiz!.correct).toBe(1);
    expect(card('What does a close under the line say?').quiz!.correct).toBe(0);
    expect(card('Match: job to question').quiz!.pairs).toHaveLength(4);
    const pick = card('Which three things can a line do?').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles!.slice(0, 3).filter((t) => t.right)).toHaveLength(1);
    expect(l.moment.correct).toBe(2);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // Three new terms, each on one card; hindsight is named from Lesson 15 (not Lesson 3)
    expect(termIds(card('A sum, drawn as a line').text ?? '')).toEqual(['indicator']);
    expect(termIds(card('The simple moving average').text ?? '')).toEqual(['moving-average']);
    expect(termIds(card('A close across the line').text ?? '')).toEqual(['crossover', 'hindsight']);
    expect(card('A close across the line').text).toMatch(/hindsight\]\] \(Lesson 15\)/);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    // No Try it; one practice offer, on the card that teaches the line it adds
    expect(l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))).toEqual([
      ['The simple moving average', 'practice-indicator'],
    ]);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's season
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Think of it as a season', 'tock'],
    ]);
    // Statistics say plainly that a tool does not predict
    expect(card('They describe, they do not forecast').text).toMatch(/describes the past/);
    expect(card('They describe, they do not forecast').text).toMatch(/never a promise/);
    expect(l.moment.explain).toMatch(/tendency/);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-volatility-sizing')).toMatch(
      /Add up the last 14 daily ranges and divide by 14/
    );
    expect(built('lesson-chart-ideas')).toMatch(/A chart is a record/);
    expect(built('lesson-chart-ideas')).toMatch(/tendency/);
    expect(built('lesson-read-chart')).toMatch(
      /Sell if a day closes under the last swing low, 79,179\.80/
    );
    expect(built('lesson-doji-pause')).toMatch(/A candle is a draft until it/);
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-01')).toMatch(/volatility/);
    expect(built('lesson-volume-check')).toMatch(/volume/i);
    expect(built('lesson-trade-plan')).toMatch(/stop/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 50, “Early, late or noisy”/);
  });

  it('should keep Lesson 50’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-early-late');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The quiz and the math, worked here
    expect([30 / 5, 30 / 20, 30 / 50]).toEqual([6, 1.5, 0.6]);
    const math = card('Math: one day’s pull').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '1 ÷ 20 = 0.05',
      '1 ÷ 5 = 0.2',
      '10 × 0.05 = 0.50',
      '10 × 0.2 = 2.00',
    ]);
    expect([r(10 * 0.05), r(10 * 0.2), (10 * 0.2) / (10 * 0.05)]).toEqual(['0.50', '2.00', 4]);
    for (const step of math.steps) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // The 2 June fall: the line moved by (new close - dropped close) ÷ 20
    expect([r(66_754.8 - 71_407.5), r(((66_754.8 - 71_407.5) / 71_407.5) * 100, 1)]).toEqual([
      '-4652.70',
      '-6.5',
    ]);
    expect([
      r((66_754.8 - 79_322) / 20),
      r(75_734.6 - 76_362.96),
      r((75_734.6 / 76_362.96 - 1) * 100, 1),
    ]).toEqual(['-628.36', '-628.36', '-0.8']);
    expect([r(75_734.6 - 66_754.8), r(((75_734.6 - 66_754.8) / 75_734.6) * 100, 1)]).toEqual([
      '8979.80',
      '11.9',
    ]);
    expect([r((74_849.28 / 75_701.33 - 1) * 100, 1), r(2 / 21, 3)]).toEqual(['-1.1', '0.095']);
    // Our count: the share undone within 3 days
    expect([r((323 / 537) * 100, 0), r((97 / 217) * 100, 0), r((47 / 109) * 100, 0)]).toEqual([
      '60',
      '45',
      '43',
    ]);
    // Scenes: bars by date arithmetic, the lines asked for, a fallback that matches the picture
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = (title: string) => card(title).chart!;
    expect(scene('Eight flips against none').bars).toBe(days('2026-04-20', '2026-05-19'));
    expect(scene('Eight flips against none').lines?.map((x) => x.length)).toEqual([5, 20, 50]);
    expect(scene('A fall, and a line that barely noticed').bars).toBe(
      days('2026-04-12', '2026-06-10')
    );
    expect(scene('A fall, and a line that barely noticed').lines?.map((x) => x.length)).toEqual([
      20,
    ]);
    expect(scene('A fall, and a line that barely noticed').markers.map((m) => m.date)).toEqual([
      '2026-06-02',
    ]);
    expect(scene('The cost of being early').bars).toBe(days('2026-07-05', '2026-08-16'));
    expect(scene('The cost of being early').lines?.map((x) => x.length)).toEqual([5, 20]);
    for (const t of ['Eight flips against none', 'The cost of being early']) {
      expect(scene(t).fallback).toBe('earlyLate');
    }
    // Answer positions: second, third, first, the order, and the Your call second
    expect(card('Which line moves most?').quiz!.correct).toBe(1);
    expect(card('Which line gave the first sign?').quiz!.correct).toBe(2);
    expect(card('Which line fits?').quiz!.correct).toBe(0);
    expect(card('Match: line to character').quiz!.pairs).toHaveLength(4);
    expect(card('Order: use a line sensibly').quiz!.steps).toHaveLength(4);
    // The sum of a line's pull is shown before the question about it (2026-12-23)
    expect(l.cards.indexOf(card('Math: one day’s pull'))).toBe(
      l.cards.indexOf(card('Which line moves most?')) - 1
    );
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // Four new terms, at most two a card; hindsight from Lesson 15, never Lesson 3
    expect(termIds(card('Late by design').text ?? '')).toEqual([
      'lagging-indicator',
      'leading-indicator',
    ]);
    expect(termIds(card('The cost of being early').text ?? '')).toEqual(['whipsaw']);
    expect(termIds(card('Heavier at the end: the EMA').text ?? '')).toEqual([
      'exponential-moving-average',
    ]);
    expect(termIds(card('The price of waiting').text ?? '')).toEqual(['hindsight']);
    expect(card('The price of waiting').text).toMatch(/hindsight\]\] \(Lesson 15\)/);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    // No Try it and no practice offer: practice tour pending
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Pulin's weather vane
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Think of it as a weather vane', 'tick'],
    ]);
    // A tool that does not predict, said plainly
    expect(card('Late by design').text).toMatch(/always runs behind price/);
    expect(l.moment.explain).toMatch(/proves little/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-indicators')).toMatch(/average of the last 20|add the last 20 closes/i);
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-trading-speeds')).toMatch(/the clock a trader works by/);
    expect(built('lesson-trade-plan')).toMatch(/stop/i);
    expect(built('lesson-swings-trends')).toMatch(/known|late/i);
    expect(built('lesson-breakouts')).toMatch(/false breakout/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 51/);
  });

  it('should keep Lesson 51’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-price-volume');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The climb: close 12 April to 10 May 2026, and the two weeks' mean volume
    expect([r(82_215.5 / 70_742.7 - 1, 3), r(7_379.56 / 11_439.58 - 1, 3)]).toEqual([
      '0.162',
      '-0.355',
    ]);
    // The tally over 4 to 8 May: add on an up close, take away on a down close, volumes as the card says them
    const days: [number, boolean][] = [
      [11_030.35, true],
      [7_011.13, true],
      [7_990.61, true],
      [8_293.15, false],
      [7_633.98, true],
    ];
    let tally = 0;
    const tallies = days.map(
      ([v, up]) => (tally = Math.round((tally + (up ? v : -v)) * 100) / 100)
    );
    expect(tallies).toEqual([11_030.35, 18_041.48, 26_032.09, 17_738.94, 25_372.92]);
    const math = card('Math: five days of the running total').math!;
    expect(math.steps.map((x) => x.sum.split(' = ')[1])).toEqual(
      tallies.map((t) => t.toLocaleString('en-US', { minimumFractionDigits: 2 }))
    );
    expect(r(119_616.84 - 84_546.21)).toBe('35070.63');
    // VWAP of SunCoin against a plain average
    expect([
      10 * 1,
      12 * 3,
      11 * 2,
      10 + 36 + 22,
      1 + 3 + 2,
      r(68 / 6),
      (10 + 12 + 11) / 3,
    ]).toEqual([10, 36, 22, 68, 6, '11.33', 11]);
    const vwap = card('Math: VWAP against a plain average').math!;
    expect(vwap.steps.map((x) => x.sum)).toEqual([
      '10 × 1 = 10',
      '12 × 3 = 36',
      '11 × 2 = 22',
      '10 + 36 + 22 = 68',
      '1 + 3 + 2 = 6',
      '68 ÷ 6 ≈ 11.33',
    ]);
    for (const step of [...math.steps, ...vwap.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Our count, as the card and the picture say it
    expect([
      r((39 / 68) * 100, 1),
      r((32 / 81) * 100, 1),
      r((47 / 70) * 100, 1),
      r((38 / 64) * 100, 1),
      r((34 / 68) * 100, 1),
      r((23 / 50) * 100, 1),
    ]).toEqual(['57.4', '39.5', '67.1', '59.4', '50.0', '46.0']);
    expect(card('We counted').text).toMatch(
      /big crowd.*about 6 in 10 times.*below-usual crowd: 4 in 10.*10 of 12 such checks, the bigger crowd did better.*a tilt, not a rule/
    );
    expect([(39 / 68) * 10, (32 / 81) * 10].map((n) => Math.round(n))).toEqual([6, 4]);
    // The two disagreements: ten days on
    expect([r((116_935.1 / 120_146.4 - 1) * 100, 1), r((25.782 / 19.895 - 1) * 100, 1)]).toEqual([
      '-2.7',
      '29.6',
    ]);
    expect(120_146.4 - 118_348.4 > 0).toBe(true);
    // Scenes: bars by date arithmetic, a fallback that matches the picture, no lines drawn
    const days2 = (from: string, to: string) =>
      (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    const scene = card('When they disagree').chart!;
    expect(scene.bars).toBe(days2('2025-07-24', '2025-08-22'));
    expect(scene.beside!.bars).toBe(days2('2025-07-20', '2025-08-18'));
    expect([scene.fallback, scene.beside!.fallback]).toEqual(['obvPanel', 'obvPanel']);
    expect(scene.lines).toBeUndefined();
    expect(days2('2026-04-12', '2026-05-10') - 1).toBe(28);
    // Answer positions: second, third, match, order, pick (three right, not first), the Your call first
    expect(card('A lower close on 9,000 coins').quiz!.correct).toBe(1);
    expect(card('Thinner, yet still leaning up?').quiz!.correct).toBe(2);
    expect(card('Match: reading to meaning').quiz!.pairs).toHaveLength(4);
    expect(card('Order: a read, step by step').quiz!.steps).toHaveLength(5);
    const pick = card('A second line adds something when').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles![0].right).toBe(false);
    expect(l.moment.correct).toBe(0);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // Two new terms, one card each; hindsight is named from Lesson 15 (not Lesson 3)
    expect(termIds(card('A running total of the crowd').text ?? '')).toEqual(['on-balance-volume']);
    expect(termIds(card('Math: VWAP against a plain average').text ?? '')).toEqual(['vwap']);
    expect(termIds(card('A price line weighted by the crowd').text ?? '')).toEqual([]);
    // Review 2026-12-22: the sum comes before the settings, the title says a thinner crowd (not half), VWAP stays a price average
    const titles = l.cards.map((c) => c.title);
    expect(titles.indexOf('Math: VWAP against a plain average')).toBe(
      titles.indexOf('A price line weighted by the crowd') - 1
    );
    expect(l.cards[0].title).toBe('Up 16%, on a thinner crowd');
    expect(card('A price line weighted by the crowd').text).toMatch(/still an average of price/);
    expect(termIds(card('Two kinds of input').text ?? '')).toEqual(['volume']);
    expect(termIds(card('When they disagree').text ?? '')).toEqual(['hindsight']);
    expect(card('When they disagree').text).toMatch(/from Lesson 15/);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    // No Try it and no practice offer: practice tour pending
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's shop
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Two kinds of input', 'tock'],
    ]);
    // A tool that does not predict, said plainly; nothing is promised
    expect(card('We counted').text).toMatch(/a tilt, not a rule/);
    expect(card('When they disagree').text).toMatch(/not a verdict/);
    // The comparison day is named, and is the July closing high, not 24 July (checked 2026-12-23)
    expect(card('When they disagree').text).toMatch(/best July close \(22 July\).*22 July level/);
    expect(l.moment.explain).toMatch(/not a size/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-volume-check')).toMatch(/This chart draws no volume bars/);
    expect(built('lesson-volume-check')).toMatch(/the same coin’s five days before/);
    expect(built('lesson-volatility-sizing')).toMatch(
      /Lesson 17’s rule: size is the loss you accept/
    );
    expect(built('lesson-trade-plan')).toMatch(/Is my stop set\?/);
    expect(built('lesson-trading-speeds')).toMatch(/the clock a trader works by/);
    expect(built('lesson-swings-trends')).toMatch(/swing high/);
    expect(built('lesson-read-chart')).toMatch(/a wick is not a close/);
    expect(built('lesson-indicators')).toMatch(/moving average|average of/i);
    expect(built('lesson-early-late')).toMatch(/exponential-moving-average/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the Indicators in plain words checkpoint/);
  });

  it('should keep Lesson 52’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-fib-retracement');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    // The 2025 climb: 3 to 14 August, +11.2%, and the five lines under the high
    const low = 111_915.7;
    const high = 124_494.1;
    expect(r(((high - low) / low) * 100, 1)).toBe('11.2');
    const line = (share: number) => r(high - (high - low) * share);
    expect([0.236, 0.382, 0.5, 0.618, 0.786].map(line)).toEqual([
      '121525.60',
      '119689.15',
      '118204.90',
      '116720.65',
      '114607.48',
    ]);
    const scene = card('Draw it in two clicks').chart!;
    expect(scene.levels!.map((x) => x.price)).toEqual([
      121_525.6, 119_689.15, 118_204.9, 116_720.65, 114_607.48,
    ]);
    expect(scene.levels!.map((x) => x.label)).toEqual(['23.6%', '38.2%', '50%', '61.8%', '78.6%']);
    // The dip low sat 74.45 above the 61.8% line (0.06%); 15 August was 0.612 of the way down
    expect([r(116_795.1 - 116_720.65), r(((116_795.1 - 116_720.65) / 116_795.1) * 100, 2)]).toEqual(
      ['74.45', '0.06']
    );
    expect(r((high - 116_795.1) / (high - low), 3)).toBe('0.612');
    expect(116_229.4 < 116_720.65).toBe(true);
    // The 2026 climb: 14 to 28 August, +30.3%, and its lines
    const low26 = 62_532.8;
    const high26 = 81_463.2;
    expect(r(((high26 - low26) / low26) * 100, 1)).toBe('30.3');
    const line26 = (share: number) => r(high26 - (high26 - low26) * share);
    expect([0.236, 0.382, 0.5, 0.618].map(line26)).toEqual([
      '76995.63',
      '74231.79',
      '71998.00',
      '69764.21',
    ]);
    expect([r(76_995.63 - 76_257.4), r(76_257.4 - 74_231.79)]).toEqual(['738.23', '2025.61']);
    expect(82_280.1 > high26).toBe(true);
    // Lesson 41's share given back, as built
    expect(r(8_815.59 / 32_762.76, 3)).toBe('0.269');
    // SunCoin sums
    const ladder = card('Math: the ladder').math!;
    expect(ladder.steps.map((x) => x.sum)).toEqual([
      '60.00 − 40.00 = 20.00',
      '20.00 × 0.382 = 7.64',
      '60.00 − 7.64 = 52.36',
      '20.00 × 0.5 = 10.00',
      '60.00 − 10.00 = 50.00',
    ]);
    expect([r(60 - 40), r(20 * 0.382), r(60 - 7.64), r(20 * 0.5), r(60 - 10)]).toEqual([
      '20.00',
      '7.64',
      '52.36',
      '10.00',
      '50.00',
    ]);
    // 61.8% of a 50.00 climb from 100.00 is 119.10 from the high; 130.90 is the 38.2% line from the high
    expect([r(150 - 50 * 0.618), r(100 + 50 * 0.618), r(150 - 50 * 0.382)]).toEqual([
      '119.10',
      '130.90',
      '130.90',
    ]);
    expect(card('Where is the 61.8% line?').quiz!.options[2]).toBe('119.10');
    // The ratios of card 6
    expect([r(34 / 55, 3), r(21 / 55, 3), r(13 / 55, 3), r(0.786 * 0.786, 3)]).toEqual([
      '0.618',
      '0.382',
      '0.236',
      '0.618',
    ]);
    // The stop sum
    const stop = card('Math: where to put the stop').math!;
    expect(stop.steps.map((x) => x.sum)).toEqual([
      '50.00 − 39.00 = 11.00',
      '22.00 ÷ 11.00 = 2',
      '2 × 50.00 = 100.00',
      '2 × 11.00 = 22.00',
      '60.00 − 50.00 = 10.00',
      '2 × 10.00 = 20.00',
    ]);
    expect([50 - 39, 22 / 11, 2 * 50, 2 * 11, 60 - 50, 2 * 10]).toEqual([11, 2, 100, 22, 10, 20]);
    expect(10 < 11).toBe(true);
    for (const step of [...ladder.steps, ...stop.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Our count: 411 climbs, 129 undone, 282 held, the depths, the marks and the moved ladders
    expect([411 - 129, r((129 / 411) * 100, 0)]).toEqual([282, '31']);
    expect([194, 153, 67].map((n) => r((n / 282) * 100, 0))).toEqual(['69', '54', '24']);
    expect([105, 94, 108, 96, 105].map((n) => r((n / 282) * 100, 0))).toEqual([
      '37',
      '33',
      '38',
      '34',
      '37',
    ]);
    expect([1, 2, 12, 32, 41, 35, 43, 54, 31, 31].reduce((a, b) => a + b, 0)).toBe(282);
    expect(card('We counted climbs').text).toMatch(
      /411 climbs of at least 10%.*In 129 of them \(31%\).*the other 282.*69%.*54%.*Shallow dips are not counted.*not a rule/
    );
    expect(card('Did dips stop at the lines?').text).toMatch(
      /282 dips.*105 \(37%\).*33% to 38%.*Depths were spread out.*A count, not a law/
    );
    // Scenes: bars by date arithmetic, a fallback that matches the picture
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    expect(card('Where will the dip stop?').chart!.bars).toBe(days('2025-07-28', '2025-08-22'));
    expect(card('Where will the dip stop?').chart!.freezeAt).toBe('2025-08-15');
    expect(card('Where will the dip stop?').chart!.levels).toBeUndefined();
    expect(scene.bars).toBe(days('2025-07-28', '2025-08-22'));
    const two = card('Two real dips').chart!;
    expect(two.beside!.bars).toBe(days('2026-08-14', '2026-09-06'));
    expect(two.levels).toHaveLength(5);
    expect(two.beside!.levels!.map((x) => x.price)).toEqual([
      76_995.63, 74_231.79, 71_998, 69_764.21,
    ]);
    expect([scene.fallback, two.fallback, two.beside!.fallback]).toEqual([
      'ladderDip',
      'ladderDip',
      'ladderDip',
    ]);
    const pick = card('Which two candles mark the climb?').quiz!;
    expect(pick.chart!.markers.map((m) => m.text)).toEqual(['A', 'B', 'C', 'D']);
    expect(pick.chart!.levels).toBeUndefined();
    // Answer positions: third, third, second, pick (three right, not first), match, the Your call third
    expect(card('Where is the 61.8% line?').quiz!.correct).toBe(2);
    expect(pick.correct).toBe(2);
    expect(card('Which sentence is fair?').quiz!.correct).toBe(1);
    const tiles = card('What the count supports').quiz!;
    expect(tiles.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(tiles.tiles![0].right).toBe(false);
    expect(card('Match: term to meaning').quiz!.pairs).toHaveLength(4);
    expect(l.moment.correct).toBe(2);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // One new term (card 3), hindsight from Lesson 15 (never Lesson 3), pullback from Lesson 41
    expect(termIds(card('A dip is a share of the climb').text ?? '')).toEqual([
      'pullback',
      'fibonacci-retracement',
    ]);
    expect(termIds(card('Two real dips').text ?? '')).toEqual(['hindsight']);
    expect(card('Two real dips').text).toMatch(/hindsight\]\] \(Lesson 15\)/);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    // Percent names stay under three digits; the tool is described only as far as it exists
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(card('Draw it in two clicks').text).toMatch(/Fib & Gann.*Fib Retracement.*low first/);
    // No Try it; one practice offer, on the card that says where the tool lives
    expect(l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))).toEqual([
      ['Draw it in two clicks', 'practice-fib'],
    ]);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Berwyn's door frame
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Lines, not magnets', 'tock'],
    ]);
    // A tool that does not predict, said plainly; nothing is promised
    expect(card('Lines, not magnets').text).toMatch(/an idea, not a proven rule/);
    expect(card('What the count supports').quiz!.explain).toMatch(/no sign that dips favour/);
    expect(l.moment.explain).toMatch(/a place to look, not a promise/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-dip-bounce')).toMatch(/26\.9|0\.269/);
    expect(built('lesson-dip-bounce')).toMatch(/last swing low/);
    expect(built('lesson-swings-trends')).toMatch(/swing high/);
    expect(built('lesson-swings-trends')).toMatch(/A swing is known late/);
    expect(built('lesson-read-chart')).toMatch(/stop just beyond the swing point/);
    expect(built('lesson-level-bands')).toMatch(/A level is a band, not a line/);
    expect(built('lesson-position-size')).toMatch(
      /the loss you accept divided by the stop distance/i
    );
    expect(built('lesson-order-plan')).toMatch(
      /Compare the gain you hope for \(entry to target\) with the loss you accept/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 53/);
  });

  it('should keep Lesson 53’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-fib-lineup');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // The working order has its own card before the quiz that asks for it (2026-12-23)
    expect(card('Look, plan, then wait').text).toMatch(
      /swing points.*draw the ladder.*floors or ceilings.*plan before any order.*sign shows/
    );
    expect(l.cards.indexOf(card('Look, plan, then wait'))).toBeLessThan(
      l.cards.indexOf(card('Put the steps in order'))
    );
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The September climb, its 38.2% line and the dip low
    const low = 74_961.2;
    const high = 87_401.9;
    expect([r(high - low), r(((high - low) / low) * 100, 1)]).toEqual(['12440.70', '16.6']);
    const line382 = high - (high - low) * 0.382;
    expect(r(line382)).toBe('82649.55');
    expect([r(82_649.55 - 82_539.1), r(((82_649.55 - 82_539.1) / 82_649.55) * 100, 2)]).toEqual([
      '110.45',
      '0.13',
    ]);
    // Old highs sit within half a percent of the line
    for (const old of [82_853, 82_478.1, 82_280.1]) {
      expect(Math.abs(old - 82_649.55) / 82_649.55).toBeLessThan(0.005);
    }
    // The end of the case: 145.60 under the high, the 8 October close under the dip low
    expect([r(87_401.9 - 87_256.3), r(82_539.1 - 81_753.4)]).toEqual(['145.60', '785.70']);
    expect(card('One real case, to its end').text).toMatch(/held through 7 October/);
    // Two anchors, the same high
    const high2 = 81_463.2;
    const l1 = high2 - (high2 - 57_802.2) * 0.618;
    const l2 = high2 - (high2 - 62_532.8) * 0.618;
    expect([r(l1), r(l2), r(l2 - l1), r(((l2 - l1) / l1) * 100, 1)]).toEqual([
      '66840.70',
      '69764.21',
      '2923.51',
      '4.4',
    ]);
    const anchors = card('Your two points matter').chart!;
    expect(anchors.levels!.map((x) => x.price)).toEqual([66_840.7, 69_764.21]);
    expect(anchors.levels!.every((x) => x.label.length <= 17)).toBe(true);
    // Scenes: bars by date arithmetic, a fallback that matches the picture
    const hook = card('Three old highs, one new line').chart!;
    expect(hook.bars).toBe(days('2026-09-03', '2026-10-08'));
    expect(hook.freezeAt).toBe('2026-09-28');
    expect(hook.levels).toEqual([{ price: 82_649.55, label: '38.2%' }]);
    expect(card('One real case, to its end').chart!.freezeAt).toBeUndefined();
    expect(anchors.bars).toBe(days('2026-07-01', '2026-08-31'));
    expect([hook.fallback, anchors.fallback]).toEqual(['lineUp', 'ladderDip']);
    // SunCoin sums
    const spot = [55.28, 52.36, 50, 47.64];
    expect(
      [60 - 20 * 0.236, 60 - 20 * 0.382, 60 - 20 * 0.5, 60 - 20 * 0.618].map((n) => +r(n))
    ).toEqual(spot);
    expect([r(52.36 - 50.4), r(49.6 - 47.64)]).toEqual(['1.96', '1.96']);
    const plan = card('Math: the plan at a line-up').math!;
    expect(plan.steps.map((x) => x.sum)).toEqual([
      '50.00 − 47.00 = 3.00',
      '57.00 − 50.00 = 7.00',
      '7.00 ÷ 3.00 ≈ 2.33',
      '3.00 + 7.00 = 10.00',
      '3.00 ÷ 10.00 = 30%',
    ]);
    expect([50 - 47, 57 - 50, r(7 / 3), 3 + 7, 3 / 10, (3 / 10) * 100]).toEqual([
      3,
      7,
      '2.33',
      10,
      0.3,
      30,
    ]);
    // 3 wins in 10 pay what 7 losses cost
    expect(3 * 7).toBe(7 * 3);
    for (const step of plan.steps) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Our count
    expect([r((59 / 289) * 100, 1), r((53 / 360) * 100, 1)]).toEqual(['20.4', '14.7']);
    expect([r((1 - 59 / 289) * 100, 0), r((1 - 53 / 360) * 100, 0)]).toEqual(['80', '85']);
    expect([r((14 / 124) * 100, 1), r((14 / 132) * 100, 1)]).toEqual(['11.3', '10.6']);
    expect(3 * 282).toBe(846);
    expect(card('We counted lined-up lines').text).toMatch(
      /282 dips.*an old high or low sat within 1%.*20\.4%.*14\.7%.*A small tilt, not proof\. Most dips ended elsewhere.*not a rule/
    );
    expect(l.moment.explain).toMatch(/Trend lines were not tested/);
    // Answer positions: third, second, fourth, order, pick (three right, not first), the Your call third
    expect(card('Spot the one that lines up').quiz!.correct).toBe(2);
    expect(card('Which reading is fair?').quiz!.correct).toBe(1);
    expect(card('Two traders, two ladders').quiz!.correct).toBe(3);
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    const tiles = card('Pick three: when a level lines up').quiz!.tiles!;
    expect(tiles.filter((t) => t.right)).toHaveLength(3);
    expect(tiles[0].right).toBe(false);
    expect(l.moment.correct).toBe(2);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // No new term; reused terms name their lessons; no Lesson 3 for hindsight
    expect(termIds(card('A line beside an old line').text ?? '')).toEqual([
      'price-zone',
      'fibonacci-retracement',
    ]);
    expect(termIds(card('One real case, to its end').text ?? '')).toEqual(['hindsight']);
    expect(termIds(card('Five lines, one opinion').text ?? '')).toEqual(['moving-average']);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    // No practice, no Try it, one analogy, no "chapter N" to the learner
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Your two points matter', 'tock'],
    ]);
    expect(JSON.stringify(l)).not.toMatch(/[Cc]hapter \d/);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-swings-trends')).toMatch(/A swing is known late/);
    expect(built('lesson-read-chart')).toMatch(
      /Write the price that would prove that direction wrong/
    );
    expect(built('lesson-read-chart')).toMatch(/Act only on a sign you wrote down first/);
    expect(built('lesson-level-bands')).toMatch(/A level is a band, not a line/);
    expect(built('lesson-level-bands')).toMatch(/levels held about as often as ordinary prices/);
    expect(built('lesson-level-plan')).toMatch(/the target sits just short/);
    expect(built('lesson-volume-check')).toMatch(/volume did not sort good from bad/);
    expect(built('lesson-market-cycle')).toMatch(
      /a stall\. Bitcoin’s began on 22 September and lasted 37 days/
    );
    expect(built('lesson-price-volume')).toMatch(/one opinion said three times/);
    expect(built('lesson-order-plan')).toMatch(/Two wins and one loss \*\*break even\*\*/);
    expect(built('lesson-fib-retracement')).toMatch(/the 282|In the other 282/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 54/);
  });

  it('should keep Lesson 54’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-fib-targets');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The 2025 first move, the dip, the three lines copied up from the dip low
    const low = 83_102.7;
    const high = 97_895.9;
    const dip = 93_389.7;
    const move = high - low;
    expect([r(move), r(((high - low) / low) * 100, 1), r(((high - dip) / move) * 100, 1)]).toEqual([
      '14793.20',
      '17.8',
      '30.5',
    ]);
    const ext = (k: number) => r(dip + move * k);
    expect([ext(1), ext(1.272), ext(1.618)]).toEqual(['108182.90', '112206.65', '117325.10']);
    expect(card('Three clicks in the app').chart!.levels).toEqual([
      { price: 108_182.9, label: '1.0' },
      { price: 112_206.65, label: '1.272' },
      { price: 117_325.1, label: '1.618' },
    ]);
    expect(card('The same move on a real chart').chart!.levels).toHaveLength(3);
    // The hook: 7 May close, the old high above it, the 8 May close already past it (so the chart stops on 7 May)
    expect([r(97_895.9 - 97_033.5), r(((97_895.9 - 97_033.5) / 97_033.5) * 100, 1)]).toEqual([
      '862.40',
      '0.9',
    ]);
    expect(103_264.9 > high).toBe(true);
    expect(card('Sell at the old high?').chart!.freezeAt).toBe('2025-05-07');
    // 22 May: past the 1.0 line, 207.65 (0.19%) under the 1.272 line
    expect([r(112_206.65 - 111_999), r(((112_206.65 - 111_999) / 112_206.65) * 100, 2)]).toEqual([
      '207.65',
      '0.19',
    ]);
    expect([111_999 > 108_182.9, 111_999 < 112_206.65]).toEqual([true, true]);
    // 2026: the line, the stop and the days between
    const move26 = 82_853 - 74_936.6;
    expect([r(move26), r(79_179.8 + move26)]).toEqual(['7916.40', '87096.20']);
    expect(79_110.4 < 79_179.8).toBe(true);
    expect((Date.parse('2026-09-21') - Date.parse('2026-05-15')) / 86_400_000).toBe(129);
    expect(card('A miss, and a target that came too late').chart!.levels).toEqual([
      { price: 87_096.2, label: '1.0' },
    ]);
    // Scenes: bars by date arithmetic, a fallback that matches the picture
    expect(card('Sell at the old high?').chart!.bars).toBe(days('2025-04-16', '2025-05-30'));
    expect(card('A miss, and a target that came too late').chart!.bars).toBe(
      days('2026-04-24', '2026-05-18')
    );
    for (const c of [
      card('Sell at the old high?'),
      card('Three clicks in the app'),
      card('The same move on a real chart'),
      card('A miss, and a target that came too late'),
    ]) {
      expect(c.chart!.fallback).toBe('extProject');
    }
    // The question's chart is the card's, without the arrows that name the answer (2026-12-23)
    const shown = card('The same move on a real chart').chart!;
    const asked = card('What did price do?').quiz!.chart!;
    expect(asked).toEqual({ ...shown, markers: [], label: asked.label });
    expect(asked.label).not.toMatch(/passed|under the second/);
    // SunCoin sums
    const three = card('Math: three targets').math!;
    expect(three.steps.map((x) => x.sum)).toEqual([
      '60.00 − 40.00 = 20.00',
      '50.00 + 20.00 = 70.00',
      '20.00 × 1.272 = 25.44',
      '50.00 + 25.44 = 75.44',
      '20.00 × 1.618 = 32.36',
      '50.00 + 32.36 = 82.36',
    ]);
    expect([
      60 - 40,
      50 + 20,
      r(20 * 1.272),
      r(50 + 20 * 1.272),
      r(20 * 1.618),
      r(50 + 20 * 1.618),
    ]).toEqual([20, 70, '25.44', '75.44', '32.36', '82.36']);
    expect([r(1 / 0.618, 3), r(1.272 * 1.272, 3)]).toEqual(['1.618', '1.618']);
    expect([r(118 + 30), r(130 + 30), r(118 + 30 * 1.272)]).toEqual(['148.00', '160.00', '156.16']);
    expect(card('Where is the 1.0 target?').quiz!.options[2]).toBe('148.00');
    const pieces = card('Math: one exit or two').math!;
    expect(pieces.steps.map((x) => x.sum)).toEqual([
      '3 × 20.00 = 60.00',
      '3 × 25.44 = 76.32',
      '60.00 + 76.32 = 136.32',
      '3 × 3.00 = 9.00',
      '60.00 − 9.00 = 51.00',
      '6 × 20.00 = 120.00',
    ]);
    expect([3 * 20, r(3 * 25.44), r(60 + 76.32), 3 * 3, 60 - 9, 6 * 20]).toEqual([
      60,
      '76.32',
      '136.32',
      9,
      51,
      120,
    ]);
    // Both plans lose 6 coins × 3.00 if the stop comes first
    expect(6 * (50 - 47)).toBe(18);
    for (const step of [...three.steps, ...pieces.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Our count
    expect([135, 116, 89].map((n) => r((n / 282) * 100, 0))).toEqual(['48', '41', '32']);
    expect([119, 102, 78].map((n) => r((n / 282) * 100, 0))).toEqual(['42', '36', '28']);
    expect([r((27 / 282) * 100, 0), 411 - 129]).toEqual(['10', 282]);
    expect(card('We counted how often').text).toMatch(
      /282 climbs.*whose low held.*before a daily close under the dip low.*120 days.*1\.0 line: 48%.*1\.618 line: 32%.*on a touch gives lower shares.*not a rule/
    );
    expect(card('What the count leaves out').text).toMatch(
      /two days late \(Lesson 31\).*0\.1% each way on spot.*not 282 tests.*Lines at made-up distances did about as well as ours.*Nothing here says price will reach one/
    );
    expect(card('A miss, and a target that came too late').text).toMatch(/does not count/);
    // The tool is described only as far as it exists: group, tool, click order, the hidden 1.272 line
    expect(card('Three clicks in the app').text).toMatch(
      /Fib & Gann.*Trend-Based Fib Extension.*the low, the high, then the dip low.*off until you switch it on/
    );
    // Answer positions: third, first, second, first, the Your call third; the pick has three right and a wrong first tile
    expect(card('Where is the 1.0 target?').quiz!.correct).toBe(2);
    expect(card('What did price do?').quiz!.correct).toBe(0);
    expect(card('Which statement is fair?').quiz!.correct).toBe(1);
    // The draft's Buy or sell needs a real chart to reveal: SunCoin has none, so it is a multiple choice
    expect(card('What the plan does at 70.00').quiz!.correct).toBe(0);
    const tiles = card('Pick three: what the counts support').quiz!.tiles!;
    expect(tiles.filter((t) => t.right)).toHaveLength(3);
    expect(tiles[0].right).toBe(false);
    expect(l.moment.correct).toBe(2);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBeUndefined();
    // Two new terms, one a card; hindsight from Lesson 15 (never Lesson 3)
    expect(termIds(card('Copy the first move').text ?? '')).toEqual(['fibonacci-extension']);
    expect(termIds(card('Selling in pieces').text ?? '')).toEqual(['scale-out']);
    expect(termIds(card('The same move on a real chart').text ?? '')).toEqual(['hindsight']);
    expect(card('The same move on a real chart').text).toMatch(/hindsight\]\], from Lesson 15/);
    expect(JSON.stringify(l)).not.toMatch(/Lesson 3\b/);
    // No three-digit percent: the tool's labels are named as 100.0 and 161.8, the sign said in words
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(JSON.stringify(l)).not.toMatch(/[Cc]hapter \d/);
    // No Try it and no practice offer: practice tour pending (no extension or scale-out tour exists yet)
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The one analogy: Pulin's fruit
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Selling in pieces', 'tick'],
    ]);
    expect(card('Selling in pieces').analogy!.text).toMatch(/^Think of it as .*One difference/);
    // A tool that does not predict, said plainly
    expect(card('What the count leaves out').text).toMatch(
      /Nothing here says price will reach one/
    );
    expect(l.moment.explain).toMatch(/a place to look, not a promise/);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-swings-trends')).toMatch(/two days later/);
    expect(built('lesson-breakouts')).toMatch(/What counts as a break/);
    expect(built('lesson-turn-shapes')).toMatch(/measure the same distance again/);
    expect(built('lesson-order-plan')).toMatch(/a pair can cover only some/);
    expect(built('lesson-fib-retracement')).toMatch(/34 ÷ 55/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: the Fibonacci levels checkpoint/);
  });

  it('should keep Lesson 55’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-momentum-rsi');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // Momentum(10) is the close minus the close ten candles back: 17 and 24 August are the bases
    expect([r(80_246.6 - 64_533.2), r(81_264.6 - 78_986.4)]).toEqual(['15713.40', '2278.20']);
    expect([r(81_264.6 - 80_246.6), r(15_713.4 - 2_278.2)]).toEqual(['1018.00', '13435.20']);
    expect(days('2026-08-17', '2026-08-27') - 1).toBe(10);
    expect(days('2026-08-24', '2026-09-03') - 1).toBe(10);
    const two = card('Math: two days, one coin').math!;
    expect(two.steps.map((x) => x.sum)).toEqual([
      '80,246.60 − 64,533.20 = 15,713.40',
      '81,264.60 − 78,986.40 = 2,278.20',
      '81,264.60 − 80,246.60 = 1,018.00',
      '15,713.40 − 2,278.20 = 13,435.20',
    ]);
    expect(two.answer).toMatch(/1,018\.00.*higher.*13,435\.20.*smaller/);
    // The 14 changes: seven ups, seven downs, the share, and the RSI the picture and the chart read
    const ups = [595.6, 40.1, 2.6, 45.9, 1632.7, 192.8, 4612.4];
    const downs = [334.6, 55.1, 929.1, 376.7, 112.3, 446.3, 184.6];
    const up = ups.reduce((a, b) => a + b);
    const down = downs.reduce((a, b) => a + b);
    expect([
      r(up),
      r(down),
      r(up + down),
      r(up / (up + down), 4),
      r((up / (up + down)) * 100, 1),
    ]).toEqual(['7122.10', '2438.70', '9560.80', '0.7449', '74.5']);
    expect(r(69_338.4 - 64_655, 2)).toBe(r(up - down));
    const bars = card('Math: 14 days of Bitcoin').math!;
    expect(bars.steps.map((x) => x.sum)).toEqual([
      '595.60 + 40.10 + 2.60 + 45.90 + 1,632.70 + 192.80 + 4,612.40 = 7,122.10',
      '334.60 + 55.10 + 929.10 + 376.70 + 112.30 + 446.30 + 184.60 = 2,438.70',
      '7,122.10 + 2,438.70 = 9,560.80',
      '7,122.10 ÷ 9,560.80 = 0.7449',
      '0.7449 × 100 = 74.5',
    ]);
    expect(bars.answer).toMatch(/74\.5.*73\.5/);
    for (const step of [...two.steps, ...bars.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // The stays and the moves on the cards
    expect([
      r(((78_235.8 - 69_338.4) / 69_338.4) * 100, 1),
      days('2026-08-19', '2026-08-29'),
    ]).toEqual(['12.8', 11]);
    expect([
      r(((71_463.6 - 43_081.3) / 71_463.6) * 100, 1),
      days('2026-11-12', '2026-12-08'),
    ]).toEqual(['39.7', 27]);
    expect([
      r(((76_834.4 - 81_264.6) / 81_264.6) * 100, 1),
      r(((86_616.3 - 81_264.6) / 81_264.6) * 100, 1),
    ]).toEqual(['-5.5', '6.6']);
    expect(days('2026-09-03', '2026-09-13') - 1).toBe(10);
    // Our count, rounded as the cards say it
    expect(
      [110 / 162, 953 / 1885, 70 / 121, 847 / 1777, 46 / 81, 852 / 1806].map((x) => r(x * 100, 1))
    ).toEqual(['67.9', '50.6', '57.9', '47.7', '56.8', '47.2']);
    expect([123 / 162, 43 / 99, 43 / 84, 34 / 58].map((x) => r(x * 100, 0))).toEqual([
      '76',
      '43',
      '51',
      '59',
    ]);
    expect(card('We counted').text).toMatch(
      /162 Bitcoin days with RSI over 70.*about 7 in 10 times\. On any day: about half.*not separate tests.*Solana and LINK leaned the same way, but less.*Under 30, the results were mixed.*Not a buy signal: a tendency \(Lesson 29\), not a rule/
    );
    expect([(110 / 162) * 10, (953 / 1885) * 10].map((n) => Math.round(n))).toEqual([7, 5]);
    expect(card('Oversold is no floor').text).toMatch(
      /27 days in a row.*39\.7%.*first day under 30 was no floor.*counts after readings under 30 are mixed/
    );
    expect(card('Stretched, and still going').text).toMatch(
      /19 to 29 August 2026.*over 70.*11 days in a row.*12\.8%.*A mark is not a switch\./
    );
    // Scenes: bars by date arithmetic, a fallback that matches the picture, a pane that matches the card's words
    const push = card('A higher price, a weaker push').chart!;
    expect(push.panes).toEqual([{ kind: 'momentum' }]);
    expect(push.bars).toBe(days('2026-07-31', '2026-09-10'));
    expect(card('Math: two days, one coin').chart).toBe(push);
    expect(push.fallback).toBe('pushGauge');
    expect(push.markers.map((m) => m.date)).toEqual(['2026-08-27', '2026-09-03']);
    const stretch = card('Stretched, and still going').chart!;
    expect([stretch.panes, stretch.fallback, stretch.bars]).toEqual([
      [{ kind: 'rsi' }],
      'rsiGauge',
      days('2026-07-31', '2026-09-10'),
    ]);
    const fall = card('Oversold is no floor').chart!;
    expect([fall.panes, fall.fallback, fall.bars, fall.end]).toEqual([
      [{ kind: 'rsi' }],
      'rsiGauge',
      days('2026-10-26', '2026-12-10'),
      '2026-12-10',
    ]);
    // The frozen scene stops on 3 September with only the two readings; the question reveals the next two, after the answer
    const frozen = card('Higher price, lower reading').chart!;
    const reveal = card('What is the honest reading?').quiz!.chart!;
    expect([frozen.freezeAt, frozen.bars, frozen.markers.length]).toEqual([
      '2026-09-03',
      days('2026-07-31', '2026-09-22'),
      2,
    ]);
    expect([reveal.freezeAt, reveal.bars]).toEqual(['2026-09-03', frozen.bars]);
    expect(reveal.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-08-27', 'RSI 82.0'],
      ['2026-09-03', 'RSI 73.0'],
      ['2026-09-13', '−5.5%'],
      ['2026-09-21', '+6.6%'],
    ]);
    // A label never gives the outcome away before the answer
    expect(frozen.label + reveal.label).not.toMatch(/5\.5|6\.6|13 September|21 September/);
    expect(card('Higher price, lower reading').text).not.toMatch(/5\.5|6\.6|13 September/);
    // The wrong options are plainly wrong, one right: positions second, third, first, the pick, the Your call second
    expect(card('What does a smaller number say?').quiz!.correct).toBe(1);
    expect(card('A sixth day at 78').quiz!.correct).toBe(2);
    expect(card('What is the honest reading?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    // The match: four pairs; the pick: three right
    expect(card('Match: reading to meaning').quiz!.pairs).toHaveLength(4);
    expect(
      card('Pick three: what an RSI reading can tell you').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    // SunCoin's smaller number: 12.00 and 3.00, both above zero
    expect(card('What does a smaller number say?').quiz!.question).toMatch(/12\.00.*3\.00/);
    // The analogy is Pulin's speedometer, and says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Think of it as a speedometer', 'tick'],
    ]);
    expect(card('Think of it as a speedometer').analogy!.text).toMatch(
      /^Think of it as .*One difference/
    );
    // RSI is not in the app, said plainly, and never "add an RSI"; Momentum is
    expect(card('Squeezed into 0 to 100').text).toMatch(/RSI is not in the Indicators menu/);
    expect(JSON.stringify(l)).not.toMatch(/add (an |the )?RSI/i);
    expect(card('How far, in how many days').text).toMatch(
      /Indicators menu has a Momentum line, Length 10/
    );
    // New terms, one a card at most; the marks card has two
    expect(termIds(card('How far, in how many days').text ?? '')).toEqual(['momentum']);
    expect(termIds(card('Squeezed into 0 to 100').text ?? '')).toEqual(['rsi']);
    expect(termIds(card('The marks at 70 and 30').text ?? '')).toEqual(['overbought', 'oversold']);
    // A stretch is no order, and no reading predicts: the cards say so
    expect(card('The marks at 70 and 30').text).toMatch(
      /a habit set by the line’s inventor, not a law/
    );
    expect(card('Higher price, lower reading').text).toMatch(
      /A later lesson gives this pattern a name/
    );
    expect(JSON.stringify(l)).not.toMatch(/divergence|confluence/i);
    expect(l.moment.explain).toMatch(/a clue, not an order/);
    // No worried mood (no scam or stop here), no three-digit percent, no hype, no chapter numbers, no Benchmark
    expect(JSON.stringify(l)).not.toMatch(/worried/);
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(JSON.stringify(l)).not.toMatch(/[Cc]hapter \d/);
    // No Try it and no practice offer: practice tour pending (no tour adds an indicator)
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-indicators')).toMatch(/Momentum: how fast is it moving\?/);
    expect(built('lesson-indicators')).toMatch(/The others come in later lessons/);
    expect(built('lesson-early-late')).toMatch(/Every line is worked out from past prices/);
    expect(built('lesson-volatility-sizing')).toMatch(
      /Add up the last 14 daily ranges and divide by 14/
    );
    expect(built('lesson-chart-ideas')).toMatch(
      /a tendency is what often happens, with no promise/
    );
    expect(built('lesson-swings-trends')).toMatch(/The 6 May swing high was 82,853\.00/);
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(built('lesson-position-size')).toBeTruthy();
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: Lesson 56, “Two averages and the gap between them”/
    );
  });

  it('should keep Lesson 56’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-macd');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // Shrinking bars are taught before the match asks about them (2026-12-23)
    expect(l.cards.indexOf(card('Strong colour, pale colour'))).toBeLessThan(
      l.cards.indexOf(card('Match: reading to meaning'))
    );
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The 12 May sums: the MACD line, its share of the close, the gap to the signal
    expect([
      r(80_131.66 - 78_269.26),
      r(1_862.4 / 80_496.4, 4),
      r((1_862.4 / 80_496.4) * 100),
    ]).toEqual(['1862.40', '0.0231', '2.31']);
    expect([r(1_862.4 - 1_870.5), r(-8.1 / 1_862.4, 4), r(-0.0043 * 100)]).toEqual([
      '-8.10',
      '-0.0043',
      '-0.43',
    ]);
    const fast = card('Math: fast minus slow').math!;
    const gap = card('Math: the 12 May gap').math!;
    expect(fast.steps.map((x) => x.sum)).toEqual([
      '80,131.66 − 78,269.26 = 1,862.40',
      '1,862.40 ÷ 80,496.40 ≈ 0.0231',
      '0.0231 × 100 = 2.31',
    ]);
    expect(gap.steps.map((x) => x.sum)).toEqual([
      '1,862.40 − 1,870.50 = −8.10',
      '−8.10 ÷ 1,862.40 ≈ −0.0043',
      '−0.0043 × 100 = −0.43',
    ]);
    expect(fast.answer).toMatch(/1,862\.40.*2\.3%.*price units/);
    expect(gap.answer).toMatch(/8\.10 under.*0\.4%.*hairline/);
    for (const step of [...fast.steps, ...gap.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // The bars of 6 to 12 May and the moves after each cross, as the cards say them
    expect(card('Strong colour, pale colour').text).toMatch(
      /197\.59.*Three days later it was 50\.36.*12 May.*not a turn/
    );
    expect([
      r(((80_195.7 - 76_337.6) / 76_337.6) * 100, 1),
      r(((81_089.4 - 79_861) / 79_861) * 100, 1),
      r(((75_540.3 - 80_496.4) / 80_496.4) * 100, 1),
      r(((61_060.8 - 80_496.4) / 80_496.4) * 100, 1),
    ]).toEqual(['5.1', '1.5', '-6.2', '-24.1']);
    expect(card('Three crosses in two weeks').text).toMatch(
      /28 April.*on 4 May, over.*Ten days after each, the close was higher.*12 May.*24\.1% lower by 5 June.*from Lesson 15/
    );
    expect(days('2026-04-28', '2026-05-12') - 1).toBe(14);
    expect(days('2026-05-12', '2026-05-22') - 1).toBe(10);
    // The August cross: 18 August to 28 August, and the cross under of 11 August
    expect([
      r(((77_841.3 - 64_726) / 64_726) * 100, 1),
      r(((78_344.8 - 63_595.2) / 63_595.2) * 100, 1),
    ]).toEqual(['20.3', '23.2']);
    expect(card('What happened next?').quiz!.explain).toMatch(
      /20\.3%.*Lesson 15.*23\.2%.*Lesson 17/
    );
    // The chop: four crosses, the close within 4.00
    expect(r(60_027.7 - 60_023.7)).toBe('4.00');
    expect(card('Four crosses in five days').text).toMatch(
      /60,023\.70.*60,259\.60.*58,631\.00.*60,027\.70.*within 4\.00.*whipsaw.*Lesson 50/
    );
    // Our count, rounded as the cards say it
    expect(
      [36 / 69, 38 / 69, 934 / 1835, 30 / 56, 33 / 57, 27 / 65, 32 / 66].map((x) => r(x * 100, 1))
    ).toEqual(['52.2', '55.1', '50.9', '53.6', '57.9', '41.5', '48.5']);
    expect(r((30 / 139) * 100, 0)).toBe('22');
    expect(card('We counted').text).toMatch(
      /139 Bitcoin signal crosses.*higher 52% of the time\. After a cross down: 55%.*any day: 51%.*can be chance.*at least as often.*Little to lean on.*not a rule/i
    );
    expect(card('Zero is slower').text).toMatch(
      /58 zero crosses and 139 signal line crosses.*better below zero than above it\? On Bitcoin it did\. Solana and LINK did not agree, so do not count on it/
    );
    expect(25 / 43).toBeGreaterThan(11 / 26);
    // Scenes: bars by date arithmetic, a fallback, panes that match the words
    const may = card('An 8.10 gap').chart!;
    expect([may.panes, may.fallback, may.end, may.bars]).toEqual([
      [{ kind: 'macd' }],
      'macdParts',
      '2026-05-12',
      days('2026-04-01', '2026-05-12'),
    ]);
    expect(card('Math: fast minus slow').chart).toBe(may);
    expect(card('Math: the 12 May gap').chart).toBe(may);
    const bars = card('Strong colour, pale colour').chart!;
    expect([bars.end, bars.bars]).toEqual([may.end, may.bars]);
    expect(bars.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-05-06', '197.59'],
      ['2026-05-09', '50.36'],
    ]);
    const crosses = card('Three crosses in two weeks').chart!;
    expect([crosses.end, crosses.bars]).toEqual(['2026-05-22', days('2026-04-20', '2026-05-22')]);
    expect(crosses.markers.map((m) => m.date)).toEqual(['2026-04-28', '2026-05-04', '2026-05-12']);
    const zero = card('Zero is slower').chart!;
    expect([zero.end, zero.bars]).toEqual(['2026-05-22', days('2026-04-01', '2026-05-22')]);
    const chop = card('Four crosses in five days').chart!;
    expect([chop.end, chop.bars, chop.markers.length]).toEqual([
      '2026-07-06',
      days('2026-06-17', '2026-07-06'),
      4,
    ]);
    expect(days('2026-06-27', '2026-07-01')).toBe(5);
    // The August scene is stopped on the day of the cross, and nothing before the answer gives the rise away
    const aug = card('What happened next?').quiz!.chart!;
    expect([aug.freezeAt, aug.end, aug.bars]).toEqual([
      '2026-08-18',
      '2026-08-28',
      days('2026-07-31', '2026-08-28'),
    ]);
    expect(aug.label).not.toMatch(/20\.3|28 August|rise/);
    expect(aug.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-08-18', 'crossed over'],
      ['2026-08-28', '+20.3% (hindsight)'],
    ]);
    expect(card('What happened next?').quiz!.question).not.toMatch(/20\.3|rise/);
    for (const c of [may, bars, crosses, zero, chop, aug])
      expect(c.panes).toEqual([{ kind: 'macd' }]);
    // Right answers: second, a match, third, first, and the Your call second
    expect(card('Which reading means fast over slow?').quiz!.correct).toBe(1);
    expect(card('What happened next?').quiz!.correct).toBe(2);
    expect(card('A friend says “it is over zero”').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Match: reading to meaning').quiz!.pairs).toHaveLength(4);
    // SunCoin's sums are made up, and say so; the stop sits under the entry and under today's close
    expect(card('Which reading means fast over slow?').quiz!.question).toMatch(
      /SunCoin.*\+0\.30.*Made up/
    );
    expect(l.moment.context).toMatch(/Made-up numbers \(SunCoin\).*40\.00.*37\.00.*41\.50.*0\.04/);
    expect([37, 40, 41.5]).toEqual([...[37, 40, 41.5]].sort((x, y) => x - y));
    // One analogy, Berwyn's runners, that says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Think of it as two runners', 'tock'],
    ]);
    expect(card('Think of it as two runners').analogy!.text).toMatch(
      /^Think of it as .*One difference/
    );
    // New terms, two a card at most; the reused ones link by their ids
    expect(termIds(card('Fast average minus slow average').text ?? '')).toEqual([
      'exponential-moving-average',
      'macd',
    ]);
    expect(termIds(card('A signal line and gap bars').text ?? '')).toEqual([
      'signal-line',
      'macd-histogram',
    ]);
    expect(termIds(card('Three crosses in two weeks').text ?? '')).toEqual(['hindsight']);
    expect(termIds(card('Four crosses in five days').text ?? '')).toEqual(['whipsaw']);
    // no "divergence" yet (chapter 20 teaches it); no forecast wording; no worried mood, hype or chapter numbers
    expect(JSON.stringify(l)).not.toMatch(/divergence/i);
    expect(JSON.stringify(l)).not.toMatch(/worried/);
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(JSON.stringify(l)).not.toMatch(/[Cc]hapter \d/);
    // Only Indicators-menu claims the app backs; no Try it and no practice offer (practice tour pending)
    expect(card('Fast average minus slow average').text).toMatch(/The Indicators menu has MACD/);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-early-late')).toMatch(/gives the newest close more say/);
    expect(built('lesson-early-late')).toMatch(/Every line is worked out from past prices/);
    expect(built('lesson-early-late')).toMatch(/A whipsaw is the cross that flip undoes/);
    expect(built('lesson-hype-trap')).toMatch(/\[\[hindsight\]\]/);
    expect(built('lesson-position-size')).toBeTruthy();
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(built('lesson-momentum-rsi')).toMatch(/Next up: Lesson 56/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 57, “Speed lines in a plan”/);
  });

  it('should keep Lesson 57’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-speed-together');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The plan sum, made up: distance, coins, cost, loss
    expect([r(80 - 76), r(20 / 4, 0), r(5 * 80), r(5 * 4)]).toEqual([
      '4.00',
      '5',
      '400.00',
      '20.00',
    ]);
    const math = card('Math: the size does not change').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '80.00 − 76.00 = 4.00',
      '20.00 ÷ 4.00 = 5',
      '5 × 80.00 = 400.00',
      '5 × 4.00 = 20.00',
    ]);
    expect(math.answer).toMatch(/5 coins.*20\.00.*never entered the sum/);
    for (const step of math.steps) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Real closes: 22 August, the path to 27 August and 1 September, the flat stretch
    expect([
      r(((80_246.6 - 77_067.2) / 77_067.2) * 100, 1),
      r(((77_432.1 - 77_067.2) / 77_067.2) * 100, 2),
      r(77_432.1 - 77_067.2),
      r(((62_900.5 - 63_642.5) / 63_642.5) * 100, 2),
      r(2_503.7 - 937.58),
    ]).toEqual(['4.1', '0.47', '364.90', '-1.17', '1566.12']);
    expect(card('Two lines, two readings').text).toMatch(
      /77,067\.20.*RSI \(from Lesson 55\) reads 80\.1.*\(from Lesson 56\).*1,566\.12 today, 1,369\.24 yesterday/
    );
    expect(card('A mixed message, then nothing').text).toMatch(
      /77,067\.20.*80,246\.60 on 27 August.*On 1 September, ten days on, it closed at 77,432\.10, 0\.5% higher.*Lesson 15.*A mixed message and a clash are both reasons to look at your plan.*Lesson 32.*not to pick a side/
    );
    expect(card('A flat stretch, a quiet line').text).toMatch(
      /Lesson 31.*RSI never came near 70 or 30.*crossed its signal 3 times.*about where it began.*Lesson 55/
    );
    // Our counts, rounded as the cards say them: both up, both down, any day, and the days with a clash
    expect(
      [
        331 / 600,
        297 / 615,
        925 / 1786,
        280 / 557,
        279 / 581,
        813 / 1678,
        254 / 572,
        314 / 658,
        809 / 1707,
      ].map((x) => r(x * 100, 0))
    ).toEqual(['55', '48', '52', '50', '48', '48', '44', '48', '47']);
    expect([297 / 571, 254 / 540, 241 / 477].map((x) => r(x * 100, 0))).toEqual(['52', '47', '51']);
    expect(r((3592 / 5201) * 100, 0)).toBe('69');
    expect(card('We counted').text).toMatch(
      /every day since 2022\. On Bitcoin.*higher 55% of the time.*48%\. Any day: 52%\. On Solana the difference was tiny\. On LINK it went the other way.*not separate tests.*not a rule/
    );
    expect(card('What do the counts say?').quiz!.explain).toMatch(
      /55% of the time.*48%, against 52% for any day.*LINK went the other way.*too small and uneven for a forecast or a warning.*not a promise/
    );
    expect(card('One set of closes').text).toMatch(/matched on 69% of days.*about half.*Lesson 51/);
    // Scenes: bars by date arithmetic, two panes in order, the fallback, no freeze
    const hook = card('Two lines, two readings').chart!;
    expect([hook.panes, hook.fallback, hook.end, hook.bars]).toEqual([
      [{ kind: 'rsi' }, { kind: 'macd' }],
      'clashPanes',
      '2026-08-22',
      days('2026-08-11', '2026-08-22'),
    ]);
    const after = card('A mixed message, then nothing').chart!;
    expect([after.panes, after.end, after.bars, after.freezeAt]).toEqual([
      hook.panes,
      '2026-09-01',
      days('2026-08-11', '2026-09-01'),
      undefined,
    ]);
    expect(after.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-08-22', 'Mixed'],
      ['2026-09-01', '+0.5%'],
    ]);
    const side = card('A flat stretch, a quiet line').chart!;
    expect([side.panes, side.end, side.bars, side.fallback]).toEqual([
      hook.panes,
      '2026-08-16',
      days('2026-07-05', '2026-08-16'),
      'clashPanes',
    ]);
    expect(side.markers.map((m) => m.date)).toEqual(['2026-07-27', '2026-08-07', '2026-08-11']);
    // The 11 days over 70 the Your call cites: 19 to 29 August
    expect(days('2026-08-19', '2026-08-29')).toBe(11);
    expect(l.moment.explain).toMatch(/11 days in a row, 19 to 29 August 2026.*Lesson 17/);
    // Right answers: a match, second, third, first; order and pick; the Your call first
    expect(card('Match: reading to name').quiz!.pairs).toHaveLength(4);
    expect(card('What do the counts say?').quiz!.correct).toBe(1);
    expect(card('Both lines agree. How many coins?').quiz!.correct).toBe(2);
    expect(l.moment.correct).toBe(0);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(card('Order: a read, step by step').quiz!.steps).toHaveLength(5);
    expect(
      card('Pick three: a speed line helps when').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    // One analogy, Pulin's thermometers, that says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Think of it as two thermometers', 'tick'],
    ]);
    expect(card('Think of it as two thermometers').analogy!.text).toMatch(
      /^Think of it as .*One difference/
    );
    // Terms, two a card at most; new ones none
    expect(termIds(card('One set of closes').text ?? '')).toEqual(['rsi', 'macd']);
    expect(termIds(card('A winner you hold').text ?? '')).toEqual(['trade-plan', 'take-profit']);
    expect(termIds(card('A mixed message, then nothing').text ?? '')).toEqual(['hindsight']);
    // No forecast wording, no worried mood, no hype, no chapter numbers; RSI is not in the app and no practice is offered
    expect(JSON.stringify(l)).not.toMatch(/worried/);
    expect(JSON.stringify(l)).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(JSON.stringify(l)).not.toMatch(/[Cc]hapter \d/);
    expect(JSON.stringify(l)).not.toMatch(/divergence|confluence/i);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-momentum-rsi')).toMatch(/a stretch can last/);
    expect(built('lesson-macd')).toMatch(/Next up: Lesson 57/);
    expect(built('lesson-price-volume')).toMatch(/one opinion said three times/);
    expect(built('lesson-read-chart')).toMatch(/confirmation/);
    expect(built('lesson-swings-trends')).toMatch(/2026-08-16|sideways/i);
    expect(built('lesson-order-plan')).toMatch(/planThree/);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: how fast is price moving\?”/
    );
  });

  it('should keep Lesson 58’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-bollinger-bands');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The made-up sums: 96, 104, 96, 104 round 100 give a usual gap of 4; A and B; 80 plus two gaps of 3
    const closes = [96, 104, 96, 104];
    const mean = closes.reduce((a, b) => a + b, 0) / 4;
    const squares = closes.map((c) => (c - mean) ** 2);
    expect([
      closes.reduce((a, b) => a + b, 0),
      mean,
      squares[0],
      squares.reduce((a, b) => a + b, 0),
    ]).toEqual([400, 100, 16, 64]);
    expect([Math.sqrt(64 / 4), 2 * Math.sqrt(64 / 4)]).toEqual([4, 8]);
    expect([80 + 2 * 3, 80 + 3, 80 + 3 * 3, 80 - 2 * 3]).toEqual([86, 83, 89, 74]);
    const gap = (xs: number[]) => {
      const m = xs.reduce((a, b) => a + b, 0) / xs.length;
      return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / xs.length);
    };
    expect([gap([99, 101, 99, 101]), gap([90, 110, 90, 110])]).toEqual([1, 10]);
    const small = card('Math: one usual gap').math!;
    expect(small.steps.map((x) => x.sum)).toEqual([
      '400 ÷ 4 = 100',
      '104 − 100 = 4',
      '4 × 4 = 16',
      '16 + 16 + 16 + 16 = 64',
      '64 ÷ 4 = 16',
      '4 × 4 = 16, so 4',
    ]);
    expect(small.answer).toMatch(/usual gap is \*\*4\*\*.*two usual gaps, so 8.*never below/);
    // The real sum, 15 August 2026, to the nearest coin (the closes are in lessonChartData.test.ts)
    expect([
      r(1_277_764.5 / 20, 3),
      r(2 * 671.63),
      63_888 + 1_343,
      63_888 - 1_343,
      65_231 - 62_545,
      r(2_686 / 63_888, 3),
    ]).toEqual(['63888.225', '1343.26', 65_231, 62_545, 2_686, '0.042']);
    const real = card('Math: the lines on 15 August').math!;
    expect(real.steps.map((x) => x.sum)).toEqual([
      '1,277,764.50 ÷ 20 ≈ 63,888',
      '2 × 671.63 ≈ 1,343',
      '63,888 + 1,343 = 65,231',
      '63,888 − 1,343 = 62,545',
      '65,231 − 62,545 = 2,686',
      '2,686 ÷ 63,888 ≈ 0.042',
    ]);
    expect(real.answer).toMatch(/4\.2%.*narrowest of the last 125 days/);
    for (const m of [small, real]) {
      for (const step of m.steps) {
        expect(step.label.length).toBeLessThanOrEqual(24);
        expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    // Our counts, rounded as the cards say them
    expect([1739 / 1976, 1620 / 1868, 1658 / 1897, 5017 / 5741].map((x) => r(x * 100, 1))).toEqual([
      '88.0',
      '86.7',
      '87.4',
      '87.4',
    ]);
    expect(card('Not a fence').text).toMatch(
      /5,741 days on Bitcoin, Solana and LINK\. About 87 closes in 100 sat between.*Many closes sit outside.*not a fence.*not a rule/
    );
    expect(Math.round((5017 / 5741) * 100)).toBe(87);
    expect(
      [59 / 132, 82 / 132, 63 / 132, 2757 / 5687, 41 / 121, 65 / 121].map((x) => r(x * 100, 1))
    ).toEqual(['44.7', '62.1', '47.7', '48.5', '33.9', '53.7']);
    expect(card('A close beyond is not a bounce').text).toMatch(
      /253 first closes beyond a line.*44\.7% of the time.*62\.1% of the time.*about as often as on any day.*not a rule/
    );
    expect(132 + 121).toBe(253);
    expect(Math.abs(47.7 - 48.5)).toBeLessThan(1);
    // The walk: five closes over the top line, 19 to 23 August, +12.1%; the widths; the RSI overlap
    expect(days('2026-08-19', '2026-08-23')).toBe(5);
    expect(days('2026-08-19', '2026-08-29')).toBe(11);
    expect(r(((77_733.2 - 69_338.4) / 69_338.4) * 100, 1)).toBe('12.1');
    expect(card('Riding the band').text).toMatch(
      /19 to 23 August 2026.*12\.1%.*Lesson 55 the RSI also read over 70.*hindsight, Lesson 15/
    );
    expect(card('The lines open with the move').text).toMatch(
      /4\.66%.*39\.85%.*with the move, not before it\./
    );
    // It is taught before the two quizzes that close the lesson, not after them (2026-12-23)
    expect(l.cards.indexOf(card('The lines open with the move'))).toBeLessThan(
      l.cards.indexOf(card('Pick three: what a close beyond a line can show'))
    );
    // Scenes: bars by date arithmetic, the lines asked for, spot, the drawn fallback, no freeze
    const quiet = card('Three lines round the average').chart!;
    expect([quiet.bands, quiet.category, quiet.fallback, quiet.end, quiet.bars]).toEqual([
      { length: 20, mult: 2 },
      'spot',
      'bandLines',
      '2026-08-15',
      days('2026-07-05', '2026-08-15'),
    ]);
    const pair = card('Same coin, two months').chart!;
    expect([pair.end, pair.bars, pair.beside?.end, pair.beside?.bars, pair.beside?.beside]).toEqual(
      ['2026-08-15', 42, '2026-12-15', days('2026-11-24', '2026-12-15'), undefined]
    );
    expect(card('Wide or narrow').chart).toEqual(pair);
    expect(pair.markers.map((m) => m.text)).toEqual(['4.2%']);
    expect(pair.beside?.markers.map((m) => m.text)).toEqual(['49.2%']);
    const walk = card('Riding the band').chart!;
    expect([walk.end, walk.bars, walk.freezeAt, walk.bands]).toEqual([
      '2026-08-30',
      days('2026-07-12', '2026-08-30'),
      undefined,
      { length: 20, mult: 2 },
    ]);
    expect(walk.markers.map((m) => m.date)).toEqual(['2026-08-19', '2026-08-23']);
    expect(card('The lines open with the move').chart).toEqual(walk);
    // The 15 December bandwidth is far wider than the 15 August one, as the hook says
    expect(card('Same coin, two months').text).toMatch(
      /4\.2% of the middle line.*49\.2%.*Lesson 15/
    );
    // Right answers: second, third, first; a pick of three; a match of four; the Your call second
    expect(card('Which coin has the larger usual gap?').quiz!.correct).toBe(1);
    expect(card('Where is the upper line?').quiz!.correct).toBe(2);
    expect(card('Where is the upper line?').quiz!.options[2]).toBe('86');
    expect(card('What do narrow lines say?').quiz!.correct).toBe(0);
    expect(card('Match: line to meaning').quiz!.pairs).toHaveLength(4);
    expect(
      card('Pick three: what a close beyond a line can show').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBeUndefined();
    // One analogy, Pulin's dog on a lead, that says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Three lines round the average', 'tick'],
    ]);
    expect(card('Three lines round the average').analogy!.text).toMatch(
      /^Think of it as a dog on a long lead.*One difference/
    );
    // Terms, one a card; the four new ones, each once
    expect(l.cards.flatMap((c) => termIds(c.text ?? ''))).toEqual([
      'standard-deviation',
      'bollinger-bands',
      'bandwidth',
      'band-walk',
    ]);
    // Bollinger Bands are not in the app, said plainly, and no practice is offered (its tour is pending)
    expect(card('Three lines round the average').text).toMatch(
      /The app has no Bollinger Bands\. The app’s SMA at Length 20 draws the middle line/
    );
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // No forecast wording, no worried mood, no hype, no chapter numbers, no names from other lessons' ground
    const all = JSON.stringify(l);
    expect(all).not.toMatch(/worried/);
    expect(all).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(all).not.toMatch(/guaranteed/i);
    expect(all).not.toMatch(/[Cc]hapter \d/);
    expect(all).not.toMatch(/divergence|confluence|breakout/i);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-volatility-sizing')).toMatch(
      /last 14 daily ranges and divide by 14.*The average is not a limit/
    );
    expect(built('lesson-indicators')).toMatch(
      /add the last 20 closes and divide by 20.*Length 20/
    );
    expect(built('lesson-early-late')).toMatch(/every line runs late/);
    expect(built('lesson-price-volume')).toMatch(/one opinion said three times/);
    expect(built('lesson-momentum-rsi')).toMatch(/over 70\. That lasted 11 days in a row/);
    expect(built('lesson-hype-trap')).toMatch(/hindsight/);
    expect(built('lesson-position-size')).toMatch(/stop/);
    expect(built('lesson-trade-plan')).toMatch(/plan/);
    expect(l.moment.explain).toMatch(/44\.7%.*62\.1%.*a ride, or nothing.*Lessons 17 and 28/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 59, “After the calm”/);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-bollinger-bands']).toBe(101);
  });

  it('should keep Lesson 59’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-squeeze');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    // The 19 August jump is measured only after the learner has been asked which way (2026-12-23)
    expect(l.cards.indexOf(card('Math: how big was the first big day?'))).toBe(
      l.cards.indexOf(card('Up or down?')) + 1
    );
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // The math: the 19 August range against the 14 ranges of 5 to 18 August (all from the candles)
    const ranges = [
      1_152.7, 831.9, 1_253.5, 369.7, 771.9, 1_582.8, 1_268.9, 1_191.7, 1_170.1, 1_086.8, 270.1,
      673.5, 1_882.9, 1_027.6,
    ];
    const sum = ranges.reduce((a, b) => a + b, 0);
    expect(ranges).toHaveLength(14);
    expect([r(70_059.3 - 64_164.0), r(sum), r(sum / 14), r(5_895.3 / (sum / 14))]).toEqual([
      '5895.30',
      '14534.10',
      '1038.15',
      '5.68',
    ]);
    const math = card('Math: how big was the first big day?').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '70,059.30 − 64,164.00 = 5,895.30',
      '1,152.70 + 831.90 + … + 1,027.60 = 14,534.10',
      '14,534.10 ÷ 14 = 1,038.15',
      '5,895.30 ÷ 1,038.15 = 5.68',
    ]);
    for (const step of math.steps) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    expect(math.answer).toMatch(/5\.7 times.*14 days before it/);
    // The list of the 14 ranges sits with the chart, for the learner who adds them
    const fmt = (x: number) => x.toLocaleString('en-US', { minimumFractionDigits: 2 });
    expect(card('Math: how big was the first big day?').chart!.label).toContain(
      `${ranges.slice(0, 13).map(fmt).join(', ')} and ${fmt(ranges[13])}`
    );
    // The hook: 45 closes between two prices, a spread of 6.8%
    expect(days('2026-07-05', '2026-08-18')).toBe(45);
    expect(r(((66_556.3 - 62_290.3) / 62_290.3) * 100, 1)).toBe('6.8');
    // Moves: +12.8% from 19 to 29 August; 2025's -1.7%, +9.6% and -8.6%; 2023's -6.1%
    expect([
      r(((78_235.8 - 69_338.4) / 69_338.4) * 100, 1),
      r(((89_931.67 - 91_514.37) / 91_514.37) * 100, 1),
      r(((94_287.51 - 86_061.73) / 86_061.73) * 100, 1),
      r(((86_211.35 - 94_287.51) / 94_287.51) * 100, 1),
      r(((26_343.37 - 28_064.09) / 28_064.09) * 100, 1),
    ]).toEqual(['12.8', '-1.7', '9.6', '-8.6', '-6.1']);
    // Our counts, rounded as the cards say them
    expect(
      [35 / 47, 2_615 / 5_390, 341 / 424, 23 / 47, 16 / 45, 30 / 45, 127 / 253].map((x) =>
        r(x * 100, 1)
      )
    ).toEqual(['74.5', '48.5', '80.4', '48.9', '35.6', '66.7', '50.2']);
    expect([26 + 19 + 2, 26 + 19, 45 - 30]).toEqual([47, 45, 15]);
    expect(card('We counted: calm, then wider').text).toMatch(
      /47 band squeezes.*In 35,.*swung wider.*Any day did that about half the time.*about 8 in 10.*spots a calm, not a special one.*squeezed together.*not a rule/
    );
    expect([(2615 / 5390) * 10, (341 / 424) * 10].map((n) => Math.round(n))).toEqual([5, 8]);
    expect(card('Which way? Two squeezes, two directions').text).toMatch(
      /first close beyond a band was above.*12\.8% higher.*first close was below.*1\.7% lower.*picked both afterwards.*45 squeezes.*within 20 days\. First above: 26\. Below: 19/
    );
    expect(card('Up or down?').quiz!.explain).toMatch(
      /26 went above first and 19 below.*23 of 47 \(48\.9%\).*\(48\.5%\)/
    );
    expect(card('A close, not a poke').text).toMatch(
      /very next day, about 1 in 3 had closed back inside.*about 2 in 3 had gone further.*about half went further.*squeezed together.*a small lean, not a rule/i
    );
    expect([(30 / 45) * 3, (16 / 45) * 3].map((n) => Math.round(n))).toEqual([2, 1]);
    expect(Math.round((127 / 253) * 2)).toBe(1);
    // The widths: 18 and 19 August, 24 August; bands that open with the move, not after it
    expect(card('The bands open with the move').text).toMatch(
      /Lesson 58, the bands opened only with the move, not before it.*run late \(Lesson 50\).*Lesson 37/
    );
    expect(JSON.stringify(l)).not.toMatch(/open after the move|open after it/);
    // Scenes: bars by date arithmetic, spot, bands where the lines are drawn, a drawn fallback each, the freezes
    const hook = card('More than six weeks of nothing').chart!;
    expect([hook.end, hook.bars, hook.freezeAt, hook.bands, hook.category]).toEqual([
      '2026-08-30',
      days('2026-07-05', '2026-08-30'),
      '2026-08-18',
      undefined,
      'spot',
    ]);
    const bands = card('The narrowest bands in 125 days').chart!;
    expect([bands.bands, bands.freezeAt, bands.fallback]).toEqual([
      { length: 20, mult: 2 },
      '2026-08-18',
      'bandLines',
    ]);
    expect(bands.markers.map((m) => m.text)).toEqual(['12.6%', '4.21%']);
    const range = card('Math: how big was the first big day?').chart!;
    expect([range.freezeAt, range.bands, range.markers.map((m) => m.text)]).toEqual([
      '2026-08-19',
      undefined,
      ['Range 5,895.30'],
    ]);
    const pair = card('Which way? Two squeezes, two directions').chart!;
    expect([pair.end, pair.bars, pair.beside?.end, pair.beside?.bars]).toEqual([
      '2026-08-30',
      days('2026-07-05', '2026-08-30'),
      '2025-03-06',
      days('2025-02-08', '2025-03-06'),
    ]);
    expect([pair.bands, pair.beside?.bands, pair.fallback]).toEqual([
      { length: 20, mult: 2 },
      { length: 20, mult: 2 },
      'squeezeExits',
    ]);
    // Arrows only: each chart is half as wide as the card, so price labels overlapped (numbers are in the card)
    expect(pair.markers.map((m) => [m.date, m.text])).toEqual([['2026-08-19', '']]);
    expect(pair.beside?.markers.map((m) => [m.date, m.text])).toEqual([['2025-02-24', '']]);
    const open = card('The bands open with the move').chart!;
    expect([open.end, open.bars, open.freezeAt, open.bands]).toEqual([
      '2026-08-30',
      days('2026-07-12', '2026-08-30'),
      undefined,
      { length: 20, mult: 2 },
    ]);
    expect(open.markers.map((m) => m.text)).toEqual(['4.66%', '8.68%', '39.85%']);
    const alarm = card('Real move or false alarm?').quiz!.chart!;
    expect([alarm.end, alarm.bars, alarm.freezeAt, alarm.bands]).toEqual([
      '2023-06-10',
      days('2023-05-08', '2023-06-10'),
      '2023-05-29',
      { length: 20, mult: 2 },
    ]);
    expect(alarm.markers.map((m) => m.text)).toEqual([
      'Narrowest 5.25%',
      'Close 28,064.09',
      'Close 27,737.11',
    ]);
    // Right answers: second, third, first; an order of four; a pick of three; the Your call first
    expect(card('What does a squeeze tell you?').quiz!.correct).toBe(1);
    expect(card('Up or down?').quiz!.correct).toBe(2);
    expect(card('Real move or false alarm?').quiz!.correct).toBe(0);
    expect(card('Real move or false alarm?').quiz!.explain).toMatch(
      /two closes beyond the band in a row.*6\.1% by 7 June.*26,343\.37.*hindsight.*Lesson 15.*30 of our 45/
    );
    expect(card('Put the reading in order').quiz!.steps).toHaveLength(4);
    expect(
      card('Pick three: what a squeeze can tell you').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.moment.correct).toBe(0);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBeUndefined();
    expect(l.moment.explain).toMatch(/35 of 47.*26 times and below 19.*Lessons 17 and 28/);
    // The three multiple choices are never in a row
    const kinds = l.cards.map((c) => (c.quiz && !c.quiz.format ? 'mc' : '-'));
    expect(kinds.join('').includes('mcmc')).toBe(false);
    // One analogy, Berwyn's quiet classroom, that says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['The narrowest bands in 125 days', 'tock'],
    ]);
    expect(card('The narrowest bands in 125 days').analogy!.text).toMatch(
      /^Think of it as a long quiet in a classroom.*may speak.*One difference/
    );
    // Terms: the two on card 3 and the average range, each reused one defined elsewhere, the new one once
    expect(l.cards.flatMap((c) => termIds(c.text ?? ''))).toEqual([
      'bandwidth',
      'band-squeeze',
      'average-range',
    ]);
    expect(card('The narrowest bands in 125 days').text).toMatch(
      /\(from Lesson 58\).*The app has no Bollinger Bands; this chart draws them/
    );
    // No practice is possible, and no forecast wording, worried mood, hype or chapter numbers
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    const all = JSON.stringify(l);
    expect(all).not.toMatch(/worried/);
    expect(all).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(all).not.toMatch(/guaranteed/i);
    expect(all).not.toMatch(/[Cc]hapter \d/);
    expect(all).not.toMatch(/\bentry\b|\btrigger\b|divergence|confluence/i);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-bollinger-bands')).toMatch(
      /Divide the width by the middle line and you get the \[\[bandwidth\|bandwidth\]\]/
    );
    expect(built('lesson-bollinger-bands')).toMatch(/narrowest of the last 125 days/);
    expect(built('lesson-bollinger-bands')).toMatch(/The app has no Bollinger Bands/);
    expect(built('lesson-bollinger-bands')).toMatch(/Next up: Lesson 59, “After the calm”/);
    expect(built('lesson-swings-trends')).toMatch(/sideways/);
    expect(getLesson('lesson-swings-trends').number).toBe(31);
    expect(built('lesson-hype-trap')).toMatch(/hindsight/);
    expect(built('lesson-volatility-sizing')).toMatch(/average range.*The average is not a limit/);
    expect(built('lesson-trade-plan')).toMatch(/stop is the price where the idea has failed/);
    expect(built('lesson-read-chart')).toMatch(/a wick is not a close/i);
    expect(built('lesson-read-chart')).toMatch(/just under the last swing low/);
    expect(built('lesson-floors-ceilings')).toMatch(/floor/);
    expect(built('lesson-breakouts')).toMatch(
      /breakout\|breakout\]\] is a close beyond the zone.*false breakout/
    );
    expect(built('lesson-early-late')).toMatch(/every line runs late/);
    expect(built('lesson-position-size')).toMatch(/stop/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 60, “How far a day usually travels”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-squeeze']).toBe(101);
  });

  it('should keep Lesson 60’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-atr');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const r = (n: number, d = 2) => n.toFixed(d);
    const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    // Card 4: the three distances of a SunCoin that jumped over yesterday's close
    expect([47 - 43, 47 - 40, 40 - 43]).toEqual([4, 7, -3]);
    expect(card('Which distance is biggest?').quiz!.correct).toBe(1);
    // Card 6: one wild day moves the ATR (every figure from the candles)
    const math = card('Math: one day moves the line').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '2,765.59 × 13 = 35,952.67',
      '35,952.67 + 8,800.40 = 44,753.07',
      '44,753.07 ÷ 14 = 3,196.65',
    ]);
    expect([
      r(59_648.4 - 50_848.0),
      r(2_765.59 * 13),
      r(35_952.67 + 8_800.4),
      r(44_753.07 / 14),
    ]).toEqual(['8800.40', '35952.67', '44753.07', '3196.65']);
    expect(r(((3_196.65 - 2_765.59) / 2_765.59) * 100, 0)).toBe('16');
    expect(math.answer).toMatch(/2,765\.59 to \*\*3,196\.65\*\*, about 16%.*3,811\.08/);
    // Card 10: ATR 4.36 from 4.00 and a 9.00 day, a stop 2 ATRs under 100.00, the size for a loss of 20.00
    const sum = card('Math: stop, distance, size').math!;
    expect(r((4 * 13 + 9) / 14)).toBe('4.36');
    expect([r(2 * 4.36), r(100 - 8.72), r(20 / 8.72), r(2.29 * 100), r(2.29 * 8.72)]).toEqual([
      '8.72',
      '91.28',
      '2.29',
      '229.00',
      '19.97',
    ]);
    expect(sum.steps.map((x) => x.sum)).toEqual([
      '2 × 4.36 = 8.72',
      '100.00 − 8.72 = 91.28',
      '20.00 ÷ 8.72 ≈ 2.29',
      '2.29 × 100.00 = 229.00',
      '2.29 × 8.72 ≈ 20',
    ]);
    for (const step of [...math.steps, ...sum.steps]) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    expect(sum.steps).toHaveLength(5);
    expect(card('Math: stop, distance, size').text).toMatch(/Its ATR is 4\.36\..*2 × ATR below/);
    expect(Math.abs((4 * 13 + 9) / 14 - 4.36)).toBeLessThan(0.005);
    // Card 11: a third as many coins on the 3 × stop
    expect([r(20 / 4.36), r(20 / 13.08), r(20 / 13.08 / (20 / 4.36), 3)]).toEqual([
      '4.59',
      '1.53',
      '0.333',
    ]);
    expect(card('Which stop costs what?').quiz!.correct).toBe(0);
    // Card 12: the stops from the 2 December close, to the whole coin, and the lows of 3 and 4 December
    expect([r(58_934.2 - 2 * 2_765.59, 0), r(58_934.2 - 3 * 2_765.59, 0)]).toEqual([
      '53403',
      '50637',
    ]);
    const [low3, low4] = [50_848.0, 41_858.0];
    expect([low3 < 53_403, low3 > 50_637, low4 < 50_637]).toEqual([true, true, true]);
    expect(card('A day that beat the stop').text).toMatch(
      /2 December 2026 close.*near 53,403.*reached it the next day.*3 × ATR, a stop survived that day, but not 4 December.*No distance is safe every day.*Lesson 21.*No cause is given/
    );
    // Cards 7, 9, 13 and 15: our counts, rounded as the cards say them
    expect(r((2_765.59 / 58_934.2) * 100)).toBe('4.69');
    expect([3_939.6 / 2_765.59 - 1].map((x) => r(x * 100, 0))).toEqual(['42']);
    expect(
      [2_486 / 5_603, 878 / 5_603, 334 / 5_603, 2_434 / 5_603, 928 / 5_603, 1_033 / 1_930].map(
        (x) => r(x * 100, 1)
      )
    ).toEqual(['44.4', '15.7', '6.0', '43.4', '16.6', '53.5']);
    expect([1_360 / 1_822, 1_379 / 1_851].map((x) => r(x * 100, 0))).toEqual(['75', '75']);
    expect(1_995 + 1_887 + 1_916).toBe(5_798);
    expect(card('One stop, three coins').text).toMatch(/54% of days.*Solana and LINK, about 75%/);
    expect(card('A stop in ATRs').text).toMatch(
      /1 × ATR below: about 44 days in 100\. 3 × ATR below: about 6 in 100\..*similar results, unlike with a flat 3%.*Lesson 24.*not a rule/
    );
    expect([Math.round(44.4), Math.round(6.0)]).toEqual([44, 6]);
    expect(card('A target the same distance up').text).toMatch(
      /target was touched about 17 days in 100, the stop about 16\. At 1 × they were about equal too\. It does not\..*Lesson 22.*not a rule/
    );
    expect([Math.round(16.6), Math.round(15.7)]).toEqual([17, 16]);
    expect(card('The size of swings carries on').text).toMatch(
      /widest fifth, the daily range was about 5%.*calmest fifth, about 3%\. All days: about 4%.*Solana and LINK split the same way.*drift toward usual.*No direction.*Lesson 24.*not a rule/
    );
    expect([5.04, 2.87, 3.94].map((n) => Math.round(n))).toEqual([5, 3, 4]);
    expect(card('In coins and in percent').text).toMatch(
      /4\.69% of that day’s close \(58,934\.20\).*2\.00% of the close.*Solana and LINK also read higher.*not in the app.*hover a candle/
    );
    // Scenes: spot, an ATR pane and its drawn fallback, bars by date arithmetic, the stop line, the freeze
    const scenes = l.cards.flatMap((c) => (c.chart ? [c.chart] : []));
    expect(scenes.map((s) => [s.end, s.bars, s.freezeAt, s.planLine?.price])).toEqual([
      ['2026-12-03', days('2026-11-01', '2026-12-03'), undefined, undefined],
      ['2026-12-06', days('2026-11-01', '2026-12-06'), '2026-12-02', undefined],
      ['2026-12-06', days('2026-11-01', '2026-12-06'), undefined, 53_403],
      ['2026-12-06', days('2026-11-01', '2026-12-06'), undefined, undefined],
    ]);
    for (const s of scenes) {
      expect([s.symbol, s.category, s.panes, s.fallback]).toEqual([
        'BTCUSDT',
        'spot',
        [{ kind: 'atr' }],
        'atrBars',
      ]);
      expect(s.label.length).toBeGreaterThan(40);
    }
    // Cards: at most 80 words (text and analogy), two terms at most, the right positions, the formats
    const words = (t: string) =>
      t
        .replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
        .trim()
        .split(/\s+/).length;
    for (const c of l.cards) {
      expect(words(`${c.text ?? ''} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
      expect(termIds(c.text ?? '').length).toBeLessThanOrEqual(2);
    }
    expect(l.cards.flatMap((c) => termIds(c.text ?? ''))).toEqual(['true-range', 'atr']);
    expect(l.cards).toHaveLength(16);
    expect(card('What does a high ATR say?').quiz!.correct).toBe(2);
    expect(card('Put the steps in order').quiz!.steps).toHaveLength(5);
    expect(card('Pick three: what ATR can do').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(l.moment.correct).toBe(1);
    expect(l.moment.options).toHaveLength(3);
    expect(l.momentAfter).toBeUndefined();
    expect([2.5 * 12, 20 / 12].map((x) => r(x))).toEqual(['30.00', '1.67']);
    expect(l.moment.explain).toMatch(
      /2\.5 coins × 12\.00 = 30\.00.*Lesson 24.*20\.00 ÷ 12\.00 ≈ 1\.67/
    );
    // No three multiple choices in a row
    const kinds = l.cards.map((c) => (c.quiz && !c.quiz.format ? 'mc' : '-'));
    expect(kinds.join('').includes('mcmc')).toBe(false);
    // One analogy, Pulin's river, that says where it stops matching
    expect(l.cards.filter((c) => c.analogy).map((c) => [c.title, c.analogy!.who])).toEqual([
      ['Fourteen days, smoothed', 'tick'],
    ]);
    expect(card('Fourteen days, smoothed').analogy!.text).toMatch(
      /^Think of it as a river’s usual width.*One difference/
    );
    // No practice is possible (ATR is not in the app), and no forecast wording, worried mood, hype or chapter numbers
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    const all = JSON.stringify(l);
    expect(all).not.toMatch(/worried/);
    expect(all).not.toMatch(/(?<![\d.])\d{3,}%/);
    expect(all).not.toMatch(/guaranteed/i);
    expect(all).not.toMatch(/[Cc]hapter \d/);
    // Built text of the lessons it names backs each callback
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(built('lesson-squeeze')).toMatch(/wider swings|usually gave way to wider swings/);
    expect(getLesson('lesson-squeeze').number).toBe(59);
    expect(built('lesson-squeeze')).toMatch(/Next up: Lesson 60, “How far a day usually travels”/);
    expect(built('lesson-momentum-rsi')).toMatch(/weighs the newest days a little more/);
    expect(built('lesson-volatility-sizing')).toMatch(/average range.*The average is not a limit/);
    expect(built('lesson-volatility-sizing')).toMatch(/Measure again now and then/);
    expect(built('lesson-volatility-sizing')).toMatch(
      /a quick move can fill below your stop \(Lesson 21\)/
    );
    expect(built('lesson-trade-plan')).toMatch(/the stop distance \(Lesson 17\)/);
    expect(built('lesson-order-plan')).toMatch(/risk-reward/);
    expect(built('lesson-read-candle')).toMatch(
      /each one opened at exactly the price the last one closed at/
    );
    expect(built('lesson-hype-trap')).toMatch(/hindsight/);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: how wide are the swings\?”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-atr']).toBe(61);
  });

  it('should keep Lesson 61’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-entry-styles');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // Card 7: the same stop and loss accepted, two entries (every price from the candles)
    const math = card('Math: a closer stop').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '107.50 − 105.50 = 2.00',
      '112.74 − 105.50 = 7.24',
      '14.00 ÷ 2.00 = 7',
      '14.00 ÷ 7.24 ≈ 1.93',
    ]);
    expect([107.5 - 105.5, 112.74 - 105.5].map((n) => n.toFixed(2))).toEqual(['2.00', '7.24']);
    expect([14 / 2, +(14 / 7.24).toFixed(2)]).toEqual([7, 1.93]);
    for (const step of math.steps) {
      expect(step.label.length).toBeLessThanOrEqual(24);
      expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Card 5 and 6: the break is 5.0% over the zone's top, the return's low is 0.05 over it
    expect(((112.74 - 107.37) / 107.37) * 100).toBeCloseTo(5.0, 1);
    expect(+(107.42 - 107.37).toFixed(2)).toBe(0.05);
    // Card 10: the stop is 6,273.70 under the close, 10.2%
    expect(+(61_273.7 - 55_000).toFixed(2)).toBe(6273.7);
    expect(((61_273.7 - 55_000) / 61_273.7) * 100).toBeCloseTo(10.2, 1);
    // The scenes: Solana from 31 August (as Lessons 39 and 40), Bitcoin 8 July to 2 August 2025 and 14 November to 3 December 2026
    expect(card('Way 1: buy the break').chart).toMatchObject({ end: '2026-09-18', bars: 19 });
    expect(card('Way 2: buy the return').chart).toMatchObject({ end: '2026-09-20', bars: 21 });
    expect(card('Way 3: buy the floor').chart).toMatchObject({ end: '2025-08-02', bars: 26 });
    expect(card('Way 4: buy the turn').chart).toMatchObject({ end: '2026-12-03', bars: 20 });
    // Right answers: card 4 third, card 8 first, the moment second; one worried card, the stop
    expect(card('Which is a trigger?').quiz!.correct).toBe(2);
    expect(card('Which stop goes with it?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried').map((c) => c.title)).toEqual([
      'Way 4: buy the turn',
    ]);
    // The count says plainly it is no rule, and what it found
    expect(card('We counted').text).toMatch(
      /167 pushes above a 20-day high.*closed above it.*over 10 days.*missed some breaks, and nearly all of those rose.*A miss counted as zero.*not a rule/
    );
    expect(card('We counted').text).toMatch(/\+1\.1% a break.*\+1\.8%/);
    expect([106 + 18, Math.round((17 / 18) * 100)]).toEqual([124, 94]);
    // One stop on the break card, the stop that fits Way 2's 2.00 called tight, and the money each size costs
    expect(card('Way 1: buy the break').text).not.toMatch(/Lesson 39’s warning/);
    expect(card('Math: a closer stop').math!.answer).toMatch(
      /cost 752\.50.*ordinary day can reach that close stop/
    );
    expect(7 * 107.5).toBe(752.5);
    // Callbacks name the lessons that own them
    expect(built('lesson-entry-styles')).toMatch(/From Lesson 39, a \[\[breakout\|breakout\]\]/);
    expect(built('lesson-breakouts')).toMatch(
      /A \[\[breakout\|breakout\]\] is a close beyond the zone/
    );
    expect(built('lesson-breakouts')).toMatch(/ceiling zone topping at 107\.37/);
    expect(built('lesson-entry-styles')).toMatch(/Zone bottom 105\.78/);
    expect(built('lesson-level-plan')).toMatch(/just beyond the zone’s far edge/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 62, “Go early, or wait for proof”/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(60);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(LESSON_FIRST_STEPS['lesson-entry-styles']).toBe(61);
  });

  it('should keep Lesson 62’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-early-or-proof');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    expect(sums('Math: the price of waiting')).toEqual([
      '112.74 − 107.37 = 5.37',
      '5.37 ÷ 107.37 ≈ 0.05',
      '0.05 × 100 = 5.0',
    ]);
    expect(+(112.74 - 107.37).toFixed(2)).toBe(5.37);
    expect(5.37 / 107.37).toBeCloseTo(0.05, 3);
    // The break is 5.0% over the top, and the later closes are +13.6% and +8.2% on the two entries
    expect(((121.99 - 107.37) / 107.37) * 100).toBeCloseTo(13.6, 1);
    expect(((121.99 - 112.74) / 112.74) * 100).toBeCloseTo(8.2, 1);
    expect(sums('Math: how many coins')).toEqual([
      '70,975.00 − 69,900.00 = 1,075.00',
      '72,668.20 − 69,900.00 = 2,768.20',
      '100.00 ÷ 1,075.00 ≈ 0.093',
      '100.00 ÷ 2,768.20 ≈ 0.036',
    ]);
    expect([70_975 - 69_900, +(72_668.2 - 69_900).toFixed(2)]).toEqual([1075, 2768.2]);
    expect([100 / 1075, 100 / 2768.2].map((n) => n.toFixed(3))).toEqual(['0.093', '0.036']);
    // 0.093 coins at 70,975 cost about 6,600 USDT: the loss accepted is not the money needed
    expect(0.093 * 70_975).toBeCloseTo(6600, -1);
    expect(card('Math: how many coins').math!.answer).toMatch(/costs about 6,600 USDT/);
    // The 4 March close is 2.4% over the top; the 5 March close is 94.20 under it; the losses are 1.5% and 3.8%
    expect(((72_668.2 - 70_973.4) / 70_973.4) * 100).toBeCloseTo(2.4, 1);
    expect(+(70_973.4 - 70_879.2).toFixed(2)).toBe(94.2);
    expect((1075 / 70_975) * 100).toBeCloseTo(1.5, 1);
    expect((2768.2 / 72_668.2) * 100).toBeCloseTo(3.8, 1);
    // Two pieces: the worst average is 102, so 120 ÷ 6 = 20 coins, 10 and 10
    expect(sums('Math: two pieces, one average')).toEqual([
      '100.00 + 104.00 = 204.00',
      '204.00 ÷ 2 = 102.00',
      '102.00 − 96.00 = 6.00',
      '120.00 ÷ 6.00 = 20',
      '20 ÷ 2 = 10',
    ]);
    expect([(100 + 104) / 2, 120 / (102 - 96), 20 / 2]).toEqual([102, 20, 10]);
    for (const title of [
      'Math: the price of waiting',
      'Math: how many coins',
      'Math: two pieces, one average',
    ]) {
      for (const step of card(title).math!.steps) {
        expect(step.label.length).toBeLessThanOrEqual(24);
        expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    // The question: 10.00 ÷ 2.00 = 5 coins against 10.00 ÷ 5.00 = 2
    expect([10 / (50 - 48), 10 / (53 - 48)]).toEqual([5, 2]);
    // The scenes: Bitcoin from 10 February (the zone's six highs) and Solana from 31 August, as Lessons 39, 40 and 61
    expect(card('Two friends, one break').chart).toMatchObject({ end: '2026-03-04', bars: 23 });
    expect(card('The other side').chart).toMatchObject({ end: '2026-03-06', bars: 25 });
    expect(card('Waiting for the close').chart).toMatchObject({ end: '2026-09-27', bars: 28 });
    // Right answers: card 6 third, card 9 second, the pick has three right, the moment first; one worried card, the stop
    expect(card('What does waiting cost?').quiz!.correct).toBe(2);
    expect(card('Who can hold more?').quiz!.correct).toBe(1);
    expect(card('Pick three: waiting for proof').quiz!.tiles!.filter((t) => t.right)).toHaveLength(
      3
    );
    expect(card('Order: a two-piece plan').quiz!.steps).toHaveLength(5);
    // A question after the third card, and the Bitcoin story told to its end before Solana's (2026-12-23)
    expect(l.cards[3].title).toBe('Early, but not proven');
    expect(card('Early, but not proven').quiz!.correct).toBe(2);
    expect(l.cards[4].title).toBe('The other side');
    expect(l.cards.indexOf(card('Waiting for the close'))).toBeGreaterThan(
      l.cards.indexOf(card('Who can hold more?'))
    );
    expect(l.moment.correct).toBe(0);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried').map((c) => c.title)).toEqual([
      'The other side',
    ]);
    // The count says plainly it is no rule and names no winner
    expect(card('We counted').text).toMatch(
      /167 pushes above a 20-day high.*best case.*\+1\.5%.*up to 3 days.*\+1\.4%.*counted as zero.*can be luck.*not a rule/
    );
    // The 43 and the 39 sit in the pick's Why, with the waiting buyer's stop
    expect(card('Pick three: waiting for proof').quiz!.explain).toMatch(
      /43 of 167.*39 of them stopped the early buyer.*50 of the 124.*waiting buyer’s stop/
    );
    expect(39 + 37).toBe(76);
    // Callbacks name the lessons that own them
    expect(built('lesson-entry-styles')).toMatch(/entry trigger/);
    expect(built('lesson-read-chart')).toMatch(
      /On 4 March the close, 72,668\.20, was above all of them/
    );
    expect(built('lesson-breakouts')).toMatch(/closes back under the top/);
    expect(built('lesson-stop-orders')).toMatch(/The Stop tab is on USDT Perpetual only/);
    expect(built('lesson-order-plan')).toMatch(/On a buy, that is the whole purchase/);
    expect(built('lesson-fib-targets')).toMatch(/Selling in pieces/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 63, “From a way to an order”/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(LESSON_FIRST_STEPS['lesson-early-or-proof']).toBe(101);
  });

  it('should keep Lesson 63’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-style-to-order');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The miss on paper is one sentence on the card that shows what the order did (2026-12-23)
    expect(l.cards.some((c) => c.math)).toBe(false);
    expect(card('It kept waiting').text).toMatch(
      /up about 13\.6% on paper \(hindsight, Lesson 15\).*order filled.*1\.7% lost/
    );
    expect(+(121.99 - 107.37).toFixed(2)).toBe(14.62);
    expect(14.62 / 107.37).toBeCloseTo(0.1362, 4);
    // The gap, the loss, the note's sum and the cancel line
    expect(+(107.42 - 107.37).toFixed(2)).toBe(0.05);
    expect(+(107.37 - 105.5).toFixed(2)).toBe(1.87);
    expect(((107.37 - 105.5) / 107.37) * 100).toBeCloseTo(1.7, 1);
    expect([14 / 2, +(107.5 * 1.1).toFixed(2), +(107.5 - 107.37).toFixed(2)]).toEqual([
      7, 118.25, 0.13,
    ]);
    // SunCoin: the stop is 2.50 under 52.00, 9.50 under 59.00, the price line is 57.20
    expect([+(52 - 49.5).toFixed(2), +(59 - 49.5).toFixed(2), +(52 * 1.1).toFixed(2)]).toEqual([
      2.5, 9.5, 57.2,
    ]);
    // The scenes: Solana from 31 August, as Lessons 39, 40, 61 and 62
    expect(card('Five cents short').chart).toMatchObject({ end: '2026-09-20', bars: 21 });
    expect(card('It kept waiting').chart).toMatchObject({ end: '2026-10-12', bars: 43 });
    // Right answers: the match is four pairs, the question second, the order five lines, three picks, the moment third
    expect(card('Match: plan to order').quiz!.pairs).toHaveLength(4);
    expect(card('The order did not fill').quiz!.correct).toBe(1);
    expect(card('Order: write the entry note').quiz!.steps).toHaveLength(5);
    expect(
      card('Pick three: write down before you click').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.moment.correct).toBe(2);
    expect(l.momentAfter).toBe(10);
    expect(l.cards[l.momentAfter!].title).toBe('Pick three: write down before you click');
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried').map((c) => c.title)).toEqual([
      'It kept waiting',
    ]);
    // A limit buy and its cancel where cancelling is taught, the market buy on the last card
    expect(l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))).toEqual([
      ['Cancel if it fails', 'practice-limit'],
      ['Try it: a market buy', 'practice-buy'],
    ]);
    expect(l.cards[l.cards.length - 1].text).toMatch(/no stop step/);
    // Plain about what it cannot say
    expect(card('A limit can miss').text).toMatch(/a real exchange may not fill/);
    expect(card('It kept waiting').text).toMatch(
      /can fill lower.*Daily candles give no exact times/
    );
    expect(card('Cancel if it fails').text).toMatch(/Both numbers are our examples/);
    // Callbacks name the lessons that own them
    expect(built('lesson-entry-styles')).toMatch(/Lesson 63 shows how to place it/);
    expect(built('lesson-level-bands')).toMatch(/A level is a band/);
    expect(built('lesson-orders')).toMatch(/A limit buy at 15\.10 is different.*trades at once/);
    expect(built('lesson-orders')).toMatch(/stays open until it fills or you cancel it/);
    expect(built('lesson-stop-orders')).toMatch(/The Stop tab is on Perpetual/);
    expect(built('lesson-order-plan')).toMatch(/A limit buy gets its exits when it fills/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 64, “Traps before you buy”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-style-to-order']).toBe(101);
  });

  it('should keep Lesson 64’s sums, scenes and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-entry-traps');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    expect(sums('Math: chase and wait in February')).toEqual([
      '83.22 − 88.06 = −4.84',
      '−4.84 ÷ 88.06 ≈ −0.055',
      '83.22 − 85.42 = −2.20',
      '−2.20 ÷ 85.42 ≈ −0.026',
    ]);
    expect(sums('Math: a small clock’s close stop')).toEqual([
      '104.00 − 100.00 = 4.00',
      '104.00 − 103.00 = 1.00',
      '20.00 ÷ 4.00 = 5',
      '20.00 ÷ 1.00 = 20',
    ]);
    for (const title of ['Math: chase and wait in February', 'Math: a small clock’s close stop']) {
      for (const step of card(title).math!.steps) {
        expect(step.label.length).toBeLessThanOrEqual(24);
        expect(step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    // The real Solana figures: the jump, the low, the close, the limit, the August climb
    expect(((88.06 - 78.98) / 78.98) * 100).toBeCloseTo(11.5, 1);
    expect(((85.39 - 77.05) / 77.05) * 100).toBeCloseTo(10.8, 1);
    expect((77.09 / 88.06 - 1) * 100).toBeCloseTo(-12.5, 1);
    expect((83.22 / 88.06 - 1) * 100).toBeCloseTo(-5.5, 1);
    expect(+(88.06 * 0.97).toFixed(2)).toBe(85.42);
    expect(+(85.39 * 0.97).toFixed(2)).toBe(82.83);
    expect(+(83.22 - 88.06).toFixed(2)).toBe(-4.84);
    expect(+(83.22 - 85.42).toFixed(2)).toBe(-2.2);
    expect(-4.84 / 88.06).toBeCloseTo(-0.055, 3);
    expect(-2.2 / 85.42).toBeCloseTo(-0.026, 3);
    expect((105.6 / 85.39 - 1) * 100).toBeCloseTo(23.7, 1);
    // The counts: shares as written, and the size from each stop
    expect([81 / 184, 2706 / 5588, 225 / 475, 44 / 98].map((n) => +(n * 100).toFixed(1))).toEqual([
      44.0, 48.4, 47.4, 44.9,
    ]);
    expect([143 / 184, 30 / 41].map((n) => +(n * 100).toFixed(1))).toEqual([77.7, 73.2]);
    expect([1497 / 3130, 354 / 788, 51 / 127].map((n) => +(n * 100).toFixed(1))).toEqual([
      47.8, 44.9, 40.2,
    ]);
    expect(
      [131 / 330, 1109 / 2296, 700 / 1454, 747 / 1581].map((n) => +(n * 100).toFixed(1))
    ).toEqual([39.7, 48.3, 48.1, 47.2]);
    expect(+(75.4 / 2.9).toFixed(0)).toBe(26);
    // The filled side of the limit count (66 of 143 closed above the limit), and the money a size costs
    expect(+((66 / 143) * 100).toFixed(1)).toBe(46.2);
    expect(card('Waiting has a cost too').text).toMatch(
      /limit 3% under each jump.*Most filled.*under half of those were above the limit.*never dipped, about 7 in 10 ended above the jump’s close.*not a rule/
    );
    expect([143 > 184 / 2, 66 < 143 / 2, Math.round((30 / 41) * 10)]).toEqual([true, true, 7]);
    expect(20 * 104).toBe(2080);
    expect(card('Math: a small clock’s close stop').math!.answer).toMatch(
      /1\.02 on 5, buying at 104\.00 and selling at the stop.*2,080\.00/
    );
    // Chasing is not a written break (Lesson 61), and the jump's wrong ideas are all hedged beliefs
    expect(card('Chasing').text).toMatch(/A break you wrote down first \(Lesson 61\) is a plan\./);
    expect(card('The other ending').text).toMatch(/23\.7% higher/);
    expect([20 / 4, 20 / 1]).toEqual([5, 20]);
    expect(+(2080 * 0.001 + 2060 * 0.001).toFixed(2)).toBe(4.14);
    expect(+(520 * 0.001 + 500 * 0.001).toFixed(2)).toBe(1.02);
    // The scenes: Solana from 6 February and 2 August, frozen on the jumps for the hook, played on for the rest
    const hook = card('The same jump, twice').chart!;
    expect(hook).toMatchObject({ end: '2026-03-07', bars: 30, freezeAt: '2026-02-25' });
    expect(hook.beside).toMatchObject({ end: '2026-08-29', bars: 28, freezeAt: '2026-08-19' });
    expect(card('Chasing').chart).toMatchObject({ end: '2026-03-07', bars: 30 });
    expect(card('Chasing').chart!.freezeAt).toBeUndefined();
    expect(card('The other ending').chart).toMatchObject({ end: '2026-08-29', bars: 28 });
    const limits = card('Waiting has a cost too').chart!;
    expect(limits.planLine?.price).toBe(85.42);
    expect(limits.beside?.planLine?.price).toBe(82.83);
    // Right answers: card 5 third, the pick has three right, the match four pairs, the order five lines, the moment second
    expect(card('What can you say?').quiz!.correct).toBe(2);
    expect(
      card('Pick three: keeping your plan in charge').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(card('Match: clock to job').quiz!.pairs).toHaveLength(4);
    expect(card('Order: a top-down read').quiz!.steps).toHaveLength(4);
    expect(l.moment.correct).toBe(1);
    expect(l.momentAfter).toBe(14);
    expect(l.cards[l.momentAfter!].title).toBe('Order: a top-down read');
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice offer: the tour it wants is pending, so the close's note stands in
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.notePrompt).toMatch(/1d chart.*1h chart/);
    // Every count says plainly what it is
    expect(card('We counted: jumps').text).toMatch(
      /184 days.*about 44 times in 100\. After any day, about 48\. Jumps of 5% or 10% did no better.*no better a day to buy.*can be luck.*not a rule/
    );
    expect([(81 / 184) * 100, (2706 / 5588) * 100].map((n) => Math.round(n))).toEqual([44, 48]);
    expect(card('Small clocks, more signals').text).toMatch(/A tilt, not a law/);
    expect(card('We counted: the bigger clock').text).toMatch(
      /3,092.*about 40 in 100 flipped back.*about 48.*not LINK.*made no difference.*use the daily chart as a map, not as a yes or no rule/
    );
    expect([(131 / 330) * 100, (1109 / 2296) * 100].map((n) => Math.round(n))).toEqual([40, 48]);
    expect(JSON.stringify(l)).not.toMatch(/bigger picture|guaranteed|luck is a fair/i);
    // Callbacks name the lessons that own them
    expect(built('lesson-orders')).toMatch(/Chasing means paying more than the price you chose/);
    expect(built('lesson-bigger-picture')).toMatch(/worried they will miss out/);
    expect(built('lesson-entry-styles')).toMatch(
      /Waiting missed some breaks, and nearly all of those rose/
    );
    expect(built('lesson-breakouts')).toMatch(/closes back under the top/);
    expect(built('lesson-indicators')).toMatch(/moving average/);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: choosing your entry”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-entry-traps']).toBe(61);
  });

  it('should keep Lesson 65’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-stop-room');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The average range is explained before the room is measured in it
    expect(card('Room past the level').text).toMatch(
      /sized by the average range.*last 14 daily ranges, added and divided by 14/
    );
    expect(card('Math: room and coins').math!.steps.map((x) => x.sum)).toEqual([
      '107.79 ÷ 14 ≈ 7.70',
      '159.96 − 7.70 = 152.26',
      '164.33 − 152.26 = 12.07',
      '20.00 ÷ 12.07 ≈ 1.66',
      '164.33 − 159.96 = 4.37',
      '20.00 ÷ 4.37 ≈ 4.58',
    ]);
    // The real Solana figures, recomputed from Bybit's spot daily candles on 2026-12-22
    expect(+(107.79 / 14).toFixed(2)).toBe(7.7);
    expect(+(159.96 - 7.7).toFixed(2)).toBe(152.26);
    expect(+(164.33 - 152.26).toFixed(2)).toBe(12.07);
    expect(+(20 / 12.07).toFixed(2)).toBe(1.66);
    expect(+(164.33 - 159.96).toFixed(2)).toBe(4.37);
    expect(+(20 / 4.37).toFixed(2)).toBe(4.58);
    expect(+(1.66 / 4.58).toFixed(2)).toBe(0.36);
    expect(+(164.33 - 159.8).toFixed(2)).toBe(4.53);
    expect(((164.33 - 159.8) / 164.33) * 100).toBeCloseTo(2.76, 2);
    expect(+(159.96 - 159.55).toFixed(2)).toBe(0.41);
    expect((0.41 / 159.96) * 100).toBeCloseTo(0.26, 2);
    expect((195.7 / 164.33 - 1) * 100).toBeCloseTo(19.09, 2);
    expect(+(195.28 - 10.44).toFixed(2)).toBe(184.84);
    expect(+(195.28 - 2 * 10.4429).toFixed(2)).toBe(174.39);
    expect((195.28 / 201.52 - 1) * 100).toBeCloseTo(-3.1, 1);
    expect((184.84 / 201.52 - 1) * 100).toBeCloseTo(-8.28, 2);
    expect(+(201.52 - 174.39).toFixed(2)).toBe(27.13);
    expect(+(20 / 27.13).toFixed(2)).toBe(0.74);
    expect(+(20 / (201.52 - 195.28)).toFixed(2)).toBe(3.21);
    // The count: the four shares as written, and the shaken-out share
    expect([93, 76, 55, 32].map((n) => Math.round((n / 125) * 100))).toEqual([74, 61, 44, 26]);
    expect(Math.round((36 / 93) * 100)).toBe(39);
    expect(Math.round((4807 / 5588) * 100)).toBe(86);
    expect(card('We counted: stop room').text).toMatch(
      /125 breaks on three coins.*hit 74 times in 100 within 10 days.*Two average ranges under it: 26 in 100\. Whichever stop, the average trade gained \+1\.5% to \+2\.2%\. Our own test, not a rule\./
    );
    // The sums on SunCoin
    expect([52 - 3, 53 - 49, 53 - 52, 53 - 51.5, 53 - 40]).toEqual([49, 4, 1, 1.5, 13]);
    expect([80 - 4, 82 - 76, 18 / 6, 18 / (82 - 80), +(18 / 22).toFixed(2)]).toEqual([
      76, 6, 3, 9, 0.82,
    ]);
    // The scenes: two single-pane charts, July frozen for the hook, August frozen then played on for the quiz
    const hook = card('Stopped by a wick').chart!;
    expect(hook).toMatchObject({ end: '2025-07-24', bars: 31, freezeAt: '2025-07-11' });
    expect(hook.beside).toBeUndefined();
    expect(card('The same wick, with room').chart!.freezeAt).toBeUndefined();
    expect(card('A second Solana break').chart).toMatchObject({
      end: '2025-08-27',
      bars: 31,
      freezeAt: '2025-08-13',
    });
    expect(card('A second Solana break').chart!.levels!.map((x) => x.price)).toEqual([
      195.28, 184.84, 174.39,
    ]);
    expect(card('Which stop is still standing?').quiz!.chart!.freezeAt).toBe('2025-08-13');
    // Right answers: card 4 second, card 8 third, card 10 first, the Your call third
    expect(card('Which stop fits?').quiz!.correct).toBe(1);
    expect(card('Which stop is still standing?').quiz!.correct).toBe(2);
    expect(card('What can you say?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(2);
    expect(card('Pick three: what room can do').quiz!.tiles!.filter((t) => t.right)).toHaveLength(
      3
    );
    expect(card('Order: set the stop').quiz!.steps).toHaveLength(5);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice offer: a tour that places a stop is pending, so the close's note stands in
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.notePrompt).toMatch(/1d chart.*14 daily ranges/);
    // Callbacks name the lessons that own them, and say what is not in the app
    expect(card('Where the room comes from').text).toMatch(/has no ATR/);
    expect(built('lesson-atr')).toMatch(/ATR is not in the app/);
    expect(built('lesson-entry-styles')).toMatch(/under half of Solana’s usual day.*too tight/);
    expect(built('lesson-volatility-sizing')).toMatch(/Too tight: a stop inside the usual swing/);
    expect(built('lesson-stop-orders')).toMatch(/those coins are locked/);
    expect(built('lesson-read-chart')).toMatch(/Leave a small gap, called room/);
    expect(built('lesson-read-chart')).toMatch(/Zoe, from Lesson 16/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 66, “Four ways out”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-stop-room']).toBe(61);
  });

  it('should keep Lesson 66’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-exit-plan');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(card('Math: three exits, one trade').math!.steps.map((x) => x.sum)).toEqual([
      '142.42 − 145.52 = −3.10',
      '139.70 − 145.52 = −5.82',
      '127.43 − 145.52 = −18.09',
      '−3.10 ÷ 145.52 = −0.021',
      '−5.82 ÷ 145.52 = −0.040',
      '−18.09 ÷ 145.52 = −0.124',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22
    expect(+(142.42 - 145.52).toFixed(2)).toBe(-3.1);
    expect(+(139.7 - 145.52).toFixed(2)).toBe(-5.82);
    expect(+(127.43 - 145.52).toFixed(2)).toBe(-18.09);
    expect(+(-3.1 / 145.52).toFixed(3)).toBe(-0.021);
    expect(+(-5.82 / 145.52).toFixed(3)).toBe(-0.04);
    expect(+(-18.09 / 145.52).toFixed(3)).toBe(-0.124);
    expect(+(145.52 * 0.96).toFixed(2)).toBe(139.7);
    expect(+(96477.3 * 0.96).toFixed(2)).toBe(92618.21);
    expect(+(96477.3 * 1.08).toFixed(2)).toBe(104195.48);
    expect(+(94273.2 - 96477.3).toFixed(2)).toBe(-2204.1);
    expect(((94273.2 - 96477.3) / 96477.3) * 100).toBeCloseTo(-2.28, 2);
    expect(+(104195.48 - 96477.3).toFixed(2)).toBe(7718.18);
    expect(+(95855.9 - 95781.74).toFixed(2)).toBe(74.16);
    // The count: four means (two decimals on the bars, one on the card), worst trades, the sign
    expect([0.6458, 0.3419, 1.2865, 1.7207].map((x) => +x.toFixed(2))).toEqual([
      0.65, 0.34, 1.29, 1.72,
    ]);
    expect(card('We counted: four ways out').text).toMatch(
      /125 breaks, held up to 10 days\. Four ways: stop and target; the same plus the sign; stop only; clock only\. All averaged \+0\.3% to \+1\.7% a trade, maybe luck\..*lost 33\.5%\. With a 4% stop filled at its price, the worst lost 4%\. Before fees\. Our own test, not a rule\./
    );
    // The scenes: Bitcoin frozen on 4 May then played to 15 May, Solana unfrozen with two levels
    expect(card('Two exits, one break').chart).toMatchObject({
      end: '2025-05-15',
      bars: 31,
      freezeAt: '2025-05-04',
    });
    expect(card('The other side').chart!.freezeAt).toBeUndefined();
    expect(card('The other side').chart!.levels!.map((x) => x.price)).toEqual([
      95781.74, 92618.21, 104195.48,
    ]);
    expect(card('Math: three exits, one trade').chart).toMatchObject({
      end: '2026-01-28',
      bars: 31,
    });
    expect(card('Math: three exits, one trade').chart!.levels!.map((x) => x.price)).toEqual([
      143.46, 139.7,
    ]);
    // Right answers: card 4 third, card 12 first, the Your call second
    expect(card('Which is an exit trigger?').quiz!.correct).toBe(2);
    expect(card('What can you say?').quiz!.correct).toBe(0);
    expect(l.moment.correct).toBe(1);
    expect(card('Match: way and seller').quiz!.pairs).toHaveLength(4);
    expect(card('Pick three: the exit note').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(card('Order: write the exit note').quiz!.steps).toHaveLength(5);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice offer: the tour that places a spot buy with its exits is pending
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Callbacks name the lessons that own them, and say what is not in the app
    expect(card('Other signs people use').text).toMatch(
      /This app has Momentum and MACD.*it has no RSI/
    );
    expect(built('lesson-stop-orders')).toMatch(/last price reaches/);
    expect(built('lesson-stop-orders')).toMatch(/It limits a loss\. It does not remove one/);
    expect(built('lesson-order-plan')).toMatch(/To sell them by hand, first cancel both orders/);
    expect(built('lesson-order-plan')).toMatch(/one cancels the other/);
    expect(built('lesson-breakouts')).toMatch(/close back under the top within three days/);
    expect(built('lesson-entry-styles')).toMatch(/one event you wait for before you buy/);
    expect(built('lesson-early-or-proof')).toMatch(/167 pushes above a 20-day high/);
    expect(built('lesson-momentum-rsi')).toMatch(/RSI is not in the Indicators menu/);
    expect(built('lesson-macd')).toMatch(/The Indicators menu has MACD/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 67, “Moving the stop up”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-exit-plan']).toBe(61);
  });

  it('should keep Lesson 67’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-trailing-stop');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(card('Math: gain and give-back').math!.steps.map((x) => x.sum)).toEqual([
      '116,100.10 − 109,589.10 = 6,511.00',
      '6,511.00 ÷ 109,589.10 ≈ 0.059',
      '123,260.20 − 116,100.10 = 7,160.10',
      '7,160.10 ÷ 123,260.20 ≈ 0.058',
    ]);
    // A stop at the entry price still costs both fees, and the pick asks about it
    const raise = card('Pick three: what raising a stop can do').quiz!;
    expect(raise.tiles!.find((t) => t.label.startsWith('Cost nothing'))!.right).toBe(false);
    expect(raise.explain).toMatch(/Even at your entry price it is not free.*about 1\.00/);
    expect(card('Math: the cost of the entry stop').math!.steps.map((x) => x.sum)).toEqual([
      '500.00 × 0.001 = 0.50',
      '5 × 100.00 = 500.00',
      '500.00 − 500.00 = 0.00',
      '500.00 × 0.001 = 0.50',
      '0.50 + 0.50 = 1.00',
      '0.00 − 1.00 = −1.00',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22
    expect(+(109589.1 * 0.96).toFixed(2)).toBe(105205.54);
    expect(((123260.2 / 109589.1 - 1) * 100).toFixed(1)).toBe('12.5');
    expect(+(116100.1 - 109589.1).toFixed(2)).toBe(6511);
    expect(+(6511 / 109589.1).toFixed(3)).toBe(0.059);
    expect(+(123260.2 - 116100.1).toFixed(2)).toBe(7160.1);
    expect(+(7160.1 / 123260.2).toFixed(3)).toBe(0.058);
    expect(((112568.5 / 109589.1 - 1) * 100).toFixed(1)).toBe('2.7');
    expect(((17.156 / 14.249 - 1) * 100).toFixed(1)).toBe('20.4');
    expect(((19.895 / 14.249 - 1) * 100).toFixed(1)).toBe('39.6');
    expect(+(14.249 * 0.96).toFixed(3)).toBe(13.679);
    expect([29, 35, 34, 24, 49].map((n) => Math.round((n / 125) * 100))).toEqual([
      23, 28, 27, 19, 39,
    ]);
    expect(29 - 11).toBe(18);
    // The picture's "10-day low" label is explained on the card
    expect(card('We counted: five ways').text).toMatch(
      /“10-day low” means the lowest low of the last 10 days/
    );
    expect(card('We counted: five ways').text).toMatch(
      /five ways to exit the same 125 buys, held up to 30 days\. All averaged between \+0\.7% and \+3\.4%\. Only 19% to 39% of trades ended above the buy\. No way was clearly ahead\. Before fees\. Our own test, not a rule\./
    );
    expect(card('Five big climbs').text).toMatch(
      /very big climbs: 54% to 97%.*every way averaged just \+0\.4% to \+1\.1%.*hindsight \(Lesson 15\).*lost 4% in every way/
    );
    expect(card('A stop at your entry price').text).toMatch(
      /the fees are still lost \(Lesson 26\).*53 buys that closed 4% up\. Over half fell back to the entry\. About 4 in 10 of those ended above the buy/
    );
    // The rounded words are honest: 29 of the 53 fell back, 11 of those 29 ended above the buy
    expect(29 / 53).toBeGreaterThan(0.5);
    expect(Math.round((11 / 29) * 10)).toBe(4);
    // Scenes: Bitcoin frozen for the hook, 36 bars to 2 August, LINK beside Bitcoin
    expect(card('Up 12.5%, now what?').chart).toMatchObject({
      end: '2025-08-02',
      bars: 36,
      freezeAt: '2025-07-14',
    });
    expect(card('Bitcoin, step by step').chart!.freezeAt).toBeUndefined();
    expect(card('The other ending').chart).toMatchObject({ end: '2025-08-08', bars: 31 });
    expect(card('The other ending').chart!.beside!.symbol).toBe('BTCUSDT');
    // Right answers: card 4 third, card 8 first, card 11 fourth, the Your call second
    expect(card('Which way does it move?').quiz!.correct).toBe(2);
    expect(card('What can you say?').quiz!.correct).toBe(0);
    expect(card('What carried it?').quiz!.correct).toBe(3);
    expect(l.moment.correct).toBe(1);
    expect(card('Order: a trailing routine').quiz!.steps).toHaveLength(5);
    expect(
      card('Pick three: what raising a stop can do').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Callbacks name the lessons that own them
    expect(built('lesson-swings-trends')).toMatch(/two later candles/);
    expect(built('lesson-spread-risk')).toBeTruthy();
    expect(built('lesson-trading-speeds')).toMatch(/\[\[break-even\|break-even\]\]/);
    expect(built('lesson-order-plan')).toMatch(/cancel both orders/);
    expect(built('lesson-stop-orders')).toMatch(
      /In your Assets list, press TP\/SL \(Take profit \/ Stop loss\)/
    );
    expect(built('lesson-position-size')).toMatch(
      /A wider stop at the same size raises the loss you accept/
    );
    expect(built('lesson-stop-room')).toMatch(/stop buffer/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|mostly rose/i);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: choosing your exit”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-trailing-stop']).toBe(61);
  });

  it('should keep Lesson 68’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-divergence');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    expect(card('Math: how far apart').math!.steps.map((x) => x.sum)).toEqual([
      '8.914 − 8.758 = 0.156',
      '0.156 ÷ 8.758 ≈ 0.0178',
      '0.0178 × 100 ≈ 1.8%',
      '63.9 − 52.6 = 11.3',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22 (own Wilder RSI, own swing rule)
    const r = (x: number, d = 1) => +x.toFixed(d);
    expect(r(8.914 - 8.758, 3)).toBe(0.156);
    expect(r(0.156 / 8.758, 4)).toBe(0.0178);
    expect(r((8.914 / 8.758 - 1) * 100)).toBe(1.8);
    expect(r(63.9 - 52.6)).toBe(11.3);
    expect(r((51.99 / 64.87 - 1) * -100)).toBe(19.9);
    expect(r((10.191 / 11.392 - 1) * -100)).toBe(10.5);
    expect(r((81_739.3 / 78_231.3 - 1) * 100)).toBe(4.5);
    expect(r((64_878.7 / 75_848.3 - 1) * -100)).toBe(14.5);
    expect(r((82_280.1 / 81_463.2 - 1) * 100)).toBe(1.0);
    expect(r((75_645 / 79_829.2 - 1) * -100)).toBe(5.2);
    // Our count: 5,468 coin-days, 2,652 higher, 2,813 lower and 3 unchanged; four kinds on the RSI
    expect([r((2652 / 5468) * 100), r((2813 / 5468) * 100)]).toEqual([48.5, 51.4]);
    expect(2652 + 2813 + 3).toBe(5468);
    expect([14 / 43, 35 / 70, 29 / 52, 31 / 62].map((x) => r(x * 100))).toEqual([
      32.6, 50.0, 55.8, 50.0,
    ]);
    expect(card('We counted').text).toMatch(
      /No kind clearly beat an ordinary day\..*Regular bullish did worse: higher only 14 times in 43\. An ordinary day was higher about half the time\. Small groups, coins moving together, before fees\. Our own test, not a rule\./
    );
    // The other three kinds, with the exact counts, are on the picture beside the words
    expect(ART_LABELS.countBarsDivergence).toMatch(
      /14 of 43.*35 of 70.*29 of 52.*31 of 62.*48\.5% higher and 51\.4% lower/
    );
    expect(card('We counted').art).toBe('countBarsDivergence');
    // Scenes: LINK frozen for the hook on 29 July, 36 bars to 10 August; the two Octobers; the MACD and RSI panes
    expect(card('The line says tired').chart).toMatchObject({
      symbol: 'LINKUSDT',
      end: '2026-08-10',
      bars: 36,
      freezeAt: '2026-07-29',
      panes: [{ kind: 'rsi' }],
    });
    expect(card('Fix the pair before you look').chart!.trendLine).toEqual({
      from: { date: '2026-07-21', price: 8.758 },
      to: { date: '2026-07-27', price: 8.914 },
    });
    const mirror = card('The mirror, with two endings').chart!;
    expect([mirror.end, mirror.bars, mirror.freezeAt, mirror.markers.map((m) => m.date)]).toEqual([
      '2026-07-20',
      37,
      undefined,
      ['2026-06-25', '2026-07-01'],
    ]);
    expect([mirror.beside!.symbol, mirror.beside!.end, mirror.beside!.bars]).toEqual([
      'SOLUSDT',
      '2026-12-10',
      33,
    ]);
    expect(mirror.beside!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-11-15', ''],
      ['2026-11-21', ''],
      ['2026-12-04', '51.99'],
    ]);
    const which = card('Which kind is this chart?').quiz!.chart!;
    expect([which.end, which.bars, which.freezeAt]).toEqual(['2026-11-12', 36, '2026-11-01']);
    expect(which.markers.map((m) => m.date)).toEqual(['2026-10-24', '2026-10-30']);
    expect(card('Hidden: the dip hit the line harder').chart!.markers.map((m) => m.date)).toEqual([
      '2026-04-20',
      '2026-04-29',
    ]);
    expect(card('Hidden, the other way').chart!.markers.map((m) => m.date)).toEqual([
      '2026-10-29',
      '2026-11-04',
    ]);
    expect(card('The same idea on the MACD line').chart!.panes).toEqual([{ kind: 'macd' }]);
    expect(card('The same idea on the MACD line').chart!.markers.map((m) => m.date)).toEqual([
      '2026-08-28',
      '2026-09-03',
    ]);
    expect(card('The pair changes the answer').chart!.markers.map((m) => [m.date, m.text])).toEqual(
      [
        ['2026-08-27', '82.0'],
        ['2026-08-28', '70.8'],
        ['2026-09-03', ''],
        ['2026-09-03', '73.0'],
      ]
    );
    // Right answers: card 4 second, card 8 first, card 16 fourth, the Your call third; the right option is never the longest
    const q4 = card('Which coin disagrees?').quiz!;
    const q8 = card('Which kind is this chart?').quiz!;
    const q16 = card('What does the count say?').quiz!;
    expect([q4.correct, q8.correct, q16.correct, l.moment.correct]).toEqual([1, 0, 3, 2]);
    expect(q16.options[q16.correct].length).toBeLessThan(
      Math.max(...q16.options.map((o) => o.length))
    );
    expect(card('Match: the pair to its name').quiz!.pairs).toHaveLength(4);
    expect(
      card('Pick three: what a divergence says').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // One term a card: divergence on card 3, hidden divergence on card 9
    expect(cardTermIds(card('Price and a line can disagree'))).toEqual(['divergence']);
    expect(cardTermIds(card('Hidden: the dip hit the line harder'))).toEqual(['hidden-divergence']);
    // Callbacks name the lessons that own them
    expect(built('lesson-momentum-rsi')).toMatch(/A later lesson gives this pattern a name/);
    expect(built('lesson-momentum-rsi')).toMatch(/82\.0.*73\.0/);
    expect(built('lesson-momentum-rsi')).toMatch(/read under 30\. That lasted 27 days in a row/);
    expect(built('lesson-macd')).toMatch(/The Indicators menu has MACD/);
    expect(built('lesson-swings-trends')).toMatch(/two later candles/);
    expect(built('lesson-read-chart')).toMatch(/confirmation/);
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 69, “Where a disagreement happens”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-divergence']).toBe(101);
  });

  it('should keep Lesson 69’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-divergence-places');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const r = (x: number, d = 1) => +x.toFixed(d);
    expect(card('Math: how big was the pause?').math!.steps.map((x) => x.sum)).toEqual([
      '79,500.00 − 74,936.60 = 4,563.40',
      '4,563.40 ÷ 79,500.00 ≈ 0.0574',
      '0.0574 × 100 ≈ 5.7%',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22 (own Wilder RSI, the app's MACD)
    expect(r(79_500 - 74_936.6, 2)).toBe(4563.4);
    expect(r(4563.4 / 79_500, 4)).toBe(0.0574);
    expect(r((79_500 - 74_936.6) / 795)).toBe(5.7);
    expect(r((1 - 75_782 / 79_500) * 100)).toBe(4.7);
    expect(r((79_861 / 79_500 - 1) * 100, 2)).toBe(0.45);
    expect(r((80_668.3 / 75_782 - 1) * 100)).toBe(6.4);
    expect(r((13.679 / 12.057 - 1) * 100)).toBe(13.5);
    // The trend line of 16 and 29 April, run on to 18 May: 126.51 a day, 77,340.25 on 18 May
    const slope = (74_936.6 - 73_292) / 13;
    expect(r(slope, 2)).toBe(126.51);
    expect(r(73_292 + slope * 32, 2)).toBe(77_340.25);
    expect(r((1 - 73_711.3 / (73_292 + slope * 4)) * 100)).toBe(0.1);
    // Our count: the share lower, and the any-day baseline (2,813 of 5,468, 3 unchanged)
    expect([12 / 28, 17 / 24, 30 / 54].map((x) => r(x * 100))).toEqual([42.9, 70.8, 55.6]);
    expect(r((2813 / 5468) * 100)).toBe(51.4);
    expect(card('We counted: near an old high').text).toMatch(
      /No sign a place helped\. We checked 52 RSI warnings.*Near an old high, about 4 in 10 closed lower ten days later\. On any day, about half did\. Farther away, 7 in 10 did\. That can be luck\..*MACD line, only 6 in 10 did\. Small groups, before fees\. Our own test, not a rule\./
    );
    // The rounded words are honest: 42.9%, 51.4%, 70.8% and 12 of 20
    expect([12 / 28, 2813 / 5468, 17 / 24, 12 / 20].map((x) => Math.round(x * 10))).toEqual([
      4, 5, 7, 6,
    ]);
    expect(ART_LABELS.countBarsPlace).toMatch(/12 of 28.*17 of 24.*30 of 54.*51\.4% lower/);
    expect(card('We counted: near an old high').art).toBe('countBarsPlace');
    // Scenes: the hook stops on 29 April, the question on 1 May; the climb's line runs to 18 May
    expect(card('Three touches, a falling line').chart).toMatchObject({
      symbol: 'BTCUSDT',
      end: '2026-05-10',
      bars: 31,
      freezeAt: '2026-04-29',
      panes: [{ kind: 'rsi' }],
      levels: [
        { price: 79_500, label: 'Zone top' },
        { price: 78_347.9, label: 'Zone bottom' },
      ],
    });
    expect(
      card('Three touches, a falling line').chart!.markers.map((m) => [m.date, m.text])
    ).toEqual([
      ['2026-04-17', '78,347.90'],
      ['2026-04-22', '79,472.20'],
      ['2026-04-27', '79,500.00'],
    ]);
    expect(
      card('What happened at the ceiling').chart!.markers.map((m) => [m.date, m.text])
    ).toEqual([
      ['2026-04-29', '74,936.60'],
      ['2026-05-04', '79,861.00'],
      ['2026-05-09', ''],
    ]);
    const link = card('In a shape: a head that the line doubted').chart!;
    expect([link.symbol, link.end, link.bars, link.planLine, link.panes]).toEqual([
      'LINKUSDT',
      '2026-09-28',
      36,
      { price: 10.91, label: 'Neckline' },
      [{ kind: 'macd' }],
    ]);
    expect(link.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-08-28', '12.057'],
      ['2026-09-07', '13.679'],
      ['2026-09-15', '10.886'],
      ['2026-09-16', '11.059'],
    ]);
    const line = card('A climb’s own line').chart!;
    expect([line.end, line.bars, line.trendLine]).toEqual([
      '2026-05-20',
      41,
      {
        from: { date: '2026-04-16', price: 73_292 },
        to: { date: '2026-05-18', price: 77_340.25 },
      },
    ]);
    expect(line.markers.map((m) => m.date)).toEqual(['2026-04-20', '2026-05-06', '2026-05-18']);
    const wrong = card('Which price proves it wrong?').quiz!.chart!;
    expect([wrong.freezeAt, wrong.trendLine!.to]).toEqual([
      '2026-05-01',
      { date: '2026-04-29', price: 74_936.6 },
    ]);
    // Right answers: card 4 third, card 10 fourth, card 12 second, the Your call first; never the longest option
    const q4 = card('What cancels the reading?').quiz!;
    const q10 = card('Which price proves it wrong?').quiz!;
    // The question comes before the card that shows what happened next, and names the trend line
    const order = l.cards.map((c) => c.title);
    expect(order.indexOf('Which price proves it wrong?')).toBeLessThan(
      order.indexOf('A climb’s own line')
    );
    expect(q10.context).toMatch(/trend line \(Lesson 32\) through the lows of 16 and 29 April/);
    expect(q10.explain).not.toMatch(/18 May/);
    expect(card('A climb’s own line').text).toMatch(/first close under it came on 18 May/);
    const q12 = card('What does the count say?').quiz!;
    expect([q4.correct, q10.correct, q12.correct, l.moment.correct]).toEqual([2, 3, 1, 0]);
    for (const q of [q4, q10, q12, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(card('Match: the place to the price that matters').quiz!.pairs).toHaveLength(4);
    expect(card('Pick three: what a place adds').quiz!.tiles!.filter((t) => t.right)).toHaveLength(
      3
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Two terms on one card, each linked once, and no analogy
    expect(cardTermIds(card('A place adds a price to watch'))).toEqual([
      'divergence',
      'price-zone',
    ]);
    expect(l.cards.some((c) => c.analogy)).toBe(false);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-divergence')).toMatch(/hidden divergence/);
    expect(built('lesson-divergence')).toMatch(/20 April.*73,711\.30.*29 April.*74,936\.60/);
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(built('lesson-read-chart')).toMatch(/wick is not a close/);
    expect(built('lesson-turn-shapes')).toMatch(/until a day closes under the neckline/);
    expect(built('lesson-pattern-fails')).toMatch(/a close above the right shoulder’s high/);
    expect(built('lesson-breakouts')).toMatch(/a close beyond the zone/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 70, “Stacking clues”/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-divergence-places']).toBe(101);
  });

  it('should keep Lesson 70’s sums, scenes, counts and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-confluence');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const r = (x: number, d = 1) => +x.toFixed(d);
    // The rule to skip an unclear chart is taught before the clashing clues
    const order = l.cards.map((c) => c.title);
    expect(order.indexOf('No clean stack, no trade')).toBeLessThan(
      order.indexOf('Clues that clash')
    );
    expect(card('Math: do the two clues overlap').math!.steps.map((x) => x.sum)).toEqual([
      '1,105 ÷ 5,468 ≈ 20.2%',
      '368 ÷ 1,195 ≈ 30.8%',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22 (own Wilder RSI, the app's MACD)
    expect([r((1105 / 5468) * 100), r((368 / 1195) * 100), r(30.8 - 20.2)]).toEqual([
      20.2, 30.8, 10.6,
    ]);
    expect([r((64_166.9 / 58_631 - 1) * 100), r((61_985.2 / 75_359.8 - 1) * -100)]).toEqual([
      9.4, 17.7,
    ]);
    expect([r((82_280.1 / 81_463.2 - 1) * 100), r((75_645 / 79_829.2 - 1) * -100)]).toEqual([
      1.0, 5.2,
    ]);
    // Our count: five bullish clues on 5,468 coin-days; the baselines are the chapter's (48.5% higher, 51.4% lower)
    expect([1418 / 2901, 766 / 1537, 385 / 846, 83 / 184].map((x) => r(x * 100))).toEqual([
      48.9, 49.8, 45.5, 45.1,
    ]);
    expect([r((2652 / 5468) * 100), r((2813 / 5468) * 100), r((150 / 317) * 100)]).toEqual([
      48.5, 51.4, 47.3,
    ]);
    expect([r((184 / 5468) * 100), r((218 / 442) * 100), r((12 / 24) * 100)]).toEqual([
      3.4, 49.3, 50.0,
    ]);
    expect(card('We counted: more clues').text).toMatch(
      /five bullish clues over 5,468 days on three coins\. With no clue, about half closed higher ten days later\. With three or more, slightly fewer did\. Such days were rare: 3\.4%\. The five clues that point down gave a similar result\. Counting kinds, not clues, gave the same picture\. More clues, no better odds\. Before fees\. Our own test, not a rule\./
    );
    // The rounded words are honest: no clue 48.9% (about half), three or more 45.1% (slightly fewer)
    expect([Math.round((1418 / 2901) * 10), 83 / 184 < 1418 / 2901]).toEqual([5, true]);
    expect(ART_LABELS.countBarsStack).toMatch(/1,418 of 2,901.*83 of 184.*48\.5%/);
    expect(card('We counted: more clues').art).toBe('countBarsStack');
    // Scenes: two windows side by side for the hook, the clash with both panes
    const hook = card('Three clues, two endings').chart!;
    expect([hook.symbol, hook.end, hook.bars, hook.markers.map((m) => [m.date, m.text])]).toEqual([
      'BTCUSDT',
      '2026-07-12',
      28,
      [
        ['2026-06-30', 'Day 1'],
        ['2026-07-10', '+9.4%'],
      ],
    ]);
    expect([hook.beside!.end, hook.beside!.bars]).toEqual(['2026-11-19', 26]);
    expect(hook.beside!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-11-09', 'Day 2'],
      ['2026-11-19', '-17.7%'],
    ]);
    const clash = card('Clues that clash').chart!;
    expect([clash.end, clash.bars, clash.panes]).toEqual([
      '2026-09-15',
      28,
      [{ kind: 'rsi' }, { kind: 'macd' }],
    ]);
    expect(clash.markers.map((m) => m.date)).toEqual(['2026-08-28', '2026-09-03', '2026-09-15']);
    // Right answers: card 8 second, card 10 third, the Your call first; never the longest option
    const q8 = card('Which two are the same kind?').quiz!;
    const q10 = card('What does the count say?').quiz!;
    expect([q8.correct, q10.correct, l.moment.correct]).toEqual([1, 2, 0]);
    for (const q of [q8, q10, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(card('Match: the clue to its kind').quiz!.pairs).toHaveLength(4);
    expect(card('Order: build the list').quiz!.steps).toHaveLength(5);
    expect(
      card('Pick three: what stacking is for').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // One term on one card, one analogy, and the clue list leaves out any [[divergence]] link
    expect(cardTermIds(card('Clues from different places'))).toEqual(['confluence']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(l.cards.filter((c) => cardTermIds(c).includes('divergence'))).toHaveLength(0);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(built('lesson-hammer-star')).toMatch(/twice/);
    expect(built('lesson-trading-speeds')).toMatch(/break-even.*about 0\.2%/);
    expect(built('lesson-speed-together')).toMatch(/matched on 69% of days|They matched on 69%/);
    expect(built('lesson-price-volume')).toMatch(/one opinion said three times/);
    expect(built('lesson-divergence')).toMatch(/MACD/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 71, “Reading a whole chart”/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-confluence']).toBe(101);
  });

  it('should keep Lesson 71’s sums, scenes, plans and callbacks true to the data and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-read-setup');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const r = (x: number, d = 2) => +x.toFixed(d);
    expect(card('Math: the stop, the reward, the ratio').math!.steps.map((x) => x.sum)).toEqual([
      '57,802.20 − 2,271.35 = 55,530.85',
      '61,557.60 − 55,530.85 = 6,026.75',
      '65,624.70 − 61,557.60 = 4,067.10',
      '4,067.10 ÷ 6,026.75 ≈ 0.67',
      '6,026.75 + 4,067.10 = 10,093.85',
      '6,026.75 ÷ 10,093.85 ≈ 0.60',
    ]);
    // The real figures, recomputed from Bybit's spot daily candles on 2026-12-22 (own Wilder RSI, the app's MACD)
    expect([r(57_802.2 - 2_271.35), r(61_557.6 - 55_530.85), r(65_624.7 - 61_557.6)]).toEqual([
      55_530.85, 6_026.75, 4_067.1,
    ]);
    expect([r(4_067.1 / 6_026.75), r(6_026.75 + 4_067.1), r(6_026.75 / 10_093.85)]).toEqual([
      0.67, 10_093.85, 0.6,
    ]);
    expect([r(31_798.9 / 14), r((61_557.6 / 61_343.6 - 1) * 100)]).toEqual([2_271.35, 0.35]);
    // The stop moved up to 57,800: risk 3,757.60, ratio 1.08, 2.20 under the 1 July low
    expect([r(61_557.6 - 57_800), r(4_067.1 / 3_757.6), r(57_802.2 - 57_800)]).toEqual([
      3_757.6, 1.08, 2.2,
    ]);
    // 9 November: the hammer's lower line against twice its body; the fall to 19 November
    expect([r(74_855.9 - 73_742.4 - 0), r(2 * (75_359.8 - 74_855.9))]).toEqual([1_113.5, 1_007.8]);
    expect(r((61_985.2 / 75_359.8 - 1) * 100, 1)).toBe(-17.7);
    // Solana: the stop distance and the fall, SunCoin's plans and the size
    expect([
      r(72.03 - 64.87),
      r(((72.03 - 64.87) / 72.03) * 100, 1),
      r((51.99 / 72.03 - 1) * 100, 1),
    ]).toEqual([7.16, 9.9, -27.8]);
    expect([r(2 / 5, 1), r(5 / 2, 1), r((5 / 7) * 100, 0), r((2 / 7) * 100, 0)]).toEqual([
      0.4, 2.5, 71, 29,
    ]);
    expect([24 / (60 - 56), 18 * (60 - 56), 3 * 24]).toEqual([6, 72, 72]);
    // Scenes: dates the text names carry the markers; the plan's four lines
    const plan = card('Plan the entry, the stop and the target').chart!;
    expect([plan.planLine, plan.levels]).toEqual([
      { price: 61_343.6, label: 'Trigger' },
      [
        { price: 57_802.2, label: 'Floor' },
        { price: 55_530.85, label: 'Stop' },
        { price: 65_624.7, label: 'Target' },
      ],
    ]);
    expect([plan.end, plan.bars, card('Math: the stop, the reward, the ratio').chart!.end]).toEqual(
      ['2026-07-01', 18, '2026-07-02']
    );
    expect(card('What happened').chart!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-07-02', '61,557.60'],
      ['2026-07-03', 'RSI pair known'],
      ['2026-07-20', '65,806.70'],
    ]);
    expect(card('The stack with no trade').chart!.markers.map((m) => m.date)).toEqual([
      '2026-11-09',
      '2026-11-11',
      '2026-11-19',
    ]);
    expect(card('A friend’s setup').chart!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-11-21', '64.87'],
      ['2026-11-23', '72.03'],
      ['2026-12-03', '62.33'],
      ['2026-12-04', '51.99'],
    ]);
    expect(card('A stack of three, really two').chart!.panes).toEqual([{ kind: 'macd' }]);
    expect(card('Pick three: the clues on 1 July').quiz!.chart!.panes).toEqual([
      { kind: 'rsi' },
      { kind: 'macd' },
    ]);
    // Right answers: card 8 third, card 13 second, the Your call fourth; never the longest option
    const q8 = card('What does 0.67 say?').quiz!;
    const q13 = card('Which plan does the rule skip?').quiz!;
    expect([q8.correct, q13.correct, l.moment.correct]).toEqual([2, 1, 3]);
    for (const q of [q8, q13, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(
      card('Pick three: the clues on 1 July').quiz!.tiles!.filter((t) => t.right)
    ).toHaveLength(3);
    expect(card('Order: read the chart').quiz!.steps).toHaveLength(5);
    expect(l.cards.some((c) => c.practice) || l.tour).toBeFalsy();
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.filter((c) => cardTermIds(c).length > 0)).toHaveLength(0);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-confluence')).toMatch(/no clean stack|No clean stack/i);
    expect(built('lesson-confluence')).toMatch(/one kind/);
    expect(built('lesson-read-chart')).toMatch(/Pick the clock \(Lesson 26\)/);
    expect(built('lesson-stop-orders')).toMatch(/A stop buy needs the Perpetual Stop tab/);
    expect(built('lesson-stop-room')).toMatch(/one average range under/);
    expect(built('lesson-breakouts')).toMatch(/under 1% past the level, failed about 6 in 10/);
    expect(built('lesson-atr')).toMatch(
      /target was touched about 17 days in 100, the stop about 16\./
    );
    expect(built('lesson-divergence')).toMatch(
      /latest swing high \(Lesson 31\) and the one before\./
    );
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d/i);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: when clues agree”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-read-setup']).toBe(61);
  });

  it('should keep Lesson 72’s facts, scene, callbacks and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-behind-the-price');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // Bitcoin Core `GetBlockSubsidy` (read 2026-12-22): 50 coins shifted right once per 210,000 blocks
    const subsidy = (height: number) => 50 / 2 ** Math.floor(height / 210_000);
    expect([subsidy(630_000), subsidy(839_999), subsidy(840_000), 840_000 / 210_000]).toEqual([
      6.25, 6.25, 3.125, 4,
    ]);
    // The whole schedule adds up to slightly less than the 21 million limit, 20,999,999.9769 coins
    let satoshi = 0;
    for (let k = 0; k < 34; k++) satoshi += 210_000 * Math.floor(5_000_000_000 / 2 ** k);
    expect(satoshi / 1e8).toBe(20_999_999.9769);
    // Block 840,000: 1713571767 seconds = 20 April 2024, 00:09:27 UTC (blockstream.info, read 2026-12-22)
    expect(new Date(1_713_571_767 * 1000).toISOString()).toBe('2024-04-20T00:09:27.000Z');
    // The halving scene is Lesson 3's, as it is built, and its text quotes Lesson 3's closes
    expect(card('A fact is not a signal').chart).toBe(
      getLesson('lesson-02').cards.find((c) => c.chart?.markers.some((m) => m.text === 'Halving'))!
        .chart
    );
    expect(card('A fact is not a signal').chart!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2024-04-20', 'Halving'],
      ['2024-05-01', '$58,299'],
      ['2024-05-20', '$71,437'],
    ]);
    expect(card('A fact is not a signal').text).toMatch(
      /halving of April 2024 was known for years.*from 63,775 to 58,299, then rose to 71,437.*did not tell which way/
    );
    // The reward cut itself is on the source card of this lesson
    expect(card('A fact needs a place and a date').text).toMatch(/6\.25 coins, not 3\.125/);
    expect(built('lesson-02')).toMatch(/63,775.*58,299.*71,437/);
    // Right answers: card 5 third, the Your call second; the right option is never the longest of its options
    const q5 = card('Which is a fact about the coin?').quiz!;
    expect([q5.correct, l.moment.correct]).toEqual([2, 1]);
    for (const q of [q5, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(card('Where does it live, for free?').quiz!.pairs).toHaveLength(4);
    expect(card('Fact or buzz?').quiz!.tiles!.filter((t) => t.right)).toHaveLength(3);
    // One idea on one card: the two terms, each on its own card
    expect(cardTermIds(card('A price and the thing behind it'))).toEqual(['fundamental-analysis']);
    expect(cardTermIds(card('A fact needs a place and a date'))).toEqual(['primary-source']);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice || c.math || c.analogy)).toBe(false);
    expect(l.checks).toHaveLength(0);
    // The pictures say the same numbers as the words: three ticks for three facts, four notes for four lines
    expect(card('A price and the thing behind it').art).toBe('chartVsFacts');
    expect(card('Four questions').art).toBe('behindQuestions');
    expect(card('Write it down').art).toBe('factNote');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-ownership')).toMatch(/never be more than 21 million bitcoin/);
    expect(built('lesson-04')).toMatch(/Investors lean on fundamental analysis/);
    expect(built('lesson-hype-trap')).toMatch(/1\.00 to 10\.00 USDT: ten times the price/);
    expect(built('lesson-hype-trap')).toMatch(/A slide deck is not a product/);
    expect(built('lesson-hype-trap')).toMatch(/Check 1: what does it do/);
    expect(built('lesson-bigger-picture')).toMatch(/a second source you reach yourself/);
    expect(built('lesson-chart-ideas')).toMatch(/Priced in is a tendency, not a rule/);
    expect(built('lesson-trade-plan')).toMatch(/The Journal tab holds your plan/);
    expect(built('lesson-stop-orders')).toBeTruthy();
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|explorer/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 73, “How many coins exist”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-behind-the-price']).toBe(61);
  });

  it('should keep Lesson 73’s sums, scene, callbacks and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-supply-rules');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // Bitcoin Core `GetBlockSubsidy` (read 2026-12-22): new coins in each 210,000-block step, then the running total
    const perStep = [0, 1, 2, 3, 4].map((k) => (210_000 * 50) / 2 ** k);
    expect(perStep).toEqual([10_500_000, 5_250_000, 2_625_000, 1_312_500, 656_250]);
    expect(perStep.slice(0, 4).reduce((a, b) => a + b, 0)).toBe(19_687_500);
    const total = [10.5, 15.75, 18.375, 19.6875];
    expect(
      perStep.slice(0, 4).map((_, i) => perStep.slice(0, i + 1).reduce((a, b) => a + b) / 1e6)
    ).toEqual(total);
    // The whole schedule adds up to slightly less than 21 million, 20,999,999.9769 coins
    let satoshi = 0;
    for (let k = 0; k < 34; k++) satoshi += 210_000 * Math.floor(5_000_000_000 / 2 ** k);
    expect(satoshi / 1e8).toBe(20_999_999.9769);
    // Card 7's text and the next-step quiz say the same steps
    expect(card('Bitcoin’s schedule drawn').text).toMatch(
      /10\.5 million, 5\.25, 2\.625 and 1\.3125 million.*19\.6875 million.*April 2024.*near 2140.*mining power stays the same/
    );
    const next = card('Next step of the curve').quiz!;
    expect(next.options[next.correct]).toBe('0.65625 million');
    expect([1_312_500 / 2, 3.125 * 210_000]).toEqual([656_250, 656_250]);
    // The snapshot of 21 December 2026, 17:55 UTC: block 981,093 (blockstream.info), 981,094 blocks exist
    expect(card('Bitcoin’s schedule drawn').text).toMatch(
      /about 20\.13 million by 21 December 2026/
    );
    // The size question comes right after the three counts, before the supply rules
    expect(l.cards.slice(3, 9).map((c) => c.title)).toEqual([
      'Which count is it?',
      'Cheaper coin, bigger size',
      'Math: SunCoin, out and not out',
      'Which coin is bigger?',
      'With a limit or without',
      'New coins: how they arrive',
    ]);
    expect([981_094 - 840_000, 141_094 * 3.125, 19_687_500 + 440_918.75]).toEqual([
      141_094, 440_918.75, 20_128_418.75,
    ]);
    expect(new Date(1_797_875_721 * 1000).toISOString()).toBe('2026-12-21T17:55:21.000Z');
    // Market cap: 20,128,418.75 × the 20 December 2026 Bybit spot close 46,444.30 is 934.85 billion
    expect(Math.round((20_128_418.75 * 46_444.3) / 1e7) / 100).toBe(934.85);
    expect(card('Cheaper coin, bigger size').text).toMatch(
      /Bitcoin’s market cap was about 934\.85 billion USDT on 20 December/
    );
    // The made-up coins: MintCoin 1.00 × 5,000 million, OakCoin 100.00 × 20 million; SunCoin
    expect([1 * 5_000, 100 * 20, 500 * 2, 1_000 * 2, 1_000 - 500, 500 / 1_000]).toEqual([
      5_000, 2_000, 1_000, 2_000, 500, 0.5,
    ]);
    expect(card('Cheaper coin, bigger size').text).toMatch(
      /1\.00 × 5,000 million out = 5,000 million.*100\.00 × 20 million out = 2,000 million/
    );
    expect(card('Math: SunCoin, out and not out').math!.steps.map((x) => x.sum)).toEqual([
      '500 million × 2.00 = 1,000 million',
      '1,000 million × 2.00 = 2,000 million',
      '1,000 million − 500 million = 500 million',
      '500 million ÷ 1,000 million = 0.5',
    ]);
    // Every math step: one operation, a label of at most 24 characters
    for (const c of l.cards.filter((x) => x.math)) {
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // The scene is Lesson 1's short, with the two closes it quotes, on the days the text says (the perpetual's closes)
    expect(card('A cap is not a promise').chart!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2021-11-10', '64,894'],
      ['2022-06-18', '18,965'],
    ]);
    expect(Math.round((18_964.5 / 64_893.5 - 1) * 100)).toBe(-71);
    expect(card('A cap is not a promise').text).toMatch(
      /cap did not change from November 2021 to June 2022\. Yet the price fell about 71% \(Lesson 1\).*A rare coin still needs buyers/
    );
    expect(built('lesson-01')).toMatch(/64,894/);
    expect(built('lesson-01')).toMatch(/18,965/);
    // Right answers: card 5 second, card 8 fourth, the Your call third; never the longest option
    const q5 = card('Which count is it?').quiz!;
    expect([q5.correct, next.correct, l.moment.correct]).toEqual([1, 3, 2]);
    for (const q of [q5, next, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(card('Match the words').quiz!.pairs).toHaveLength(4);
    // The size question (review 346): coin B, 1 × 1,000 million, beats coin A, 5 × 100 million
    const size = card('Which coin is bigger?').quiz!;
    expect([5 * 100, 1 * 1000]).toEqual([500, 1000]);
    expect(size.options[size.correct]).toMatch(/Coin B, because price times coins out is larger/);
    expect(size.explain).toMatch(/= 500 million.*= 1,000 million/);
    expect(size.options[size.correct].length).toBeLessThan(
      Math.max(...size.options.map((o) => o.length))
    );
    // Terms, each owned here once; staking and validator are words only
    expect(cardTermIds(card('Three counts'))).toEqual(['circulating-supply', 'max-supply']);
    // Data sites subtract burned coins from total supply (CoinGecko, CoinMarketCap)
    expect(card('Three counts').text).toMatch(
      /Total supply: the coins made so far, minus any destroyed/
    );
    expect(cardTermIds(card('New coins: how they arrive'))).toEqual(['issuance']);
    expect(cardTermIds(card('Burning'))).toEqual(['burn']);
    expect(cardTermIds(card('Cheaper coin, bigger size'))).toEqual([
      'market-cap',
      'fully-diluted-value',
    ]);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Three counts').analogy!.text).toMatch(/hall: 1,000 seats planned.*One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.checks).toHaveLength(0);
    // Pictures say the same numbers as the words beside them
    expect(card('Cheaper coin, bigger size').art).toBe('capSizes');
    expect(card('With a limit or without').art).toBe('supplyRules');
    expect(card('Math: SunCoin, out and not out').art).toBe('halfOut');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-ownership')).toMatch(/never be more than 21 million bitcoin/);
    expect(built('lesson-ownership')).toMatch(/most of the network/);
    expect(built('lesson-02')).toMatch(/the reward for each new block halves/);
    expect(built('lesson-coins')).toMatch(/part of the fee is even destroyed/);
    expect(built('lesson-coins')).toMatch(/smaller total value/);
    expect(built('lesson-fees')).toMatch(/some chains burn part of it/);
    expect(built('lesson-hype-trap')).toMatch(/does not mean the coin became worth more/);
    expect(built('lesson-hype-trap')).toMatch(/Rising is not value/);
    expect(built('lesson-bigger-picture')).toMatch(
      /Ethereum change called the Merge, in September 2022/
    );
    expect(built('lesson-behind-the-price')).toMatch(/primary source/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|explorer/i);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: Lesson 74, “Locked coins and the day they open”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-supply-rules']).toBe(101);
  });

  it('should keep Lesson 74’s sums, closes, quotes and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-token-unlocks');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // SunCoin's schedule: a 12-month wait, then 24 pieces; the first at the end of month 13, the last at month 36
    expect([12 + 1, 12 + 24, 12 + 23]).toEqual([13, 36, 35]);
    // The quiz asks with new numbers (review 346): a 6-month wait, then 12 pieces; the last at the end of month 18
    expect([6 + 1, 6 + 12, 6 + 11]).toEqual([7, 18, 17]);
    expect(sums('Math: a schedule')).toEqual([
      '240,000,000 ÷ 24 = 10,000,000',
      '10,000,000 × 6 = 60,000,000',
      '240,000,000 − 60,000,000 = 180,000,000',
    ]);
    expect([240e6 / 24, (240e6 / 24) * 6, 240e6 - 60e6, 0.24 * 1000]).toEqual([
      10e6, 60e6, 180e6, 240,
    ]);
    // The split: SunCoin's four shares make 1,000 million; Arbitrum's six (docs, read 2026-12-22) make 100.00% of 10 billion
    expect([40, 24, 20, 16].reduce((a, b) => a + b)).toBe(100);
    expect(Math.round([35.28, 26.94, 17.53, 11.62, 7.5, 1.13].reduce((a, b) => a + b) * 100)).toBe(
      10_000
    );
    expect(card('Who gets the coins at the start').text).toMatch(
      /1,000 million coins: 40% to the community, 24% to the team, 20% to early backers and 16% to a project fund/
    );
    // Size: 100 million on Lesson 73's 500 million out is 20%, on 4,000 million 2.5%
    expect(sums('Math: big or small?')).toEqual([
      '500,000,000 + 100,000,000 = 600,000,000',
      '100,000,000 ÷ 500,000,000 = 0.2',
      '0.2 × 100 = 20%',
      '100,000,000 ÷ 4,000,000,000 = 0.025',
      '0.025 × 100 = 2.5%',
    ]);
    expect([500 + 100, 100 / 500, 100 / 4000, 100 / 500 / (100 / 4000)]).toEqual([
      600, 0.2, 0.025, 8,
    ]);
    // Arbitrum (supply page, read 2026-12-22): a quarter of 2,694 and 1,753 million is 673.5 and 438.25 million
    expect([2694 / 4, 1753 / 4, 2694 / 4 + 1753 / 4]).toEqual([673.5, 438.25, 1111.75]);
    expect(Math.round((1111.75 / 1537.398145) * 1000) / 10).toBe(72.3);
    expect(card('One real unlock').text).toMatch(
      /10 billion coins.*four-year locks.*16 March 2024, a year in\. The docs expected a quarter of those coins out by 17 March\. By our sum, that would add about 72% to the coins already out/
    );
    // The two shares are on the picture of the same card
    expect(card('One real unlock').art).toBe('arbSplit');
    expect(ART_LABELS.arbSplit).toMatch(/26\.94%.*17\.53%/);
    // Bybit spot ARBUSDT daily closes (UTC), fetched 2026-12-22: the two starts, and the later days of the next card
    const arb = { 12: 2.017, 13: 2.116, 15: 1.889, 16: 1.757, 18: 1.623, 25: 1.724 };
    const fall = (a: number, b: number) => Math.round(((b - a) / a) * 1000) / 10;
    expect([fall(arb[13], arb[16]), fall(arb[12], arb[16])]).toEqual([-17, -12.9]);
    expect([fall(arb[13], arb[15]), fall(arb[16], arb[18]), fall(arb[16], arb[25])]).toEqual([
      -10.7, -7.6, -1.9,
    ]);
    expect(sums('Math: two starts, one fall')).toEqual([
      '1.757 − 2.116 = −0.359',
      '−0.359 ÷ 2.116 ≈ −0.170',
      '−0.170 × 100 = −17.0%',
      '1.757 − 2.017 = −0.260',
      '−0.260 ÷ 2.017 ≈ −0.129',
      '−0.129 × 100 = −12.9%',
    ]);
    // Bitcoin spot closes 13 and 16 March 2024: 73,079.40 to 65,304.54, down 10.6%
    expect(fall(73_079.4, 65_304.54)).toBe(-10.6);
    expect(card('Math: two starts, one fall').math!.answer).toMatch(
      /17\.0%.*12\.9%.*10\.6%.*73,079\.40 to 65,304\.54/
    );
    expect(card('One episode is not a rule').text).toMatch(
      /15 March close.*10\.7% under the 13th.*18 March.*7\.6% under.*25 March 1\.9% under.*hindsight, from Lesson 15.*Lesson 29.*not advice/
    );
    // Every math step: one operation, a label of at most 24 characters
    for (const c of l.cards.filter((x) => x.math)) {
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // Right answers: card 5 fourth, card 8 second, card 11 first, the Your call third; never the longest option
    const q5 = card('Read the schedule').quiz!;
    const q8 = card('What does an unlock tell you for sure?').quiz!;
    const q11 = card('How big is the piece?').quiz!;
    expect([q5.correct, q8.correct, q11.correct, l.moment.correct]).toEqual([3, 1, 0, 2]);
    // 50 million on 200 million out is 25%, the right answer
    expect(50 / 200).toBe(0.25);
    expect(q11.options[q11.correct]).toMatch(/^25%: 50 million against 200 million$/);
    // The primary-source caveat stays on the teaching card
    expect(card('Where to look').text).toMatch(/primary sources \(Lesson 72\).*second-hand/);
    for (const q of [q5, q8, q11, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    expect(card('What can a schedule tell you?').quiz!.tiles!.filter((t) => t.right)).toHaveLength(
      3
    );
    // Terms, each owned here once; the reused ones are never linked
    expect(cardTermIds(card('Locked, then handed out'))).toEqual(['vesting', 'cliff']);
    expect(cardTermIds(card('An unlock opens, it does not sell'))).toEqual(['token-unlock']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Locked, then handed out').analogy!.text).toMatch(
      /allowance paid in parts.*One difference/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.checks).toHaveLength(0);
    // Pictures say the same numbers as the words beside them
    expect(card('Where to look').art).toBe('sourceLadder');
    expect(card('Locked, then handed out').art).toBe('vestingGrid');
    expect(card('One real unlock').art).toBe('arbSplit');
    expect(card('Math: two starts, one fall').art).toBe('unlockDay');
    expect(card('One episode is not a rule').art).toBe('unlockAfter');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-coins')).toMatch(/Token job 3: governance/);
    expect(built('lesson-hype-trap')).toMatch(/A lock stops that until a set date/);
    expect(built('lesson-hype-trap')).toMatch(/insiders can still sell their own coins/);
    expect(built('lesson-chart-ideas')).toMatch(/Priced in is a tendency, not a rule/);
    expect(built('lesson-chart-ideas')).toMatch(/hindsight is from Lesson 15/);
    expect(built('lesson-trade-plan')).toBeTruthy();
    expect(built('lesson-behind-the-price')).toMatch(/primary source/);
    expect(built('lesson-supply-rules')).toMatch(/circulating supply/i);
    expect(built('lesson-supply-rules')).toMatch(/1,000 million coins at the start/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|explorer|dump|pump|sell-off/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 75, “Is anyone using it\?”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-token-unlocks']).toBe(61);
  });

  it('should keep Lesson 75’s sums, blocks, quotes and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-real-use');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Bitcoin blocks 981,087 to 981,092 (mempool.space and blockstream.info, read 2026-12-22): counts and fees in satoshi
    const txs = [4434, 3885, 3074, 8262, 4401, 3892];
    const fees = [676_696, 3_415_121, 1_941_114, 1_009_403, 1_738_195, 1_777_719];
    const txTotal = txs.reduce((a, b) => a + b);
    const feeTotal = fees.reduce((a, b) => a + b);
    expect([txTotal, txTotal / 6, feeTotal, feeTotal / 1e8]).toEqual([
      27_948, 4658, 10_558_248, 0.10558248,
    ]);
    expect(card('Math: six real blocks').text).toMatch(
      /Six real Bitcoin blocks from 21 December 2026 held 27,948 transactions\. Users paid 0\.10558 BTC in fees\..*3\.125 new coins to its miner \(Lesson 3\)/
    );
    // The block numbers and times are on the picture of the same card
    expect(ART_LABELS.sixBlocks).toMatch(/981,087 to 981,092.*16:22 to 17:18 UTC on 21 Dec 2026/);
    expect(sums('Math: six real blocks')).toEqual([
      '0.10558 ÷ 6 ≈ 0.0176',
      '0.0176 ÷ 3.125 ≈ 0.0056',
      '0.0056 × 100 = 0.56%',
    ]);
    // 0.10558 ÷ 6 is 0.017597 (0.0176), a share of 0.5632% rounded to 0.0056; the unrounded share is also 0.56%
    expect(Math.round((0.10558 / 6) * 1e4) / 1e4).toBe(0.0176);
    expect(Math.round((0.0176 / 3.125) * 1e4) / 1e4).toBe(0.0056);
    expect(Math.round((feeTotal / 1e8 / 6 / 3.125) * 1e4) / 1e2).toBe(0.56);
    // The extremes of card 7: 8,262 and 3,074; fees 0.00677 to 0.03415 BTC a block, shown as 0.0068 to 0.0342
    expect([Math.max(...txs), Math.min(...txs)]).toEqual([8262, 3074]);
    expect([Math.min(...fees), Math.max(...fees)].map((f) => Math.round(f / 1e4) / 1e4)).toEqual([
      0.0068, 0.0342,
    ]);
    expect(card('What that tells you, and not').text).toMatch(
      /8,262 transactions.*3,074.*0\.0068 to 0\.0342 BTC a block/
    );
    expect(sums('Math: one group, many addresses')).toEqual([
      '1,500 × 20 = 30,000',
      '50,000 − 30,000 = 20,000',
      '30,000 ÷ 50,000 = 0.6',
      '0.6 × 100 = 60%',
    ]);
    expect([1500 * 20, 50_000 - 30_000, 30_000 / 50_000]).toEqual([30_000, 20_000, 0.6]);
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // Right answers: card 4 first, card 10 third, the Your call fourth; never the longest option
    const q4 = card('Which count answers it?').quiz!;
    const q10 = card('Read the count').quiz!;
    expect([q4.correct, q10.correct, l.moment.correct]).toEqual([0, 2, 3]);
    for (const q of [q4, q10, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    // The pick: two right of four; the match: four unique meanings; the order: five steps
    const pick = card('What can six blocks tell you?').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(2);
    expect(pick.tiles).toHaveLength(4);
    const match = card('Sort the claims').quiz!;
    expect(match.pairs).toHaveLength(4);
    expect(new Set(match.pairs!.map((p) => p.meaning)).size).toBe(4);
    const sheet = card('Pick three: on the sheet').quiz!;
    expect(sheet.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'The next unlock, as a share of coins out',
      'One usage count, with its date and source',
      'What would change your mind',
    ]);
    expect(new Set(sheet.tiles!.map((t) => t.icon)).size).toBe(6);
    // Six questions, none of one format twice running
    const formats = l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice');
    expect([...formats, 'moment']).toEqual(['choice', 'pick', 'choice', 'match', 'pick', 'moment']);
    // Terms, each owned here once; the reused ones are linked only where they are taught
    expect(cardTermIds(card('Three ways to count use'))).toEqual(['usage-count', 'network-fee']);
    expect(cardTermIds(card('Put it on one page'))).toEqual(['fact-sheet']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('One address, one person?').analogy!.text).toMatch(
      /mailbox slots \(Lesson 7\).*One difference/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.checks).toHaveLength(0);
    // Cards of at most 80 words (an analogy counts, the math does not)
    for (const c of l.cards.filter((x) => x.text)) {
      const words = `${c.text} ${c.analogy?.text ?? ''}`.trim().split(/\s+/).length;
      expect(words, c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('A busy shop?').art).toBe('usersBanner');
    expect(card('Three ways to count use').art).toBe('usageBars');
    expect(card('Where to look, free').art).toBe('sourceLadder');
    expect(card('Math: six real blocks').art).toBe('sixBlocks');
    expect(card('One address, one person?').art).toBe('addressVsPerson');
    expect(card('Put it on one page').art).toBe('factSheet');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-wallets')).toMatch(/like a mailbox slot/);
    expect(built('lesson-fees')).toMatch(/network fee/);
    expect(built('lesson-hype-trap')).toMatch(/Check 1: what does it do\?/);
    expect(built('lesson-hype-trap')).toMatch(/Check 3: does it work today\?/);
    expect(built('lesson-hype-trap')).toMatch(/a slide deck is not a product/i);
    expect(built('lesson-chart-ideas')).toMatch(/hindsight/);
    expect(built('lesson-behind-the-price')).toMatch(/primary source/);
    expect(built('lesson-supply-rules')).toMatch(/circulating supply/i);
    expect(built('lesson-token-unlocks')).toMatch(/Arbitrum/);
    expect(built('lesson-token-unlocks')).toMatch(/a later lesson reads it/);
    expect(built('lesson-ownership')).toMatch(/ledger/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|explorer|[0-9]{3}%/i);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint on what sits behind the price/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-real-use']).toBe(61);
  });

  it('should keep Lesson 76’s sums, figures, quotes and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-public-ledger');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // RiverCoin is made up: 600 of 4,000 coins at labelled exchange addresses (no Coin Metrics figure is printed: its licence is not clear)
    expect(sums('Math: share on exchanges')).toEqual(['600 ÷ 4,000 = 0.15', '0.15 × 100 = 15%']);
    expect([600 / 4000, (600 / 4000) * 100]).toEqual([0.15, 15]);
    expect(card('Math: share on exchanges').text).toMatch(/600 of its 4,000 coins/);
    expect(card('How much sits there').text).toMatch(/The next card does the sum/);
    // Net flow 300 − 500 = −200
    expect(300 - 500).toBe(-200);
    // Ten made-up days: the one big day, 300 out, against the other nine, 75 in
    const days = [40, -30, 60, -20, 50, -35, 25, -300, 30, -45];
    expect([days.filter((v) => v !== -300).reduce((a, b) => a + b), Math.min(...days)]).toEqual([
      75, -300,
    ]);
    expect(card('The usual story, and its gaps').text).toMatch(
      /day 8, 300 more coins left than arrived\. The other nine days together: only 75 more arrived than left/
    );
    // The count: two halves flip, and the whole is a small gap the other way (made up)
    const first = [6, 10, 5, 10];
    const next = [4, 10, 6, 10];
    expect(first.map((v, i) => (i % 2 ? v : Math.round((v / first[i + 1]) * 100)))).toEqual([
      60, 10, 50, 10,
    ]);
    expect([(6 + 4) / 20, (5 + 6) / 20]).toEqual([0.5, 0.55]);
    expect(next[0] / next[1]).toBe(0.4);
    expect(card('A tilt, and its flip').text).toMatch(
      /RiverCoin and this count are made up\..*40 stretches of 30 days\..*higher 30 days later after 6 in 10 falls in coins held at exchanges\. After rises, 5 in 10\. Next 20 flipped: 4 in 10 after falls, 6 in 10 after rises\. Too small to trust, not a rule\./
    );
    // All 40 together (50% against 55%) is on the picture of the same card
    expect(ART_LABELS.countBarsFlow).toMatch(/all 40, 50% and 55%/);
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // The one real figure: Bitcoin block 981,092, 21 December 2026, 17:18:38 UTC (mempool.space, read 2026-12-22), and the made-up payment adds up
    expect(new Date(Date.UTC(2026, 11, 21, 17, 18, 38)).toISOString()).toBe(
      '2026-12-21T17:18:38.000Z'
    );
    expect(card('Look it up yourself').text).toMatch(
      /search the payment’s ID, the long code your wallet shows\./i
    );
    expect(Math.round((0.3 + 0.199 + 0.001) * 1e4) / 1e4).toBe(0.5);
    // Right answers: card 4 third, card 9 first, card 13 fourth, card 16 third, the Your call second; never the longest option
    const q4 = card('Is it on the chain?').quiz!;
    const q9 = card('Read a net flow').quiz!;
    const q13 = card('Arrived at an exchange: what does it prove?').quiz!;
    const q16 = card('What did the count show?').quiz!;
    expect([q4.correct, q9.correct, q13.correct, q16.correct, l.moment.correct]).toEqual([
      2, 0, 3, 2, 1,
    ]);
    for (const q of [q4, q9, q13, q16, l.moment]) {
      expect(q.options[q.correct].length).toBeLessThan(Math.max(...q.options.map((o) => o.length)));
    }
    // The pick: three right of six
    const pick = card('Pick three: what the chain shows').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles).toHaveLength(6);
    // Six questions, none of one format twice running
    const formats = l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice');
    expect(formats).toEqual(['choice', 'pick', 'choice', 'choice', 'choice']);
    // The Your call comes after the count card, the last card is the last question
    expect(l.cards[l.momentAfter!].title).toBe('A tilt, and its flip');
    // Terms, one a card at most; the reused one is linked once
    expect(cardTermIds(card('Everything is written down'))).toEqual(['on-chain-data']);
    expect(cardTermIds(card('Look it up yourself'))).toEqual(['block-explorer']);
    expect(cardTermIds(card('Coins arriving, coins leaving'))).toEqual(['exchange-flow']);
    expect(cardTermIds(card('How much sits there'))).toEqual(['circulating-supply']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(0);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect(l.checks).toHaveLength(0);
    // Cards of at most 80 words (an analogy counts, the math does not)
    for (const c of l.cards.filter((x) => x.text)) {
      const words = `${c.text} ${c.analogy?.text ?? ''}`.trim().split(/\s+/).length;
      expect(words, c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('7,500 coins just moved').art).toBe('flowPost');
    expect(card('Look it up yourself').art).toBe('explorerPage');
    expect(card('Coins arriving, coins leaving').art).toBe('flowBars');
    expect(card('The usual story, and its gaps').art).toBe('flowBars');
    expect(card('How much sits there').art).toBe('exchangeShare');
    expect(card('Math: share on exchanges').art).toBe('exchangeShare');
    expect(card('A tilt, and its flip').art).toBe('countBarsFlow');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-wallets')).toMatch(/the blockchain is open/);
    expect(built('lesson-wallets')).toMatch(/custody/);
    expect(built('lesson-fees')).toMatch(/network fee/);
    expect(built('lesson-order-book')).toMatch(/matches them/);
    expect(built('lesson-bigger-picture')).toMatch(/a headline is a reason to check/i);
    expect(built('lesson-trade-plan')).toMatch(/proves me wrong/i);
    expect(built('lesson-supply-rules')).toMatch(/circulating supply/i);
    expect(built('lesson-token-unlocks')).toMatch(/a later lesson reads it/);
    expect(built('lesson-real-use')).toMatch(/Where to look, free/);
    expect(built('lesson-real-use')).toMatch(/mempool\.space/);
    expect(built('lesson-real-use')).toMatch(/An address is not a person/);
    expect(built('lesson-real-use')).toMatch(/A later lesson shows how to read one/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|Coin Metrics/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 77, “What holders paid”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-public-ledger']).toBe(61);
  });

  it('should keep Lesson 77’s sums, figures, quotes and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-holder-costs');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // PineCoin is made up: three piles of 100 coins at 8, 12 and 20; 15.00 today
    expect(sums('Math: three piles')).toEqual([
      '100 × 8.00 = 800.00',
      '100 × 12.00 = 1,200.00',
      '100 × 20.00 = 2,000.00',
      '800.00 + 1,200.00 + 2,000.00 = 4,000.00',
      '300 × 15.00 = 4,500.00',
      '4,500.00 ÷ 4,000.00 = 1.125',
    ]);
    expect([800 + 1200 + 2000, 300 * 15, 4500 / 4000, (4500 / 4000 - 1) * 100]).toEqual([
      4000, 4500, 1.125, 12.5,
    ]);
    // NUPL from the pair 900 and 1,000: MVRV 0.90, gap −100, −0.111, and 1 − 1 ÷ 0.90 agrees
    expect(sums('Math: market cap and realized cap')).toEqual([
      '900 ÷ 1,000 = 0.90',
      '900 − 1,000 = −100',
      '−100 ÷ 900 ≈ −0.111',
    ]);
    expect([900 / 1000, 900 - 1000, Math.round((-100 / 900) * 1000) / 1000]).toEqual([
      0.9, -100, -0.111,
    ]);
    expect(Math.round((1 - 1 / 0.9) * 1000) / 1000).toBe(-0.111);
    // The made-up count: 500 days in five stretches, 330 higher (66%), against 60% on all days; two stretches no better
    const stretches = [
      [40, 40],
      [150, 90],
      [100, 90],
      [10, 10],
      [200, 100],
    ];
    const days = stretches.reduce((a, [d]) => a + d, 0);
    const higher = stretches.reduce((a, [, h]) => a + h, 0);
    expect([days, higher, (higher / days) * 100]).toEqual([500, 330, 66]);
    expect(stretches.filter(([d, h]) => h / d <= 0.6)).toHaveLength(2);
    expect(card('An example count: MVRV under 1').text).toMatch(
      /made up: 500 days.*five stretches.*hindsight, Lesson 15.*higher 90 days later after 66% of those days, against 60% of all days\. Two stretches did no better.*first day of each of the four later stretches, the 90-day change ran from −24% to \+40%\. A tilt, not a rule\./
    );
    // The hook’s Bitcoin fall: 45,490.80 ÷ 58,934.20 − 1 = −22.8% (Bybit spot, read 2026-12-22)
    expect(Math.round((45490.8 / 58934.2 - 1) * 1000) / 10).toBe(-22.8);
    expect(card('Down 22.8% in two days').chart).toMatchObject({
      end: '2026-12-20',
      bars: 40,
      freezeAt: '2026-12-04',
    });
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // Right answers: card 5 second, card 8 third, card 12 first, card 16 second, the Your call third; never the longest option
    const q = (t: string) => card(t).quiz!;
    const quizzes = [
      q('Which price?'),
      q('Read the ratio'),
      q('Who falls under water first?'),
      q('What did the example show?'),
      l.moment,
    ];
    expect(quizzes.map((x) => x.correct)).toEqual([1, 2, 0, 1, 2]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length).toBeLessThan(Math.max(...x.options.map((o) => o.length)));
    }
    expect(q('Match: the term and what it says').pairs).toHaveLength(4);
    // Seven questions, the Your call after the count card, the last card the last question
    expect(l.cards.filter((c) => c.quiz)).toHaveLength(6);
    expect(l.cards[l.momentAfter!].title).toBe('An example count: MVRV under 1');
    expect(l.cards[l.cards.length - 1].title).toBe('What did the example show?');
    expect(l.checks).toHaveLength(0);
    // Terms, one a card; the card with the analogy has the guide in glasses
    expect(cardTermIds(card('Realized cap'))).toEqual(['realized-cap']);
    expect(cardTermIds(card('MVRV'))).toEqual(['mvrv']);
    expect(cardTermIds(card('NUPL: the same reading, another scale'))).toEqual(['nupl']);
    expect(cardTermIds(card('Who holds, and for how long'))).toEqual(['long-term-holder']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('The sticker on every coin').analogy!.text).toMatch(/^Think of it as /);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    // Cards of at most 80 words (an analogy counts, the math does not)
    for (const c of l.cards.filter((x) => x.text)) {
      const words = `${c.text} ${c.analogy?.text ?? ''}`.trim().split(/\s+/).length;
      expect(words, c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('The sticker on every coin').art).toBe('stickerBooks');
    expect(card('Realized cap').art).toBe('realizedCap');
    expect(card('Math: three piles').art).toBe('realizedCap');
    expect(card('MVRV').art).toBe('mvrvLine');
    expect(card('Math: market cap and realized cap').art).toBe('nuplLine');
    expect(card('Who holds, and for how long').art).toBe('twoGroups');
    expect(card('An example count: MVRV under 1').art).toBe('stretchBars');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-01')).toMatch(/only on paper/);
    expect(built('lesson-early-or-proof')).toMatch(
      /Assets then shows one average price for all your coins \(Avg cost\)/
    );
    expect(built('lesson-supply-rules')).toMatch(/market cap/i);
    expect(built('lesson-hype-trap')).toMatch(/hindsight/i);
    expect(built('lesson-bigger-picture')).toMatch(/Fear and greed/);
    expect(built('lesson-position-size')).toMatch(/loss/i);
    expect(built('lesson-trade-plan')).toMatch(/proves me wrong/i);
    // No source's figure or name is printed: the data's licence is not clear for this use
    expect(JSON.stringify(l)).not.toMatch(
      /guaranteed|chapter \d|[0-9]{3}%|Coin Metrics|Glassnode/i
    );
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: Lesson 78, “Coins, profit and value locked”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-holder-costs']).toBe(101);
  });

  it('should keep Lesson 78’s sums, figures, quotes and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-coin-profit');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // SunCoin is made up: spent for 12 + 15 + 10 against 10 + 20 + 8
    expect(sums('Math: three coins')).toEqual([
      '12.00 + 15.00 + 10.00 = 37.00',
      '10.00 + 20.00 + 8.00 = 38.00',
      '37.00 ÷ 38.00 = 0.97',
    ]);
    expect([12 + 15 + 10, 10 + 20 + 8, Math.round((37 / 38) * 100) / 100]).toEqual([37, 38, 0.97]);
    // 1 − 37 ÷ 38 = 2.6%, said "about 3%"; the hook's coins sum to 25 on both sides: 1.00
    expect(Math.round((1 - 37 / 38) * 1000) / 10).toBe(2.6);
    expect([9 + 11 + 5, 6 + 14 + 5]).toEqual([25, 25]);
    expect(card('Math: three coins').math!.answer).toMatch(
      /9\.00 \+ 11\.00 \+ 5\.00 = 25\.00.*6\.00 \+ 14\.00 \+ 5\.00 = 25\.00.*1\.00/
    );
    // The own ratio: 45 ÷ 50 = 0.90; 33 ÷ 30 = 1.10, 30 ÷ 33 = 0.91, the gap 3.00 and the gain over paid 0.10
    expect([45 / 50, 33 / 30, Math.round((30 / 33) * 100) / 100, 33 - 30, (33 - 30) / 30]).toEqual([
      0.9, 1.1, 0.91, 3, 0.1,
    ]);
    // The thin day: three coins held at 10.00 plus one 2.00 to 20.00 gives 50 ÷ 32 = 1.56
    expect([(30 + 20) / (30 + 2), Math.round(((30 + 20) / (30 + 2)) * 100) / 100]).toEqual([
      1.5625, 1.56,
    ]);
    expect(card('Why one reading is thin').text).toMatch(/50\.00 ÷ 32\.00 = 1\.56/);
    // The side-by-side readings are SunCoin's, made up (Plan B: the Coin Metrics data's licence is not clear): NUPL = 1 − 1 ÷ MVRV; 400 of 5,000 is 8%
    expect(Math.round((1 - 1 / 0.9) * 1000) / 1000).toBe(-0.111);
    expect(400 / 5000).toBe(0.08);
    expect(card('Put them side by side').text).toMatch(
      /four numbers are not four votes \(Lessons 51 and 70\).*1 what it counts, 2 what it cannot show, 3 its date and source, 4 set it beside your plan/
    );
    // Value locked: 1,000 × 10 = 10,000, × 8 = 8,000, −20%; 600 × 5 = 3,000, × 3 = 1,800, −40%
    expect(sums('Math: same coins, fewer dollars')).toEqual([
      '1,000 × 10.00 = 10,000.00',
      '1,000 × 8.00 = 8,000.00',
      '8,000.00 − 10,000.00 = −2,000.00',
      '−2,000.00 ÷ 10,000.00 = −0.20',
    ]);
    expect([1000 * 10, 1000 * 8, (8000 - 10000) / 10000]).toEqual([10000, 8000, -0.2]);
    expect([600 * 5, 600 * 3, (1800 - 3000) / 3000]).toEqual([3000, 1800, -0.4]);
    // The real pair: DefiLlama all chains, 3 Dec 66,102,770,914 and 5 Dec 57,245,959,880 (api.llama.fi, read 2026-12-22): −13.4%
    expect([66102770914, 57245959880].map((v) => Math.round(v / 1e7) / 100)).toEqual([66.1, 57.25]);
    expect(Math.round((57245959880 / 66102770914 - 1) * 1000) / 10).toBe(-13.4);
    expect(card('Value locked').text).toMatch(
      /read 22 December 2026: 66\.10 billion dollars on 3 December, 57\.25 billion on 5 December, down 13\.4%\. Bitcoin and Ether each fell by more than 14% then \(Bybit spot\)/
    );
    // Bybit spot closes (UTC, read 2026-12-22): Bitcoin 52,851.10 to 43,081.30, Ether 1,614.43 to 1,329.59; opens 58,934.20 and 1,646.99 (3 Dec), 45,490.80 and 1,414.30 (4 Dec to 5 Dec)
    expect(
      [43081.3 / 52851.1 - 1, 1329.59 / 1614.43 - 1].map((v) => Math.round(v * 1000) / 10)
    ).toEqual([-18.5, -17.6]);
    expect(
      [45490.8 / 58934.2 - 1, 1414.3 / 1646.99 - 1].map((v) => Math.round(v * 1000) / 10)
    ).toEqual([-22.8, -14.1]);
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // Right answers: card 5 third, card 8 first, card 15 fourth, the Your call second; the right option is never the longest of its four
    const q = (t: string) => card(t).quiz!;
    const quizzes = [
      q('Read the number'),
      q('Your ratio'),
      q('What does a falling TVL say?'),
      l.moment,
    ];
    expect(quizzes.map((x) => x.correct)).toEqual([2, 0, 3, 1]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length).toBeLessThan(Math.max(...x.options.map((o) => o.length)));
    }
    expect(q('Order: write a reading down').steps).toHaveLength(4);
    const pick = q('Pick three: what a chain reading cannot show');
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(pick.tiles).toHaveLength(6);
    // Six questions (the Your call comes after the last card), never two of one format twice in a row
    expect(l.cards.filter((c) => c.quiz)).toHaveLength(5);
    expect(l.cards[l.cards.length - 1].title).toBe('What does a falling TVL say?');
    expect(l.momentAfter).toBe(l.cards.length - 1);
    expect(l.checks).toHaveLength(0);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'choice',
      'order',
      'pick',
      'choice',
    ]);
    // Terms, one a card; one analogy, in glasses ("Think of it as"), that says where it stops
    expect(cardTermIds(card('A till at closing'))).toEqual(['sopr']);
    expect(cardTermIds(card('Value locked'))).toEqual(['tvl']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('A till at closing').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists for reading a closed trade's ratio ("practice tour pending"): the journal note stands in
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Cards of at most 80 words (an analogy counts, the math does not)
    for (const c of l.cards.filter((x) => x.text)) {
      const words = `${c.text} ${c.analogy?.text ?? ''}`.trim().split(/\s+/).length;
      expect(words, c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('Three coins moved today').art).toBe('threeCoins');
    expect(card('A till at closing').art).toBe('soprTill');
    expect(card('Math: three coins').art).toBe('soprTill');
    expect(card('The line at 1').art).toBe('soprLine');
    expect(card('Your own number').art).toBe('ownRatio');
    expect(card('Why one reading is thin').art).toBe('thinReading');
    expect(card('Put them side by side').art).toBe('chainRead');
    expect(card('Value locked').art).toBe('tvlBars');
    expect(card('Math: same coins, fewer dollars').art).toBe('tvlBars');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-01')).toMatch(/only on paper/);
    expect(built('lesson-dapps')).toMatch(/smart contract/i);
    expect(built('lesson-early-or-proof')).toMatch(
      /Assets then shows one average price for all your coins \(Avg cost\)/
    );
    expect(built('lesson-trade-plan')).toMatch(/proves me wrong/i);
    expect(built('lesson-position-size')).toMatch(/loss/i);
    expect(built('lesson-bigger-picture')).toMatch(/Fear and greed/);
    expect(built('lesson-public-ledger')).toMatch(/exchange flow|Exchange flow/);
    expect(built('lesson-public-ledger')).toMatch(/labelled exchange addresses/);
    expect(built('lesson-holder-costs')).toMatch(
      /sticker is its price the last time it was sent on the chain/
    );
    expect(built('lesson-holder-costs')).toMatch(/NUPL = 1 − 1 ÷ MVRV/);
    expect(built('lesson-real-use')).toMatch(/An address is not a person/);
    expect(built('lesson-order-book')).toMatch(/matches them/);
    expect(built('lesson-confluence')).toMatch(/one opinion/);
    expect(built('lesson-price-volume')).toMatch(/one opinion/);
    // No source's name or figure is printed but DefiLlama's, which says its API is open and free to use and asks for a citation
    expect(JSON.stringify(l)).not.toMatch(
      /guaranteed|chapter \d|[0-9]{3}%|Coin Metrics|Glassnode|Bitcoin-data/i
    );
    expect(JSON.stringify(l)).toMatch(/DefiLlama/);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: what the chain shows”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-coin-profit']).toBe(61);
  });

  it('should keep Lesson 79’s sums, figures, studies and quizzes true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-why-journal');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Zoe’s month is made up: three wins, nine losses, after fees
    const wins = [96, 18.5, 22];
    const losses = [21, 14.5, 18, 12, 25.5, 16, 19.5, 13, 20.5];
    expect(sums('Math: what she forgot')).toEqual([
      '96.00 + 18.50 + 22.00 = 136.50',
      '21.00 + 14.50 + 18.00 + 12.00 + 25.50 = 91.00',
      '16.00 + 19.50 + 13.00 + 20.50 = 69.00',
      '91.00 + 69.00 = 160.00',
      '136.50 − 160.00 = −23.50',
    ]);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    expect([sum(wins), sum(losses.slice(0, 5)), sum(losses.slice(5)), sum(losses)]).toEqual([
      136.5, 91, 69, 160,
    ]);
    expect([wins.length + losses.length, sum(wins) - sum(losses)]).toEqual([12, -23.5]);
    expect(card('Math: what she forgot').text).toMatch(
      /Three wins: \+96\.00, \+18\.50, \+22\.00\. Nine losses: −21\.00, −14\.50, −18\.00, −12\.00, −25\.50, −16\.00, −19\.50, −13\.00, −20\.50/
    );
    // Sam’s eight: wins 74, losses 64, net +10; the wrong options are the wins only, the losses only and every size added
    const sam = [40, -12, -15, 18, -14, -10, 16, -13];
    const samWins = sum(sam.filter((v) => v > 0));
    const samLosses = -sum(sam.filter((v) => v < 0));
    expect([samWins, samLosses, samWins - samLosses, samWins + samLosses]).toEqual([
      74, 64, 10, 138,
    ]);
    const sq = card('Pick the sum').quiz!;
    expect(sq.options).toEqual(['+74.00', '+10.00', '−64.00', '+138.00']);
    expect(sq.explain).toMatch(/74\.00 − 64\.00 = \+10\.00/);
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // The studies are named by author and year only, at the level of their abstracts: no figure, not a law
    expect(card('A feeling is not a sum').text).toMatch(
      /In one survey, people who held funds \(shared pots of money\) recalled their returns as better than their records showed \(Goetzmann and Peles, 1997\)\. One study, not a law, and it does not say why/
    );
    expect(card('Write it at the time').text).toMatch(
      /In 1975 experiments, people who were told how an event ended judged that ending more likely\. People who were not told did not \(Fischhoff\)/
    );
    // The app’s caps: 200 journal lines and 100 closed trades (the one card that owns them), the times on your own clock
    expect(card('What a record can show').text).toMatch(
      /The app counts nothing per day or hour.*newest 200 journal lines and 100 closed trades/
    );
    // The reconciliation edits (note 349): practice is not real (Lesson 81), the help sentence in its one wording
    expect(card('Twelve is a small number').text).toMatch(
      /Practice results are not real results either; a later lesson shows why\. Another counts how many trades are enough/
    );
    expect(card('A line a day').text).toMatch(
      /If trading or money is weighing on you, talk to someone you trust or a local money-advice service\./
    );
    expect(card('A line a day').text).toMatch(
      /A note on seven different days earns the “A week of notes” badge/
    );
    // Right answers: card 4 second, the Your call third; never the longest option, never the same slot twice
    const quizzes = [sq, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([1, 2]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length).toBeLessThan(Math.max(...x.options.map((o) => o.length)));
    }
    // The pick: three right of six; the matches: four pairs each; the order: four steps
    const pick = card('Pick three: a journal is for').quiz!;
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Seeing what you actually did',
      'Finding what repeats',
      'Checking your memory against a list',
    ]);
    expect(card('Memory or record?').quiz!.pairs).toHaveLength(4);
    expect(card('Where is it?').quiz!.pairs).toHaveLength(4);
    expect(card('Order the loop').quiz!.steps).toHaveLength(4);
    // Six questions, never one format twice running; the Your call follows the pick, a card follows it
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'match',
      'order',
      'pick',
    ]);
    expect(l.cards[l.momentAfter!].title).toBe('Pick three: a journal is for');
    expect(l.cards[l.cards.length - 1].title).toBe('A line a day');
    expect(l.checks).toHaveLength(0);
    // Terms, one a card at most; one analogy, in glasses, that says where it stops
    expect(cardTermIds(card('A feeling is not a sum'))).toEqual(['selective-memory']);
    expect(cardTermIds(card('Write it at the time'))).toEqual(['hindsight']);
    expect(cardTermIds(card('Read it back'))).toEqual(['feedback-loop']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Read it back').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists for writing a note ("practice tour pending"): no button is offered
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Cards of at most 80 words (an analogy counts, the math does not)
    for (const c of l.cards.filter((x) => x.text)) {
      expect(cardWords({ ...c, math: undefined }), c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('I’m up this month').art).toBe('twelveTrades');
    expect(card('Math: what she forgot').art).toBe('twelveTrades');
    expect(card('A feeling is not a sum').art).toBe('memoryScale');
    expect(card('Write it at the time').art).toBe('lineAtTheTime');
    expect(card('What a record can show').art).toBe('journalMap');
    expect(card('Read it back').art).toBe('loopFour');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-hype-trap')).toMatch(/hindsight/i);
    expect(built('lesson-quiet-hours')).toMatch(/UTC/);
    expect(built('lesson-trade-plan')).toMatch(
      /You can edit your own lines later, but not the lines the app adds/
    );
    expect(built('lesson-trade-plan')).toMatch(/not the lines the app adds when an order fills/);
    expect(built('lesson-trade-plan')).toMatch(/A few trades prove little/i);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|tilt/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 80, “What to write down”/);
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-why-journal']).toBe(61);
  });

  it('should keep Lesson 80’s sums, caps, quizzes and callbacks true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-what-to-write');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The spot rule of the engine: the 0.1% buy fee comes off the coins, the 0.1% sell fee off the proceeds
    const net = (buy: number, sell: number) => {
      const coins = 100 * 0.999;
      const avg = (buy * 100) / coins;
      return (sell - avg) * coins - coins * sell * 0.001;
    };
    const r2 = (n: number) => Math.round(n * 100) / 100;
    expect(
      [net(8.2, 8.06), net(8.2, 8.28), net(8.5, 8.9), net(8.4, 8.1), net(8.4, 8.2)].map(r2)
    ).toEqual([-15.61, 6.34, 38.22, -31.62, -21.64]);
    // The loss she accepts: 100 coins over a 0.20 stop distance is 20.00 before fees
    expect(r2(100 * (8.4 - 8.2))).toBe(20);
    expect(card('Read the five answers').quiz!.context).toMatch(/gain of 6\.34 after fees/);
    expect(card('Which line can you learn from?').quiz!.options[1]).toMatch(/\+38\.22 after fees/);
    expect(l.moment.context).toMatch(/−31\.62 after fees/);
    expect(l.moment.explain).toMatch(
      /about 21\.64 after fees: the 20\.00 she accepts, plus fees\..*lost 31\.62/
    );
    // The hook's line A and line B are the same trade: sold at 8.06 for −15.61, in the picture
    expect(ART_LABELS.entryCard).toMatch(
      /lost 15\.61.*8\.20.*8\.00.*8\.60.*100 coins.*20\.00.*8\.06.*−15\.61 after fees/
    );
    // The reconciliation edits (note 349): card 11 points at Lesson 81 and loses the help sentence, card 14 points at Lesson 79
    expect(card('One word for the feeling').text).toMatch(
      /A later lesson explains why practice results differ from real ones\.$/
    );
    expect(card('One word for the feeling').text).not.toMatch(/money-advice|carry over/);
    expect(card('Keep a copy').text).toMatch(
      /^From Lesson 79: the app shows your newest 200 journal lines and 100 closed trades\./
    );
    expect(card('Keep a copy').text).toMatch(
      /Settings, under Data & Privacy, Export My Data downloads one file \(JSON, plain text\)/
    );
    expect(card('Keep a copy').text).toMatch(/profile details, so keep it private/);
    // The five answers: entry, stop, size, target, exit; Lesson 28 asks three of them
    expect(card('Five answers after the close').text).toMatch(
      /From Lesson 28: .*entry, stop and size\. A \[\[plan check\|plan-check\]\] adds target and exit/
    );
    // Right answers: third, second, third; never the longest of the four, never next to the same slot twice running
    const mc = card('Read the five answers').quiz!;
    const which = card('Which line can you learn from?').quiz!;
    const quizzes = [mc, which, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([2, 1, 2]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    // Formats in order: order, match, multiple choice, pick, multiple choice (then the Your call)
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'order',
      'match',
      'choice',
      'pick',
      'choice',
    ]);
    expect(card('Order: one trade, one line').quiz!.steps).toHaveLength(5);
    expect(card('Match: whose line is it?').quiz!.pairs).toHaveLength(4);
    const meanings = card('Match: whose line is it?').quiz!.pairs!.map((p) => p.meaning);
    expect(new Set(meanings).size).toBe(4);
    const pick = card('Pick three: worth a tag').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'The coin',
      'The setup, such as a break or a bounce',
      'The hour you traded',
    ]);
    // No run of more than three cards without an answer; the Your call follows the last card
    const kinds = l.cards.map((c) => (c.quiz ? 'q' : 'c')).join('');
    expect(kinds).not.toMatch(/c{4}/);
    expect(l.cards[l.momentAfter!].title).toBe('Mark the chart too');
    // The Try it card, text only, follows the Your call
    expect(l.momentAfter).toBe(l.cards.length - 2);
    const tryIt = l.cards[l.cards.length - 1];
    expect(tryIt.title).toBe('Try it: write one line');
    expect(tryIt.text).toMatch(/Journal tab.*five plan-check questions.*500 characters/);
    expect(l.checks).toHaveLength(0);
    // Terms, one a card at most; no analogy card; no worried mood; one practice button, on the Try it card
    expect(cardTermIds(card('Five answers after the close'))).toEqual(['plan-check']);
    expect(cardTermIds(card('Tags: a word you can count'))).toEqual(['journal-tag']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(0);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.flatMap((c) => (c.practice ? [[c.title, c.practice.tour]] : []))).toEqual([
      ['Try it: write one line', 'practice-journal'],
    ]);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    for (const c of l.cards.filter((x) => x.text)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('The line that says nothing').art).toBe('entryCard');
    expect(card('The parts of a line').art).toBe('entryCard');
    expect(card('What the app writes for you').art).toBe('appVsYou');
    expect(card('Five answers after the close').art).toBe('planCheck');
    expect(card('Tags: a word you can count').art).toBe('tagStrip');
    expect(card('Half a journal').art).toBe('halfJournal');
    expect(card('Mark the chart too').art).toBe('markedChart');
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-trade-plan')).toMatch(/not the lines the app adds when an order fills/);
    expect(built('lesson-trade-plan')).toMatch(/Was the size the one you planned/);
    expect(built('lesson-hype-trap')).toMatch(/hindsight/i);
    expect(built('lesson-quiet-hours')).toMatch(/UTC/);
    expect(built('lesson-bigger-picture')).toMatch(/fear-and-greed/);
    expect(built('lesson-why-journal')).toMatch(/newest 200 journal lines/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 81, “Your numbers”/);
    expect(getLesson('lesson-why-journal').recap?.highlight?.text).toMatch(
      /Next up: Lesson 80, “What to write down”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-what-to-write']).toBe(101);
  });

  it('should keep Lesson 81’s sums, figures, quizzes and callbacks true to the sources and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-your-numbers');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Zoe’s twenty results are made up, after fees: eight wins, twelve losses
    const results = [
      38, -25, -22.5, 51, -25, -18, 27.5, -25, -24, 70, -25, 62.5, -20, -25, 33, -23, 41, -19.5, 44,
      -21,
    ];
    const wins = results.filter((v) => v > 0);
    const losses = results.filter((v) => v < 0).map((v) => -v);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    expect([results.length, wins.length, losses.length]).toEqual([20, 8, 12]);
    expect([sum(wins), sum(losses), sum(wins) - sum(losses)]).toEqual([367, 273, 94]);
    const avgWin = sum(wins) / 8;
    const avgLoss = sum(losses) / 12;
    expect([avgWin, avgLoss]).toEqual([45.875, 22.75]);
    expect(sums('Math: win rate and sizes')).toEqual([
      '8 ÷ 20 = 0.40',
      '367.00 ÷ 8 = 45.875',
      '273.00 ÷ 12 = 22.75',
    ]);
    // Expectancy: win side, loss side, their gap, the net over the count, in R
    expect([0.4 * avgWin, 0.6 * avgLoss]).toEqual([18.35, 13.65]);
    expect(Math.round((0.4 * avgWin - 0.6 * avgLoss) * 100) / 100).toBe(4.7);
    expect(94 / 20).toBe(4.7);
    expect(Math.round((4.7 / 25) * 1000) / 1000).toBe(0.188);
    expect(sums('Math: expectancy')).toEqual([
      '0.40 × 45.875 = 18.35',
      '0.60 × 22.75 = 13.65',
      '18.35 − 13.65 = 4.70',
      '94.00 ÷ 20 = 4.70',
      '4.70 ÷ 25.00 = 0.188',
    ]);
    // R: the loss planned is 25.00
    expect([38 / 25, -25 / 25, -37.5 / 25]).toEqual([1.52, -1, -1.5]);
    expect(sums('Math: three trades in R')).toEqual([
      '38.00 ÷ 25.00 = 1.52',
      '−25.00 ÷ 25.00 = −1.00',
      '−37.50 ÷ 25.00 = −1.50',
    ]);
    const pairs = card('Match: result to R').quiz!.pairs!;
    expect(pairs).toHaveLength(4);
    for (const p of pairs) {
      const money = Number(p.term.replace('−', '-'));
      expect((Math.round((money / 25) * 100) / 100).toFixed(2)).toBe(
        Number(p.meaning.replace('−', '-').replace('R', '')).toFixed(2)
      );
    }
    // The break-even share: 22.75 ÷ 68.63 is 0.33, so 33 in 100, against the 40 she won (the gap 7)
    expect(Math.round((22.75 / 68.63) * 100)).toBe(33);
    // The card shows the check at 33 in 100: 33 wins pay about what the 67 losses cost
    expect([Math.round(33 * 45.88), Math.round(67 * 22.75)]).toEqual([1514, 1524]);
    expect(card('How often you must win').text).toMatch(
      /33 × 45\.88 is about 1,514.*67 × 22\.75 is about 1,524.*about 33 wins in 100 breaks even\. She won 40\. Those extra 7 are where her profit came from/
    );
    // Lena’s eight: 6 × 12.00 − 2 × 45.00 = −18.00, 75 wins in 100
    expect([6 * 12, 2 * 45, 6 * 12 - 2 * 45, (6 / 8) * 100]).toEqual([72, 90, -18, 75]);
    expect(card('A high win rate can still lose').text).toMatch(
      /6 × 12\.00 = 72\.00.*2 × 45\.00 = 90\.00.*75 wins in 100.*72\.00 − 90\.00 = 18\.00 down/
    );
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // The app’s windows and the two lists of closes, as the code has them
    expect(card('How often you win').text).toMatch(
      /A close is a win when its result is above zero\..*The app shows it in the Win Rate box/
    );
    expect(card('Count your own').text).toMatch(
      /Balance History\. It lists your last 200 balance changes, spot or perpetual\. The Win Rate box uses these: a close is a win when its Realized P&L is above zero\..*Closed P&L lists each close \(last 100\) after the opening fee and funding too/
    );
    expect(card('Count your own').text).toMatch(/The app has no expectancy or R/);
    // The reconciliation edits (note 349): the retitle, the one fee pointer, paper trading named once, Lesson 91 pointed at
    expect(l.cards.some((c) => c.title === 'Beat the break-even')).toBe(false);
    expect(card('Paper is not the real thing').text).toMatch(
      /Fees come on every trade \(Lesson 26\)\..*also called paper trading.*Later lessons list what practice leaves out\..*separate decision, under your own country’s rules/
    );
    expect(card('Paper is not the real thing').text).not.toMatch(/0\.1%|0\.02%|0\.055%/);
    // Right answers: second, third, second, and the Your call second; never the longest of their options
    const q6 = card('Why is she down?').quiz!;
    // The first question comes early, right after Lena’s story; the break-even rate is checked too
    expect(l.cards.slice(2, 4).map((c) => c.title)).toEqual([
      'A high win rate can still lose',
      'Why is she down?',
    ]);
    const titles = l.cards.map((c) => c.title);
    expect(titles.indexOf('Read a list')).toBeLessThan(titles.indexOf('How often you must win'));
    const needed = card('Match: wins needed').quiz!;
    expect(needed.pairs!.map((p) => p.meaning)).toEqual([
      'About 50 in 100',
      'About 33 in 100',
      'About 25 in 100',
      'About 67 in 100',
    ]);
    // Break even: the share of wins is the loss over win plus loss
    expect([1 / 2, 1 / 3, 1 / 4, 2 / 3].map((x) => Math.round(x * 100))).toEqual([50, 33, 25, 67]);
    expect([25 * 30, 75 * 10]).toEqual([750, 750]);
    const q13 = card('Read a list').quiz!;
    const quizzes = [q6, q13, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([1, 2, 1]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.moment.options).toHaveLength(3);
    // The pick: three right of six; formats in order, never two multiple choices in a row
    const pick = card('Pick three: say it carefully').quiz!;
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'On these 20 trades, my average was positive',
      'A high win rate can still lose money',
      'My average could be luck',
    ]);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'choice',
      'match',
      'pick',
    ]);
    expect(l.cards[l.momentAfter!].title).toBe('Pick three: say it carefully');
    expect(l.cards[l.cards.length - 1].title).toBe('Count your own');
    expect(l.checks).toHaveLength(0);
    // Terms, one a card at most; one analogy, in glasses, that says where it stops
    expect(cardTermIds(card('How often you win'))).toEqual(['win-rate']);
    expect(cardTermIds(card('Size the result in R'))).toEqual(['r-multiple']);
    expect(cardTermIds(card('The average per trade'))).toEqual(['expectancy']);
    expect(cardTermIds(card('Edge, said carefully'))).toEqual(['edge']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Size the result in R').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists for reading closes ("practice tour pending"): no button is offered
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    for (const c of l.cards.filter((x) => x.text)) {
      expect(cardWords({ ...c, math: undefined }), c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('Three in four, still down').art).toBe('threeInFour');
    expect(card('How often you win').art).toBe('twentyTrades');
    expect(card('Math: win rate and sizes').art).toBe('twentyTrades');
    expect(card('A high win rate can still lose').art).toBe('winRateTrap');
    expect(card('Size the result in R').art).toBe('rLadder');
    expect(card('Math: three trades in R').art).toBe('rLadder');
    expect(card('The average per trade').art).toBe('expectancyBars');
    expect(card('Math: expectancy').art).toBe('expectancyBars');
    expect(card('How often you must win').art).toBe('expectancyBars');
    expect(ART_LABELS.winRateTrap).toMatch(/Account A won 6 of 8 trades, 75%, and is 18\.00 down/);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-position-size')).toMatch(/risk-per-trade/);
    expect(built('lesson-stop-orders')).toMatch(/often a little below/);
    expect(built('lesson-order-plan')).toMatch(/winning two times in three only breaks even/);
    expect(built('lesson-orders')).toMatch(/no partial fills|in full at the best price/);
    expect(built('lesson-trading-speeds')).toMatch(/0\.1% charged on the buy/);
    expect(built('lesson-trade-plan')).toMatch(/A few trades prove little/i);
    expect(built('lesson-why-journal')).toMatch(
      /Practice results are not real results either; a later lesson shows why/
    );
    expect(built('lesson-what-to-write')).toMatch(/why practice results differ from real ones/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 82, “Pattern or luck\?”/);
    expect(getLesson('lesson-what-to-write').recap?.highlight?.text).toMatch(
      /Next up: Lesson 81, “Your numbers”/
    );
    expect(l.canDo).toHaveLength(5);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-your-numbers']).toBe(101);
  });

  it('should keep Lesson 82’s sums, figures, quizzes and callbacks true to the exact counts and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-pattern-or-luck');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Exact binomial counts for a fair flipper (the draft’s script, redone here with BigInt-free doubles)
    const choose = (n: number, k: number) => {
      let r = 1;
      for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
      return r;
    };
    const atLeast = (n: number, k: number) => {
      let t = 0;
      for (let i = k; i <= n; i++) t += choose(n, i);
      return t / 2 ** n;
    };
    const inside = (n: number, lo: number, hi: number) => {
      let t = 0;
      for (let i = lo; i <= hi; i++) t += choose(n, i);
      return t / 2 ** n;
    };
    expect([atLeast(20, 12), atLeast(100, 60)].map((v) => Math.round(v * 1000) / 10)).toEqual([
      25.2, 2.8,
    ]);
    expect(
      [
        [10, 2, 8],
        [20, 6, 14],
        [50, 18, 32],
        [100, 40, 60],
        [400, 180, 220],
      ].map(([n, lo, hi]) => inside(n, lo, hi) >= 0.95)
    ).toEqual([true, true, true, true, true]);
    // The next range in each direction misses the 95%, so each stated range is the tight one
    expect(inside(20, 7, 13)).toBeLessThan(0.95);
    expect(inside(400, 181, 219)).toBeLessThan(0.95);
    // A run of losses somewhere in 100 trades, independent: 5 in a row at 50% and 40% wins, 7 in a row at 50%
    const runOdds = (n: number, k: number, loss: number) => {
      let state = [1, ...Array(k - 1).fill(0)] as number[];
      let hit = 0;
      for (let t = 0; t < n; t++) {
        const next = Array(k).fill(0) as number[];
        state.forEach((v, j) => {
          next[0] += v * (1 - loss);
          if (j + 1 === k) hit += v * loss;
          else next[j + 1] += v * loss;
        });
        state = next;
      }
      return Math.round(hit * 1000) / 10;
    };
    expect([runOdds(100, 5, 0.5), runOdds(100, 7, 0.5), runOdds(100, 5, 0.6)]).toEqual([
      81.0, 31.8, 97.6,
    ]);
    expect(card('Streaks are normal').text).toMatch(
      /Flip a fair coin 100 times\. Five tails in a row show up about 8 times in 10\. At 40% wins, five losses in a row come almost every time\. That holds if one trade does not change the next\./
    );
    // The rounded words are honest, and the exact shares are on the picture of the same card
    expect([Math.round(runOdds(100, 5, 0.5) / 10), runOdds(100, 5, 0.6) > 95]).toEqual([8, true]);
    expect(ART_LABELS.lossRunBars).toMatch(/81\.0%.*31\.8%.*97\.6%/);
    // Lesson 81’s 20 results: the longest losing streak is 2, and the account line from 1,000.00
    const results = [
      38, -25, -22.5, 51, -25, -18, 27.5, -25, -24, 70, -25, 62.5, -20, -25, 33, -23, 41, -19.5, 44,
      -21,
    ];
    let longest = 0;
    let run = 0;
    for (const r of results) {
      run = r < 0 ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    expect(longest).toBe(2);
    const account = results.reduce<number[]>((a, r) => [...a, a[a.length - 1] + r], [1000]);
    expect(account.slice(1)).toEqual([
      1038, 1013, 990.5, 1041.5, 1016.5, 998.5, 1026, 1001, 977, 1047, 1022, 1084.5, 1064.5, 1039.5,
      1072.5, 1049.5, 1090.5, 1071, 1115, 1094,
    ]);
    // The biggest fall from a running peak is 1,041.50 to 977.00; the others are smaller
    let peak = 0;
    const falls = account.map((v) => {
      peak = Math.max(peak, v);
      return (peak - v) / peak;
    });
    expect(Math.round(Math.max(...falls) * 10000) / 100).toBe(6.19);
    expect([1041.5 - 977, 1084.5 - 1039.5, 1115 - 1094]).toEqual([64.5, 45, 21]);
    expect(sums('Math: the fall')).toEqual([
      '1,041.50 − 977.00 = 64.50',
      '64.50 ÷ 1,041.50 ≈ 0.0619',
      '0.0619 × 100 ≈ 6.19%',
      '64.50 ÷ 977.00 ≈ 0.0660',
      '0.0660 × 100 ≈ 6.60%',
    ]);
    expect([64.5 / 1041.5, 64.5 / 977].map((v) => Math.round(v * 10000) / 10000)).toEqual([
      0.0619, 0.066,
    ]);
    expect(25 / 1000).toBe(0.025);
    expect(card('Math: the fall').text).toMatch(
      /risks 25\.00 \(2\.5%\), more than Lesson 17’s often 1% to 2%\..*easy numbers, not a suggestion\..*the high so far was 1,041\.50/
    );
    expect(card('The fall from the top').text).toMatch(/the biggest in the list/);
    // The widths, and every math sum, by script
    expect(sums('Math: the range')).toEqual([
      '6 ÷ 20 = 0.30',
      '14 ÷ 20 = 0.70',
      '0.70 − 0.30 = 0.40',
      '180 ÷ 400 = 0.45',
      '220 ÷ 400 = 0.55',
      '0.55 − 0.45 = 0.10',
    ]);
    expect([0.7 - 0.3, 0.55 - 0.45].map((v) => Math.round(v * 100) / 100)).toEqual([0.4, 0.1]);
    // Ten unrelated tags, each at 15.5 in 100: at least one odd one about 81 times in 100
    expect(Math.round((1 - 0.845 ** 10) * 100)).toBe(81);
    expect(card('A pattern in your tags').text).toMatch(
      /10 useless tags and about 8 times in 10, one looks unusual: a clue, not proof\./
    );
    // The exact two-sided counts for the gap between two rates (all tables with the same lost total)
    const gapOdds = (a: number, n1: number, b: number, n2: number) => {
      const total = a + b;
      const of = (x: number) => (choose(n1, x) * choose(n2, total - x)) / choose(n1 + n2, total);
      const g0 = Math.abs(a / n1 - b / n2);
      let t = 0;
      for (let x = Math.max(0, total - n2); x <= Math.min(n1, total); x++) {
        if (Math.abs(x / n1 - (total - x) / n2) >= g0 - 1e-12) t += of(x);
      }
      return t;
    };
    expect(Math.round(gapOdds(5, 6, 7, 18) * 1000) / 10).toBe(15.5);
    expect(Math.round(gapOdds(25, 30, 35, 90) * 1e5 * 1e3) / 1e3).toBeCloseTo(3.78, 1);
    expect(1 - 0.845 ** 10).toBeCloseTo(0.814, 3);
    expect(card('A pattern in your tags').text).toMatch(/15\.5 times in 100/);
    expect(card('More lines, same rates').text).toMatch(/about 4 times in 100,000/);
    // The rates a list cannot rule out, by exact (Clopper–Pearson) counts: 9 of 20 and 90 of 200
    const cdf = (x: number, n: number, p: number) => {
      let t = 0;
      for (let i = 0; i <= x; i++) t += choose(n, i) * p ** i * (1 - p) ** (n - i);
      return t;
    };
    const bisect = (f: (p: number) => boolean) => {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid)) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    const cp = (x: number, n: number) => [
      bisect((p) => 1 - cdf(x - 1, n, p) < 0.025),
      bisect((p) => cdf(x, n, p) > 0.025),
    ];
    expect(cp(9, 20).map((v) => Math.round(v * 100))).toEqual([23, 68]);
    expect(cp(90, 200).map((v) => Math.round(v * 100))).toEqual([38, 52]);
    // Every math step: one operation, a label of at most 24 characters, at most 6 steps
    for (const c of l.cards.filter((x) => x.math)) {
      expect(c.math!.steps.length).toBeLessThanOrEqual(6);
      for (const step of c.math!.steps) {
        expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
        expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      }
    }
    // The reconciliation edits (note 349): Max for the coin-flipper, the loop of Lesson 79 in the order Why, no paper card
    expect(card('Twelve wins in twenty').text).toMatch(/^Max picks buy or sell/);
    expect(card('Pick the chance').quiz!.question).toMatch(/^Max wins 12 of 20 trades/);
    expect(card('Pick the chance').quiz!.explain).toMatch(/So 12 wins is not rare/);
    expect(JSON.stringify(l)).not.toMatch(/Tomas|Ivo|Kai|Eva/);
    expect(card('Order the review').quiz!.explain).toMatch(
      /a line after each close, the start of the loop of Lesson 79/
    );
    expect(l.cards.some((c) => c.title === 'What a journal cannot tell you')).toBe(false);
    // The app’s windows, as the code has them: 100 perpetual closes, 200 balance events, 200 journal lines
    expect(card('Order the review').quiz!.explain).toMatch(
      /last 100 closed trades, 200 balance events and 200 journal lines/
    );
    expect(card('The fall from the top').text).toMatch(
      /The app shows none.*Balance After.*Balance History/
    );
    // Right answers: second, fourth, first, and the Your call second; never the longest of their options
    const q4 = card('Pick the chance').quiz!;
    const q8 = card('Read a win rate').quiz!;
    const q10 = card('Five losses in a row: now what?').quiz!;
    const quizzes = [q4, q8, q10, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([1, 3, 0, 1]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.moment.options).toHaveLength(3);
    // The pick: three right of six; the order: five steps; formats in order, never two multiple choices in a row
    const pick = card('Pick three: about drawdowns').quiz!;
    expect(pick.tiles).toHaveLength(6);
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'It is measured from the highest point so far',
      'A bigger fall needs a bigger climb back',
      'A list that ends in profit can still contain one',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Order the review').quiz!.steps).toHaveLength(5);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'choice',
      'choice',
      'pick',
      'order',
    ]);
    expect(l.cards[l.momentAfter!].title).toBe('More lines, same rates');
    expect(l.cards[l.cards.length - 1].title).toBe('Order the review');
    // Runs without a response: at most 3 (1 to 3, 5 to 7, 11 and 12, 14 and 15)
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c, i) => {
      gap = c.quiz ? 0 : gap + 1;
      if (i === l.momentAfter) gap = 0;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    expect(l.checks).toHaveLength(0);
    expect(l.cards).toHaveLength(16);
    // Terms, one a card; two analogies, each in glasses (the guide’s analogy) that says where it stops
    expect(cardTermIds(card('How wide is luck?'))).toEqual(['sample-size']);
    expect(cardTermIds(card('Streaks are normal'))).toEqual(['losing-streak']);
    expect(cardTermIds(card('The fall from the top'))).toEqual(['drawdown']);
    expect(cardTermIds(card('A pattern in your tags'))).toEqual(['journal-tag']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(2);
    for (const t of ['How wide is luck?', 'The fall from the top']) {
      expect(card(t).analogy!.text).toMatch(/^Think of it as .* One difference/);
    }
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists for reading closes ("practice tour pending"): no button is offered
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    for (const c of l.cards.filter((x) => x.text)) {
      expect(cardWords({ ...c, math: undefined }), c.title).toBeLessThanOrEqual(80);
    }
    // Pictures say the same numbers as the words beside them
    expect(card('Twelve wins in twenty').art).toBe('luckBars');
    expect(card('What luck alone does').art).toBe('luckBars');
    expect(card('How wide is luck?').art).toBe('luckBars');
    expect(card('Math: the range').art).toBe('luckBars');
    expect(card('Turn it around').art).toBe('trueRates');
    expect(card('Streaks are normal').art).toBe('lossRunBars');
    expect(card('The fall from the top').art).toBe('peakAndLow');
    expect(card('Math: the fall').art).toBe('peakAndLow');
    expect(card('A pattern in your tags').art).toBe('tagTable');
    expect(card('More lines, same rates').art).toBe('tagTable');
    expect(ART_LABELS.peakAndLow).toMatch(
      /peaks at 1,041\.50 after trade 4, falls to 977\.00 after trade 9, reaches 1,115\.00 after trade 19 and ends at 1,094\.00/
    );
    expect(ART_LABELS.tagTable).toMatch(/15\.5 times in 100.*4 times in 100,000/);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-trade-plan')).toMatch(/A few trades prove little/i);
    expect(built('lesson-trade-plan')).toMatch(/Once a week, read your last journal lines/);
    expect(built('lesson-position-size')).toMatch(/often 1% to 2% of the account/);
    expect(built('lesson-what-to-write')).toMatch(/journal tag.*chased/);
    expect(built('lesson-what-to-write')).toMatch(/plan check/);
    expect(built('lesson-why-journal')).toMatch(/Another counts how many trades are enough/);
    expect(built('lesson-your-numbers')).toMatch(/Lesson 82 counts how/);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark/i);
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: learn from your own trades”/
    );
    expect(getLesson('lesson-your-numbers').recap?.highlight?.text).toMatch(
      /Next up: Lesson 82, “Pattern or luck\?”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-pattern-or-luck']).toBe(101);
  });

  it('should keep Lesson 83’s trade, sums, sheets and quizzes true to the candles and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-rule-sheet');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    const r2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
    // The one real trade: Bybit spot daily, entry at the 10 Jul 2025 open = the 9 Jul close, a 4% stop and an 8% target
    expect(sums('Math: the trade in R')).toEqual([
      '111,256.30 × 0.96 = 106,806.05',
      '111,256.30 × 1.08 = 120,156.80',
      '111,256.30 − 106,806.05 = 4,450.25',
      '120,156.80 − 111,256.30 = 8,900.50',
      '8,900.50 ÷ 4,450.25 = 2.00',
    ]);
    expect([r2(111_256.3 * 0.96), r2(111_256.3 * 1.08), r2(111_256.3 - 106_806.05)]).toEqual([
      '106806.05',
      '120156.80',
      '4450.25',
    ]);
    expect([r2(120_156.8 - 111_256.3), r2(8_900.5 / 4_450.25), r2(111_256.3 - 110_520.8)]).toEqual([
      '8900.50',
      '2.00',
      '735.50',
    ]);
    // Fees: 0.1% each side of the value, in R: +1.948 and −1.049, said +1.95R and −1.05R; 0.2 ÷ 4 and 0.2 ÷ 8
    const feeWin = (111_256.3 + 120_156.8) * 0.001;
    const feeLoss = (111_256.3 + 106_806.05) * 0.001;
    expect([
      Math.round(((8_900.5 - feeWin) / 4_450.25) * 1000) / 1000,
      Math.round(((-4_450.25 - feeLoss) / 4_450.25) * 1000) / 1000,
      0.2 / 4,
      0.2 / 8,
    ]).toEqual([1.948, -1.049, 0.05, 0.025]);
    expect(card('Costs come off in R').text).toMatch(
      /0\.1% on the buy and 0\.1% on the sell.*0\.2%.*stop is 4% away, so 1R is 4%\..*0\.2% ÷ 4% = 0\.05R a trade\..*slippage.*less than its costs loses/
    );
    // The scene: 31 daily bars from 25 June, the three levels, the three markers inside the window
    const scene = card('One trade of the rule, in R').chart!;
    expect(card('Math: the trade in R').chart).toBe(scene);
    expect([scene.symbol, scene.category, scene.end, scene.bars, scene.fallback]).toEqual([
      'BTCUSDT',
      'spot',
      '2025-07-25',
      31,
      'julyTrade',
    ]);
    expect(scene.levels?.map((x) => x.price)).toEqual([120_156.8, 110_520.8, 106_806.05]);
    expect(scene.markers.map((m) => [m.date, m.text])).toEqual([
      ['2025-07-09', 'Close'],
      ['2025-07-10', 'Buy'],
      ['2025-07-14', 'Target hit'],
    ]);
    expect(card('One trade of the rule, in R').text).toMatch(
      /Lesson 15.*111,256\.30\. That was over 110,520\.80, the highest price of the 20 days before.*10 July.*4% under.*8% over.*reached during 14 July\. One win says little/
    );
    // Ten made-up trades: 7.5, 6.0, +1.5R, +0.15R, profit factor 1.25; the math card says three wins of 2.0 and the 1.5 win
    const rs = [-1, 2, -1, -1, 2, -1, 1.5, -1, -1, 2];
    const wins = rs.filter((x) => x > 0).reduce((a, b) => a + b);
    const losses = -rs.filter((x) => x < 0).reduce((a, b) => a + b);
    expect([wins, losses, wins - losses, (wins - losses) / 10, wins / losses]).toEqual([
      7.5, 6, 1.5, 0.15, 1.25,
    ]);
    expect(sums('Math: profit factor')).toEqual([
      '3 × 2.0 = 6.0',
      '6.0 + 1.5 = 7.5',
      '6 × 1.0 = 6.0',
      '7.5 ÷ 6.0 = 1.25',
    ]);
    expect(card('Ten trades on a sheet').text).toMatch(
      /four wins and six stops\. The wins add to \+7\.5R, the stops to −6\.0R, a total of \+1\.5R\. As in Lesson 81.*1\.5 ÷ 10 = \+0\.15R\..*Lesson 82/
    );
    // The ten results one by one are on the picture of the same card
    expect(ART_LABELS.tradeTally).toMatch(
      /minus 1, plus 2, minus 1, minus 1, plus 2, minus 1, plus 1\.5, minus 1, minus 1, plus 2/
    );
    expect(card('Wins against losses').text).toMatch(/7\.5 ÷ 6\.0.*1\.25 before fees.*\+0\.15R/);
    // The four sheets (every loss −1R): only B, +0.35R, is the best; D has the best win rate
    const sheet = (win: number, gain: number) => Math.round((win * gain - (1 - win)) * 100) / 100;
    expect([sheet(0.3, 3), sheet(0.45, 2), sheet(0.5, 1), sheet(0.6, 1)]).toEqual([
      0.2, 0.35, 0, 0.2,
    ]);
    expect(card('Which pays most per trade?').quiz!.explain).toMatch(
      /divide by 100\. A: 90 − 70 = 20, so \+0\.20R\. B: 90 − 55 = 35, so \+0\.35R\. C: 50 − 50, so 0\.00R\. D: 60 − 40 = 20, so \+0\.20R/
    );
    expect([30 * 3 - 70, 45 * 2 - 55, 50 - 50, 60 - 40]).toEqual([20, 35, 0, 20]);
    // Right answers: third, first, second, the pick, the Your call fourth; never the longest of their options
    const q5 = card('Which line can you count?').quiz!;
    const q8 = card('A stop, after fees').quiz!;
    const q10 = card('Which pays most per trade?').quiz!;
    const quizzes = [q5, q10, q8, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([2, 1, 0, 3]);
    // The fees question follows the card that teaches them: 0.2% ÷ 4% = 0.05R on top of a 1R stop
    expect(l.cards[l.cards.findIndex((c) => c.title === 'Costs come off in R') + 1].quiz).toBe(q8);
    expect(q8.options[q8.correct]).toMatch(/^−1\.05R/);
    expect(-1 - 0.2 / 4).toBeCloseTo(-1.05, 10);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    // The match: four pairs; the pick: three right of six; formats in order, never two alike in a row
    expect(card('Match a feeling to a rule').quiz!.pairs).toHaveLength(4);
    const pick = card('Pick the lines a sheet can count').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'match',
      'choice',
      'choice',
      'choice',
      'pick',
    ]);
    // Six questions, the Your call after the pick; runs without a response at most three
    expect(l.cards[l.momentAfter!].title).toBe('Pick the lines a sheet can count');
    expect(l.checks).toHaveLength(0);
    expect(l.cards).toHaveLength(15);
    expect(lessonScreens(l)).toHaveLength(18);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c, i) => {
      gap = c.quiz ? 0 : gap + 1;
      if (i === l.momentAfter! + 1) gap = 0;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    // Terms one a card, one analogy by the guide in glasses that says where it stops
    expect(cardTermIds(card('A system is rules on a sheet'))).toEqual(['trading-system']);
    expect(cardTermIds(card('Wins against losses'))).toEqual(['profit-factor']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('A system is rules on a sheet').analogy!.text).toMatch(
      /^Think of it as .* One difference/
    );
    expect(card('A system is rules on a sheet').text).toMatch(/Lesson 95 grows this sheet/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists for a rule sheet ("practice tour pending"): no button is offered
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Pictures say the same as the words beside them
    expect(card('Two plans, one chart').art).toBe('ruleOrFeel');
    expect(card('A system is rules on a sheet').art).toBe('ruleSheet');
    for (const t of ['Ten trades on a sheet', 'Wins against losses', 'Math: profit factor']) {
      expect(card(t).art).toBe('tradeTally');
    }
    expect(card('Try it: write your sheet').art).toBe('journalTab');
    expect(ART_LABELS.julyTrade).toMatch(
      /120,156\.80.*plus 2\.00 R.*111,256\.30.*106,806\.05.*minus 1\.00 R.*twice as far/
    );
    expect(ART_LABELS.tradeTally).toMatch(/ends at plus 1\.5 R.*plus 7\.5 R.*minus 6\.0 R/);
    // The cast is the built set (reconciliation C25): Zoe and Mia, no Leo, Tomas, Ivo, Kai or Eva
    const text = JSON.stringify(l);
    expect(text).toMatch(/Zoe’s plan.*Mia’s says/);
    expect(text).not.toMatch(/Leo|Tomas|Ivo|Kai|Eva|Lena/);
    // The wick and the close: Lessons 32 and 39 (reconciliation C26); the notes: 63 and 66; the journal: 28 and 79
    expect(l.moment.explain).toMatch(/Lessons 32 and 39.*Lesson 63/);
    expect(card('Try it: write your sheet').text).toMatch(
      /Lesson 28.*500 characters.*200 lines \(Lesson 79\).*Lessons 63 and 66/
    );
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-entry-styles')).toMatch(/entry trigger/);
    expect(built('lesson-stop-room')).toMatch(/Room behind the stop/);
    expect(built('lesson-exit-plan')).toMatch(/time stop/);
    expect(built('lesson-position-size')).toMatch(/often 1% to 2% of the account/);
    expect(built('lesson-fees')).toBeDefined();
    expect(built('lesson-trade-plan')).toMatch(/Journal tab/);
    expect(built('lesson-why-journal')).toMatch(/newest 200 journal lines/);
    expect(built('lesson-your-numbers')).toMatch(/R multiple|the loss you planned/);
    expect(built('lesson-pattern-or-luck')).toMatch(/sample/i);
    expect(JSON.stringify(l)).not.toMatch(/guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark/i);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 84, “Test it on the past”/);
    expect(getLesson('lesson-pattern-or-luck').recap?.highlight?.text).toMatch(/checkpoint/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-rule-sheet']).toBe(101);
  });

  it('should keep Lesson 84’s log, sums, ranges and quizzes true to the candles and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-backtest');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    const r2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
    // The run is shown before the fees are taken from it
    const order = l.cards.map((c) => c.title);
    expect(order.indexOf('The run, Bitcoin')).toBe(order.indexOf('Math: fees in R') - 1);
    // The fees in R: 0.2 ÷ 4, 63 trades, the 7.80R, and the share they take
    expect(sums('Math: fees in R')).toEqual([
      '0.2 ÷ 4 = 0.05',
      '63 × 0.05 = 3.15',
      '7.80 − 3.15 = 4.65',
      '3.15 ÷ 7.80 = 0.404',
    ]);
    // The exact total after fees is 4.6449, which rounds to 4.64 (the card says so)
    expect(card('Math: fees in R').math!.answer).toMatch(/4\.64R \(4\.6449:/);
    expect([0.2 / 4, r2(63 * 0.05), r2(7.8 - 3.15), (3.15 / 7.8).toFixed(3)]).toEqual([
      0.05,
      '3.15',
      '4.65',
      '0.404',
    ]);
    for (const x of card('Math: fees in R').math!.steps) {
      expect(x.label.length).toBeLessThanOrEqual(24);
      expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // The 63 trades: 27 wins, +7.80R, 7.80 ÷ 63 = 0.12, after fees 4.65 ÷ 63 = 0.07, the profit factor 42.29 ÷ 34.48
    expect([r2(7.8 / 63), r2(4.65 / 63), r2(42.29 / 34.48), r2(40.89 / 36.25)]).toEqual([
      '0.12',
      '0.07',
      '1.23',
      '1.13',
    ]);
    expect([r2(42.29 / 27), r2(34.48 / 36), (27 / 63).toFixed(3)]).toEqual([
      '1.57',
      '0.96',
      '0.429',
    ]);
    expect(card('The run, Bitcoin').text).toMatch(
      /63 trades, and 42\.9% were wins\. Before fees the total was \+7\.80R, or \+0\.12R a trade\. After fees it was \+0\.07R a trade\..*an example to count, not a signal/
    );
    // Three coins: Solana, Chainlink, and the 195 pooled (9.62 ÷ 195)
    expect([r2(13.82 / 63), r2(10.65 / 63), r2(-12 / 69), r2(-15.44 / 69), r2(9.62 / 195)]).toEqual(
      ['0.22', '0.17', '-0.17', '-0.22', '0.05']
    );
    expect(card('Three coins, three answers').text).toMatch(
      /Solana made money: \+0\.22R a trade before fees\. Chainlink lost: −0\.17R a trade over 69 trades\. All 195 trades together made \+0\.05R a trade\. After fees that was about 0\.00R: roughly break even\..*not a signal/
    );
    // The after-fee figures of each coin are on the picture of the same card
    expect(ART_LABELS.coinTally).toMatch(/plus 0\.17.*minus 0\.22/);
    // The level: 735.50 over 110,520.80 is 0.67% (0.66549), the swing, the touch count
    expect([r2(111_256.3 - 110_520.8), r2(((111_256.3 - 110_520.8) / 110_520.8) * 100)]).toEqual([
      '735.50',
      '0.67',
    ]);
    expect(card('Next open, not the level').text).toMatch(
      /Lessons 32 and 39.*next open.*old high, but only on days that ended above it.*look-ahead.*look better than it is/
    );
    expect(card('Which price may a backtest use?').quiz!.explain).toMatch(
      /next open is the first price you can use.*\+0\.12R to \+0\.46R.*−0\.17R to \+0\.48R.*every break, bad days too.*\+0\.06R on 93 Bitcoin trades/
    );
    // The exact 95% ranges, rounded the same way: 27 of 63 is 30.46 to 55.95; 9 of 12 is 42.81 to 94.51
    const tail = (k: number, n: number, p: number, upper: boolean) => {
      let s = 0;
      for (let i = upper ? 0 : k; i <= (upper ? k : n); i++) {
        let c = 1;
        for (let j = 1; j <= i; j++) c = (c * (n - i + j)) / j;
        s += c * p ** i * (1 - p) ** (n - i);
      }
      return s;
    };
    const solve = (f: (p: number) => number, target: number, rising: boolean) => {
      let [lo, hi] = [0, 1];
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2;
        if (f(m) < target === rising) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    const range = (k: number, n: number) => [
      Math.round(solve((p) => tail(k, n, p, false), 0.025, true) * 100),
      Math.round(solve((p) => tail(k, n, p, true), 0.025, false) * 100),
    ];
    expect([range(27, 63), range(9, 12)]).toEqual([
      [30, 56],
      [43, 95],
    ]);
    expect(card('How far a result swings').text).toMatch(
      /won 42\.9% of 63 trades\. Its real win rate could be about 30% to 56% \(Lesson 82\)\..*25 trades in a row.*−0\.05R to \+0\.44R before fees\..*flat or like a clear winner/
    );
    // The windows and their win rates are on the picture of the same card
    expect(ART_LABELS.windowRange).toMatch(/36 to 52 percent.*39 overlapping windows/);
    expect(63 - 25 + 1).toBe(39);
    // The fall: 3.00 − (−3.36) = 6.36 over 14 trades; Chainlink's 12 losses, about 31 in 100
    expect([r2(3 - -3.36), 17 - 3]).toEqual(['6.36', 14]);
    expect(card('A fall in the log').text).toMatch(
      /total fell from \+3\.00R to −3\.36R by trade 17\. That 6\.36R fall was the log’s biggest drawdown\. The log still ended at \+7\.80R before fees\..*Chainlink’s log had 12 losses in a row/
    );
    expect(ART_LABELS.logCurve).toMatch(/9 August 2021.*16 December 2022/);
    // The four rows and the real stop
    expect(card('The log, four rows').text).toMatch(
      /day in, buy, day out, exit, R.*July to October 2025.*Lesson 15.*Net −1\.00R: one win in four.*102,329\.50.*113,840\.64.*Lesson 21.*63 trades/
    );
    expect([r2(118_584 * 0.96), r2(123_319 * 0.96), r2(116_792.5 * 0.96)]).toEqual([
      '113840.64',
      '118386.24',
      '112120.80',
    ]);
    expect(2 - 1 - 1 - 1).toBe(-1);
    // The hook: two real trades beside each other, Mia and Zoe, the same figures as Lesson 83’s scene
    const scene = card('Two trades, one rule').chart!;
    expect([scene.symbol, scene.end, scene.bars, scene.fallback]).toEqual([
      'BTCUSDT',
      '2025-07-25',
      31,
      'twoTrades',
    ]);
    expect([scene.beside!.symbol, scene.beside!.end, scene.beside!.bars]).toEqual([
      'BTCUSDT',
      '2025-09-30',
      30,
    ]);
    expect(scene.beside!.levels!.map((x) => x.price)).toEqual([126_135.9, 116_749.3, 112_120.8]);
    expect(r2(116_792.5 * 1.08)).toBe('126135.90');
    expect(scene.beside!.markers.map((m) => [m.date, m.text])).toEqual([
      ['2025-09-17', 'Buy'],
      ['2025-09-22', 'Stop hit'],
    ]);
    expect(card('Two trades, one rule').text).toMatch(
      /^Mia trusts the rule from Lesson 83.*Zoe.*10 July 2025.*target: \+2\.00R.*17 September.*stop: −1\.00R.*hindsight, Lesson 15/
    );
    // The tenth day counts the buy day as day one, as Lesson 83’s quiz says now
    expect(card('The rule we test').text).toMatch(/the buy day counting as day one/);
    expect(JSON.stringify(getLesson('lesson-rule-sheet'))).toMatch(
      /day ten.{0,12}buy day (being|is) day one/
    );
    // Right answers: first, third, the order, the match, the pick, the Your call second; never the longest option
    const q8 = card('Which price may a backtest use?').quiz!;
    const q15 = card('What does this log show?').quiz!;
    const quizzes = [q8, q15, l.moment];
    expect(quizzes.map((x) => x.correct)).toEqual([0, 2, 1]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    // Formats in order, never two alike in a row; the order quiz is in the right order; the pick has three right of six
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'order',
      'choice',
      'pick',
      'match',
      'choice',
      'pick',
    ]);
    expect(card('Put a backtest in order').quiz!.steps).toHaveLength(5);
    expect(card('Match a result to its reading').quiz!.pairs).toHaveLength(4);
    const pick = card('Pick what an honest backtest does').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Fill at the next open',
      'Take the fees off',
      'Log every trade the rule fires',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    // Seven questions, the Your call after the pick; 21 screens; runs without a response at most three
    expect(l.cards[l.momentAfter!].title).toBe('Pick what an honest backtest does');
    expect(l.checks).toHaveLength(0);
    expect(l.cards).toHaveLength(18);
    expect(lessonScreens(l)).toHaveLength(21);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c, i) => {
      gap = c.quiz ? 0 : gap + 1;
      if (i === l.momentAfter! + 1) gap = 0;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    // Terms one a card, one analogy by the guide in glasses that says where it stops; no worried mood
    expect(cardTermIds(card('What a backtest is'))).toEqual(['backtest']);
    expect(cardTermIds(card('Next open, not the level'))).toEqual(['look-ahead']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('What a backtest is').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(card('What a backtest is').text).toMatch(/The app has no backtester: you do it by hand/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // No practice tour exists (`practice-position-box` is pending): no button is offered
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    expect(card('Try it: mark a past trade').art).toBe('journalTab');
    expect(card('Try it: mark a past trade').text).toMatch(
      /by hand.*Long Position tool in the left toolbar’s Forecast & Measure group.*risk\/reward ratio.*Journal tab.*200 lines \(Lesson 79\)/
    );
    // The pictures say what the words beside them say
    expect(card('The log, four rows').art).toBe('tradeLog');
    expect(card('Next open, not the level').art).toBe('levelGap');
    expect(card('The run, Bitcoin').art).toBe('btTally');
    expect(card('Three coins, three answers').art).toBe('coinTally');
    expect(card('How far a result swings').art).toBe('windowRange');
    expect(card('A fall in the log').art).toBe('logCurve');
    expect(ART_LABELS.btTally).toMatch(/27 up and 36 down.*plus 7\.80 R/);
    expect(ART_LABELS.logCurve).toMatch(
      /plus 3\.00 R after trade 3.*minus 3\.36 R after trade 17.*6\.36 R.*plus 7\.80 R/
    );
    // The cast is the built set (reconciliation C25): Zoe and Mia, no Leo, Tomas, Ivo, Kai or Eva
    const text = JSON.stringify(l);
    expect(text).toMatch(/Mia trusts the rule/);
    expect(text).not.toMatch(/Leo|Tomas|Ivo|Kai|Eva|Lena/);
    // Callbacks name the lessons that own them, and the built lessons say so
    expect(built('lesson-rule-sheet')).toMatch(/profit factor/i);
    expect(built('lesson-your-numbers')).toMatch(/R multiple|the loss you planned/);
    expect(built('lesson-pattern-or-luck')).toMatch(/exact counts/);
    expect(built('lesson-pattern-or-luck')).toMatch(/if one trade does not change the next/);
    expect(built('lesson-why-journal')).toMatch(/newest 200 journal lines/);
    expect(built('lesson-stop-orders')).toMatch(/usually a little below the stop/);
    expect(JSON.stringify(l)).not.toMatch(
      /guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark|mostly rose/i
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 85, “Will it hold up\?”/);
    expect(getLesson('lesson-rule-sheet').recap?.highlight?.text).toMatch(
      /Next up: Lesson 84, “Test it on the past”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-backtest']).toBe(101);
  });

  it('should keep Lesson 85’s settings, falls, sums and quizzes true to the candles and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-hold-up');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // Settings: 7 look-backs × 6 stops × 4 targets × 3 holds
    expect(card('Keep a stretch aside').text).toMatch(
      /504 sets: seven look-backs × six stops × four targets × three hold times\./
    );
    expect(7 * 6 * 4 * 3).toBe(504);
    // Losses to half at 5% a trade: the 14th loss in a row is the first to leave less than half
    expect(card('Size decides').text).toMatch(/At 5%, 14 losses in a row are enough\./);
    expect([0.95 ** 13 > 0.5, 0.95 ** 14 < 0.5]).toEqual([true, true]);
    expect(l.cards.some((c) => c.math)).toBe(false);
    // The hook, the stop sweep, the split, the years, the falls, the size
    expect(card('The best of two hundred').text).toMatch(
      /200 made-up systems with no edge \(Lesson 81\).*40%.*\+1\.5R.*−1R.*0\.00R.*30 trades.*1,000 times.*best looked like \+0\.62R a trade\. On its next 30 trades, it averaged \+0\.00R/
    );
    expect(0.4 * 1.5 - 0.6).toBeCloseTo(0, 10);
    expect(card('One change at a time').text).toMatch(
      /six stops on three coins\. The target was always 2 times the stop.*After fees, a 4% stop averaged 0\.00R a trade\. The best, 6%, averaged \+0\.19R\. The best of six tries is already flattered\..*\(Lesson 82\).*Our own test, not a signal\./
    );
    expect(card('Keep a stretch aside').text).toMatch(
      /chose on July 2021 to 2023 and kept 2024 to 2026\. After fees, the best ten of 504 settings fell from \+0\.24R to \+0\.14R a trade\. The very best fell from \+0\.25R to \+0\.07R\..*Lesson 15/i
    );
    // The exact dates and the rank are on the picture of the same card
    expect(ART_LABELS.splitHistory).toMatch(
      /5 July 2021 to 31 December 2023.*1 January 2024 to 20 December 2026.*127th of 504/
    );
    expect(card('Read the shrink').quiz!.question).toMatch(/\+0\.25R.*\+0\.07R \(44 trades\)/);
    expect(card('Not proof either').text).toMatch(
      /All 504 settings together averaged −0\.08R on the first stretch, then −0\.02R.*kinder.*all use wide stops and big targets.*not ten separate tests.*Lesson 84 had already looked at these candles.*not proof.*forward test on new candles \(next lesson\)/
    );
    expect(card('Same rule, different years').text).toMatch(
      /after fees\. 2022 averaged −0\.43R a trade, and 2023 \+0\.26R\..*may have good and bad seasons\..*Lesson 42.*2021 had only 14 trades, too few to judge\..*Lesson 15\. Our own test, not a rule\./
    );
    // All six years, with their trade counts, are on the picture of the same card
    expect(ART_LABELS.yearBars).toMatch(
      /minus 0\.41 on 14.*minus 0\.43 on 27.*plus 0\.26 on 49.*plus 0\.21 on 48.*minus 0\.17 on 28.*minus 0\.03 on 29/
    );
    // Years weighted by trades add to 0.00R after fees, as Lesson 84's pooled run
    expect(
      Math.abs(-0.407 * 14 + -0.433 * 27 + 0.259 * 49 + 0.21 * 48 + -0.168 * 28 + -0.028 * 29) / 195
    ).toBeLessThan(0.001);
    expect(14 + 27 + 49 + 48 + 28 + 29).toBe(195);
    expect(card('The worst falls').text).toMatch(
      /three worst separate five-day falls\. The biggest was Solana’s, about 59% in 2022\. Of the nine falls, six had no trade open\. In one, the time exit had closed the trade before the drop\. Two hit a stop\. So at the stop price, before fees, no fall cost more than 1R\..*Lesson 21.*No cause named/
    );
    expect(Math.round(58.6)).toBe(59);
    expect(ART_LABELS.fallBars).toMatch(/Bitcoin minus 28.*Solana minus 59.*Chainlink minus 36/);
    expect(Math.round((20_401.2 / 28_422.39 - 1) * 1000) / 10).toBe(-28.2);
    expect(card('Size decides').text).toMatch(
      /made-up system wins 45% of the time: \+1\.5R a win, −1R a loss\..*At 1% risk a trade, about 0%\. At 5%, about 14%\. At 10%, about 50%\..*the size decides \(Lesson 17\)/
    );
    expect(0.45 * 1.5 - 0.55).toBeCloseTo(0.125, 10);
    // 2026-12-22 second fact check: the exact 2% row is 0.176% (about 0.2%, 2 in 1,000); the match and the Why match the options
    expect(card('Which size lasts?').quiz!.explain).toMatch(/at 2% in about 2 of 1,000/);
    expect(ART_LABELS.ruinBars).toMatch(/2 percent about 0\.2 percent.*Worked out exactly/);
    expect(l.moment!.explain).toMatch(/it is neither proven nor disproved/);
    expect(card('Match: a worry to a question').quiz!.pairs![1].meaning).toBe(
      'Does the rule trade at all, and how long does it sit idle?'
    );
    expect(card('Which size lasts?').quiz!.explain).toMatch(
      /In this made-up system, at 10% a trade/
    );
    // The Your call: the same 195 trades, the target moving with the stop, six tries
    expect(l.moment!.context).toMatch(
      /target moves with it.*0\.00R to \+0\.19R \(169 trades against 195\).*profit factor \(Lesson 83\) from 1\.00 to 1\.35.*six stops/
    );
    // Right answers: first, first, second, third; the Your call second; never the longest option
    const quizzes = [
      card('Read the shrink').quiz!,
      card('Which setting has a reason?').quiz!,
      card('Which size lasts?').quiz!,
      l.moment!,
    ];
    expect(quizzes.map((x) => x.correct)).toEqual([0, 1, 2, 1]);
    for (const x of quizzes) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.moment!.options).toHaveLength(3);
    // Formats in order, never two alike in a row; the pick has three right of six, six different icons
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'pick',
      'choice',
      'choice',
      'match',
      'choice',
    ]);
    const pick = card('Pick three: what you can change').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'How many days back the high is measured',
      'How far under the entry the stop sits',
      'How far the target is, compared with the stop',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: a worry to a question').quiz!.pairs).toHaveLength(4);
    // 19 screens, six questions, runs without a response at most three, ten teaching cards of at most 80 words
    expect(l.cards).toHaveLength(16);
    expect(lessonScreens(l)).toHaveLength(19);
    expect(l.cards[l.momentAfter!].title).toBe('Which size lasts?');
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    const words = (t: string) => t.trim().split(/\s+/).length;
    const teaching = l.cards.filter((c) => c.text && !c.quiz);
    expect(teaching).toHaveLength(10);
    for (const c of teaching) {
      expect(words(`${c.text} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
    }
    // Terms one a card, one analogy that says where it stops; no worried mood; no practice button (pending)
    expect(cardTermIds(card('Best of many'))).toEqual(['overfitting']);
    expect(cardTermIds(card('Keep a stretch aside'))).toEqual(['out-of-sample']);
    expect(cardTermIds(card('What if'))).toEqual(['stress-test']);
    expect(cardTermIds(card('Size decides'))).toEqual(['risk-of-ruin']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Best of many').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The pictures say what the words beside them say
    expect(card('The best of two hundred').art).toBe('bestOfMany');
    expect(card('One change at a time').art).toBe('stopSweep');
    expect(card('Keep a stretch aside').art).toBe('splitHistory');
    expect(card('Same rule, different years').art).toBe('yearBars');
    expect(card('The worst falls').art).toBe('fallBars');
    expect(card('Size decides').art).toBe('ruinBars');
    expect(ART_LABELS.stopSweep).toMatch(/minus 0\.17 on 237 trades.*plus 0\.09 on 159/);
    expect(ART_LABELS.fallBars).toMatch(/Six bars are hollow.*plus 0\.64 R.*minus 1 R/);
    // Callbacks name lessons that say so now
    expect(built('lesson-backtest')).toMatch(/195 together|All 195 trades/);
    expect(built('lesson-stop-orders')).toMatch(/fill a little worse than its price/);
    expect(built('lesson-stop-room')).toMatch(/just beyond the level|what a usual day swings/);
    expect(built('lesson-confluence')).toMatch(/More clues, no better odds/);
    expect(built('lesson-pattern-or-luck')).toMatch(/Change one thing, then count again/);
    expect(built('lesson-market-cycle')).toMatch(/seasons/);
    // The cast: no named friend at all (reconciliation C25); the two guides only
    expect(JSON.stringify(l)).not.toMatch(
      /Zoe|Lena|Mia|Leo|Tomas|Ivo|Kai|Eva|guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark|DSM|MiCA|broker/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 86, “Paper first, rules fixed”/);
    expect(getLesson('lesson-backtest').recap?.highlight?.text).toMatch(
      /Lesson 85, “Will it hold up\?”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-hold-up']).toBe(101);
  });

  it('should keep Lesson 86’s batch, sums and quizzes true to the log and to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-forward-test');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = card('Reading a batch').math!.steps.map((x) => x.sum);
    // Zoe's 25 made-up trades: nine wins (six of 2.0, three of 1.5), 16 losses of 1.0, one operation a step
    expect(sums).toEqual([
      '6 × 2.0 = 12.0',
      '3 × 1.5 = 4.5',
      '12.0 + 4.5 = 16.5',
      '16 × 1.0 = 16.0',
      '16.5 − 16.0 = 0.5',
      '0.5 ÷ 25 = 0.02',
    ]);
    expect([6 * 2, 3 * 1.5, 12 + 4.5, 16 * 1, 16.5 - 16, 0.5 / 25]).toEqual([
      12, 4.5, 16.5, 16, 0.5, 0.02,
    ]);
    expect(Math.round((9 / 25) * 100)).toBe(36);
    for (const x of card('Reading a batch').math!.steps) {
      expect(x.label.length).toBeLessThanOrEqual(24);
      expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    expect(card('Reading a batch').math!.steps).toHaveLength(6);
    expect(card('Reading a batch').text).toMatch(
      /made up: 25 trades, rounded, fees in\. Six wins of \+2\.0R, three of \+1\.5R, 16 losses of −1\.0R\. The backtest said \+0\.07R a trade\. We picked 25 trades at random from Lesson 84’s Bitcoin log.*About 43 in 100 of those picks gave \+0\.02R or less \(a model, not a forecast\)/
    );
    // One win or none in eight at 42.9%: 7.9%
    const p = 0.429;
    expect(Math.round(((1 - p) ** 8 + 8 * p * (1 - p) ** 7) * 1000) / 10).toBe(7.9);
    expect(card('Freeze it for a batch').text).toMatch(
      /With 42\.9% wins, eight trades hold one win or none about 8 times in 100\. That is rare, but it happens\..*25 trades in a row ran from −0\.10R to \+0\.39R after fees\..*first look, not proof/
    );
    expect(card('One win in eight').text).toMatch(
      /about 4 trades in 10.*\+2R.*−1R each.*−5R in all/
    );
    expect(2 - 7).toBe(-5);
    // The built lessons say what this one leans on
    expect(built('lesson-backtest')).toMatch(/−0\.05R to \+0\.44R/);
    expect(built('lesson-backtest')).toMatch(/look-ahead/);
    expect(built('lesson-your-numbers')).toMatch(/Win Rate box/);
    expect(built('lesson-why-journal')).toMatch(/newest 200 journal lines/);
    expect(built('lesson-pattern-or-luck')).toMatch(/Change one thing, then count again/);
    expect(built('lesson-hold-up')).toMatch(/forward test on new candles \(next lesson\)/);
    // Right answers: first (order), first, second (Your call); never the longest option
    expect(card('What does Zoe conclude?').quiz!.correct).toBe(0);
    expect(l.moment!.correct).toBe(1);
    for (const x of [card('What does Zoe conclude?').quiz!, l.moment!]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(card('Order: a forward test').quiz!.steps).toHaveLength(5);
    expect(card('Match: what went differently').quiz!.pairs).toHaveLength(4);
    const pick = card('Pick three: check first').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    // Formats in order, never two alike in a row
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'order',
      'choice',
      'pick',
      'match',
    ]);
    // 16 screens, runs without a response at most three, teaching cards of at most 80 words
    expect(l.cards).toHaveLength(13);
    expect(lessonScreens(l)).toHaveLength(16);
    expect(l.cards[l.momentAfter!].title).toBe('A practice test has limits');
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    const words = (t: string) => t.trim().split(/\s+/).length;
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(words(`${c.text} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
    }
    // One term, one analogy that says where it stops; no worried mood; no practice button (pending)
    expect(cardTermIds(card('A test on live candles'))).toEqual(['forward-test']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('A test on live candles').analogy!.text).toMatch(
      /^Think of it as .* One difference/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The pictures say what the words beside them say
    expect(card('One win in eight').art).toBe('oneInEight');
    expect(card('Reading a batch').art).toBe('batchBars');
    expect(card('What the app keeps for you').art).toBe('journalTab');
    expect(ART_LABELS.batchBars).toMatch(
      /nine wins up.*minus 3\.0 R after trades 6 and 20.*plus 0\.5 R/
    );
    // The pointer to Lesson 91 stays one sentence; no legal or advice lines (reconciliation C1, C4)
    expect(card('A practice test has limits').text).toMatch(
      /Later lessons list what practice leaves out/
    );
    expect(JSON.stringify(l)).not.toMatch(
      /guaranteed|chapter \d|[0-9]{3}%|tilt|benchmark|DSM|MiCA|broker|Tomas|Ivo|Kai|Eva|Written \d/
    );
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the checkpoint, “Checkpoint: your rules, tested”/
    );
    expect(getLesson('lesson-hold-up').recap?.highlight?.text).toMatch(
      /Lesson 86, “Paper first, rules fixed”/
    );
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-forward-test']).toBe(61);
  });

  it('should keep Lesson 87’s sums, studies, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-after-a-loss');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // The coin-flip bet: win 100 or lose 80, half each; a loss that weighs double is a round number, not a measure
    expect(sums('Math: a bet that feels bad')).toEqual([
      '100 × 0.5 = 50',
      '80 × 0.5 = 40',
      '50 − 40 = 10',
      '80 × 2 = 160',
      '160 × 0.5 = 80',
      '50 − 80 = −30',
    ]);
    expect([100 * 0.5, 80 * 0.5, 50 - 40, 80 * 2, 160 * 0.5, 50 - 80]).toEqual([
      50, 40, 10, 160, 80, -30,
    ]);
    // Zoe's 10,000, risk 1% = 100 doubled after each of four losses; the climb back is Lesson 15's
    expect(sums('Math: doubling after each loss')).toEqual([
      '100 + 200 = 300',
      '300 + 400 = 700',
      '700 + 800 = 1,500',
      '10,000 − 1,500 = 8,500',
    ]);
    expect([10_000 * 0.01, 100 + 200, 300 + 400, 700 + 800, 10_000 - 1500]).toEqual([
      100, 300, 700, 1500, 8500,
    ]);
    expect([1500 / 10_000, 4 * 100, 800 / 10_000]).toEqual([0.15, 400, 0.08]);
    expect(card('Math: doubling after each loss').math!.answer).toMatch(
      /1,500.*15%.*not the 4% that four flat 1% bets would cost.*8% of the start.*1% to 2% of Lesson 17.*bigger rise to climb back \(Lesson 82\)/
    );
    expect(card('Math: doubling after each loss').art).toBe('doubleBars');
    for (const title of ['Math: a bet that feels bad', 'Math: doubling after each loss']) {
      for (const x of card(title).math!.steps) {
        expect(x.label.length).toBeLessThanOrEqual(24);
        expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    expect(card('Math: a bet that feels bad').math!.steps).toHaveLength(6);
    expect(card('Math: a bet that feels bad').text).toMatch(
      /round number for the sum, not a measurement/
    );
    // The studies are stated as one study, one group, mixed or disputed: never as a law
    expect(card('Feelings come with trading').text).toMatch(
      /A real account can feel different \(Lesson 81\)(?!.*Camerer).*things to watch for, not a verdict on you/
    );
    expect(card('A loss can weigh more').text).toMatch(
      /In one small lab study.*about twice as much \(Tversky and Kahneman, 1992\).*Later papers dispute.*Gal and Rucker, 2018; Yechiam, 2019.*a tendency many people show, not a law/
    );
    expect(card('Getting back to even').text).toMatch(
      /only when a bet could win back the loss \(Thaler and Johnson, 1990\).*Chicago professional traders.*\(Coval and Shumway, 2005\).*One group, one market/
    );
    // Terms: one each on their card; one analogy that says where it stops; no worried mood; no practice button (pending)
    expect(cardTermIds(card('A loss can weigh more'))).toEqual(['loss-aversion']);
    expect(cardTermIds(card('Revenge trading'))).toEqual(['revenge-trading']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Revenge trading').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The built lessons say what this one leans on
    expect(built('lesson-your-numbers')).toMatch(/do not carry over one to one/);
    expect(built('lesson-spread-risk')).toMatch(/double her size/);
    expect(built('lesson-spread-risk')).toMatch(/Brakes for a bad week/);
    expect(built('lesson-bigger-picture')).toMatch(/Notice, then pause/);
    expect(built('lesson-trade-plan')).toMatch(/One “no” means wait/);
    expect(built('lesson-position-size')).toMatch(/1% to 2% of the account/);
    expect(built('lesson-hype-trap')).toMatch(/87\.5%/);
    expect(built('lesson-what-to-write')).toMatch(/one word for how it felt/i);
    expect(built('lesson-why-journal')).toMatch(
      /talk to someone you trust or a local money-advice service/
    );
    // The routine is Lesson 90's: this lesson has no order quiz, and points there twice
    expect(card('What you will learn').preview![3]).toMatch(/Lesson 90 adds the full routine/);
    expect(l.recap!.points[3].text).toMatch(/Lesson 90 has the routine/);
    expect(l.cards.some((c) => c.quiz?.format === 'order')).toBe(false);
    expect(card('The chase loop').text).toMatch(
      /at a stop: let it close the trade\. Do not buy straight back/
    );
    // Right answers: third (multiple choice), the pick, the match, second (Your call); never the longest option
    expect(card('How sure is it?').quiz!.correct).toBe(2);
    expect(l.moment!.correct).toBe(1);
    for (const x of [card('How sure is it?').quiz!, l.moment!]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: signs of a chase').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'A size bigger than the plan',
      'Skipping the stop',
      'A trade with no plan written',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: name the habit').quiz!.pairs).toHaveLength(4);
    // Formats in order, never two alike in a row
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'pick',
      'match',
    ]);
    // 15 screens before the summary and the close: 12 cards, the Your call, the summary, the close; runs of at most three
    expect(l.cards).toHaveLength(12);
    expect(lessonScreens(l)).toHaveLength(15);
    expect(l.cards[l.cards.length - 1].title).toBe('Match: name the habit');
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    const words = (t: string) => t.trim().split(/\s+/).length;
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(words(`${c.text} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
    }
    // The pictures say what the words beside them say
    expect(card('A stop that did its job').art).toBe('lossTwoRooms');
    expect(card('A loss can weigh more').art).toBe('lossScale');
    expect(ART_LABELS.doubleBars).toMatch(
      /100, 200, 400 and 800.*1,500 lost, 15% of 10,000.*400, 4%/
    );
    expect(ART_LABELS.lossScale).toMatch(/plus 100.*minus 100.*lower/);
    // The cast and the legal lines (reconciliation O2, C4, C17): Zoe and Lena only; no poker word, no advice or legal line
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|guaranteed|chapter \d|[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|broker|therapy|Written \d/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 88, “Too sure, too busy”/);
    expect(l.canDo).toHaveLength(4);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-after-a-loss']).toBe(61);
  });

  it('should keep Lesson 88’s sums, studies, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-too-sure-too-busy');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Three fair wins in a row: 12.5%; a run of three somewhere in 20 trades is about 79 of 100 lists (exact run count)
    expect(sums('Math: three wins by luck')).toEqual([
      '1 ÷ 2 = 0.5',
      '0.5 × 0.5 = 0.25',
      '0.25 × 0.5 = 0.125',
      '0.125 × 100 = 12.5%',
    ]);
    expect([0.5 * 0.5, 0.5 ** 3, 0.5 ** 3 * 100]).toEqual([0.25, 0.125, 12.5]);
    const runOf = (n: number, k: number) => {
      // The exact chance of k or more wins in a row somewhere in n fair trades, by counting run states
      let state = Array<number>(k).fill(0);
      state[0] = 1;
      let hit = 0;
      for (let t = 0; t < n; t++) {
        const next = Array<number>(k).fill(0);
        state.forEach((v, r) => {
          next[0] += v * 0.5;
          if (r + 1 === k) hit += v * 0.5;
          else next[r + 1] += v * 0.5;
        });
        state = next;
      }
      return hit;
    };
    expect(Math.round(runOf(20, 3) * 100)).toBe(79);
    expect(Math.round(runOf(100, 5) * 100)).toBe(81);
    expect(card('Math: three wins by luck').math!.answer).toMatch(
      /12\.5%.*anywhere in 20 trades.*about \*\*79\*\* of 100 lists/
    );
    expect(card('A run is not a pattern').text).toMatch(
      /From Lesson 82:.*five or more turns up in 81 of 100 lists of 100 trades.*Miller and Sanjurjo, 2018(?!.*Tversky).*the size comes from the plan/
    );
    // The busy week: fills, the plain add-up, and the exact compounded cost (3.92%, shown 3.9%)
    expect(sums('Math: a busy week’s fees')).toEqual([
      '4 × 2 = 8',
      '8 × 5 = 40',
      '40 × 0.1 = 4.0%',
      '2 × 0.1 = 0.2%',
    ]);
    expect([4 * 2, 8 * 5, 40 * 0.1, 2 * 0.1]).toEqual([8, 40, 4, 0.2]);
    expect(((1 - 0.999 ** 40) * 100).toFixed(1)).toBe('3.9');
    expect(((1 - 0.999 ** 2) * 100).toFixed(1)).toBe('0.2');
    expect(card('Math: a busy week’s fees').math!.answer).toMatch(
      /About \*\*4%\*\*.*3\.9% exactly.*before spread and slippage \(Lessons 12 and 14\).*\*\*0\.2%\*\*/
    );
    expect(card('Math: a busy week’s fees').art).toBe('fares');
    for (const title of ['Math: three wins by luck', 'Math: a busy week’s fees']) {
      for (const x of card(title).math!.steps) {
        expect(x.label.length).toBeLessThanOrEqual(24);
        expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    expect(card('Math: three wins by luck').math!.steps).toHaveLength(4);
    expect(card('Math: a busy week’s fees').math!.steps).toHaveLength(4);
    // The Your call: 10.00 x 1.11 = 11.10; the plan risks 0.40 a coin; buying at 11.10 with the same stop risks 2.30, 5.75 times as much
    expect([10 * 1.11, 9.2 - 8.8, 11.1 - 8.8].map((n) => n.toFixed(2))).toEqual([
      '11.10',
      '0.40',
      '2.30',
    ]);
    expect((2.3 / 0.4).toFixed(2)).toBe('5.75');
    expect(l.moment!.context).toMatch(
      /10\.00.*up 11% today, at 11\.10.*limit buy at 9\.20, stop at 8\.80/
    );
    expect(l.moment!.explain).toMatch(/risk 2\.30 a coin, not the 0\.40 she planned: 5\.75 times/);
    // The studies are stated as one study, one group or a dispute: never as a law
    expect(card('Money that feels free').text).toMatch(
      /questions put to students, mostly about pretend money, and not in everyone \(Thaler and Johnson, 1990\)/
    );
    expect(card('Too many trades').text).toMatch(
      /Barber and Odean, 2000.*Old, American, one broker: a warning, not a law/
    );
    expect(card('A win feels like skill').text).toMatch(/Moore and Healy, 2008/);
    // Terms: at most two a card; one analogy that says where it stops; no worried mood; no practice button (pending)
    expect(cardTermIds(card('A win feels like skill'))).toEqual(['overconfidence']);
    expect(cardTermIds(card('A run is not a pattern'))).toEqual(['losing-streak']);
    expect(cardTermIds(card('Too many trades'))).toEqual(['overtrading']);
    expect(cardTermIds(card('The rush to join'))).toEqual(['fomo', 'fear-and-greed']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('A win feels like skill').analogy!.text).toMatch(
      /^Think of it as .* One difference/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The built lessons say what this one leans on
    expect(built('lesson-01')).toMatch(/The market never sleeps/);
    expect(built('lesson-bigger-picture')).toMatch(/worried they will miss out/);
    expect(built('lesson-position-size')).toMatch(/three times the size/);
    expect(built('lesson-trade-plan')).toMatch(/One “no” means wait/);
    expect(built('lesson-entry-traps')).toMatch(/184 days that jumped 8% or more/);
    expect(built('lesson-entry-traps')).toMatch(/a jump was no better a day to buy/);
    expect(built('lesson-pattern-or-luck')).toMatch(
      /Five tails in a row show up about 8 times in 10\./
    );
    // The routine is Lesson 90's: no order quiz here, and the one pointer on the rush card
    expect(l.cards.some((c) => c.quiz?.format === 'order')).toBe(false);
    expect(card('The rush to join').text).toMatch(/Lesson 90 gives a short routine/);
    // Right answers: second, first and third (multiple choice, the Your call), and the pick; never the longest option
    expect(card('What did three wins prove?').quiz!.correct).toBe(1);
    expect(card('A busy week, no bad trade').quiz!.correct).toBe(0);
    expect(l.moment!.correct).toBe(2);
    for (const x of [
      card('What did three wins prove?').quiz!,
      card('A busy week, no bad trade').quiz!,
      l.moment!,
    ]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: honest about a win streak').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Three trades are too few to tell.',
      'Chance makes runs on its own.',
      'My size still comes from my plan.',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    // Formats in order, never two alike in a row
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'pick',
      'choice',
    ]);
    // 15 screens: 12 cards, the Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(12);
    expect(lessonScreens(l)).toHaveLength(15);
    expect(l.cards[l.cards.length - 1].title).toBe('The rush to join');
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    const words = (t: string) => t.trim().split(/\s+/).length;
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(words(`${c.text} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
    }
    // The pictures say what the words beside them say
    expect(card('Three in a row').art).toBe('streakBars');
    expect(card('Math: three wins by luck').art).toBe('streakBars');
    expect(card('The rush to join').art).toBe('fomoDoor');
    expect(ART_LABELS.streakBars).toMatch(
      /nine wins going up in green and eleven losses going down in red.*trades 5 to 7/
    );
    expect(ART_LABELS.fomoDoor).toBeNull();
    // The cast and the legal lines (reconciliation O2, C4, C17): Lena only; no poker word, no advice or legal line, no paper line
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|guaranteed|chapter \d|[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|therapy|Written \d|not advice|carry over|paper/
    );
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 89, “Stories we tell ourselves”/);
    expect(l.canDo).toHaveLength(3);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-too-sure-too-busy']).toBe(61);
  });

  it('should keep Lesson 89’s sums, studies, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-stories-we-tell');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    const sums = (title: string) => card(title).math!.steps.map((x) => x.sum);
    // Zoe's ten days: three agree, five go against, two neither; she copied out only the three
    expect(sums('Math: counting one group')).toEqual([
      '3 + 5 + 2 = 10',
      '3 ÷ 10 = 30%',
      '5 ÷ 10 = 50%',
    ]);
    expect([3 + 5 + 2, (3 / 10) * 100, (5 / 10) * 100]).toEqual([10, 30, 50]);
    // The coin-flip game: six in a row 0.5^6, of 1,000 about 16; twelve in a row about 0.24; one game in five has a twelve-month name
    expect(sums('Math: luck makes a list')).toEqual([
      '0.5 × 0.5 = 0.25',
      '0.25 × 0.5 = 0.125',
      '0.125 × 0.125 = 0.015625',
      '1,000 × 0.015625 = 15.625',
    ]);
    // Twelve months is one sentence in the answer, not two more steps (note 361)
    expect(card('Math: luck makes a list').math!.answer).toMatch(
      /twelve months it is less than one trader \(0\.24\).*1 game in 5 \(22%\)/
    );
    expect([0.5 * 0.5, 0.25 * 0.5, 0.125 * 0.125, 1000 * 0.5 ** 6]).toEqual([
      0.25, 0.125, 0.015625, 15.625,
    ]);
    expect((0.5 ** 12).toFixed(6)).toBe('0.000244');
    expect((1000 * 0.5 ** 12).toFixed(2)).toBe('0.24');
    expect(((1 - (1 - 0.5 ** 12) ** 1000) * 100).toFixed(1)).toBe('21.7');
    expect(Math.round(1000 * 0.5 ** 6)).toBe(16);
    expect(1000 - 16).toBe(984);
    expect(card('Math: luck makes a list').math!.answer).toMatch(
      /About \*\*16\*\* of 1,000.*1 game in 5.*This is a model: real months are not coin flips/
    );
    expect(card('A page of winners').quiz!.explain).toMatch(/984/);
    // Sunk cost: 100 bought at 10.00, now 7.00; the climb back is Lesson 15's (reconciliation C8), so no gap or gain step
    expect(sums('Math: down since she bought')).toEqual([
      '100 × 10.00 = 1,000',
      '100 × 7.00 = 700',
      '1,000 − 700 = 300',
      '300 ÷ 1,000 = 30%',
    ]);
    expect([100 * 10, 100 * 7, 1000 - 700, (300 / 1000) * 100]).toEqual([1000, 700, 300, 30]);
    expect(card('Math: down since she bought').math!.answer).toMatch(
      /down \*\*300\*\*, or \*\*30%\*\*.*gone either way.*bigger rise to climb back \(Lesson 82\)/
    );
    expect(card('Math: down since she bought').math!.answer).not.toMatch(/42\.9/);
    for (const title of [
      'Math: counting one group',
      'Math: luck makes a list',
      'Math: down since she bought',
    ]) {
      for (const x of card(title).math!.steps) {
        expect(x.label.length).toBeLessThanOrEqual(24);
        expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
      }
    }
    expect(card('Math: counting one group').math!.steps).toHaveLength(3);
    expect(card('Math: luck makes a list').math!.steps).toHaveLength(4);
    expect(card('Math: down since she bought').math!.steps).toHaveLength(4);
    // The studies are named as one study or a long review, never as a law
    expect(card('Looking for proof').text).toMatch(
      /Nickerson, 1998, a long review.*not \[\[selective memory\|selective-memory\]\], from Lesson 79.*which trades we recall.*what we go looking for.*A common fix, not a proven cure.*as the stop does in Lesson 28/
    );
    expect(card('The ones you do not see').text).toMatch(
      /study of funds.*leave out the closed ones, and past winners can seem to keep winning \(Brown and others, 1992\)/
    );
    expect(card('What you already paid').text).toMatch(/many studies.*\(Arkes and Blumer, 1985\)/);
    // Winners sold early and losers held is one question on the records card, with no card or term of its own
    expect(l.cards.map((c) => c.title)).not.toContain('Winners early, losers late');
    expect(JSON.stringify(l)).not.toMatch(/disposition|Odean|Shefrin/);
    // The app: Order History's columns, the active market, the Journal's time; a skip line for no trades; nothing it lacks
    expect(card('Check your own records').text).toMatch(
      /sell winners fast and hold losers, waiting to get even \(Lesson 87\).*Order History\. It shows only the market on your chart.*Fill Price, Qty and Commission give the result\. The Closing Times of a buy and its sell show the hold.*a few trades prove little \(Lesson 28\).*Journal also keeps a time/
    );
    expect(card('Check your own records').art).toBeUndefined();
    expect(JSON.stringify(l)).not.toMatch(/hold-time column|counter|alert/);
    // Terms: at most two a card; one analogy that says where it stops; no worried mood; no practice button (pending)
    expect(cardTermIds(card('Looking for proof'))).toEqual([
      'confirmation-bias',
      'selective-memory',
    ]);
    expect(cardTermIds(card('The ones you do not see'))).toEqual(['survivorship-bias']);
    expect(cardTermIds(card('What you already paid'))).toEqual(['sunk-cost']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('The ones you do not see').analogy!.text).toMatch(
      /^Think of it as .* One difference/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // The built lessons say what this one leans on
    expect(built('lesson-why-journal')).toMatch(/selective-memory/);
    expect(built('lesson-why-journal')).toMatch(/some trades stay in mind/);
    expect(built('lesson-trade-plan')).toMatch(/Which price proves me wrong/);
    expect(built('lesson-trade-plan')).toMatch(/What can five trades tell you/);
    expect(built('lesson-stop-orders')).toMatch(/A stop turns into a market order/);
    expect(built('lesson-pattern-or-luck')).toMatch(/\[\[Sample size\|sample-size\]\]/);
    expect(built('lesson-hype-trap')).toMatch(/87\.5%/);
    // The picture and the summary say what the words say, and Lesson 90 is next
    expect(card('The ones you do not see').art).toBe('leaderboard');
    expect(card('Math: luck makes a list').art).toBe('leaderboard');
    expect(card('Math: down since she bought').art).toBe('sunkTag');
    expect(card('Three days that agree').art).toBe('zoe');
    expect(ART_LABELS.leaderboard).toMatch(/1,000 small dots.*16 of them lit.*984/);
    expect(ART_LABELS.sunkTag).toMatch(/paid 10\.00.*now 7\.00.*down 30%/);
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 90, “Staying steady”/);
    expect(l.notePrompt).toMatch(/what would prove my idea wrong\?/);
    // Right answers: second (the page of winners), the match, third (Your call); never the longest option
    expect(card('A page of winners').quiz!.correct).toBe(1);
    expect(l.moment!.correct).toBe(2);
    for (const x of [card('A page of winners').quiz!, l.moment!]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: habits that fight these stories').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Write what would prove me wrong before I look',
      'Count the days that disagree too',
      'Ask “would I buy it now, by my plan?”',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: what is each note?').quiz!.pairs!.map((p) => p.meaning)).toEqual([
      'Counts for',
      'Counts against',
      'Counts neither way',
      'Cannot be counted',
    ]);
    expect(card('Match: the plan or the price paid').quiz!.pairs).toHaveLength(4);
    // Formats in order, never two alike in a row (a match is not a buy-or-sell: that format needs a real chart to reveal)
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'match',
      'choice',
      'match',
      'pick',
    ]);
    expect(l.cards.some((c) => c.quiz?.format === 'buy-sell')).toBe(false);
    // 16 screens: 13 cards, the Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(13);
    expect(lessonScreens(l)).toHaveLength(16);
    expect(l.cards[l.cards.length - 1].title).toBe('Pick three: habits that fight these stories');
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    const words = (t: string) => t.trim().split(/\s+/).length;
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(words(`${c.text} ${c.analogy?.text ?? ''}`), c.title).toBeLessThanOrEqual(80);
    }
    // The cast and the legal lines (reconciliation O2, C1, C4, C17, O6): Zoe only; no tilt, no DSM, no paper line, no advice line
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|Lena|guaranteed|chapter \d|[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|therapy|Written \d|not advice|carry over|paper|country/
    );
    expect(l.canDo).toHaveLength(3);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-stories-we-tell']).toBe(101);
  });

  it('should keep Lesson 90’s sums, studies, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-steady-hands');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The day's line from Lesson 25's 2%: 1% of 10,000 is 100, 2% is 200, two full stops fit, 9,800 is left
    expect(card('Math: a day’s line').math!.steps.map((x) => x.sum)).toEqual([
      '10,000 × 0.01 = 100',
      '10,000 × 0.02 = 200',
      '200 ÷ 100 = 2',
      '10,000 − 200 = 9,800',
    ]);
    expect([10000 * 0.01, 10000 * 0.02, 200 / 100, 10000 - 200]).toEqual([100, 200, 2, 9800]);
    for (const x of card('Math: a day’s line').math!.steps) {
      expect(x.label.length).toBeLessThanOrEqual(24);
      expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    // Fees on every trade are Lesson 26 (Lesson 8 is the network fee), slippage Lesson 14; the practice market has none
    expect(card('Math: a day’s line').math!.answer).toMatch(
      /Fees \(Lesson 26\).*slippage \(Lesson 14\).*Review before tomorrow/
    );
    expect(card('Math: a day’s line').math!.answer).not.toMatch(/Lesson 8\b/);
    expect(built('lesson-spread-risk')).toMatch(/2% a day and 4% a week/);
    expect(built('lesson-spread-risk')).toMatch(
      /Our app will not stop you: the brake is your rule/
    );
    expect(built('lesson-trading-speeds')).toMatch(/fare/);
    // Callbacks said as the built lessons say them
    expect(built('lesson-bigger-picture')).toMatch(/Notice, then pause/);
    expect(built('lesson-trade-plan')).toMatch(
      /A loss that followed the plan is a trade done right/
    );
    expect(built('lesson-trade-plan')).toMatch(/pre-trade-checklist/);
    expect(built('lesson-what-to-write')).toMatch(/One word for the feeling/);
    expect(built('lesson-your-numbers')).toMatch(/practice trading|paper trading/i);
    expect(built('lesson-stop-orders')).toMatch(/A stop turns into a market order/);
    expect(built('lesson-after-a-loss')).toMatch(/Lesson 90/);
    expect(built('lesson-too-sure-too-busy')).toMatch(/Lesson 90 gives a short routine/);
    expect(card('The ten-minute pause').text).toMatch(
      /From Lesson 18.*ten minutes.*our suggestion, not a studied number.*Lesson 28/
    );
    expect(card('The ten-minute pause').text).not.toMatch(/still be there/);
    // The studies are one study, a count of tests or a mixed review, never a law
    expect(card('Feelings and quick choices').text).toMatch(
      /mixed.*Starcke and Brand, 2012.*not a diagnosis.*rule made calm.*professional traders.*one small study.*changed around market moves \(Lo and Repin, 2002\)/
    );
    expect(card('The if-then rule').text).toMatch(
      /94 tests.*\(Gollwitzer and Sheeran, 2006\), mostly outside trading/
    );
    expect(card('Decide while calm').text).toMatch(
      /precommitment \(Thaler and Shefrin, 1981\).*will not lock you out \(Lesson 25\).*it starts when the price you set is reached, though it can fill at a worse price \(Lesson 14\)/
    );
    expect(card('A result is not your worth').text).toMatch(
      /Lesson 28.*more motivated to improve \(Breines and Chen, 2012\): a hint, not a proof/
    );
    // The help card owns the full help sentence (canonical wording), the practice clause and "chasing a loss"; no DSM, no paper
    expect(card('If it weighs on you').text).toMatch(
      /The calm you feel on practice trades may not hold when money is real \(Lesson 81\).*talk to someone you trust or a local money-advice service.*a doctor or a local helpline.*chasing a loss \(Lesson 87\)/
    );
    expect(card('If it weighs on you').presenter?.mood).not.toBe('worried');
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|Zoe|guaranteed|chapter \d|[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|therapy|Written \d|carry over|paper|country|broker/
    );
    // Terms: one new term, one analogy that says where it stops, no worried mood, no practice button (pending)
    expect(cardTermIds(card('The if-then rule'))).toEqual(['if-then-rule']);
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['if-then-rule']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('The if-then rule').analogy!.text).toMatch(/^Think of it as .* One difference/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Pictures say what the words say; the Journal tab picture is Lesson 28's
    expect(card('A red candle').art).toBe('redCandle');
    expect(card('The if-then rule').art).toBe('ifThenCard');
    expect(card('Math: a day’s line').art).toBe('ifThenCard');
    expect(card('The ten-minute pause').art).toBe('journalTab');
    expect(card('What you will learn').art).toBe('peekSteady');
    expect(ART_LABELS.ifThenCard).toMatch(/down 2% today.*stop for the day.*seat-belt strap/);
    expect(ART_LABELS.redCandle).toMatch(/one tall red candle.*Close button/);
    // Right answers: the order, third (the rule), the match, the pick, second (Your call); never the longest option
    expect(card('Order: the pause').quiz!.steps).toEqual([
      'Notice the feeling',
      'Name it in one word',
      'Step away for ten minutes',
      'Read your plan and checklist',
      'Act only as the plan says',
    ]);
    const rule = card('Which rule can you follow?').quiz!;
    expect(rule.correct).toBe(2);
    expect(l.moment!.correct).toBe(1);
    for (const x of [rule, l.moment!]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: a calm week').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Write one Journal line after each trade',
      'Write your if-then line before you trade',
      'Read your plan before the click',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: a moment, a small rule').quiz!.pairs!.map((p) => p.meaning)).toEqual([
      'Wait ten minutes before you click anything',
      'Test the sure feeling on your checklist',
      'Put the hurt into one Journal line',
      'Leave the screen: there is nothing to do',
    ]);
    // Formats in order, never two alike in a row
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'order',
      'choice',
      'match',
      'pick',
    ]);
    // 16 screens: 13 cards, the Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(13);
    expect(lessonScreens(l)).toHaveLength(16);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    // The close: Lesson 89 points here, this lesson points to the checkpoint, the journal line is an if-then line
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the chapter checkpoint, “Checkpoint: your feelings and your trades”/
    );
    expect(l.notePrompt).toMatch(
      /if-then line.*a number or a price you can see, and one thing you will do/
    );
    expect(l.canDo).toHaveLength(3);
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-steady-hands']).toBe(61);
  });

  it('should keep Lesson 91’s sums, real prices, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-practice-vs-real');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The real fall (Bybit v5 kline, BTCUSDT spot, UTC, fetched 2026-12-22): 2 Dec 58,934.20 to 5 Dec 43,081.30
    const math = card('Math: paper or real, the same sum').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '58,934.20 − 43,081.30 = 15,852.90',
      '15,852.90 ÷ 58,934.20 ≈ 0.2690',
      '0.2690 × 100 = 26.9%',
      '500.00 × 0.2690 = 134.50',
    ]);
    expect([
      +(58934.2 - 43081.3).toFixed(2),
      +(15852.9 / 58934.2).toFixed(4),
      +(0.269 * 100).toFixed(1),
      +(500 * 0.269).toFixed(2),
    ]).toEqual([15852.9, 0.269, 26.9, 134.5]);
    for (const x of math.steps) {
      expect(x.label.length).toBeLessThanOrEqual(24);
      expect(x.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    expect(math.answer).toMatch(/About \*\*27%\*\*.*\*\*134\.50 USDT\*\*.*before fees/);
    // The quiet month: 4.2% of 10,000.00 is 420.00
    expect(card('What can you say?').quiz!.question).toMatch(/4\.2%.*420\.00 on 10,000\.00/);
    expect(0.042 * 10000).toBeCloseTo(420, 8);
    // The scene: 24 candles to 8 December, markers on the days the words name, the plan line, the freeze on 4 December
    const scene = card('The same fall, real prices').chart!;
    expect([scene.symbol, scene.category, scene.end, scene.bars]).toEqual([
      'BTCUSDT',
      'spot',
      '2026-12-08',
      24,
    ]);
    expect(daySeconds('2026-12-08') - daySeconds('2026-11-15')).toBe(23 * 86_400);
    expect(scene.markers.map((m) => [m.date, m.text, m.position])).toEqual([
      ['2026-12-02', '58,934.20, made-up buy', 'above'],
      ['2026-12-05', '43,081.30', 'below'],
    ]);
    expect(scene.fallback).toBe('btcFallBars');
    expect(card('Math: paper or real, the same sum').chart).toBe(scene);
    expect(card('The same fall, real prices').text).toMatch(
      /58,934\.20 on 2 December 2026.*52,851\.10, 45,490\.80 and 43,081\.30.*daily closes, UTC.*500\.00 USDT.*not a fill anyone got/
    );
    expect(l.moment.format).toBe('buy-sell');
    expect(l.moment.options).toEqual(['Buy', 'Sell']);
    expect(l.moment.options[l.moment.correct]).toBe('Sell');
    expect(l.moment.chart).toMatchObject({
      freezeAt: '2026-12-04',
      planLine: { price: 52_000, label: 'close line, made-up plan' },
    });
    expect(l.moment.plan).toMatch(
      /58,934\.20.*sell after a daily close under 52,000\.00.*45,490\.80/
    );
    expect(l.moment.explain).toMatch(
      /3 December, when the low was 50,848\.00.*closed at 52,851\.10.*two plans.*not advice/
    );
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-01')).toMatch(/the profit on screen is only on paper/);
    expect(built('lesson-orders')).toMatch(
      /a waiting order fills all at once, when the price reaches it/
    );
    expect(built('lesson-slippage')).toMatch(
      /A market order fills in full at the best price, whatever its size/
    );
    expect(built('lesson-chain-reaction')).toMatch(/Our practice market allows up to 10x/);
    expect(built('lesson-chain-reaction')).toMatch(
      /Our practice market has no fund[\s\S]*?bankruptcy price/
    );
    expect(built('lesson-stop-orders')).toMatch(/our practice market sells at the live bid/);
    expect(built('lesson-trading-speeds')).toMatch(/0\.02% for a maker.*0\.055% for a taker/);
    expect(built('lesson-your-numbers')).toMatch(/also called paper trading/);
    expect(built('lesson-your-numbers')).toMatch(/do not carry over one to one/);
    expect(built('lesson-your-numbers')).toMatch(/Later lessons list what practice leaves out/);
    expect(built('lesson-forward-test')).toMatch(
      /Reset account clears the journal and history: copy your numbers first/
    );
    expect(built('lesson-after-a-loss')).toMatch(/Later papers dispute how big the effect is/);
    expect(card('The same sum, a heavier room').text).toMatch(
      /Lesson 87 said a loss tends to weigh more than an equal gain, and that later studies dispute how big the effect is.*weigh more with real money for some people: a pattern, not a diagnosis/
    );
    expect(card('A result is not a forecast').text).toMatch(
      /do not carry over one to one \(Lesson 81\)/
    );
    // Orders on one card, liquidation and reset on the next, each with a picture, before the match
    expect(card('What practice leaves out').text).toMatch(
      /\(Lesson 14\).*fills all at once, as if nobody were ahead of you \(Lesson 13\)/
    );
    expect(card('What practice leaves out').text).not.toMatch(/liquidation|Reset account/);
    expect(card('Liquidation and reset').text).toMatch(
      /bankruptcy price.*no insurance fund \(Lesson 20\).*Reset account brings back 10,000 USDT and clears your journal and history\. Copy your numbers first \(Lesson 86\)/
    );
    expect([card('What practice leaves out').art, card('Liquidation and reset').art]).toEqual([
      'buySell',
      'twoRooms',
    ]);
    const titles = l.cards.map((c) => c.title);
    expect(titles.indexOf('Liquidation and reset')).toBe(
      titles.indexOf('What practice leaves out') + 1
    );
    expect(titles.indexOf('Match: practice and real')).toBe(
      titles.indexOf('Liquidation and reset') + 1
    );
    expect(card('What stays the same').text).toMatch(
      /0\.1% each way on spot \(Lesson 26\).*Bybit’s real rate.*liquidation price \(Lesson 20\).*check your own/
    );
    // The reconciliation edits (note 349): no real-money amount in the hook, no help sentence, no DSM, no benchmark, no worried mood
    expect(card('Eleven green weeks').text).not.toMatch(/200|USDT|own money/);
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|Lena|Leo|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|therapy|Written \d|someone you trust|helpline|broker|referral/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    // Terms: one new term, one analogy that says where it stops, no practice button (pending: `read-the-fill` does not exist)
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['paper-trading']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('The same sum, a heavier room').analogy!.text).toMatch(
      /^Think of it as .* One difference/
    );
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Pictures say what the words say
    expect(card('Eleven green weeks').art).toBe('twoRooms');
    expect(card('The same sum, a heavier room').art).toBe('twoRooms');
    expect(card('What you will learn').art).toBe('peekPracticeLive');
    expect(ART_LABELS.btcFallBars).toMatch(
      /58,934\.20 on 2 December.*52,851\.10, 45,490\.80 and 43,081\.30.*26\.9%.*three lower bars are red/
    );
    // Right answers: second, a match, a pick, third, Sell; never the longest option
    const real = card('What is real here?').quiz!;
    const say = card('What can you say?').quiz!;
    expect([real.correct, say.correct]).toEqual([1, 2]);
    for (const x of [real, say]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: what paper tells you well').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Whether you followed your own plan',
      'Whether your size matched your loss rule',
      'How our order forms work',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: practice and real').quiz!.pairs).toHaveLength(4);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'pick',
      'choice',
    ]);
    // 17 screens: 14 cards, Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(14);
    expect(lessonScreens(l)).toHaveLength(17);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    // The close: Lesson 90 points to the checkpoint, this one to Lesson 92 (not built yet, so it names no lesson id); the honest line
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: Lesson 92, “A fair check of your practice log”/
    );
    expect(l.recap?.highlight?.text).toMatch(
      /no advice.*never asks you to use real money.*country’s rules/
    );
    expect(l.next).toBeUndefined();
    expect(l.canDo).toHaveLength(3);
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-practice-vs-real']).toBe(101);
  });

  it('should keep Lesson 92’s sums, real prices, quizzes and callbacks true to the built lessons (2026-12-22)', () => {
    const l = getLesson('lesson-ready-check');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The sums: Ana's 24 trades (9 wins of 32.00, 15 losses of 10.00), the average per trade two ways
    const trades = card('Math: under half wins, still pays').math!;
    expect(trades.steps.map((x) => x.sum)).toEqual([
      '9 ÷ 24 = 0.375',
      '15 ÷ 24 = 0.625',
      '0.375 × 32.00 = 12.00',
      '0.625 × 10.00 = 6.25',
      '12.00 − 6.25 = 5.75',
      '138.00 ÷ 24 = 5.75',
    ]);
    const net = 9 * 32 - 15 * 10;
    expect([9 * 32, 15 * 10, net, 9 / 24, 15 / 24, (9 / 24) * 32, (15 / 24) * 10]).toEqual([
      288, 150, 138, 0.375, 0.625, 12, 6.25,
    ]);
    expect([12 - 6.25, net / 24, 10 / (32 + 10) < 0.375]).toEqual([5.75, 5.75, true]);
    expect(card('Math: under half wins, still pays').text).toMatch(
      /24 trades, made up, after fees\. Her 9 wins averaged 32\.00\. Her 15 losses averaged 10\.00\. Her net is 138\.00\. This is Lesson 81’s sum on a new list/
    );
    expect(trades.answer).toMatch(
      /\*\*37\.5%\*\*.*\*\*5\.75\*\*.*Lesson 22 compared reward against risk.*a small lean, not a promise/
    );
    // Six or more wins in eight for a fair flipper: (28 + 8 + 1) ÷ 256, about 14 in 100
    const choose = (n: number, k: number) => {
      let r = 1;
      for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
      return Math.round(r);
    };
    expect([choose(8, 6), choose(8, 7), choose(8, 8), 2 ** 8]).toEqual([28, 8, 1, 256]);
    expect(Math.round((37 / 256) * 100)).toBe(14);
    expect(card('What can six of eight say?').quiz!.explain).toMatch(
      /coin-flip model of Lesson 82.*6 or more wins in 8 about 14 times in 100 \(37 of 256 lists\).*a model, not the market/
    );
    // Real Bitcoin (Bybit v5 kline, BTCUSDT spot, UTC, re-fetched 2026-12-22): the worst stretch, closes only
    const fall = card('Math: the worst fall, real').math!;
    expect(fall.steps.map((x) => x.sum)).toEqual([
      '86,616.30 − 43,081.30 = 43,535.00',
      '43,535.00 ÷ 86,616.30 ≈ 0.5026',
      '0.5026 × 100 ≈ 50.3%',
      '43,081.30 × 2 = 86,162.60',
    ]);
    expect([
      +(86616.3 - 43081.3).toFixed(2),
      +(43535 / 86616.3).toFixed(4),
      +(0.5026 * 100).toFixed(1),
      +(43081.3 * 2).toFixed(2),
      +((1 - 46444.3 / 86616.3) * 100).toFixed(1),
      43081.3 * 2 < 86616.3,
    ]).toEqual([43535, 0.5026, 50.3, 86162.6, 46.4, true]);
    expect(fall.answer).toMatch(
      /about \*\*half\*\*.*a little more than double.*86,162\.60, a bit under the old peak.*\*\*46\.4%\*\* under that peak.*a coin you hold, not an account.*\(Lesson 17\)/
    );
    // The two months-of-percent accounts both add to 6.0; Zoe's running total peaks at 10.0 and dips to 4.0
    const run = (m: number[]) =>
      m.reduce<number[]>((a, v) => [...a, +((a.at(-1) ?? 0) + v).toFixed(1)], []);
    expect(run([2.0, 1.5, -0.5, 1.0, 1.8, 0.2])).toEqual([2, 3.5, 3, 4, 5.8, 6]);
    expect(run([8.0, -5.0, 7.0, -6.0, 4.0, -2.0])).toEqual([8, 3, 10, 4, 8, 6]);
    expect(card('Same total, two shapes').text).toMatch(
      /a total of plus 6%: the six monthly results added up \(made up\).*Lena’s worst month lost 0\.5%.*Zoe’s worst lost 6%/
    );
    // Zoe's drawdown has its own card and a quick question, and Bitcoin's sum follows
    expect(card('The worst fall').text).toMatch(
      /running total goes 8, 3, 10, 4, 8, 6\. The final 6 does not show the falls on the way, so a total alone is not enough/
    );
    expect(card('The worst fall').art).toBe('monthBars');
    const fallQuiz = card('Which fall is the worst?').quiz!;
    expect(fallQuiz.options[fallQuiz.correct]).toBe('From 10 down to 4, in the middle');
    expect(fallQuiz.options[fallQuiz.correct].length).toBeLessThan(
      Math.max(...fallQuiz.options.map((o) => o.length))
    );
    expect([8 - 3, 10 - 4]).toEqual([5, 6]);
    expect(fallQuiz.explain).toMatch(/fall of 5.*fall of 6, the larger one/);
    const order = l.cards.map((c) => c.title);
    expect(order.slice(order.indexOf('The worst fall'), order.indexOf('How you acted'))).toEqual([
      'The worst fall',
      'Which fall is the worst?',
      'Math: the worst fall, real',
    ]);
    // The scenes: 170 candles from 4 July and 184 from 20 June to 20 December, markers on the days the words name
    const six = card('Time is not the test').chart!;
    expect([six.symbol, six.category, six.end, six.bars]).toEqual([
      'BTCUSDT',
      'spot',
      '2026-12-20',
      170,
    ]);
    expect(daySeconds('2026-12-20') - daySeconds('2026-07-04')).toBe(169 * 86_400);
    expect(six.markers.map((m) => [m.date, m.text, m.position])).toEqual([
      ['2026-07-05', 'quiet: 2.25% a day', 'above'],
      ['2026-11-20', 'fast: 6.56% a day', 'below'],
    ]);
    expect(daySeconds('2026-08-18') - daySeconds('2026-07-05') + 86_400).toBe(45 * 86_400);
    expect(daySeconds('2026-12-20') - daySeconds('2026-11-20') + 86_400).toBe(31 * 86_400);
    expect(six.fallback).toBe('twoStretchBars');
    const worst = card('Math: the worst fall, real').chart!;
    expect([worst.symbol, worst.category, worst.end, worst.bars]).toEqual([
      'BTCUSDT',
      'spot',
      '2026-12-20',
      184,
    ]);
    expect(daySeconds('2026-12-20') - daySeconds('2026-06-20')).toBe(183 * 86_400);
    expect(worst.markers.map((m) => [m.date, m.text, m.position])).toEqual([
      ['2026-09-21', 'peak 86,616.30', 'above'],
      ['2026-12-05', 'low 43,081.30', 'below'],
    ]);
    expect(worst.fallback).toBe('halfFallBars');
    expect(card('Time is not the test').text).toMatch(
      /We know of no study or rule that sets one.*daily range averaged 2\.25% from 5 July to 18 August\. From 20 November to 20 December: 6\.56%\. One coin, measured by us/
    );
    expect(card('Time is not the test').text).not.toMatch(/no study exists|three months/);
    // The picture's numbers are the words' numbers
    expect(ART_LABELS.twoStretchBars).toMatch(
      /2\.25%.*5 July to 18 August.*plus 1\.7%.*6\.56%.*minus 21\.2%/
    );
    expect(ART_LABELS.halfFallBars).toMatch(
      /86,616\.30.*21 September.*43,081\.30.*5 December.*50\.3%.*46\.4%/
    );
    expect(ART_LABELS.winLossBlocks).toMatch(
      /nine wins of 32\.00.*288\.00.*15 losses of 10\.00.*150\.00.*138\.00/
    );
    expect(ART_LABELS.monthBars).toMatch(
      /Lena.*plus 6\.0.*minus 0\.5.*Zoe.*plus 6\.0.*minus 6\.0.*red/
    );
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-quiet-hours')).toMatch(/highest price minus its lowest/);
    expect(built('lesson-volatility-sizing')).toMatch(/Add up the last 14 daily ranges/);
    expect(built('lesson-volatility-sizing')).toMatch(/A farther stop, so a smaller size/);
    expect(built('lesson-order-plan')).toMatch(/Two wins and one loss \*\*break even\*\*/);
    expect(built('lesson-spread-risk')).toMatch(
      /Our app will not stop you: the brake is your rule/
    );
    expect(built('lesson-style-fit')).toMatch(
      /How big a swing you can (sit through|live with), and still follow your plan, is your/
    );
    expect(built('lesson-trade-plan')).toMatch(
      /A loss that followed the plan is a trade done right/
    );
    expect(built('lesson-why-journal')).toMatch(/newest 200 journal lines and 100 closed trades/);
    expect(built('lesson-what-to-write')).toMatch(
      /five of the five|each of the five a yes or a no/
    );
    expect(built('lesson-what-to-write')).toMatch(/Export My Data/);
    expect(built('lesson-your-numbers')).toMatch(
      /The Win Rate box (counts a close as a win|uses these: a close is a win)/
    );
    expect(built('lesson-your-numbers')).toMatch(/do not carry over one to one/);
    expect(built('lesson-pattern-or-luck')).toMatch(/a fair coin flip.*a model, not the market/);
    expect(built('lesson-pattern-or-luck')).toMatch(
      /fall from the highest account value so far to the next low/
    );
    expect(built('lesson-pattern-or-luck')).toMatch(/A short list can look like skill/);
    expect(built('lesson-steady-hands')).toMatch(/Staying steady/);
    expect(built('lesson-practice-vs-real')).toMatch(
      /the same number may weigh more with real money for some people/
    );
    expect(built('lesson-hype-trap')).toMatch(/hindsight/);
    expect(card('How you acted').text).toMatch(
      /\(Lesson 28\).*\(Lesson 80\).*trade done right \(Lesson 28\).*The app counts none of this for you.*\(Lesson 25\).*Lesson 90’s/
    );
    expect(card('If your account fell').text).toMatch(
      /From Lesson 27: your risk tolerance is how big a swing you can sit through and still follow your plan.*\(Lesson 91\).*No one can confirm your answer, this course included/
    );
    // The reconciliation edits (note 349): no help sentence here, "yes, not yet or never", no "one to one" in the close, the match recap is gone
    expect(JSON.stringify(l)).not.toMatch(
      /Tomas|Ivo|Kai|Eva|Leo|go, not yet|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|MiCA|IRS|therapy|Written \d|someone you trust|money-advice|helpline|broker|referral|recommend/
    );
    expect(l.cards.some((c) => c.quiz?.format === 'match')).toBe(false);
    expect(l.recap?.highlight?.text).not.toMatch(/one to one/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(card('Order: a readiness review').quiz!.steps).toEqual([
      'Write your tests and a trade count',
      'Count the closed trades in the period',
      'Test win rate, average win and loss, worst fall',
      'Write the decision: yes, not yet or never',
      'Write the next review date',
    ]);
    expect(card('Order: a readiness review').quiz!.explain).toMatch(
      /a kind of hindsight, Lesson 15.*date comes last because it follows the decision.*\(Lesson 79\).*\(Lesson 80\)/
    );
    // Terms: one new term, one analogy that says where it stops, no practice button (pending: `count-your-trades` does not exist)
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['readiness-check']);
    expect(l.cards.filter((c) => c.analogy)).toHaveLength(1);
    expect(card('Enough trades').analogy!.text).toMatch(
      /^Think of it as .* Unlike a pilot’s, nobody checks yours but you/
    );
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Pictures say what the words say
    expect(card('Same total, two shapes').art).toBe('monthBars');
    expect(card('What you will learn').art).toBe('peekReadyCheck');
    expect(card('Enough trades').art).toBe('sampleDots');
    expect(card('Math: under half wins, still pays').art).toBe('winLossBlocks');
    // Right answers: second, third, a pick, an order, second; never the longest option
    const quiet = card('What does a quiet log show?').quiz!;
    const six8 = card('What can six of eight say?').quiz!;
    expect([quiet.correct, six8.correct, l.moment.correct]).toEqual([1, 2, 1]);
    for (const x of [quiet, six8, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    const pick = card('Pick three: signs of a fair check').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Most Journal lines show the plan kept',
      'The log includes a bad stretch',
      'The loss she accepts was written before each trade',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'choice',
      'choice',
      'pick',
      'order',
    ]);
    expect(l.moment.options).toHaveLength(3);
    expect(l.moment.context).toMatch(
      /18 paper trades in two quiet weeks, up 9\.3% in all \(made up\)/
    );
    // 17 screens: 14 cards, Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(14);
    expect(lessonScreens(l)).toHaveLength(17);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    // The close: the lesson that follows is not built yet, so it is named in words, not by id; the journal task counts from the right tabs
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 93, “Money rules, written first”/);
    expect(l.notePrompt).toMatch(
      /how many closed trades you have, and how many you will wait for before you decide\. For Perpetual, Closed P&L lists your closed trades; for Spot, see Order History\./
    );
    expect(l.next).toBeUndefined();
    expect(l.canDo).toHaveLength(3);
    expect(l.recap?.title).toBe('A fair check of your practice log');
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-ready-check']).toBe(101);
  });

  it('should keep Lesson 93’s sums, callbacks, quizzes and reconciliation edits true (2026-12-22)', () => {
    const l = getLesson('lesson-money-rules');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The sums, with exact decimals scaled to cents (all made up)
    const two = card('Math: one rule, two sizes').math!;
    expect(two.steps.map((x) => x.sum)).toEqual([
      '10,000.00 × 0.01 = 100.00',
      '100.00 ÷ 0.04 = 2,500.00',
      '750.00 × 0.01 = 7.50',
      '7.50 ÷ 0.04 = 187.50',
    ]);
    expect([10000 * 0.01, 100 / 0.04, 750 * 0.01, 7.5 / 0.04]).toEqual([100, 2500, 7.5, 187.5]);
    expect(Math.round(2500 / 187.5)).toBe(13);
    expect(two.answer).toMatch(/187\.50 instead of 2,500\.00, about 13 times smaller/);
    // The same loss at the stop in both accounts (the fee share left the card: review 357 finding 16)
    expect([187.5 * 0.04, 2500 * 0.04]).toEqual([7.5, 100]);
    const flat = card('Math: a flat cost hurts small').math!;
    expect(flat.steps.map((x) => x.sum)).toEqual([
      '1.00 ÷ 100.00 = 0.01',
      '0.01 × 100 = 1%',
      '1.00 ÷ 2,000.00 = 0.0005',
      '0.0005 × 100 = 0.05%',
    ]);
    expect([1 / 100, (1 / 100) * 100, 1 / 2000, (1 / 2000) * 100, 1 / 100 / (1 / 2000)]).toEqual([
      0.01, 1, 0.0005, 0.05, 20,
    ]);
    expect(flat.answer).toMatch(
      /1% of the small amount and 0\.05% of the large one: 20 times.*0\.1% trade fee of Lesson 26, takes the same share at any size/
    );
    const out = card('Money out, decided early').math!;
    expect(out.steps.map((x) => x.sum)).toEqual([
      '120.00 × 0.25 = 30.00',
      '120.00 − 30.00 = 90.00',
    ]);
    expect([120 * 0.25, 120 - 30]).toEqual([30, 90]);
    // The share is only in the math: the learner text names no recommended share
    expect(card('Money out, decided early').text).not.toMatch(/take out a quarter|take out a/i);
    expect(card('Money out, decided early').text).toMatch(
      /no longer at risk in the account\..*may be taxed \(Lesson 10\).*no withdrawals: practice money cannot leave it/
    );
    // Quiz 7: 1.00 on 50.00 is 2%, on 500.00 is 0.2%
    expect([(1 / 50) * 100, (1 / 500) * 100]).toEqual([2, 0.2]);
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-position-size')).toMatch(/loss you accept divided by the stop distance/);
    expect(built('lesson-style-fit')).toMatch(/The dollars change, the percent does not/);
    expect(built('lesson-style-fit')).toMatch(/The goal does not set your risk/);
    expect(built('lesson-spread-risk')).toMatch(/2% a day and 4% a week/);
    expect(built('lesson-total-exposure')).toMatch(/A ceiling for the account/);
    expect(built('lesson-trade-plan')).toMatch(/Is my size from the loss I accept/);
    expect(built('lesson-wallets')).toMatch(/only what you can afford to lose/);
    expect(built('lesson-fees')).toMatch(/whatever the amount/);
    expect(built('lesson-first-buy')).toMatch(/Selling or swapping may be taxed/);
    expect(built('lesson-pattern-or-luck')).toMatch(/The monthly count/);
    expect(built('lesson-after-a-loss')).toMatch(/bet bigger/i);
    expect(built('lesson-too-sure-too-busy')).toMatch(/A win feels like skill/);
    expect(built('lesson-steady-hands')).toMatch(
      /talk to someone you trust or a local money-advice service/
    );
    expect(card('Review dates, written first').text).toMatch(
      /as in Lesson 82’s monthly count.*if-then line \(Lesson 90\).*Lesson 25’s day and week limits/
    );
    expect(card('Growing the size').text).toMatch(
      /A win or a loss on its own never moves it: only a written review does.*Lesson 88 showed a win can feel like skill.*Lesson 87 showed a loss can push size up/
    );
    expect(card('Money you can afford to lose').text).toMatch(
      /^From Lesson 7 and Lesson 29: .*You can lose it all\..*talk to someone you trust or a local money-advice service\.$/
    );
    // The reconciliation edits (note 349): size step, no regulator line, no real-account words, one country line, no "one to one"
    const all = JSON.stringify(l);
    expect(all).not.toMatch(
      /scale rule|scale-rule|regulator|ESMA|FCA|MiCA|IRS|Written \d|live account|live risk|one to one|Tomas|Ivo|Kai|Eva|Leo|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|broker|referral|recommend|first Sunday/
    );
    expect(l.recap?.highlight?.text).toMatch(
      /never asks you to fund an account or trade real money.*country’s rules.*Next up: Lesson 94, “Check the place before the trade”/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Terms: two new ones, one a card; the analogy says where it stops
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['risk-capital', 'size-step']);
    expect(card('Money you can afford to lose').analogy!.text).toMatch(
      /^Think of it as .* Unlike an envelope’s cash/
    );
    // Pictures
    expect(card('The same rule, a smaller account').art).toBe('twoSizes');
    expect(card('What you will learn').art).toBe('peekMoneyRules');
    expect(card('Math: one rule, two sizes').art).toBe('sizeFromRisk');
    expect(card('Math: a flat cost hurts small').art).toBe('flatCostBars');
    expect(ART_LABELS.twoSizes).toMatch(/100\.00.*10,000\.00.*7\.50.*750\.00.*13 times shorter/);
    expect(ART_LABELS.flatCostBars).toMatch(/1\.00.*1%.*100\.00.*0\.05%.*2,000\.00.*20 times/);
    expect(ART_LABELS.moneyOut).toMatch(/120\.00.*30\.00.*90\.00/);
    // Right answers: second, third, a pick, a match, an order, the first; never the longest option
    const risk = card('Which is risk capital?').quiz!;
    const share7 = card('Which share is bigger?').quiz!;
    expect([risk.correct, share7.correct, l.moment.correct]).toEqual([1, 2, 0]);
    for (const x of [risk, share7, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'choice',
      'pick',
      'match',
      'order',
    ]);
    const pick = card('Pick three: what a written rule holds').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'The most I risk on one trade',
      'The date of my next review',
      'The size step: when size may grow',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Match: rule and reason').quiz!.pairs).toHaveLength(4);
    expect(card('Order: a first day').quiz!.steps).toEqual([
      'Read your rules: your risk ceiling and today’s limits',
      'Pick the stop, then size from the loss you accept',
      'Put both in the trade plan and run the checklist',
      'Place the order with its stop',
      'Write one journal line',
    ]);
    expect(l.moment.options).toHaveLength(4);
    expect(l.moment.context).toMatch(/one step up after two reviews in which I kept the plan/);
    // 16 screens: 13 cards, Your call, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(13);
    expect(lessonScreens(l)).toHaveLength(16);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    expect(l.notePrompt).toMatch(/Journal tab.*rules, each with its reason.*money-out share/);
    expect(l.next).toBeUndefined();
    expect(l.canDo).toHaveLength(3);
    expect(l.recap?.title).toBe('Money rules, written first');
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-money-rules']).toBe(61);
  });

  it('should keep Lesson 94’s sums, callbacks, quizzes and reconciliation edits true (2026-12-22)', () => {
    const l = getLesson('lesson-platform-check');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The sums: a made-up 10.00 buy and sell at 0.1% each way (Lesson 26), 0.2% in all
    const math = card('Math: what a micro-test costs').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '10.00 × 0.001 = 0.01',
      '10.00 × 0.001 = 0.01',
      '0.01 + 0.01 = 0.02',
      '0.02 ÷ 10.00 = 0.002',
    ]);
    expect([+(10 * 0.001).toFixed(2), +(0.01 + 0.01).toFixed(2), +(0.02 / 10).toFixed(3)]).toEqual([
      0.01, 0.02, 0.002,
    ]);
    expect(math.answer).toMatch(
      /About 0\.2% of the amount.*0\.1% each way.*An example, not advice/
    );
    expect(built('lesson-trading-speeds')).toMatch(/0\.1%/);
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-first-buy')).toMatch(/Is it licensed or registered where you live\?/);
    expect(built('lesson-first-buy')).toMatch(/Turn on two-step login/);
    expect(built('lesson-first-buy')).toMatch(/check the address, network and fee/);
    expect(built('lesson-first-buy')).toMatch(/Selling or swapping may be taxed/);
    expect(built('lesson-first-buy')).toMatch(/Hurry stops you from checking/);
    expect(built('lesson-hype-trap')).toMatch(/a countdown, as in Lesson 10’s hurry trick/);
    expect(built('lesson-02')).toMatch(
      /FTX, then one of the biggest exchanges, ran into trouble and stopped paying people out/
    );
    expect(built('lesson-orders')).toMatch(/Cancel one you no longer want: it costs nothing/);
    expect(built('lesson-slippage')).toMatch(/The price you saw, the price you got/);
    expect(built('lesson-stop-orders')).toMatch(/A stop is not a promise/);
    expect(built('lesson-what-to-write')).toMatch(/Export My Data/);
    expect(card('Checks that need no money').text).toMatch(
      /^From Lesson 10, before you sign up.*FTX stopped paying people out in November 2022 \(Lesson 3\).*the rulebook is called MiCA.*Check your own country’s rules\. General information, not legal advice\.$/
    );
    // The account lock on one card, links and withdrawals on the next, each with a picture, before the match
    expect(card('Lock the account').text).toMatch(
      /^From Lesson 10: .*recovery codes.*These are not a wallet’s recovery phrase\. Our app has no two-step login\.$/
    );
    expect(card('Links and withdrawals').text).toMatch(
      /your own bookmark, not from a link in a message\..*check the address and network \(Lesson 10\), then send a small test\.$/
    );
    expect([card('Lock the account').art, card('Links and withdrawals').art]).toEqual([
      'lockCodes',
      'hurryTrap',
    ]);
    const titles = l.cards.map((c) => c.title);
    expect(titles.indexOf('Links and withdrawals')).toBe(titles.indexOf('Lock the account') + 1);
    expect(titles.indexOf('Match: the threat and the guard')).toBe(
      titles.indexOf('Links and withdrawals') + 1
    );
    expect(card('When you cannot get in').text).toMatch(
      /FTX stopped paying people out \(Lesson 3\).*Close sits at the end of each position row\. There are no price alerts\.$/
    );
    expect(card('Keep records').text).toMatch(
      /^From Lesson 10, selling or swapping may be taxed\..*Export My Data \(Lesson 80\): copy it before Reset account, which wipes your history\..*e-mail you when a waiting order fills while you are away.*Tax rules differ by country and change.*Not tax advice\.$/
    );
    expect(card('You may never trade for real').text).toMatch(
      /never asks you to trade real money.*Lesson 95 puts your plan on one page/
    );
    // The reconciliation edits (note 349): the order is only an idea, no "one to one", no repeated fee sentence, one export clause
    const all = JSON.stringify(l);
    expect(all).not.toMatch(
      /one to one|fills, fees, slippage|Written \d|live account|Tomas|Ivo|Kai|Eva|Leo|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|broker|referral|recommend|profile, practice history|balance log/
    );
    expect(card('A tiny first order').text).toMatch(
      /This course does not ask you to place one\. A testnet, a practice copy with fake money/
    );
    expect(card('Order: a first check').quiz!.steps![1]).toBe(
      'Place a very small order (on a testnet)'
    );
    expect(card('Order: a first check').quiz!.question).toMatch(
      /^On a testnet or a practice account/
    );
    expect(l.recap?.points[2].text).toMatch(/This course does not ask for one/);
    expect(l.recap?.highlight?.text).toMatch(
      /name what a tiny test order shows.*Next up: the checkpoint, “Checkpoint: before real money”\.$/
    );
    expect(l.canDo[1].text).toMatch(/this course does not ask for one/);
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Terms: two new ones, one a card each; the analogy says where it stops
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['two-step-login', 'micro-test']);
    expect(card('A tiny first order').analogy!.text).toMatch(/^Think of it as .* One difference/);
    // Pictures: none reused for a number it does not hold
    expect(card('The code went to the old phone').art).toBe('loginLocked');
    expect(card('What you will learn').art).toBe('peekPlatformCheck');
    expect(card('Math: what a micro-test costs').art).toBe('testFeeBars');
    expect(l.moment.art).toBe('hurryTrap');
    expect(ART_LABELS.testFeeBars).toMatch(/0\.01.*0\.01.*0\.02.*0\.2% of 10\.00/);
    // Right answers: second, a match, an order, third, a pick, the first; never the longest option
    const free = card('Which check costs nothing?').quiz!;
    const stop = card('What does a stop test show?').quiz!;
    expect([free.correct, stop.correct, l.moment.correct]).toEqual([1, 2, 0]);
    for (const x of [free, stop, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'order',
      'choice',
      'pick',
    ]);
    const pairs = card('Match: the threat and the guard').quiz!.pairs!;
    expect(pairs).toHaveLength(4);
    expect(new Set(pairs.map((p) => p.meaning)).size).toBe(4);
    const pick = card('Pick three: checks before real orders').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'Two-step login is on',
      'I have checked the licence and the fee table',
      'I have a way in if my phone is lost',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(card('Order: a first check').quiz!.steps).toHaveLength(5);
    expect(l.moment.options).toHaveLength(3);
    expect(l.moment.context).toMatch(/offer ends in 10 minutes/);
    // 18 screens: 15 cards, Your call after the pick, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(15);
    expect(l.momentAfter).toBe(13);
    expect(l.cards[l.momentAfter!].title).toBe('Pick three: checks before real orders');
    expect(lessonScreens(l)).toHaveLength(18);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    expect(l.notePrompt).toMatch(/Journal tab.*three checks before any real order/);
    expect(l.next).toBeUndefined();
    expect(l.canDo).toHaveLength(3);
    expect(l.recap?.title).toBe('Check the place before the trade');
    expect(l.stepBase).toBe(100);
    expect(LESSON_FIRST_STEPS['lesson-platform-check']).toBe(101);
  });

  it('should keep Lesson 95’s sums, callbacks, quizzes and reconciliation edits true (2026-12-23)', () => {
    const l = getLesson('lesson-plan-page');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The sums: Zoe's size line on a made-up 3,000.00 account (risk 1%, buy 12.00, stop 11.00)
    const math = card('Math: fill the size line').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '3,000.00 × 0.01 = 30.00',
      '12.00 − 11.00 = 1.00',
      '30.00 ÷ 1.00 = 30',
      '30 × 12.00 = 360.00',
      '360.00 ÷ 3,000.00 = 0.12',
      '3,000.00 × 0.05 = 150.00',
    ]);
    for (const step of math.steps) {
      expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    const risk = 3000 * 0.01;
    expect([risk, 12 - 11, risk / (12 - 11), 30 * 12, (30 * 12) / 3000, 3000 * 0.05]).toEqual([
      30, 1, 30, 360, 0.12, 150,
    ]);
    expect(math.answer).toMatch(/Line 6 gives 30 coins.*12% of the account.*about 1%.*before fees/);
    // The fourth trade: 50 + 40 + 30 = 120 of 150, 30 left; a fourth at 60 would make 180, which is 6%
    expect([50 + 40 + 30, 150 - (50 + 40 + 30), 50 + 40 + 30 + 60, (180 / 3000) * 100]).toEqual([
      120, 30, 180, 6,
    ]);
    expect(card('The fourth trade').quiz!.explain).toMatch(
      /120\.00 of the 150\.00 ceiling.*30\.00 is left.*180\.00, which is 6%/
    );
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-rule-sheet')).toMatch(
      /trigger \(Lesson 61\), stop \(Lesson 65\), exit \(Lesson 66\), size \(Lesson 17\) and what you skip.*Lesson 95 grows this sheet into a page for all your trades/
    );
    expect(built('lesson-rule-sheet')).toMatch(/note (takes|holds) up to 500 characters/);
    expect(built('lesson-what-to-write')).toMatch(/Export My Data/);
    expect(built('lesson-why-journal')).toMatch(/newest 200/);
    expect(built('lesson-total-exposure')).toMatch(/Zoe picks 5%/);
    expect(built('lesson-spread-risk')).toMatch(
      /day (and for the |or )week.*2% a day and 4% a week.*the brake is your rule/
    );
    expect(built('lesson-trade-plan')).toMatch(/One “no” means wait/);
    expect(built('lesson-style-fit')).toMatch(/Which speed fits your life/);
    expect(built('lesson-price-volume')).toMatch(/One kind of line is one opinion/);
    expect(built('lesson-confluence')).toMatch(
      /more than one voice said twice.*(A stack is a clue, not a promise|a stack is a filter, not a forecast)/
    );
    expect(built('lesson-read-setup')).toMatch(/Read a chart in one fixed order.*the bigger clock/);
    expect(built('lesson-exit-plan')).toMatch(/Four ways out/);
    expect(built('lesson-money-rules')).toMatch(/only a written review does/);
    // The text says what the built lessons and the app say
    expect(card('Lines 3 to 5: read, in and out').text).toMatch(
      /^Line 3, how you read: one fixed order, the bigger clock first \(Lesson 71\)\./
    );
    expect(card('Keep the clue list short').text).toMatch(
      /Lesson 51: one kind of chart line is one opinion.*Lesson 70: clues of different kinds.*no promise/
    );
    expect(card('Lines 6 and 7: size, limits and standing aside').text).toMatch(
      /day and week limits \(Lesson 25\).*Numbers like 1% or 5% are examples, not advice\. The app will not stop you; the brake is your rule\.$/
    );
    expect(card('Line 8: record and review').text).toMatch(
      /newest 200 lines \(Lesson 79\).*Export My Data \(Lesson 80\) and keep the file private\.$/
    );
    expect(card('Write your page').text).toMatch(
      /500 characters \(Lesson 83\).*RSI, Bollinger Bands or ATR/
    );
    // The reconciliation edits (note 349): one clause for the export, no repeated paper-is-not-real line, no new names
    const all = JSON.stringify(l);
    expect(all).not.toMatch(
      /one to one|fills, fees, slippage|Written \d|live account|real money|Tomas|Ivo|Kai|Eva|Leo|Lena|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|broker|referral|recommend|Lesson 64|Lesson 57|practice tour|write-plan-page/
    );
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried')).toHaveLength(0);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Terms: two, on one card; one analogy that says where it stops, told by Berwyn
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['trade-plan', 'plan-page']);
    expect(card('One page for every trade').analogy).toMatchObject({ who: 'tock' });
    expect(card('One page for every trade').analogy!.text).toMatch(
      /^Think of it as .* Unlike a recipe.*not the same result/
    );
    // Pictures: new ones where a reused one would carry other numbers; the peek goes to Berwyn (Lesson 94's is Pulin's)
    expect(card('What you will learn').art).toBe('peekPlanPage');
    expect(card('What you will learn').presenter).toMatchObject({ who: 'tock', pose: 'point' });
    expect(card('Eight notes, no page').art).toBe('scatteredNotes');
    expect(card('One page for every trade').art).toBe('planPage');
    expect(card('Zoe’s page').art).toBe('zoePage');
    expect(ART_LABELS.planPage).toMatch(
      /eight numbered ruled lines.*clock.*coins.*read.*in.*out.*size.*skip.*record/
    );
    expect(ART_LABELS.zoePage).toMatch(/risk 1% with a ceiling of 5% and a day stop of 2%/);
    // Right answers: the pick; second, third, a match, second; never the longest option
    const entry = card('Which entry line can I follow?').quiz!;
    const fourth = card('The fourth trade').quiz!;
    expect([entry.correct, fourth.correct, l.moment.correct]).toEqual([1, 2, 1]);
    for (const x of [entry, fourth, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'pick',
      'choice',
      'choice',
      'match',
    ]);
    const pick = card('Pick three: what a page holds').quiz!;
    expect(pick.tiles!.filter((t) => t.right)).toHaveLength(3);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    const pairs = card('Match: a line and its question').quiz!.pairs!;
    expect(pairs).toHaveLength(4);
    expect(new Set(pairs.map((p) => p.meaning)).size).toBe(4);
    expect(l.moment.options).toHaveLength(4);
    // 18 screens: 15 cards, Your call after the match, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(15);
    expect(l.momentAfter).toBe(13);
    expect(lessonScreens(l)).toHaveLength(18);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    for (const line of card('What you will learn').preview!) {
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(16);
    }
    for (const point of l.recap!.points) {
      expect(point.text.split(/\s+/).length, point.text).toBeLessThanOrEqual(16);
    }
    expect(l.notePrompt).toMatch(/Which of the eight lines could I not fill yet/);
    expect(l.canDo).toHaveLength(5);
    expect(l.recap?.title).toBe('One page, eight lines');
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 96, “Rules for a bad day”\.$/);
    expect(l.stage).toBe('Your plan, start to finish');
    expect(l.next).toBeUndefined();
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-plan-page']).toBe(61);
  });

  it('should keep Lesson 96’s sums, callbacks, quizzes and reconciliation edits true (2026-12-23)', () => {
    const l = getLesson('lesson-bad-day');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The sums: Zoe's real-price buy on a made-up 10,000.00 account, 1% risk, 22 November close, stop 55,000.00
    const math = card('Math: size from a far stop').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '10,000.00 × 0.01 = 100.00',
      '61,273.70 − 55,000.00 = 6,273.70',
      '100.00 ÷ 6,273.70 ≈ 0.01594 BTC',
      '0.01594 × 61,273.70 ≈ 976.70',
      '976.70 ÷ 10,000.00 ≈ 0.098',
    ]);
    for (const step of math.steps) {
      expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    const risk = 10000 * 0.01;
    const dist = 61273.7 - 55000;
    const size = risk / dist;
    expect(Math.round(dist * 100) / 100).toBe(6273.7);
    expect(size.toFixed(5)).toBe('0.01594');
    expect((0.01594 * 61273.7).toFixed(2)).toBe('976.70');
    expect((976.7 / 10000).toFixed(3)).toBe('0.098');
    expect(((55000 - 50848) / 55000).toFixed(3)).toBe('0.075');
    expect(55000 - 50848).toBe(4152);
    // The worst case on card 5: a sale at the day's low, and the fees at 0.1% each way
    const worst = (61273.7 - 50848) * 0.01594;
    expect([worst.toFixed(2), (worst / 100).toFixed(2)]).toEqual(['166.19', '1.66']);
    expect((976.7 * 0.001 + 0.01594 * 55000 * 0.001).toFixed(2)).toBe('1.85');
    expect(card('What did the size do?').quiz!.explain).toMatch(
      /166\.19 before fees, near 1\.7 times that.*about 1\.79/
    );
    // The real scenes: spot Bitcoin, the stop line, the buy; the fired scene ends on 3 December, never later
    const hook = card('The stop day').chart!;
    const fired = card('What the stop did on 3 December').chart!;
    expect([hook.category, hook.end, hook.freezeAt, hook.planLine?.price]).toEqual([
      'spot',
      '2026-12-02',
      undefined,
      55000,
    ]);
    expect([fired.category, fired.end, fired.planLine?.price]).toEqual([
      'spot',
      '2026-12-03',
      55000,
    ]);
    expect(fired.markers.map((m) => [m.date, m.text])).toEqual([
      ['2026-11-22', 'Bought 61,273.70'],
      ['2026-12-03', 'Low 50,848.00'],
    ]);
    expect(card('Math: size from a far stop').chart).toBe(fired);
    expect([hook.fallback, fired.fallback]).toEqual(['stopTrigger', 'stopTrigger']);
    expect(card('The stop day').text).toMatch(
      /61,273\.70, about the close of 22 November 2026\..*21 November \(Lessons 30 and 34\)\..*55,000\.00/
    );
    expect(card('What the stop did on 3 December').text).toMatch(
      /50,848\.00 and closed at 52,851\.10.*4,152\.00 under her stop of 55,000\.00/
    );
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-read-candle')).toMatch(/21 November 2026/);
    expect(built('lesson-hammer-star')).toMatch(/wait for a close above its high/);
    expect(built('lesson-stop-orders')).toMatch(/stop/);
    expect(built('lesson-after-a-loss')).toMatch(/After a loss/);
    expect(built('lesson-steady-hands')).toMatch(/if-then rule.*A result is not your worth/);
    expect(built('lesson-pattern-or-luck')).toMatch(/then count again/);
    expect(built('lesson-forward-test')).toMatch(/stays frozen for a batch/);
    expect(built('lesson-money-rules')).toMatch(/only a written review does/);
    expect(built('lesson-rule-sheet')).toMatch(/note (takes|holds) up to 500 characters/);
    expect(built('lesson-plan-page')).toMatch(
      /1 Daily candles, 20 minutes nightly.*5 Stop under the zone\. Sell at twice the risk \(2 to 1\), or on a close back inside the zone\..*6 Risk 1% a trade, 5% in all, day limit 2%/
    );
    expect(built('lesson-spread-risk')).toMatch(/the brake is your rule/);
    // The reconciliation edits (note 349): no "when the page may change" card, the last pair is line 5, one dated line at a time
    expect(l.cards.some((c) => c.title === 'When the page may change')).toBe(false);
    const pairs = card('Match: a hard day and its line').quiz!.pairs!;
    expect(pairs.map((p) => p.meaning)[3]).toBe('Sell as line 5 says: at 2 to 1');
    expect(card('Write two missing lines').text).toMatch(/500 characters \(Lesson 83\)/);
    expect(l.moment.explain).toMatch(/one dated line at a time \(Lessons 86 and 93\)/);
    const all = JSON.stringify(l);
    expect(all).not.toMatch(
      /one to one|fills, fees, slippage|Written \d|live account|real money|Tomas|Ivo|Kai|Eva|Leo|Lena|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|broker|referral|recommend|Lesson 57|Lesson 63|Lesson 67|practice tour|plan-silent-day|hammer|\bnight\b/
    );
    // Worried only on the stop that fires; no practice, no tour
    expect(l.cards.filter((c) => c.presenter?.mood === 'worried').map((c) => c.title)).toEqual([
      'What the stop did on 3 December',
    ]);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Terms: one, the stop order; no new concept; the peek goes to Pulin (Lesson 95's is Berwyn's)
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['stop-order']);
    expect(card('What you will learn').art).toBe('peekBadDay');
    expect(card('What you will learn').presenter).toMatchObject({ who: 'tick', pose: 'point' });
    expect(card('Four hard days').art).toBe('fourHardDays');
    expect(card('Zoe’s page, tested').art).toBe('zoePage');
    // Right answers: third, a match, a pick, an order, second; never the longest option
    const size_ = card('What did the size do?').quiz!;
    expect([size_.correct, l.moment.correct]).toEqual([2, 1]);
    for (const x of [size_, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'pick',
      'order',
    ]);
    const pick = card('Pick three: where is the page silent?').quiz!;
    expect(pick.tiles!.filter((t) => t.right).map((t) => t.label)).toEqual([
      'A week of small losses, none above 2% in a day',
      'She is away for six days with a trade open',
      'She wants to move her stop lower to give the trade room',
    ]);
    expect(new Set(pick.tiles!.map((t) => t.icon)).size).toBe(6);
    expect(pairs).toHaveLength(4);
    expect(new Set(pairs.map((p) => p.meaning)).size).toBe(4);
    expect(card('Order: the pressure test').quiz!.steps).toHaveLength(5);
    expect(l.moment.options).toHaveLength(4);
    // 16 screens: 13 cards, Your call after the order, the summary, the close; runs of at most three without an answer
    expect(l.cards).toHaveLength(13);
    expect(l.momentAfter).toBe(11);
    expect(lessonScreens(l)).toHaveLength(16);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    for (const line of card('What you will learn').preview!) {
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(16);
    }
    for (const point of l.recap!.points) {
      expect(point.text.split(/\s+/).length, point.text).toBeLessThanOrEqual(16);
    }
    expect(l.canDo).toHaveLength(3);
    expect(l.recap?.title).toBe('Rules for a bad day');
    expect(l.recap?.highlight?.text).toMatch(/Next up: Lesson 97, “Your first run of trades”\.$/);
    expect(l.stage).toBe('Your plan, start to finish');
    expect(l.next).toBeUndefined();
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-bad-day']).toBe(61);
  });

  it('should keep Lesson 97’s sums, counts, callbacks, quizzes and reconciliation edits true (2026-12-23)', () => {
    const l = getLesson('lesson-first-run');
    const card = (title: string) => l.cards.find((c) => c.title === title)!;
    const built = (id: Parameters<typeof getLesson>[0]) => JSON.stringify(getLesson(id));
    // The math card: 25 closes of five boxes, 113 ticked
    const math = card('Math: a batch’s score').math!;
    expect(math.steps.map((x) => x.sum)).toEqual([
      '25 × 5 = 125',
      '125 − 113 = 12',
      '113 ÷ 125 = 0.904',
      '0.904 × 100 = 90.4%',
    ]);
    for (const step of math.steps) {
      expect(step.label.length, step.label).toBeLessThanOrEqual(24);
      expect(step.sum, step.sum).toMatch(/^[^=≈]+ [−+×÷] [^=≈]+ [=≈] [^=≈]+$/);
    }
    expect([25 * 5, 125 - 113, (113 / 125).toFixed(3), ((113 / 125) * 100).toFixed(1)]).toEqual([
      125,
      12,
      '0.904',
      '90.4',
    ]);
    // Your call: 104 of 125 ticked, 21 missed, 13 of them the size box
    expect([125 - 104, (104 / 125).toFixed(3), Math.round((104 / 125) * 100)]).toEqual([
      21,
      '0.832',
      83,
    ]);
    expect(l.moment.context).toMatch(/83%: 21 of her 125 boxes are missed, and 13 of those 21/);
    // Five 1% stops on a made-up 10,000.00
    expect([(10000 * 0.99 ** 5).toFixed(2), ((1 - 0.99 ** 5) * 100).toFixed(1)]).toEqual([
      '9509.90',
      '4.9',
    ]);
    expect(l.cards.find((c) => c.title === 'After five stops')!.quiz!.explain).toMatch(
      /about 31 of 100 batches of 25 at a 50% win rate.*9,509\.90, down 4\.9%/
    );
    // The exact chance of five or more losses in a row somewhere in 25 independent trades
    const chance = (p: number) => {
      // state: the current run of losses (0 to 4); absorbed at 5
      let state = [1, 0, 0, 0, 0];
      let hit = 0;
      for (let t = 0; t < 25; t++) {
        const next = [0, 0, 0, 0, 0];
        for (let k = 0; k < 5; k++) {
          next[0] += state[k] * p;
          if (k + 1 === 5) hit += state[k] * (1 - p);
          else next[k + 1] += state[k] * (1 - p);
        }
        state = next;
      }
      return (hit * 100).toFixed(1);
    };
    expect([chance(0.6), chance(0.5), chance(0.4)]).toEqual(['12.8', '31.2', '56.9']);
    expect(card('What 25 can and cannot show').text).toMatch(
      /Say you win half your trades, and one does not change the next\. About 3 in 10 batches of 25 have five losses in a row\. With 4 wins in 10, more than half do\..*A simple model\./
    );
    // The rounded words are honest, and the exact shares are on the picture of the same card
    expect([Math.round(Number(chance(0.5)) / 10), Number(chance(0.4)) > 50]).toEqual([3, true]);
    expect(ART_LABELS.lossRun).toMatch(/60% wins, 12\.8%; 50%, 31\.2%; 40%, 56\.9%/);
    // Our counts: the first 100 of Lesson 62’s 124 breaks, four batches of 25 (a script over Bybit spot daily candles)
    const batches = [
      [9, 14, 2],
      [11, 11, 3],
      [13, 7, 5],
      [9, 7, 9],
    ];
    for (const b of batches) expect(b[0] + b[1] + b[2]).toBe(25);
    expect([0, 1, 2].map((i) => batches.reduce((a, b) => a + b[i], 0))).toEqual([42, 39, 19]);
    expect(card('The same rule, four batches of 25').text).toMatch(
      /four batches of 25 trades\. The target was hit 9 to 13 times a batch, the stop 7 to 14\. Some trades hit neither\. The rule never changed; only the dates did\..*Our own test on three coins, before fees, not a rule to copy\./
    );
    expect(built('lesson-entry-styles')).toMatch(/167 pushes above a 20-day high on three coins/);
    expect(built('lesson-early-or-proof')).toMatch(
      /50 of the 124 that did still hit the waiting buyer’s stop/
    );
    expect(built('lesson-backtest')).toMatch(/195/);
    // Callbacks said as the built lessons say them (not as the draft did)
    expect(built('lesson-forward-test')).toMatch(
      /stays frozen for a batch.*A batch is a first look, not proof/
    );
    expect(built('lesson-forward-test')).toMatch(/Your doing: a rule you broke/);
    expect(built('lesson-what-to-write')).toMatch(
      /A \[\[plan check\|plan-check\]\] adds target and exit/
    );
    expect(built('lesson-what-to-write')).toMatch(
      /Export My Data downloads one (JSON file|file \(JSON)/
    );
    expect(built('lesson-pattern-or-luck')).toMatch(/Change one thing, then count again/);
    expect(built('lesson-pattern-or-luck')).toMatch(
      /Five tails in a row show up about 8 times in 10/
    );
    expect(built('lesson-spread-risk')).toMatch(/2% a day and 4% a week/);
    expect(built('lesson-money-rules')).toMatch(/only a written review does/);
    expect(built('lesson-practice-vs-real')).toMatch(/What practice leaves out/);
    expect(built('lesson-ready-check')).toMatch(/not yet is a fine answer/);
    expect(built('lesson-trade-plan')).toMatch(
      /Once a week, read your last journal lines in one go/
    );
    // The reconciliation edits (note 349): counting wording, Export My Data, the dated card without the fee sentence, "batch"
    expect(card('How you count').text).toMatch(
      /closed trades in your Journal.*newest 100 closed trades and 200 journal lines \(Lesson 79\).*Export My Data \(Lesson 80\)/
    );
    expect(card('Paper is not the real thing').text).toMatch(/Written 23 December 2026\.$/);
    expect(card('Paper is not the real thing').text).not.toMatch(/fees|slippage/);
    const all = JSON.stringify(l);
    expect(all).not.toMatch(
      /execution gap|run of 25|Tomas|Ivo|Kai|Eva|Leo|Lena|guaranteed|chapter \d|(?<![\d.])[0-9]{3}%|tilt|poker|benchmark|DSM|broker|referral|recommend|sliding|window|practice tour|start-batch|real money/
    );
    // Cast: Zoe and the two guides only. Worried mood never (no scam, no live stop); no practice, no tour
    expect(l.cards.some((c) => c.presenter?.mood === 'worried')).toBe(false);
    expect(l.cards.some((c) => c.practice)).toBe(false);
    expect([l.tour, l.tryWidget, l.tryIntro]).toEqual([undefined, undefined, undefined]);
    // Terms: forward test (owned by Lesson 86) and the new follow score; the plan check is named, not linked
    expect(l.cards.flatMap((c) => cardTermIds(c))).toEqual(['forward-test', 'follow-score']);
    // Pictures: the peek goes to Berwyn (Lesson 96’s is Pulin’s), reused ones keep their cards
    expect(card('What you will learn').art).toBe('peekFirstRun');
    expect(card('What you will learn').presenter).toMatchObject({ who: 'tock', pose: 'point' });
    expect(card('Five stops in a row').art).toBe('runStrip');
    expect([
      card('How you count').art,
      card('Score how well you followed').art,
      card('Reading the batch').art,
    ]).toEqual(['journalTab', 'twoReceipts', 'journalPattern']);
    // Right answers: third, a match, first, an order, second; never the longest option
    const q5 = card('What is the batch testing?').quiz!;
    const q11 = card('After five stops').quiz!;
    expect([q5.correct, q11.correct, l.moment.correct]).toEqual([2, 0, 1]);
    for (const x of [q5, q11, l.moment]) {
      expect(x.options[x.correct].length, x.question).toBeLessThan(
        Math.max(...x.options.map((o) => o.length))
      );
    }
    expect(l.cards.filter((c) => c.quiz).map((c) => c.quiz!.format ?? 'choice')).toEqual([
      'choice',
      'match',
      'choice',
      'order',
    ]);
    // The match: each close scores uniquely, 5, 4, 3 and 2 of 5
    const pairs = card('Match: a trade and its score').quiz!.pairs!;
    expect(pairs.map((p) => p.meaning)).toEqual(['5 of 5', '4 of 5', '3 of 5', '2 of 5']);
    expect(card('Order: the batch').quiz!.steps).toHaveLength(5);
    expect(l.moment.options).toHaveLength(4);
    // 18 screens: 15 cards, Your call after them, the summary and the close; at most three cards without an answer
    expect(l.cards).toHaveLength(15);
    expect(lessonScreens(l)).toHaveLength(18);
    expect(l.checks).toHaveLength(0);
    let gap = 0;
    let longestGap = 0;
    l.cards.forEach((c) => {
      gap = c.quiz || c.preview ? 0 : gap + 1;
      longestGap = Math.max(longestGap, gap);
    });
    expect(longestGap).toBeLessThanOrEqual(3);
    // Caps: 80 words a card (the analogy counts), 16 a line of the peek and the recap
    for (const c of l.cards.filter((c) => c.text && !c.quiz)) {
      expect(cardWords(c), c.title).toBeLessThanOrEqual(80);
    }
    for (const line of card('What you will learn').preview!) {
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(16);
    }
    for (const point of l.recap!.points) {
      expect(point.text.split(/\s+/).length, point.text).toBeLessThanOrEqual(16);
    }
    expect(l.canDo).toHaveLength(4);
    expect(l.notePrompt).toBe(
      'Write your number of trades and today’s date at the top of your page, or on Zoe’s page if you have none.'
    );
    expect(l.recap?.title).toBe('Your first run of trades');
    expect(l.recap?.highlight?.text).toMatch(
      /Next up: the final challenge, “Final challenge: your plan”\.$/
    );
    expect(l.stage).toBe('Your plan, start to finish');
    expect(l.next).toBeUndefined();
    expect(l.stepBase).toBe(60);
    expect(LESSON_FIRST_STEPS['lesson-first-run']).toBe(61);
  });

  it('should ask Lesson 19’s Your call after both halves of the lesson', () => {
    const l = getLesson('lesson-quiet-hours');
    expect(l.momentAfter).toBeUndefined();
    expect(lessonScreens(l)[l.cards.length]).toEqual({ kind: 'moment' });
    expect(l.cards.at(-1)!.title).toBe('Which habits cost less?');
  });

  it('should teach the two margin modes on their own card in Lesson 20, and quiz the risk', () => {
    const l = getLesson('lesson-chain-reaction');
    const at = l.cards.findIndex((c) => c.title === 'Isolated or cross margin');
    expect(l.cards[at - 1].title).toBe('When the exchange closes you');
    expect(l.cards[at - 1].text).not.toMatch(/cross|isolated/i);
    expect(l.cards[at].art).toBe('twoMargins');
    expect(l.cards[at].text).toMatch(
      /Cross margin risks all your USDT.*starts in cross margin.*use isolated margin/
    );
    const match = l.cards.find((c) => c.title === 'Match: term to meaning')!.quiz!;
    expect(match.pairs).toContainEqual({
      term: 'Cross margin',
      meaning: 'All your USDT backs the trade, not only its margin',
    });
    const five = l.cards.find((c) => c.title === 'At 5x, about how far?')!.quiz!;
    expect(five.question).toMatch(/isolated margin/);
    const sizes = l.cards.find((c) => c.title === 'Math: same fall, two sizes')!;
    expect(sizes.text).toMatch(/isolated margin/);
  });

  it('should show the break-even sum in Lesson 22 before the quiz that needs it', () => {
    const l = getLesson('lesson-order-plan');
    const at = l.cards.findIndex((c) => c.title === 'Math: breaking even');
    expect(l.cards[at].math!.steps.map((s) => s.sum)).toEqual([
      '2.00 + 2.00 = 4.00',
      '4.00 − 4.00 = 0.00',
    ]);
    expect(l.cards[at].text).toMatch(/To break even is to end where you began/);
    // The reward-against-risk drawing shows a 2 to 1 plan, not this one
    expect(l.cards[at].art).toBeUndefined();
    expect(l.cards[at + 1].title).toBe('Is it worth it?');
    expect(l.cards[l.momentAfter!].title).toBe('A waiting order does not retire');
  });

  it('should ask for the stop-loss before the size is worked out', () => {
    const l = getLesson('lesson-order-plan');
    const at = l.cards.findIndex((c) => c.title === 'Which one is the stop-loss?');
    expect(l.cards[at - 1].title).toBe('Exit with a loss: stop-loss');
    expect(l.cards[at + 1].title).toBe('How much to buy');
    const quiz = l.cards[at].quiz!;
    expect(quiz.options[quiz.correct]).toBe('A waiting sell at 76.00, under her entry');
  });

  it('should keep every funnel step id within the server’s pattern, past each earlier version', () => {
    for (const lesson of LESSONS) {
      const ids = lessonScreens(lesson).map((_, i) => lessonStepId(lesson, i));
      for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+\.[0-9]{1,3}$/);
      // A step names today's screen, and nothing below the base does
      expect(lessonScreenOfStep(lesson, (lesson.stepBase ?? 0) + 1)).toBe(0);
      if (lesson.stepBase) expect(lessonScreenOfStep(lesson, lesson.stepBase)).toBeNull();
    }
    // The card moves of 2026-12-23 raised the moved lessons by 40 again
    // Rewritten 2026-11-16: past the versions' 1–20 and 21–40
    expect(getLesson('lesson-01').stepBase).toBe(100);
    // Rewritten 2026-11-16, then moved again by the sneak peek card (2026-11-22): Lessons 2 to 4
    // start above both earlier versions
    expect(getLesson('lesson-ownership').stepBase).toBe(180);
    expect(getLesson('lesson-02').stepBase).toBe(140);
    expect(getLesson('lesson-04').stepBase).toBe(140);
  });
});

describe('guess first (owner 2026-12-23)', () => {
  const chapter3 = [
    'lesson-first-buy',
    'lesson-pairs',
    'lesson-order-book',
    'lesson-orders',
    'lesson-slippage',
  ] as const;

  it('should keep every guess a short two-way question on a text card', () => {
    for (const lesson of LESSONS) {
      for (const card of lesson.cards) {
        if (!card.guess) continue;
        expect(card.quiz, card.title).toBeUndefined();
        expect(card.text, card.title).toBeTruthy();
        expect(card.guess.options, card.title).toHaveLength(2);
        const words = `${card.guess.prompt} ${card.guess.question}`.split(/\s+/).length;
        expect(words, card.title).toBeLessThanOrEqual(24);
      }
    }
  });

  it('should never leave chapter 3 with three reading cards in a row', () => {
    for (const id of chapter3) {
      let run = 0;
      for (const card of getLesson(id).cards) {
        run = card.quiz || card.guess || card.preview ? 0 : run + 1;
        expect(run, `${id}: ${card.title}`).toBeLessThanOrEqual(2);
      }
    }
  });
});
