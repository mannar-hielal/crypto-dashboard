// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  username: string;
  /** The chosen avatar; null or absent shows the letter */
  avatarId?: string | null;
  emailVerifiedAt?: string | null;
  deletionRequestedAt?: string | null;
  termsAcceptedAt?: string | null;
  termsAcceptedIp?: string | null;
}

export interface Account {
  id: string;
  userId: string;
  totalBalance: string; // Prisma Decimal serialises to string in JSON
  availableBalance: string;
  unrealizedPnl: string;
  realizedPnl: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string;
}

// Returned by /register and /login
// accessToken is short-lived (15 min) — store in Zustand memory only, never localStorage
export interface AuthResponse {
  accessToken: string;
  user: User;
}

// Returned by /refresh
export interface RefreshResponse {
  accessToken: string;
}

export interface MeResponse {
  user: User & { account: Account | null };
}

// Returned by /forgot-password and /reset-password
export interface MessageResponse {
  message: string;
}

export interface ApiError {
  error: string;
}

// ─── Bug reports ──────────────────────────────────────────────────────────────

export type BugReportArea = 'chart' | 'learning' | 'other';

export interface BugReportContext {
  area: BugReportArea;
  /** window.location.pathname */
  path: string;
  symbol?: string;
  interval?: string;
  layout?: string;
  lessonId?: string;
  lessonScreen?: number;
  checkpointId?: string;
  /** e.g. "390x844@3" */
  viewport: string;
  userAgent: string;
}

export interface BugReportScreenshot {
  name: string;
  type: 'image/png' | 'image/jpeg' | 'image/webp';
  /** Base64 WITHOUT a `data:` prefix */
  data: string;
}

/**
 * The reporter is the signed-in account: the server uses the account's own verified e-mail address for the
 * subject and the Reply-To, so the request carries no address (owner 2026-11-25).
 */
export interface BugReportRequest {
  description: string;
  context: BugReportContext;
  /** At most 3 */
  screenshots: BugReportScreenshot[];
}

export interface BugReportResponse {
  ok: true;
}

// ─── Newsletter ───────────────────────────────────────────────────────────────

export interface SubscriberInfo {
  id: string;
  email: string;
  status: 'pending' | 'verified' | 'unsubscribed';
  createdAt: string;
  verifiedAt: string | null;
}

export interface SubscribersResponse {
  subscribers: SubscriberInfo[];
  total: number;
}

// ─── Learn: guided tours ─────────────────────────────────────────────────────

/** Everything the account remembers about learning: the tours, the lessons and the offers */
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
export type LearnItemId = (typeof LEARN_ITEM_IDS)[number];

/**
 * Each chapter checkpoint's question set version: a pass carries it as its `step`, and the server
 * (`CHECKPOINT_VERSION`) refuses or ignores a pass from an earlier set. The client's `version` on
 * each checkpoint (`apps/client/src/learn/checkpoints.ts`) and the server's copy are held to this one
 * by a test on each side. Owner 2026-11-17: the Lessons 1–3 rewrite changed chapter 1's questions,
 * so its earlier passes no longer count
 */
export const CHECKPOINT_VERSIONS = {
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
} as const;

/**
 * How many steps one version of a lesson may use, from its first: its screens must fit (the
 * client's lessons test), and the next version starts at least this far on. The server
 * (`LESSON_VERSION_SPAN`) refuses a step outside the current version's span, so no stored step can
 * ever reach a later version's range
 */
export const LESSON_VERSION_SPAN = 40;

/**
 * Each lesson's first funnel step in its current version: the client's `stepBase` + 1
 * (`apps/client/src/guide/lessons.ts`), the server's `LESSON_FIRST_STEP` (`apps/server/src/constants.ts`),
 * which refuses a start or a finish from below it. One test on each side holds its copy to this one;
 * raise all three together with a lesson's `stepBase`
 */
export const LESSON_FIRST_STEPS = {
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
} as const;

/**
 * How many times the client retries a session refresh after reconnecting (apps/client
 * `lib/session.ts`). The server serves a just-rotated token again at most `REFRESH_REUSE_CAP` times,
 * which must stay above this, or the last retry is refused and the learner signed out (review on
 * #288). A server test holds the two together
 */
export const SESSION_RECONNECT_TRIES = 3;

/**
 * The server's reuse window for a just-rotated refresh token (apps/server `REFRESH_REUSE_WINDOW_MS`,
 * held equal by a server test). The client's reconnect retries must all reach the server inside it,
 * or a late retry reads as theft and ends the sign-in (review on #289)
 */
export const SESSION_REUSE_WINDOW_MS = 30_000;

/** Every SDK request gives up after this long (`AbortSignal.timeout`) */
export const SDK_REQUEST_TIMEOUT_MS = 10_000;

/** GET /health: the API is up (used as a reachability probe before a session refresh) */
export interface HealthResponse {
  status: string;
  timestamp?: string;
  environment?: string;
}

/**
 * `completed`: finished (never downgraded); `dismissed`: the learner closed the offer; `started`: a
 * lesson begun, with its furthest screen in `step`
 */
export type LearnStatus = 'completed' | 'dismissed' | 'started';

export interface LearnProgressItem {
  itemId: LearnItemId;
  status: LearnStatus;
  /** A begun lesson's furthest screen, as its funnel step number (`lesson-02.<step>`) */
  step?: number;
  updatedAt: string;
}

export interface LearnProgressResponse {
  items: LearnProgressItem[];
}

export interface SetLearnProgressRequest {
  status: LearnStatus;
  /** With `started` only: the lesson's furthest screen as its funnel step number (1–999) */
  step?: number;
}

/** What the client may report about a guided tour (a funnel: started → steps → completed / closed) */
export const LEARN_EVENT_NAMES = [
  'tour_started',
  'tour_step',
  'tour_completed',
  'tour_closed',
  'lesson_rated',
] as const;
export type LearnEventName = (typeof LEARN_EVENT_NAMES)[number];

export interface LearnEventRequest {
  name: LearnEventName;
  /** The tour or lesson: never one of the offers or a checkpoint */
  itemId: Exclude<
    LearnItemId,
    'welcome-card' | 'fill-email-offer' | keyof typeof CHECKPOINT_VERSIONS
  >;
  /**
   * `<item id>.<n>`: the step (a lesson's screen) viewed, or the one it was closed on. For
   * `lesson_rated` (lessons only) `n` is the rating, 1–5.
   */
  stepId?: string;
}

// ─── Learn: habits ───────────────────────────────────────────────────────────

/** Careful habits, never profit: what the Learn panel can award */
export const HABIT_BADGE_IDS = [
  'first-stop-loss',
  'ten-stop-losses',
  'journal-week',
  'first-tour',
  'all-tours',
] as const;
export type HabitBadgeId = (typeof HABIT_BADGE_IDS)[number];

export interface HabitBadge {
  id: HabitBadgeId;
  earned: boolean;
  /** Counted so far, capped at `target` */
  progress: number;
  target: number;
}

export interface HabitsResponse {
  badges: HabitBadge[];
  /** Days on which the account looked at a guided tour or wrote a journal note */
  learningDays: number;
  /** Consecutive learning days up to today (or yesterday, so a streak survives until midnight) */
  streakDays: number;
  /** This week's days (the learner's, in their time zone), Monday first: a learning day or not (the streak screen's dots) */
  // Optional: an API from before 2026-11-16 (a rollback of the API alone) doesn't send it
  thisWeek?: boolean[];
}

// ─── Notifications ───────────────────────────────────────────────────────────

/** What the account has opted into by e-mail (off until the user turns it on) */
export interface NotificationSettings {
  /** An e-mail when a resting limit / stop order of theirs fills while they are not connected */
  fillEmail: boolean;
}

// ─── Admin: retention metrics ────────────────────────────────────────────────

/** `count` of the `eligible` users — a window not yet fully elapsed leaves a user out of `eligible` */
export interface MetricsRate {
  eligible: number;
  count: number;
}

/** One weekly signup cohort (Monday 00:00 UTC start), aggregates only — never a user id or email */
export interface RetentionCohort {
  /** ISO date (YYYY-MM-DD) of the cohort's Monday, or `null` on the totals row */
  weekStart: string | null;
  signups: number;
  verified: number;
  /** A user-placed order within 7 days of signup */
  activated: MetricsRate;
  /** Median hours from signup to the first user-placed order, over the users who activated */
  medianHoursToFirstOrder: number | null;
  /** Active on a UTC day within days 1–7 / 8–14 / 22–28 after the signup day */
  activeWeek1: MetricsRate;
  activeWeek2: MetricsRate;
  activeWeek4: MetricsRate;
  /** Users who reset their account at least once */
  resetUsers: number;
  /** Of the users with a first order: those whose first order carried a stop-loss */
  firstOrderWithStopLoss: MetricsRate;
}

/** People who viewed one step of a tour (a person counts once however often they went back) */
export interface TourFunnelStep {
  stepId: string;
  viewers: number;
  /** People whose last event in this tour was closing it on this step */
  closedHere: number;
}

export interface TourFunnelTour {
  itemId: string;
  /** People who started it, and who finished it, in the last 180 days */
  started: number;
  completed: number;
  steps: TourFunnelStep[];
  /** Lessons only: the optional 1–5 ratings (each person's latest), or absent when none */
  rating?: { count: number; average: number };
}

export interface RetentionMetricsResponse {
  generatedAt: string;
  windowWeeks: number;
  /** True when the user row cap cut the window short — the numbers are then a lower bound */
  truncated: boolean;
  /**
   * UTC date (YYYY-MM-DD) of the oldest recorded sign-in day, or null before any exists. Cohorts
   * older than this under-count return: their sign-ins were not recorded yet.
   */
  activityTrackedSince: string | null;
  /** The guided tours' funnel, from learning events (recorded since the tours shipped) */
  tourFunnel: TourFunnelTour[];
  totals: RetentionCohort;
  cohorts: RetentionCohort[];
}

// ─── Market ──────────────────────────────────────────────────────────────────

/**
 * Bybit market a pane reads its data from: `spot` = Spot, `linear` = USDT Perpetual
 * (APP_LOG Bybit Parity BP-0). Mirrors ALLOWED_CATEGORIES in apps/server/src/constants.ts.
 */
export type MarketCategory = 'spot' | 'linear';

export interface CandleBar {
  timestamp: number; // Unix ms — start of the candle
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  quoteAssetVolume: number;
  confirm?: boolean; // true = candle closed; false = still forming
  interval?: string;
}

export interface IndicatorSnapshot {
  ema9: number | null;
  ema21: number | null;
  ema200: number | null;
  macd: { macd: number; signal: number; histogram: number } | null;
  vwap: number | null;
}

export interface LiveBar {
  /** Optional: REST-built snapshots from older servers didn't carry it */
  category?: MarketCategory;
  symbol: string;
  interval: string; // '1m' | '5m' | '15m' | '1h' | '4h' | '1d'
  kline: CandleBar;
  indicators: IndicatorSnapshot;
}

// Discriminated union — what the server sends over /api/market/ws
export type WsMessage =
  | { type: 'snapshot'; bars: LiveBar[] }
  | { type: 'bar'; bar: LiveBar }
  | ({ type: 'ticker' } & TickerMessage);

/**
 * Quote update for one symbol. Spot: lastPrice + best bid/ask (orderbook.1). Linear adds mark and
 * index price and funding. bid/ask are null until the first quote arrives.
 */
export interface TickerMessage {
  category: MarketCategory;
  symbol: string;
  lastPrice: number;
  bid: number | null;
  ask: number | null;
  markPrice?: number;
  indexPrice?: number;
  fundingRate?: number;
  /** Unix ms of the next funding settlement */
  nextFundingTime?: number;
  fundingIntervalHour?: number;
}

export interface CandleHistoryResponse {
  category: MarketCategory;
  symbol: string;
  interval: string;
  candles: CandleBar[];
}

/** Trading rules for one symbol in one market — from Bybit instruments-info, cached server-side. */
export interface Instrument {
  symbol: string;
  category: MarketCategory;
  /** Price increment */
  tickSize: number;
  /** Quantity increment (spot: basePrecision) */
  qtyStep: number;
  /** Minimum order quantity in the base coin */
  minOrderQty: number;
  /** Minimum order value in USDT (spot: minOrderAmt, linear: minNotionalValue) */
  minNotional: number;
  /** Bybit's max leverage (linear only) */
  maxLeverage: number | null;
  /** Funding interval in minutes (linear only) */
  fundingIntervalMin: number | null;
}

export interface InstrumentsResponse {
  category: MarketCategory;
  instruments: Instrument[];
}

/** One risk-limit tier of a USDT Perpetual symbol. */
export interface RiskLimitTier {
  id: number;
  /** Upper bound of position value (USDT) for this tier */
  riskLimitValue: number;
  /** Maintenance margin rate, e.g. 0.005 = 0.5% */
  maintenanceMarginRate: number;
  initialMarginRate: number;
  maxLeverage: number;
  /** USDT deducted from maintenance margin at this tier (0 for tier 1) */
  mmDeduction: number;
}

export interface RiskLimitResponse {
  symbol: string;
  tiers: RiskLimitTier[];
}

export interface UpdateUserResponse {
  user: User;
}

// ─── Paper trading (APP_LOG Bybit Parity BP-1: executed on the server) ───────────
//
// Money, prices and quantities are decimal strings (the server keeps them as Decimal); times are
// Unix ms. The client converts to numbers for display only.
//
// BP-2: every record carries its market (`category`: 'spot' = Spot, 'linear' = USDT Perpetual).
// Rows from before BP-2 are 'linear' — that trading became USDT Perpetual.

export type PaperOrderSide = 'buy' | 'sell';
export type PaperPositionSide = 'long' | 'short';
/** take-profit / stop-loss: a spot TP / SL leg (a conditional sell protecting a coin balance) */
export type PaperPendingType = 'limit' | 'stop' | 'take-profit' | 'stop-loss';
export type PaperOrderType = 'market' | 'limit' | 'stop' | 'take-profit' | 'stop-loss';
export type PaperOrderStatus = 'filled' | 'cancelled' | 'rejected';
export type PaperExitLeg = 'take-profit' | 'stop-loss';
export type PaperSound = 'placed' | 'queued' | 'filled' | 'profit' | 'loss' | 'liquidation';
/** Bybit's execution type: a normal fill, or a liquidation at the bankruptcy price */
export type PaperExecType = 'Trade' | 'BustTrade' | 'Funding';

export interface PaperAccountDTO {
  balance: string;
  realizedPnl: string;
  /** Default USDT Perpetual leverage, for a symbol with no entry in `symbolLeverage` */
  leverage: number;
  /** USDT Perpetual leverage per symbol */
  symbolLeverage: Record<string, number>;
  /**
   * Bybit UTA margin mode, account-wide (BP-5 E): REGULAR_MARGIN = cross. Absent from a pre-BP-5
   * server (= isolated).
   */
  marginMode?: PaperMarginMode;
  /** Snapshot only: the account was isolated before cross existed — show the one-time notice */
  marginModeNotice?: boolean;
  /**
   * Account version after this state / change. Every committed change bumps it by one, so a
   * client ignores anything not newer than what it has — an HTTP response and the WebSocket push
   * of the same change, or a late response after a newer push.
   */
  version: number;
}

/**
 * A USDT Perpetual position — one per symbol (one-way mode). The margin figures follow Bybit's
 * isolated-margin maths and its v5 position field names (BP-3).
 */
export interface PaperPositionDTO {
  id: string;
  category: 'linear';
  symbol: string;
  side: PaperPositionSide;
  quantity: string;
  entryPrice: string;
  /** Initial margin: quantity × entry / leverage */
  entryUsdtAmount: string;
  leverage: number;
  /** 'cross' (BP-5 E): liqPrice / bustPrice are then absent — estimate them from the account */
  marginMode: 'isolated' | 'cross';
  /** Open fee charged */
  entryFee: string;
  /** Estimated close fee held with the margin (position margin = entryUsdtAmount + this) */
  closeFeeReserve: string;
  /*
   * BP-3 risk figures. Every BP-3 server sends them all, but they are optional: a server from
   * before BP-3 (rolling deploy) sends none. A missing figure is unknown — never read it as 0,
   * which would mean "can't be liquidated" / "no maintenance margin".
   */
  /** Margin added on top of IM (0 until add / remove margin exists) */
  extraMargin?: string;
  /** Mark price at or past which the position is liquidated; "0" = can't be liquidated (1× long) */
  liqPrice?: string;
  /** Price the position closes at when liquidated (its whole margin is lost there) */
  bustPrice?: string;
  /** Bybit positionIM: initial margin + fee to close + margin added by hand */
  positionIM?: string;
  /** Bybit positionMM: position value × MMR − deduction + fee to close */
  positionMM?: string;
  /** Maintenance margin rate of the position's risk-limit tier */
  mmr?: string;
  /** Funding settled on this position so far, signed as Bybit: positive = paid (BP-4; absent before) */
  cumFunding?: string;
  openedAt: number;
  takeProfit?: string;
  stopLoss?: string;
  /** Price each exit leg triggers on (BP-5 B); absent = LastPrice */
  tpTriggerBy?: PaperTriggerBy;
  slTriggerBy?: PaperTriggerBy;
}

/** Bybit's account margin mode (UTA): REGULAR_MARGIN = cross (BP-5 E) */
export type PaperMarginMode = 'ISOLATED_MARGIN' | 'REGULAR_MARGIN';

/** Bybit's `triggerBy`: the price a TP / SL or stop order triggers on (BP-5 B) */
export type PaperTriggerBy = 'LastPrice' | 'MarkPrice' | 'IndexPrice';

export interface PaperPendingOrderDTO {
  id: string;
  category: MarketCategory;
  symbol: string;
  side: PaperOrderSide;
  type: PaperPendingType;
  /** Initial margin at the trigger price */
  usdtAmount: string;
  /**
   * What placing it set aside, returned in full on cancel: USDT for a perpetual order or a spot
   * buy, the locked coin quantity for a spot sell / TP / SL.
   */
  reserved: string;
  /** Spot TP / SL pair id: both legs share one coin lock; filling one cancels the other */
  ocoGroup?: string;
  triggerPrice: string;
  qty: string;
  /** Leverage captured at placement — the fill uses it */
  leverage: number;
  takeProfit?: string;
  stopLoss?: string;
  placedAt: number;
  /** A stop order's trigger source (BP-5 B); absent = LastPrice. A limit rests on the last price */
  triggerBy?: PaperTriggerBy;
  /** Trigger source of the TP / SL the fill attaches; absent = LastPrice */
  tpTriggerBy?: PaperTriggerBy;
  slTriggerBy?: PaperTriggerBy;
  /** Reduce-only: only shrinks the opposite position; reserves nothing and carries no TP / SL */
  reduceOnly?: boolean;
  /** Close-on-trigger (implies reduce-only) */
  closeOnTrigger?: boolean;
}

/** A spot coin balance (the USDT wallet is `account.balance`). */
export interface PaperSpotBalanceDTO {
  coin: string;
  /** Sellable now */
  free: string;
  /** Backing resting sell / TP / SL orders */
  locked: string;
  /** Average cost per coin in USDT, fees included */
  avgCost: string;
}

export interface PaperOrderDTO {
  id: string;
  category: MarketCategory;
  symbol: string;
  side: PaperOrderSide;
  type: PaperOrderType;
  qty: string;
  limitPrice?: string;
  stopPrice?: string;
  fillPrice?: string;
  status: PaperOrderStatus;
  /** Fee charged, in `feeAsset` */
  commission: string;
  /** Fee rate of a fill, e.g. "0.00055"; absent on cancel / reject rows */
  feeRate?: string;
  feeAsset?: string;
  /** True for a resting limit fill (maker fee), false for a taker fill */
  isMaker?: boolean;
  /** Initial margin and leverage of a USDT Perpetual entry fill */
  margin?: string;
  leverage?: number;
  placingTime: number;
  closingTime: number;
  rejectionReason?: string;
  /** 'CreateByLiq' = the system order that closed a liquidated position */
  createType?: 'CreateByLiq';
  /** Bybit order flags (BP-5 B) — present only when set */
  reduceOnly?: boolean;
  closeOnTrigger?: boolean;
  triggerBy?: PaperTriggerBy;
}

export interface PaperTradeDTO {
  id: string;
  category: MarketCategory;
  symbol: string;
  side: PaperPositionSide;
  quantity: string;
  entryPrice: string;
  exitPrice: string;
  /** Gross PnL (price move only) */
  pnl: string;
  openedAt: number;
  closedAt: number;
  /** 'BustTrade' = closed by liquidation at the bankruptcy price; absent = a normal close */
  execType?: PaperExecType;
  /** The closed part's share of the position's funding (+ = paid); Closed P&L is net of it (BP-4) */
  funding?: string;
  /*
   * BP-5 D — Bybit's Closed P&L (optional: a pre-BP-5 server sends none). closedPnl = pnl −
   * openFee − closeFee − funding. openFee is "0" on closes from before BP-5.
   */
  openFee?: string;
  closeFee?: string;
  closedPnl?: string;
  /** Bybit v5 names (position/closed-pnl), for API parity */
  avgEntryPrice?: string;
  avgExitPrice?: string;
  closedSize?: string;
}

/**
 * One funding settlement on one position (Bybit execution `execType = Funding`, BP-4). It moves
 * money, never the position.
 */
export interface PaperFundingDTO {
  id: string;
  symbol: string;
  side: PaperPositionSide;
  /** Position size at the funding timestamp */
  qty: string;
  /** Mark price at the funding timestamp */
  markPrice: string;
  /** Settled funding rate, e.g. "0.0001" */
  rate: string;
  /** qty × mark × rate, signed as Bybit's execFee: positive = paid, negative = received */
  fee: string;
  /** The funding timestamp (Unix ms) */
  time: number;
}

export interface PaperJournalEntryDTO {
  id: string;
  time: number;
  text: string;
  isUserNote: boolean;
  /** Net realized PnL on close entries */
  pnl?: string;
}

export interface PaperBalanceEventDTO {
  id: string;
  time: number;
  balanceBefore: string;
  balanceAfter: string;
  pnl: string;
  action: string;
}

/** Full account view — GET /api/paper/state and the private WS `snapshot`. Lists newest first. */
export interface PaperStateDTO {
  account: PaperAccountDTO;
  positions: PaperPositionDTO[];
  spotBalances: PaperSpotBalanceDTO[];
  pendingOrders: PaperPendingOrderDTO[];
  orders: PaperOrderDTO[];
  trades: PaperTradeDTO[];
  journal: PaperJournalEntryDTO[];
  balanceEvents: PaperBalanceEventDTO[];
  /** Funding settlements, newest first (BP-4; absent from an older server) */
  fundings?: PaperFundingDTO[];
}

/**
 * What one engine action changed. List fields are newest first (index 0 = top of the list).
 * Applying the same delta twice is harmless: everything is keyed by id.
 */
export interface PaperDeltaDTO {
  account: PaperAccountDTO;
  positionsUpsert: PaperPositionDTO[];
  positionsRemove: string[];
  spotUpsert: PaperSpotBalanceDTO[];
  pendingUpsert: PaperPendingOrderDTO[];
  pendingRemove: string[];
  orders: PaperOrderDTO[];
  trades: PaperTradeDTO[];
  /** Funding settlements this change made (BP-4) */
  fundings?: PaperFundingDTO[];
  balanceEvents: PaperBalanceEventDTO[];
  journal: PaperJournalEntryDTO[];
  journalEdits: { id: string; text: string }[];
  /** Account reset — clear every list before applying */
  reset?: boolean;
}

/** Response of every mutating /api/paper endpoint. */
export interface PaperActionResponse<R> {
  result: R;
  delta: PaperDeltaDTO;
  sound?: PaperSound;
}

/** Discriminated union — what the server sends over the private /api/paper/ws. */
/** Live price of a market the user holds or has orders on (for PnL of symbols no pane shows). */
export interface PaperPriceDTO {
  category: MarketCategory;
  symbol: string;
  last: number;
  /** USDT Perpetual mark price */
  mark?: number;
}

export type WsPaperMessage =
  | { type: 'snapshot'; state: PaperStateDTO }
  | { type: 'delta'; delta: PaperDeltaDTO; sound?: PaperSound }
  /** At most once a second, only prices that changed */
  | { type: 'prices'; items: PaperPriceDTO[] };

/** First (and re-auth) message the client sends over /api/paper/ws. */
export interface WsPaperAuthMessage {
  type: 'auth';
  token: string;
}

// ─── Paper trading requests (intent only — the server picks prices) ──────────

/**
 * Size is exactly one of `qty` (base coin) or `value` (USDT notional, converted at the fill /
 * trigger price).
 */
export interface PlaceOrderRequest {
  /** Defaults to 'linear' */
  category?: MarketCategory;
  symbol: string;
  side: PaperOrderSide;
  /** Spot takes market and limit only */
  type: 'market' | 'limit' | 'stop';
  qty?: string;
  value?: string;
  /** Required for limit / stop */
  triggerPrice?: string;
  takeProfit?: string;
  stopLoss?: string;
  /** USDT Perpetual (BP-5 B): a stop order's trigger source (default LastPrice) */
  triggerBy?: PaperTriggerBy;
  /** What the attached TP / SL trigger on (default LastPrice) */
  tpTriggerBy?: PaperTriggerBy;
  slTriggerBy?: PaperTriggerBy;
  /** Only shrink the opposite position: capped at its size, no margin, no TP / SL */
  reduceOnly?: boolean;
  /** Close-on-trigger (implies reduceOnly) */
  closeOnTrigger?: boolean;
}

/** TP / SL on spot coins already held — locks `qty` of the free balance behind an OCO pair. */
export interface PlaceSpotExitsRequest {
  symbol: string;
  qty: string;
  takeProfit?: string;
  stopLoss?: string;
}

export interface EditPendingOrderRequest {
  triggerPrice: string;
  /** Size in the base coin (required; the server answers 400 without it) */
  qty?: string;
  takeProfit: string | null;
  stopLoss: string | null;
  /** BP-5 B: new trigger sources; absent = keep the order's */
  triggerBy?: PaperTriggerBy;
  tpTriggerBy?: PaperTriggerBy;
  slTriggerBy?: PaperTriggerBy;
}

export interface UpdatePositionExitsRequest {
  takeProfit: string | null;
  stopLoss: string | null;
  /** BP-5 B: what each leg triggers on; absent = keep the leg's */
  tpTriggerBy?: PaperTriggerBy;
  slTriggerBy?: PaperTriggerBy;
}

export interface SetLeverageRequest {
  leverage: number;
}

export interface JournalNoteRequest {
  text: string;
}

// ─── Profile, leagues and daily-return features ──────────────────────────────
// The server holds its own copies of these lists (checked by `profileRules.test.ts`)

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
export type AvatarId = (typeof AVATAR_IDS)[number];

/** The avatars that open with a checkpoint; every other one is open from the start */
export const AVATAR_UNLOCKS: Partial<Record<AvatarId, LearnItemId>> = {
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
export type DailyGoalMinutes = (typeof DAILY_GOAL_MINUTES)[number];

/** XP the server pays, once per lesson, checkpoint and review day */
export const XP_REWARDS = { lesson: 15, checkpoint: 30, review: 10 } as const;

/** The five leagues, lowest first: `league` is the index */
export const LEAGUE_NAMES = ['Seedling', 'Sprout', 'Sapling', 'Oak', 'Summit'] as const;
export type League = 0 | 1 | 2 | 3 | 4;

export interface ProfileResponse {
  avatarId: AvatarId | null;
  dailyGoalMinutes: DailyGoalMinutes;
  ladderVisible: boolean;
  /** 0..23 in the learner's time zone; null = no reminder */
  reminderHour: number | null;
  totalSeconds: number;
  /** The UTC day's */
  todaySeconds: number;
  totalXp: number;
  weekXp: number;
  league: League;
  lessonsCompleted: number;
  /** Item ids, such as `checkpoint-ch3`: the badges earned and the avatars opened */
  passedCheckpoints: LearnItemId[];
  streakDays: number;
  streakFreezes: number;
  /** The share of learners with fewer finished lessons; null until 50 learners have one */
  percentile: number | null;
}

export interface UpdateProfileRequest {
  avatarId?: AvatarId | null;
  dailyGoalMinutes?: DailyGoalMinutes;
  ladderVisible?: boolean;
  reminderHour?: number | null;
}

export interface LearningTimeResponse {
  todaySeconds: number;
  totalSeconds: number;
}

export interface ReviewResponse {
  /** XP this call paid: 10, or 0 (already paid today, or no finished lesson yet) */
  awarded: number;
}

export interface LeaderboardRow {
  rank: number;
  initials: string;
  avatarId: AvatarId | null;
  xp: number;
  me: boolean;
}

export interface LeaderboardResponse {
  league: League;
  /** ISO 8601: next Monday 00:00 UTC */
  endsAt: string;
  /** false: the learner left the ladder (`rows` is empty) */
  visible: boolean;
  /** Empty too while the account isn't eligible (e-mail not verified, deletion pending) */
  rows: LeaderboardRow[];
  lastWeek: {
    /** YYYY-MM-DD */
    weekStart: string;
    rank: number;
    /** The league played in that week */
    league: League;
    outcome: 'up' | 'stay' | 'down';
  } | null;
}

// ─── Lesson feedback ───────────────────────────────────────────────────────

export const LESSON_FEEDBACK_TAGS = ['too_long', 'confusing', 'mistake'] as const;
export type LessonFeedbackTag = (typeof LESSON_FEEDBACK_TAGS)[number];
export const LESSON_FEEDBACK_STATUSES = ['new', 'done', 'dismissed'] as const;
export type LessonFeedbackStatus = (typeof LESSON_FEEDBACK_STATUSES)[number];
export const LESSON_FEEDBACK_TEXT_MAX = 500;

/** At least one tag or some text */
export interface LessonFeedbackRequest {
  lessonId: string;
  /** The number the learner saw when sending */
  lessonNumber: number;
  text: string;
  tags: LessonFeedbackTag[];
  /** The stars given on the same screen, 1 to 5 */
  rating?: number;
}

export interface LessonFeedbackResponse {
  id: string;
}

export interface AdminLessonFeedback {
  id: string;
  lessonId: string;
  lessonNumber: number;
  text: string;
  tags: LessonFeedbackTag[];
  rating: number | null;
  status: LessonFeedbackStatus;
  createdAt: string;
  username: string;
  email: string;
}

export interface AdminLessonFeedbackQuery {
  lessonNumber?: number;
  status?: LessonFeedbackStatus;
  tag?: LessonFeedbackTag;
  rating?: number;
  /** Searches the comment, username and email */
  q?: string;
  sort?: 'createdAt' | 'lesson' | 'rating';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface AdminLessonFeedbackPage {
  items: AdminLessonFeedback[];
  total: number;
  page: number;
  pageSize: number;
}

/** What the profile feature stores about the account (for Export My Data) */
export interface ProfileExport {
  lessonFeedback: {
    lessonId: string;
    lessonNumber: number;
    text: string;
    tags: string[];
    rating: number | null;
    createdAt: string;
  }[];
  settings: {
    avatarId: string | null;
    dailyGoalMinutes: number;
    ladderVisible: boolean;
    reminderHour: number | null;
    timeZone: string | null;
    lastReminderOn: string | null;
  };
  learningTime: { day: string; seconds: number; lastAt: string }[];
  xp: { key: string; amount: number; createdAt: string }[];
  leagueWeeks: {
    weekStart: string;
    league: number;
    groupNo: number;
    xp: number;
    xpAt: string | null;
  }[];
}
