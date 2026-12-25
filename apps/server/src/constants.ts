/**
 * Shared server-side constants.
 *
 * Single source of truth for allowed symbols — imported by both the Bybit
 * plugin (for WS subscriptions) and the market routes (for REST/WS allowlist
 * validation). Keeping them in sync here prevents drift where a symbol is
 * allowed via REST but never subscribed for live data (or vice-versa).
 */

export const ALLOWED_SYMBOLS = [
  'BTCUSDT',
  'ETHUSDT',
  'SOLUSDT',
  'BNBUSDT',
  'XRPUSDT',
  'DOGEUSDT',
  'ADAUSDT',
  'AVAXUSDT',
  'LINKUSDT',
] as const;

export type AllowedSymbol = (typeof ALLOWED_SYMBOLS)[number];

/**
 * Bybit market categories we read data from (APP_LOG Bybit Parity BP-0): `spot` for the Spot
 * market, `linear` for USDT Perpetual. Each has its own public WS stream and REST `category=`
 * value.
 */
export const ALLOWED_CATEGORIES = ['spot', 'linear'] as const;

export type BybitCategory = (typeof ALLOWED_CATEGORIES)[number];

/**
 * What the account remembers about the guided tours (routes/learn). 🔐 An allowlist: the route's
 * schema takes only these, so a user holds at most this many rows. Mirrors `LEARN_ITEM_IDS` in the
 * SDK — a runtime import of the SDK's TypeScript source isn't available to the built server, so
 * `learn.test.ts` checks the two lists are the same.
 */
export const LEARN_ITEM_IDS = [
  'primer',
  'buy-first-coin',
  'sell-and-review',
  'find-the-fee',
  'try-a-swap',
  'name-your-price',
  'welcome-card',
  'fill-email-offer',
  'lesson-01',
  'lesson-ownership',
  'lesson-02',
  'lesson-04',
  'lesson-coins',
  'lesson-stablecoins',
  'lesson-wallets',
  'lesson-hot-cold',
  'lesson-fees',
  'lesson-dapps',
  'lesson-dapp-safety',
  'lesson-first-buy',
  'lesson-pairs',
  'lesson-order-book',
  'lesson-orders',
  'lesson-slippage',
  'lesson-hype-trap',
  'lesson-too-many-coins',
  'lesson-position-size',
  'lesson-bigger-picture',
  'lesson-quiet-hours',
  'lesson-chain-reaction',
  'lesson-stop-orders',
  'lesson-order-plan',
  'lesson-total-exposure',
  'lesson-volatility-sizing',
  'lesson-spread-risk',
  'lesson-trading-speeds',
  'lesson-style-fit',
  'lesson-trade-plan',
  'lesson-chart-ideas',
  'lesson-read-candle',
  'lesson-swings-trends',
  'lesson-read-chart',
  'lesson-doji-pause',
  'lesson-hammer-star',
  'lesson-engulfing',
  'lesson-volume-check',
  'lesson-floors-ceilings',
  'lesson-level-bands',
  'lesson-breakouts',
  'lesson-level-plan',
  'lesson-dip-bounce',
  'lesson-market-cycle',
  'lesson-lean',
  'lesson-three-charts',
  'lesson-turn-shapes',
  'lesson-pause-shapes',
  'lesson-triangles',
  'lesson-pattern-fails',
  'lesson-indicators',
  'lesson-early-late',
  'lesson-price-volume',
  'lesson-fib-retracement',
  'lesson-fib-lineup',
  'lesson-fib-targets',
  'lesson-momentum-rsi',
  'lesson-macd',
  'lesson-speed-together',
  'lesson-bollinger-bands',
  'lesson-squeeze',
  'lesson-atr',
  'lesson-entry-styles',
  'lesson-early-or-proof',
  'lesson-style-to-order',
  'lesson-entry-traps',
  'lesson-stop-room',
  'lesson-exit-plan',
  'lesson-trailing-stop',
  'lesson-divergence',
  'lesson-divergence-places',
  'lesson-confluence',
  'lesson-read-setup',
  'lesson-behind-the-price',
  'lesson-supply-rules',
  'lesson-token-unlocks',
  'lesson-real-use',
  'lesson-public-ledger',
  'lesson-holder-costs',
  'lesson-coin-profit',
  'lesson-why-journal',
  'lesson-what-to-write',
  'lesson-your-numbers',
  'lesson-break-even',
  'lesson-pattern-or-luck',
  'lesson-rule-sheet',
  'lesson-backtest',
  'lesson-hold-up',
  'lesson-forward-test',
  'lesson-after-a-loss',
  'lesson-too-sure-too-busy',
  'lesson-stories-we-tell',
  'lesson-steady-hands',
  'lesson-practice-vs-real',
  'lesson-ready-check',
  'lesson-money-rules',
  'lesson-platform-check',
  'lesson-plan-page',
  'lesson-bad-day',
  'lesson-first-run',
  // A chapter's checkpoint on the learning path: passed, it opens the next chapter
  'checkpoint-ch1',
  'checkpoint-ch2',
  'checkpoint-ch3',
  'checkpoint-ch4',
  'checkpoint-ch5',
  'checkpoint-ch6',
  'checkpoint-ch7',
  'checkpoint-ch8',
  'checkpoint-ch9',
  'checkpoint-ch10',
  'checkpoint-ch11',
  'checkpoint-ch12',
  'checkpoint-ch13',
  'checkpoint-ch14',
  'checkpoint-ch15',
  'checkpoint-ch16',
  'checkpoint-ch17',
  'checkpoint-ch18',
  'checkpoint-ch19',
  'checkpoint-ch20',
  'checkpoint-ch21',
  'checkpoint-ch22',
  'checkpoint-ch23',
  'checkpoint-ch24',
  'checkpoint-ch25',
  'checkpoint-ch26',
  'checkpoint-ch27',
] as const;

/** The guided tours (the offers have no steps) */
export const LEARN_TOUR_IDS = [
  'primer',
  'buy-first-coin',
  'sell-and-review',
  'find-the-fee',
  'try-a-swap',
  'name-your-price',
] as const;

/**
 * The tours the `all-tours` badge asks for: the three it asked for before chapter 2's practical stops
 * (2026-11-28). Whether those count too is the owner's open call; until then an earned badge stays.
 */
export const ALL_TOURS_BADGE_IDS = ['primer', 'buy-first-coin', 'sell-and-review'] as const;

/** The lessons (cards → a tour → questions → a journal line); mirrors `LESSON_IDS` in the client */
export const LEARN_LESSON_IDS = [
  'lesson-01',
  'lesson-ownership',
  'lesson-02',
  'lesson-04',
  'lesson-coins',
  'lesson-stablecoins',
  'lesson-wallets',
  'lesson-hot-cold',
  'lesson-fees',
  'lesson-dapps',
  'lesson-dapp-safety',
  'lesson-first-buy',
  'lesson-pairs',
  'lesson-order-book',
  'lesson-orders',
  'lesson-slippage',
  'lesson-hype-trap',
  'lesson-too-many-coins',
  'lesson-position-size',
  'lesson-bigger-picture',
  'lesson-quiet-hours',
  'lesson-chain-reaction',
  'lesson-stop-orders',
  'lesson-order-plan',
  'lesson-total-exposure',
  'lesson-volatility-sizing',
  'lesson-spread-risk',
  'lesson-trading-speeds',
  'lesson-style-fit',
  'lesson-trade-plan',
  'lesson-chart-ideas',
  'lesson-read-candle',
  'lesson-swings-trends',
  'lesson-read-chart',
  'lesson-doji-pause',
  'lesson-hammer-star',
  'lesson-engulfing',
  'lesson-volume-check',
  'lesson-floors-ceilings',
  'lesson-level-bands',
  'lesson-breakouts',
  'lesson-level-plan',
  'lesson-dip-bounce',
  'lesson-market-cycle',
  'lesson-lean',
  'lesson-three-charts',
  'lesson-turn-shapes',
  'lesson-pause-shapes',
  'lesson-triangles',
  'lesson-pattern-fails',
  'lesson-indicators',
  'lesson-early-late',
  'lesson-price-volume',
  'lesson-fib-retracement',
  'lesson-fib-lineup',
  'lesson-fib-targets',
  'lesson-momentum-rsi',
  'lesson-macd',
  'lesson-speed-together',
  'lesson-bollinger-bands',
  'lesson-squeeze',
  'lesson-atr',
  'lesson-entry-styles',
  'lesson-early-or-proof',
  'lesson-style-to-order',
  'lesson-entry-traps',
  'lesson-stop-room',
  'lesson-exit-plan',
  'lesson-trailing-stop',
  'lesson-divergence',
  'lesson-divergence-places',
  'lesson-confluence',
  'lesson-read-setup',
  'lesson-behind-the-price',
  'lesson-supply-rules',
  'lesson-token-unlocks',
  'lesson-real-use',
  'lesson-public-ledger',
  'lesson-holder-costs',
  'lesson-coin-profit',
  'lesson-why-journal',
  'lesson-what-to-write',
  'lesson-your-numbers',
  'lesson-break-even',
  'lesson-pattern-or-luck',
  'lesson-rule-sheet',
  'lesson-backtest',
  'lesson-hold-up',
  'lesson-forward-test',
  'lesson-after-a-loss',
  'lesson-too-sure-too-busy',
  'lesson-stories-we-tell',
  'lesson-steady-hands',
  'lesson-practice-vs-real',
  'lesson-ready-check',
  'lesson-money-rules',
  'lesson-platform-check',
  'lesson-plan-page',
  'lesson-bad-day',
  'lesson-first-run',
] as const;

/**
 * 🔐 Steps one version of a lesson may use, from its first (held to the SDK's `LESSON_VERSION_SPAN`):
 * a step past it is refused, so no stored step can reach a later version's range
 */
export const LESSON_VERSION_SPAN = 40;

/**
 * Each lesson's first funnel step in its current version: the client's `stepBase` + 1 (`lessons.ts`).
 * Both are held to the SDK's `LESSON_FIRST_STEPS` by a test on each side. 🔐 A start or a finish from below it comes from a client still
 * on an earlier version (an open tab, a cached PWA), and is refused, so the reset of 2026-11-16
 * (`20261116200000_reset_lessons_1_3`) holds. Raise it with the lesson's `stepBase`. (A `version`
 * column was weighed, review rounds 8-13: it would rename the step floor, not remove the special
 * cases. An old API machine during a rollout writes rows without it too, so the reads still skip
 * them, a start still takes them over, and an old Lesson 1 finish still keeps the welcome card shut.
 * The step already marks the version, so no schema change is needed. A
 * new item id per version, `lesson-01@v3`, was weighed too, review round 25: old rows would go
 * inert, but every place that names a lesson (the path, checkpoints' taughtIn, the funnel, the
 * admin page, URLs) would have to carry the version, and an old machine still writes the old id.)
 */
export const LESSON_FIRST_STEP: Record<(typeof LEARN_LESSON_IDS)[number], number> = {
  'lesson-01': 141,
  'lesson-ownership': 221,
  'lesson-02': 181,
  'lesson-04': 181,
  'lesson-coins': 61,
  'lesson-stablecoins': 61,
  'lesson-wallets': 141,
  'lesson-hot-cold': 101,
  'lesson-fees': 101,
  'lesson-dapps': 141,
  'lesson-dapp-safety': 101,
  'lesson-first-buy': 101,
  'lesson-pairs': 101,
  'lesson-order-book': 101,
  'lesson-orders': 61,
  'lesson-slippage': 141,
  'lesson-hype-trap': 101,
  'lesson-too-many-coins': 61,
  'lesson-position-size': 101,
  'lesson-bigger-picture': 61,
  'lesson-quiet-hours': 101,
  'lesson-chain-reaction': 141,
  'lesson-stop-orders': 101,
  'lesson-order-plan': 181,
  'lesson-total-exposure': 101,
  'lesson-volatility-sizing': 61,
  'lesson-spread-risk': 101,
  'lesson-trading-speeds': 101,
  'lesson-style-fit': 101,
  'lesson-trade-plan': 61,
  'lesson-chart-ideas': 141,
  'lesson-read-candle': 101,
  'lesson-swings-trends': 141,
  'lesson-read-chart': 101,
  'lesson-doji-pause': 101,
  'lesson-hammer-star': 101,
  'lesson-engulfing': 101,
  'lesson-volume-check': 61,
  'lesson-floors-ceilings': 61,
  'lesson-level-bands': 61,
  'lesson-breakouts': 101,
  'lesson-level-plan': 61,
  'lesson-dip-bounce': 101,
  'lesson-market-cycle': 101,
  'lesson-lean': 61,
  'lesson-three-charts': 101,
  'lesson-turn-shapes': 141,
  'lesson-pause-shapes': 101,
  'lesson-triangles': 61,
  'lesson-pattern-fails': 101,
  'lesson-indicators': 101,
  'lesson-early-late': 101,
  'lesson-price-volume': 61,
  'lesson-fib-retracement': 61,
  'lesson-fib-lineup': 101,
  'lesson-fib-targets': 101,
  'lesson-momentum-rsi': 101,
  'lesson-macd': 101,
  'lesson-speed-together': 61,
  'lesson-bollinger-bands': 101,
  'lesson-squeeze': 101,
  'lesson-atr': 61,
  'lesson-entry-styles': 61,
  'lesson-early-or-proof': 101,
  'lesson-style-to-order': 101,
  'lesson-entry-traps': 61,
  'lesson-stop-room': 61,
  'lesson-exit-plan': 61,
  'lesson-trailing-stop': 61,
  'lesson-divergence': 141,
  'lesson-divergence-places': 101,
  'lesson-confluence': 101,
  'lesson-read-setup': 61,
  'lesson-behind-the-price': 61,
  'lesson-supply-rules': 101,
  'lesson-token-unlocks': 61,
  'lesson-real-use': 61,
  'lesson-public-ledger': 61,
  'lesson-holder-costs': 101,
  'lesson-coin-profit': 61,
  'lesson-why-journal': 61,
  'lesson-what-to-write': 101,
  'lesson-your-numbers': 141,
  'lesson-break-even': 101,
  'lesson-pattern-or-luck': 101,
  'lesson-rule-sheet': 101,
  'lesson-backtest': 141,
  'lesson-hold-up': 101,
  'lesson-forward-test': 61,
  'lesson-after-a-loss': 61,
  'lesson-too-sure-too-busy': 61,
  'lesson-stories-we-tell': 101,
  'lesson-steady-hands': 61,
  'lesson-practice-vs-real': 101,
  'lesson-ready-check': 101,
  'lesson-money-rules': 61,
  'lesson-platform-check': 101,
  'lesson-plan-page': 61,
  'lesson-bad-day': 61,
  'lesson-first-run': 61,
};

/** The learning path's chapter checkpoints: progress only, never events */
export const LEARN_CHECKPOINT_IDS = [
  'checkpoint-ch1',
  'checkpoint-ch2',
  'checkpoint-ch3',
  'checkpoint-ch4',
  'checkpoint-ch5',
  'checkpoint-ch6',
  'checkpoint-ch7',
  'checkpoint-ch8',
  'checkpoint-ch9',
  'checkpoint-ch10',
  'checkpoint-ch11',
  'checkpoint-ch12',
  'checkpoint-ch13',
  'checkpoint-ch14',
  'checkpoint-ch15',
  'checkpoint-ch16',
  'checkpoint-ch17',
  'checkpoint-ch18',
  'checkpoint-ch19',
  'checkpoint-ch20',
  'checkpoint-ch21',
  'checkpoint-ch22',
  'checkpoint-ch23',
  'checkpoint-ch24',
  'checkpoint-ch25',
  'checkpoint-ch26',
  'checkpoint-ch27',
] as const;

/**
 * Each checkpoint's question set version: a pass carries it as its `step` (held to the SDK's
 * `CHECKPOINT_VERSIONS` by a test). 🔐 A pass from an earlier set is refused or ignored, like a lesson's
 * earlier version (owner 2026-11-17: chapter 1's questions changed with the Lessons 1–3 rewrite)
 */
export const CHECKPOINT_VERSION: Record<(typeof LEARN_CHECKPOINT_IDS)[number], number> = {
  'checkpoint-ch1': 3,
  'checkpoint-ch2': 1,
  'checkpoint-ch3': 1,
  'checkpoint-ch4': 1,
  'checkpoint-ch5': 1,
  'checkpoint-ch6': 1,
  'checkpoint-ch7': 1,
  'checkpoint-ch8': 1,
  'checkpoint-ch9': 1,
  'checkpoint-ch10': 1,
  'checkpoint-ch11': 1,
  'checkpoint-ch12': 1,
  'checkpoint-ch13': 1,
  'checkpoint-ch14': 1,
  'checkpoint-ch15': 1,
  'checkpoint-ch16': 1,
  'checkpoint-ch17': 1,
  'checkpoint-ch18': 1,
  'checkpoint-ch19': 1,
  'checkpoint-ch20': 1,
  'checkpoint-ch21': 1,
  'checkpoint-ch22': 1,
  'checkpoint-ch23': 1,
  'checkpoint-ch24': 1,
  'checkpoint-ch25': 1,
  'checkpoint-ch26': 1,
  'checkpoint-ch27': 1,
};

/** Events are only accepted for these: a lesson reports its screens like a tour reports its steps */
export const LEARN_EVENT_ITEM_IDS = [...LEARN_TOUR_IDS, ...LEARN_LESSON_IDS] as const;

/** Mirrors `LEARN_EVENT_NAMES` in the SDK (checked by `learn.test.ts`, like `LEARN_ITEM_IDS`) */
export const LEARN_EVENT_NAMES = [
  'tour_started',
  'tour_step',
  'tour_completed',
  'tour_closed',
  // A lesson's optional 1–5 rating, carried as the step `<lesson>.<rating>`
  'lesson_rated',
] as const;

/** 🔐 A user holds at most this many tour events; past it the oldest are pruned (LearningEvents) */
export const MAX_LEARN_EVENTS_PER_USER = 500;

/** Older events are purged by the daily job and the privacy policy says so (§3, §7) */
export const LEARN_EVENT_RETENTION_DAYS = 180;

// ─── Lesson feedback ──────────────────────────────────────────────────────────
/** Mirrors `LESSON_FEEDBACK_*` in the SDK (checked by `feedback.test.ts`, like `LEARN_ITEM_IDS`) */
export const LESSON_FEEDBACK_TAGS = ['too_long', 'confusing', 'mistake'] as const;
export const LESSON_FEEDBACK_STATUSES = ['new', 'done', 'dismissed'] as const;
export const LESSON_FEEDBACK_TEXT_MAX = 500;
/** Older feedback is purged by the daily job and the privacy policy says so */
export const LESSON_FEEDBACK_RETENTION_DAYS = 180;
/** 🔐 The most rows one account can have stored at a time */
export const LESSON_FEEDBACK_MAX_PER_USER = 300;

/** Mirrors `HABIT_BADGE_IDS` in the SDK (checked by `learn.test.ts`) */
export const HABIT_BADGE_IDS = [
  'first-stop-loss',
  'ten-stop-losses',
  'journal-week',
  'first-tour',
  'all-tours',
] as const;

// ─── Profile and leagues (docs/PROFILE_AND_LEAGUES.md) ──────────────────────
// Mirrored in the SDK (checked by `profileRules.test.ts`)

export const AVATAR_IDS = [
  'av-01',
  'av-02',
  'av-03',
  'av-04',
  'av-05',
  'av-06',
  'av-07',
  'av-08',
  'av-09',
  'av-10',
  'av-11',
  'av-12',
  'av-13',
  'av-14',
  'av-15',
  'av-16',
  'av-17',
  'av-18',
  'av-19',
  'av-20',
  'av-21',
  'av-22',
  'av-23',
  'av-24',
] as const;

/** The avatars that open with a checkpoint; every other one is open from the start */
export const AVATAR_UNLOCKS: Partial<
  Record<(typeof AVATAR_IDS)[number], (typeof LEARN_CHECKPOINT_IDS)[number]>
> = {
  'av-17': 'checkpoint-ch3',
  'av-18': 'checkpoint-ch6',
  'av-19': 'checkpoint-ch9',
  'av-20': 'checkpoint-ch12',
  'av-21': 'checkpoint-ch15',
  'av-22': 'checkpoint-ch18',
  'av-23': 'checkpoint-ch21',
  'av-24': 'checkpoint-ch24',
};

export const DAILY_GOAL_MINUTES = [5, 10, 15] as const;

/** XP the server pays, once per key */
export const XP_REWARDS = { lesson: 15, checkpoint: 30, review: 10 } as const;

export const LEAGUE_COUNT = 5;
export const LEAGUE_GROUP_SIZE = 30;
