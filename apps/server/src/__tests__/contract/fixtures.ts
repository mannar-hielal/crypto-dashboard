/**
 * SDK-typed fixtures for the SDK ↔ server contract test (F9). Type-checked by
 * `tsconfig.contract.json` (part of `pnpm type-check`), so each object is exactly what the SDK
 * type allows:
 *
 * - a request body `min*` holds only the SDK type's required fields — the test then proves every
 *   field the server requires is required by the SDK too;
 * - a request body `full*` and every response hold every field the SDK type declares, optional
 *   ones included — the test then proves the server accepts / sends each of them.
 *
 * When an SDK type gains a field, add it here: the test can only compare what the fixture holds.
 */

import type {
  AuthResponse,
  BugReportRequest,
  BugReportResponse,
  HealthResponse,
  CandleHistoryResponse,
  EditPendingOrderRequest,
  InstrumentsResponse,
  JournalNoteRequest,
  MeResponse,
  MessageResponse,
  PaperActionResponse,
  PaperDeltaDTO,
  PaperStateDTO,
  PlaceOrderRequest,
  PlaceSpotExitsRequest,
  HabitsResponse,
  LearnProgressResponse,
  RefreshResponse,
  RetentionCohort,
  RetentionMetricsResponse,
  RiskLimitResponse,
  SubscribersResponse,
  UpdatePositionExitsRequest,
  UpdateUserResponse,
  User,
  ProfileResponse,
  AdminLessonFeedbackPage,
  AdminLessonFeedbackQuery,
  LessonFeedbackRequest,
  LessonFeedbackResponse,
  UpdateProfileRequest,
  ProfileExport,
  LeaderboardResponse,
  LearningTimeResponse,
  ReviewResponse,
  authApi,
} from '@crypto-dashboard/sdk';

// ─── Requests ─────────────────────────────────────────────────────────────────

export const minBugReport: BugReportRequest = {
  description: 'The chart freezes when I switch interval',
  context: { area: 'chart', path: '/dashboard', viewport: '390x844@3', userAgent: 'test' },
  screenshots: [],
};
export const fullBugReport: BugReportRequest = {
  ...minBugReport,
  context: {
    area: 'learning',
    path: '/learn',
    symbol: 'BTCUSDT',
    interval: '1m',
    layout: '1',
    lessonId: 'l1',
    lessonScreen: 3,
    checkpointId: 'c1',
    viewport: '390x844@3',
    userAgent: 'test',
  },
  screenshots: [{ name: 'a.png', type: 'image/png', data: 'iVBORw0KGgo=' }],
};
export const bugReportResponse: BugReportResponse = { ok: true };

export const registerBody: Parameters<typeof authApi.register>[0] = {
  email: 'contract@example.test',
  username: 'contract_user',
  password: 'Contract 1 pass!',
  acceptedTerms: true,
};

export const minPlaceOrder: PlaceOrderRequest = { symbol: 'BTCUSDT', side: 'buy', type: 'market' };
export const fullPlaceOrder: Required<PlaceOrderRequest> = {
  category: 'linear',
  symbol: 'BTCUSDT',
  side: 'buy',
  type: 'limit',
  qty: '0.1',
  value: '5000',
  triggerPrice: '49000',
  takeProfit: '52000',
  stopLoss: '48000',
  triggerBy: 'LastPrice',
  tpTriggerBy: 'MarkPrice',
  slTriggerBy: 'IndexPrice',
  reduceOnly: false,
  closeOnTrigger: false,
};

export const minSpotExits: PlaceSpotExitsRequest = { symbol: 'BTCUSDT', qty: '0.1' };
export const fullSpotExits: Required<PlaceSpotExitsRequest> = {
  symbol: 'BTCUSDT',
  qty: '0.1',
  takeProfit: '52000',
  stopLoss: '48000',
};

export const minEditOrder: EditPendingOrderRequest = {
  triggerPrice: '49000',
  takeProfit: null,
  stopLoss: null,
};
export const fullEditOrder: Required<EditPendingOrderRequest> = {
  triggerPrice: '49000',
  qty: '0.1',
  takeProfit: '52000',
  stopLoss: '48000',
  triggerBy: 'LastPrice',
  tpTriggerBy: 'LastPrice',
  slTriggerBy: 'LastPrice',
};

export const minPositionExits: UpdatePositionExitsRequest = { takeProfit: null, stopLoss: null };
export const fullPositionExits: Required<UpdatePositionExitsRequest> = {
  takeProfit: '52000',
  stopLoss: '48000',
  tpTriggerBy: 'MarkPrice',
  slTriggerBy: 'LastPrice',
};

export const note: JournalNoteRequest = { text: 'contract' };

// ─── Responses ────────────────────────────────────────────────────────────────

const user: Required<User> = {
  id: 'u1',
  email: 'contract@example.test',
  username: 'contract_user',
  avatarId: 'av-03',
  emailVerifiedAt: '2026-09-29T00:00:00.000Z',
  deletionRequestedAt: null,
  termsAcceptedAt: '2026-09-29T00:00:00.000Z',
  termsAcceptedIp: '203.0.113.7',
};

export const authResponse: AuthResponse = { accessToken: 'jwt', user };
export const refreshResponse: RefreshResponse = { accessToken: 'jwt' };
export const messageResponse: MessageResponse = { message: 'ok' };
export const updateUserResponse: UpdateUserResponse = { user };
export const meResponse: MeResponse = {
  user: {
    ...user,
    account: {
      id: 'a1',
      userId: 'u1',
      totalBalance: '10000',
      availableBalance: '10000',
      unrealizedPnl: '0',
      realizedPnl: '0',
      createdAt: '2026-09-29T00:00:00.000Z',
      updatedAt: '2026-09-29T00:00:00.000Z',
    },
  },
};

export const habitsResponse: HabitsResponse = {
  badges: [{ id: 'first-stop-loss', earned: true, progress: 1, target: 1 }],
  learningDays: 3,
  streakDays: 2,
  thisWeek: [true, true, false, false, false, false, false],
};

export const notificationSettings = { fillEmail: true } as const;

export const learnProgressResponse: LearnProgressResponse = {
  items: [
    { itemId: 'primer', status: 'completed', updatedAt: '2026-10-11T00:00:00.000Z' },
    // A begun lesson carries its furthest screen (2026-11-12)
    { itemId: 'lesson-02', status: 'started', step: 76, updatedAt: '2026-11-12T00:00:00.000Z' },
  ],
};

export const learnProgressItem = {
  item: { itemId: 'primer', status: 'completed', updatedAt: '2026-10-11T00:00:00.000Z' },
} as const;

export const learnProgressCheckpointPassed = {
  item: { itemId: 'checkpoint-ch1', status: 'completed', updatedAt: '2026-11-17T00:00:00.000Z' },
} as const;

export const learnProgressLessonDone = {
  item: { itemId: 'lesson-02', status: 'completed', updatedAt: '2026-11-16T00:00:00.000Z' },
  xpAwarded: 15,
} as const;

export const profileResponse: ProfileResponse = {
  avatarId: 'av-03',
  dailyGoalMinutes: 10,
  ladderVisible: true,
  reminderHour: 18,
  totalSeconds: 900,
  todaySeconds: 120,
  totalXp: 45,
  weekXp: 15,
  league: 1,
  lessonsCompleted: 1,
  passedCheckpoints: ['checkpoint-ch1'],
  streakDays: 3,
  streakFreezes: 0,
  percentile: null,
};
export const fullProfileUpdate: Required<UpdateProfileRequest> = {
  avatarId: 'av-03',
  dailyGoalMinutes: 15,
  ladderVisible: false,
  reminderHour: null,
};
export const profileExport: ProfileExport = {
  settings: {
    avatarId: 'av-03',
    dailyGoalMinutes: 10,
    ladderVisible: true,
    reminderHour: 18,
    timeZone: 'Europe/Zurich',
    lastReminderOn: '2026-12-23',
  },
  learningTime: [{ day: '2026-12-23', seconds: 60, lastAt: '2026-12-23T10:00:00.000Z' }],
  xp: [{ key: 'review:2026-12-23', amount: 10, createdAt: '2026-12-23T10:00:00.000Z' }],
  leagueWeeks: [
    { weekStart: '2026-12-21', league: 0, groupNo: 0, xp: 10, xpAt: '2026-12-23T10:00:00.000Z' },
  ],
  lessonFeedback: [
    {
      lessonId: 'lesson-02',
      lessonNumber: 3,
      text: 'Card 4 is unclear',
      tags: ['confusing'],
      rating: 4,
      createdAt: '2026-12-23T10:00:00.000Z',
    },
  ],
};
export const leaderboardResponse: LeaderboardResponse = {
  league: 1,
  endsAt: '2026-12-28T00:00:00.000Z',
  visible: true,
  rows: [{ rank: 1, initials: 'AB', avatarId: null, xp: 15, me: true }],
  lastWeek: { weekStart: '2026-12-14', rank: 4, league: 0, outcome: 'up' },
};
export const learningTimeResponse: LearningTimeResponse = { todaySeconds: 60, totalSeconds: 600 };
export const reviewResponse: ReviewResponse = { awarded: 10 };

export const learnProgressStarted = {
  item: { itemId: 'lesson-02', status: 'started', step: 76, updatedAt: '2026-11-12T00:00:00.000Z' },
} as const;

const cohort: RetentionCohort = {
  weekStart: '2026-09-28',
  signups: 4,
  verified: 3,
  activated: { eligible: 4, count: 2 },
  medianHoursToFirstOrder: 1.5,
  activeWeek1: { eligible: 4, count: 1 },
  activeWeek2: { eligible: 0, count: 0 },
  activeWeek4: { eligible: 0, count: 0 },
  resetUsers: 1,
  firstOrderWithStopLoss: { eligible: 2, count: 1 },
};

export const retentionMetricsResponse: RetentionMetricsResponse = {
  generatedAt: '2026-10-11T00:00:00.000Z',
  windowWeeks: 12,
  truncated: false,
  activityTrackedSince: '2026-10-12',
  tourFunnel: [
    {
      itemId: 'lesson-01',
      started: 4,
      completed: 3,
      steps: [{ stepId: 'lesson-01.1', viewers: 4, closedHere: 0 }],
      rating: { count: 2, average: 4.5 },
    },
    {
      itemId: 'primer',
      started: 3,
      completed: 2,
      steps: [{ stepId: 'primer.1', viewers: 3, closedHere: 1 }],
    },
  ],
  totals: { ...cohort, weekStart: null },
  cohorts: [cohort],
};

export const subscribersResponse: SubscribersResponse = {
  subscribers: [
    {
      id: 's1',
      email: 'sub@example.test',
      status: 'verified',
      createdAt: '2026-09-29T00:00:00.000Z',
      verifiedAt: '2026-09-29T00:00:00.000Z',
    },
  ],
  total: 1,
};

export const candlesResponse: CandleHistoryResponse = {
  category: 'spot',
  symbol: 'BTCUSDT',
  interval: '1m',
  candles: [
    {
      timestamp: 1_800_000_000_000,
      open: 1,
      high: 2,
      low: 0.5,
      close: 1.5,
      volume: 10,
      quoteAssetVolume: 15,
      confirm: true,
      interval: '1m',
    },
  ],
};

export const instrumentsResponse: InstrumentsResponse = {
  category: 'linear',
  instruments: [
    {
      symbol: 'BTCUSDT',
      category: 'linear',
      tickSize: 0.1,
      qtyStep: 0.001,
      minOrderQty: 0.001,
      minNotional: 5,
      maxLeverage: 100,
      fundingIntervalMin: 480,
    },
  ],
};

export const riskLimitResponse: RiskLimitResponse = {
  symbol: 'BTCUSDT',
  tiers: [
    {
      id: 1,
      riskLimitValue: 2_000_000,
      maintenanceMarginRate: 0.005,
      initialMarginRate: 0.01,
      maxLeverage: 100,
      mmDeduction: 0,
    },
  ],
};

// The paper state and delta: the route schemas leave them open (the server builds them from these
// same SDK types in trading/mappers.ts, which `tsc` checks); only the envelope is compared here
const account = {
  balance: '10000',
  realizedPnl: '0',
  leverage: 1,
  symbolLeverage: {},
  version: 1,
};

export const paperState: PaperStateDTO = {
  account,
  positions: [],
  spotBalances: [],
  pendingOrders: [],
  orders: [],
  trades: [],
  journal: [],
  balanceEvents: [],
};

const delta: PaperDeltaDTO = {
  account,
  positionsUpsert: [],
  positionsRemove: [],
  spotUpsert: [],
  pendingUpsert: [],
  pendingRemove: [],
  orders: [],
  trades: [],
  balanceEvents: [],
  journal: [],
  journalEdits: [],
};

export const action = <R>(result: R): Required<PaperActionResponse<R>> => ({
  result,
  delta,
  sound: 'placed',
});

export const healthResponse: HealthResponse = {
  status: 'ok',
  timestamp: '2026-11-13T00:00:00.000Z',
  environment: 'test',
};

export const minLessonFeedback: LessonFeedbackRequest = {
  lessonId: 'lesson-02',
  lessonNumber: 3,
  text: '',
  tags: ['too_long'],
};
export const fullLessonFeedback: LessonFeedbackRequest = {
  ...minLessonFeedback,
  text: 'Card 4 is unclear',
  rating: 4,
};
export const lessonFeedbackResponse: LessonFeedbackResponse = { id: 'f1' };
export const fullFeedbackQuery: Required<AdminLessonFeedbackQuery> = {
  lessonNumber: 3,
  status: 'new',
  tag: 'mistake',
  rating: 4,
  q: 'card',
  sort: 'rating',
  order: 'asc',
  page: 2,
  pageSize: 50,
};
export const adminFeedbackPage: AdminLessonFeedbackPage = {
  items: [
    {
      id: 'f1',
      lessonId: 'lesson-02',
      lessonNumber: 3,
      text: 'Card 4 is unclear',
      tags: ['confusing'],
      rating: null,
      status: 'new',
      createdAt: '2026-12-23T10:00:00.000Z',
      username: 'learner',
      email: 'a@example.test',
    },
  ],
  total: 1,
  page: 1,
  pageSize: 25,
};
