/**
 * The words of the public landing and features pages (owner's rewrite, 2026-11-22): plain English
 * for a beginner with zero trading knowledge. One place, so the pages, their tests and the FAQ's
 * JSON-LD read the same text.
 *
 * Truth rule: every line is true of the app as built today. Numbers come from the code
 * (`ALLOWED_SYMBOLS`, `INTERVALS`, `STARTING_BALANCE`, `MAX_LEVERAGE`); the claims table's sources
 * are listed in APP_LOG ("The landing and features rewrite"). No profit promises, no predictions.
 */

// ─── Where a call to action goes ─────────────────────────────────────────────

/** What a button does once the site is live, and before it (no sign-up before launch) */
export interface Cta {
  to: string;
  label: string;
  /** Before launch there is no sign-up or chart link: the button points at the newsletter form */
  preLabel: string;
}

export const CTA_CHART: Cta = {
  to: '/chart',
  label: 'Open the live chart',
  preLabel: 'Get notified when live',
};
export const CTA_REGISTER: Cta = {
  to: '/register',
  label: 'Create a free account',
  preLabel: 'Get notified when live',
};

// ─── Beginner questions ──────────────────────────────────────────────────────
// Each one is a question the research found beginners ask or fear (the education-market report:
// "not sure where to start" 68%, "don't understand how it works" 49%, "want trustworthy
// information" 70%, fear of fraud 43%; the leverage-loss studies; "practice alone doesn't create
// skill"). Each answer ends in a "Start here" button.

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  /** The "Start here" button under the answer (none for a self-check answer) */
  cta?: Cta;
}

export const BEGINNER_FAQ: readonly FaqItem[] = [
  {
    id: 'where-to-start',
    question: 'I know nothing about crypto. Where do I start?',
    answer:
      'At the very beginning. The first lessons explain what crypto is and what a price chart shows, in plain words. Each new word is explained the first time you meet it. You never need to know anything first.',
    cta: {
      to: '/register',
      label: 'Start here: make a free account',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'real-money',
    question: 'Is this real money? Can I lose any?',
    answer:
      'No. This is paper trading: pretend money on real prices. You cannot lose real money here, and you cannot win any. It is practice and it is not financial advice.',
    cta: {
      to: '/chart',
      label: 'Start here: look at the live chart',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'what-is-a-chart',
    question: 'What is a chart, and what are those red and green bars?',
    answer:
      'A chart draws a price over time. Each bar is called a candle. One candle is one slice of time, say one minute. It shows where the price started, where it ended, and how high and low it went. Green means the price went up in that slice. Red means it went down.',
    cta: {
      to: '/chart',
      label: 'Start here: watch real candles move',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'does-practice-work',
    question: 'Does practising with pretend money really work?',
    answer:
      'It helps you learn the buttons and the words without any risk. It does not prove you will do well with real money, because people act differently when real cash is on the line. That is why the lessons teach risk too, not just clicking.',
    cta: {
      to: '/register',
      label: 'Start here: try the first lesson',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'lose-money',
    question: 'Do most beginners lose money?',
    answer:
      'Many do, mostly when they trade with leverage. Leverage means trading with borrowed money, so wins and losses both get bigger. Studies of everyday traders in the EU found that most accounts lost money. Here, leverage is capped at 10x, and the lessons show you the risk before the buttons.',
    cta: {
      to: '/register',
      label: 'Start here: learn the risks first',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'scams',
    question: 'How do I not get scammed?',
    answer:
      'One lesson is about exactly this: the usual traps, like a coin that "cannot lose" or a famous face that promises easy profit. The short rule is simple. If it promises easy money, slow down and check.',
    cta: {
      to: '/register',
      label: 'Start here: open the lessons',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'free',
    question: 'Is it really free? What is the catch?',
    answer:
      'The chart is free and needs no account. A free account adds the lessons and the practice desk. No card, no ads, nothing to cancel. You do need an email address to make an account.',
    cta: {
      to: '/register',
      label: 'Start here: make a free account',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'download',
    question: 'Do I need to download anything?',
    answer:
      'No. It runs in your browser. On a phone you can add it to your home screen, and it opens like an app.',
    cta: { to: '/chart', label: 'Start here: open it now', preLabel: 'Start here: get notified' },
  },
] as const;

// ─── The path cards (hero) ───────────────────────────────────────────────────

export interface PathCard {
  id: 'chart' | 'learn';
  badge: string;
  title: string;
  bullets: readonly string[];
  cta: Cta;
  /** The `data-guide` anchor of the button */
  anchor: 'landing.hero.chart' | 'landing.hero.register';
}

export const PATH_CARDS: readonly PathCard[] = [
  {
    id: 'chart',
    badge: 'No sign up',
    title: 'Open the live chart',
    bullets: [
      'Real prices for 9 coins, moving right now',
      'Indicators, drawing tools and up to 4 charts side by side',
      'Just look around. Nothing to install.',
    ],
    cta: CTA_CHART,
    anchor: 'landing.hero.chart',
  },
  {
    id: 'learn',
    badge: 'Free account',
    title: 'Start learning',
    bullets: [
      'Short lessons from zero, with quizzes and two friendly guides',
      '$10,000 of pretend money to practise with',
      'Every practice trade is saved, so you can look back',
    ],
    cta: CTA_REGISTER,
    anchor: 'landing.hero.register',
  },
] as const;

// ─── The timeline: first click to first lessons ──────────────────────────────

export interface Milestone {
  id: string;
  title: string;
  text: string;
}

export const TIMELINE: readonly Milestone[] = [
  {
    id: 'chart',
    title: 'Open the live chart',
    text: 'No sign up. Watch real candles move and press a few buttons. You cannot break anything.',
  },
  {
    id: 'account',
    title: 'Make a free account',
    text: 'An email and a password. You get $10,000 of pretend money, and your progress is kept for you.',
  },
  {
    id: 'lesson',
    title: 'Take your first lesson',
    text: 'Short cards, small quizzes and two friendly guides. If an answer is wrong, you see why, then try again.',
  },
  {
    id: 'trade',
    title: 'Make your first practice trade',
    text: 'Buy a small piece of Bitcoin with pretend money, right from the lesson.',
  },
  {
    id: 'result',
    title: 'Close it and read the result',
    text: 'Sell it, then see what you made or lost, and what the fees took. Fees are real here, so you learn about them early.',
  },
  {
    id: 'draw',
    title: 'Draw on the chart',
    text: 'Lines, shapes and notes to mark what you see. Add indicators when you are curious.',
  },
  {
    id: 'next',
    title: 'Try the next level when you are ready',
    text: 'Limit orders, take-profit and stop-loss, going long or short. Same pretend money, same real prices.',
  },
  {
    id: 'look-back',
    title: 'Look back and learn',
    text: 'Every order and every balance change is saved. Add your own notes to a trade, and see what you would do differently.',
  },
] as const;

// ─── The nine coins (ALLOWED_SYMBOLS, apps/server/src/constants.ts) ──────────

export const COINS = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'XRP', name: 'XRP' },
  { symbol: 'DOGE', name: 'Dogecoin' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'AVAX', name: 'Avalanche' },
  { symbol: 'LINK', name: 'Chainlink' },
] as const;

// ─── Screenshots ─────────────────────────────────────────────────────────────

export interface Shot {
  id: 'chart';
  title: string;
  caption: string;
  alt: string;
}

export const SHOTS: readonly Shot[] = [
  {
    id: 'chart',
    title: 'The live chart',
    caption: 'Candles, indicators and drawing tools. This one needs no account.',
    alt: 'Screenshot of the chart page with a drawing toolbar on the left.',
  },
] as const;

// ─── Where we are different: the six competitor groups ───────────────────────
// Groups, never brand names. Strengths and weaknesses come from the business-strategy report's
// "Competitive landscape" and "Why a user would pick this app over each competitor group".

export type GroupId = 'exchange' | 'charting' | 'games' | 'journals' | 'bots' | 'prop';

export interface Group {
  id: GroupId;
  /** The table's column label */
  label: string;
  /** The section's headline: what we do better, in a beginner's words */
  headline: string;
  text: string;
  /** Where they are the better pick: said out loud */
  theyWin: string;
}

export const GROUPS: readonly Group[] = [
  {
    id: 'exchange',
    label: 'Exchange demo accounts',
    headline: 'No exchange account. No push to deposit.',
    text: 'A demo account inside an exchange makes you sign up with the exchange first, and it exists so you will one day deposit real money. Here the chart opens with no sign up, and nothing nudges you toward real cash.',
    theyWin:
      'They hand out a bigger balance, hundreds of coins and much higher leverage. We keep ours small on purpose.',
  },
  {
    id: 'charting',
    label: 'Charting sites',
    headline: 'Crypto rules done properly, not just a chart.',
    text: 'Charting sites draw great charts. Their paper accounts usually treat crypto futures like simple contracts. Here, perpetual positions have funding payments, a mark price, liquidation, and cross or isolated margin. Take-profit and stop-loss can trigger on the last, mark or index price.',
    theyWin: 'They cover stocks, forex and hundreds of indicators. We are crypto only.',
  },
  {
    id: 'games',
    label: 'Simulator games',
    headline: 'No ads between your trades.',
    text: 'Phone games are fun, but many are full of ads, and some make you watch one to refill your money. Here there are no ads, you can reset your account whenever you want, and the rules are the real ones: long and short, stop-loss, take-profit.',
    theyWin: 'They have leaderboards and big communities. We have no leaderboards.',
  },
  {
    id: 'journals',
    label: 'Trading journals',
    headline: 'The journal fills itself in.',
    text: 'Journals are made for people who already trade real money, and you have to import your trades. Here every order, fee and balance change is saved for you the moment it happens. You can add your own notes to any trade.',
    theyWin:
      'Once you trade for real, a dedicated journal goes deeper. We are the place to learn first.',
  },
  {
    id: 'bots',
    label: 'Bot platforms',
    headline: 'Built for learning by hand, not for bots.',
    text: 'Bot platforms use paper trading to test automatic trading bots. This app is for people who want to learn to trade themselves, one step at a time. No card, and no subscription to cancel.',
    theyWin: 'If you want automation, they are the right tool. We have none.',
  },
  {
    id: 'prop',
    label: 'Prop-firm simulators',
    headline: 'Practice only. No fees, no deadlines.',
    text: 'Prop firms sell paid challenges, with their own rules, that can lead to a funded account. We sell nothing and promise no funding. What you do here is practice. A practice record here does not help anyone get funded, and we will never say it does.',
    theyWin: 'If funded accounts are your goal, that is their business, not ours.',
  },
] as const;

// ─── The one comparison table ────────────────────────────────────────────────
// Only what is live today. A cell is a claim about the group in general ("most do this"), from
// the strategy report's competitive landscape. 'yes' = most do, 'some' = it varies, 'no' = most
// do not. Our column's sources are in APP_LOG.

export type Mark = 'yes' | 'some' | 'no';

export interface TableRow {
  id: string;
  feature: string;
  /** Our column, then one entry per group in `GROUPS` order */
  us: Mark;
  groups: readonly [Mark, Mark, Mark, Mark, Mark, Mark];
  /** A row where we lose on purpose: shown under its own heading, with a reason */
  deliberate?: boolean;
}

export const TABLE_ROWS: readonly TableRow[] = [
  {
    id: 'no-signup',
    feature: 'Open the chart with no sign up',
    us: 'yes',
    groups: ['no', 'yes', 'some', 'no', 'no', 'no'],
  },
  {
    id: 'no-exchange',
    feature: 'No exchange account or ID needed',
    us: 'yes',
    groups: ['no', 'yes', 'yes', 'yes', 'some', 'some'],
  },
  {
    id: 'free',
    feature: 'Free to practise, no card',
    us: 'yes',
    groups: ['yes', 'some', 'some', 'no', 'some', 'no'],
  },
  {
    id: 'lessons',
    feature: 'Lessons that end in a practice trade',
    us: 'yes',
    // Exchange academies, chart-site courses and game tutorials exist, so a tilde; the rest teach no lessons
    groups: ['some', 'some', 'some', 'no', 'no', 'no'],
  },
  {
    id: 'perps',
    feature: 'Crypto futures rules: funding, mark price, liquidation',
    us: 'yes',
    groups: ['yes', 'some', 'no', 'no', 'some', 'some'],
  },
  {
    id: 'charts',
    feature: 'Charts with drawing tools and indicators',
    us: 'yes',
    groups: ['yes', 'yes', 'some', 'no', 'some', 'some'],
  },
  {
    id: 'record',
    feature: 'A saved record of your trades, with notes',
    us: 'yes',
    groups: ['some', 'some', 'some', 'yes', 'some', 'some'],
  },
  {
    id: 'no-ads',
    feature: 'No ads, no push to deposit real money',
    us: 'yes',
    groups: ['some', 'some', 'no', 'yes', 'some', 'no'],
  },
  {
    id: 'big-balance',
    feature: 'A starting balance above $10,000',
    us: 'no',
    groups: ['yes', 'yes', 'some', 'no', 'some', 'yes'],
    deliberate: true,
  },
  {
    id: 'many-coins',
    feature: 'Hundreds of coins to pick from',
    us: 'no',
    groups: ['yes', 'yes', 'some', 'no', 'yes', 'some'],
    deliberate: true,
  },
  {
    id: 'high-leverage',
    feature: 'Leverage above 10x',
    us: 'no',
    groups: ['yes', 'some', 'no', 'no', 'some', 'some'],
    deliberate: true,
  },
] as const;

export const TABLE_NOTE =
  'What most of each group does, from public pages and reviews we read in November 2026. A tick means most do it, a tilde means it varies, a cross means most do not. Not every product fits its group. The lessons row is as far as we could find.';

export const SMALL_ON_PURPOSE =
  'Why small on purpose: huge pretend balances and 100x leverage build false confidence. Here you practise with the account you would really have, and leverage stops at 10x.';

// ─── The How it works page (it replaced the Features page) ───────────────────────────────────────────────────────

/** A cropped screenshot of the app that sits behind a feature card (the chart section) */
export type FeatureShot = 'timeframes' | 'indicators' | 'drawing' | 'layouts' | 'live';

export interface Feature {
  title: string;
  text: string;
}

export const FEATURES_FAQ: readonly FaqItem[] = [
  {
    id: 'cost',
    question: 'What does it cost?',
    answer:
      'Nothing. The chart is free with no account, and a free account adds the lessons and the practice desk. No card needed.',
    cta: {
      to: '/register',
      label: 'Start here: make a free account',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'real',
    question: 'Is any of it real money?',
    answer:
      'No. Your $10,000 is pretend money on real prices, for learning only. It is not financial advice and it cannot become real money.',
    cta: {
      to: '/chart',
      label: 'Start here: open the live chart',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'lessons',
    question: 'Which lessons are there today?',
    answer:
      'Seventy-eight lessons in twenty-two chapters: buy and sell with long and short, how money without a bank works, why prices swing and how to spot a trap, trader or investor, coins and tokens, stablecoins, wallets and keys, fees, DApps and swap pools, the route to a first buy, how to read a trading pair, how an order book sets the price, market and limit orders, why the price you get can differ from the price you saw, why a coin everyone talks about can be a trap, why ten coins with no plan is its own trap, how much to put in on one trade, why one chart is not the whole story, why a quiet hour can move your order further, how one forced sale can feed the next, why a stop order is a trigger and not a price, how to write a trade as a plan with two exits, why several open trades add up to one risk on your account, why a wilder coin gets a smaller size, and why many coins can still be one bet, the four speeds of trading from weeks down to minutes, which speed fits your hours, nerves and money, how to plan a trade, check it before the click and review it after, what a chart can and cannot tell you, how to read one candle’s body and wicks, how swing highs and lows tell up, down and sideways apart, and how to read a chart in five steps, from a trend line to a stop, before you act, how to read a doji, the candle that stands still, what a hammer and a shooting star say at a turn, how an engulfing pair of candles works, with its stop and size, and what a candle’s volume says when you judge it against its usual, where price keeps turning back at a floor or a ceiling, why a level is a band, not a line, what a close beyond a level does and does not tell you, how to build a plan from a floor and a ceiling, how to tell a dip in a climb from a turn, the four parts a market often moves through, from a base to a fall, and which way to lean when the swing points say so, with one price that changes your mind, and how to read three real charts in one routine, how double tops, double bottoms and head-and-shoulders shapes are drawn, and why a close beyond their neckline is a signal and no promise, and how boxes and wedges are drawn, and why a pause’s name does not give its way out, and how triangles are drawn, and why a triangle’s name does not give its way out either, and how to tell a break that fails from one that holds, and how a moving average is worked out from the closes, and why no line can forecast, and why every line runs late and how to pick its length, and how price and the crowd, read together, differ from one view said three times, and how deep a dip went as a share of its climb, and why a Fibonacci mark is a place to look and no promise, and what it means when a level lines up with an old floor, and why your two points move every level, and how to copy the first move up from a dip low into three targets, how often each came before the stop, and what selling in pieces gives and gives up, and how far price moved over a few days, and what an RSI reading of 70 or 30 does and does not tell you, and how two averages make the MACD line, and what a cross of it does and does not tell you, and why two speed lines are largely one clue, and why your plan, not a line, sets your size, and how two lines round the average show how wide the swings were, and why a touch of one is no signal, and what a band squeeze does and does not tell you, and how true range and the ATR show how far a day usually travels, and what a stop set in ATRs does and does not give you, and what an entry trigger is, and four ways to get in: the break, the return, the floor and the turn, and what going early and waiting for proof each cost, and how a two-piece entry shares one average cost, and which order carries each way in, why a limit set at the exact level can miss, and when to cancel an order that is still waiting, and what chasing a big jump does and does not give you, and why a small clock shows more break signals, and why you read the bigger clock first, and why a stop needs room past its level, and the four ways out of a trade and who sells for each, and how a stop is raised under each new swing low, and what a stop at your entry price costs, and what it means when price and a line made from it disagree, and why a disagreement at a zone, a shape or a line is still only a clue, and what it means when clues from different places point the same way, and why more clues did not mean better odds in our count, and how to read a whole chart in one fixed order and skip a plan whose reward is under its risk, and what sits behind a price: a coin’s facts, where to find them and why a true fact is no prediction, and how many coins exist and what a cap does and does not tell you, and what locked coins are and why a day they open is no signal, and what a count of use does and does not tell you, and why an address is not a person, and what a chain records, how to look a payment up for free and what coins reaching an exchange do and do not tell you, how realized cap, MVRV and NUPL set today’s value against what holders paid, and what SOPR and total value locked do and do not say. Each chapter ends with a checkpoint, and chapter 3 has a practice stop where you place a limit order, move it and cancel it. More lessons are on the way.',
    cta: {
      to: '/register',
      label: 'Start here: open lesson 1',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'coins',
    question: 'Which coins can I practise on?',
    answer: 'Nine: BTC, ETH, SOL, BNB, XRP, DOGE, ADA, AVAX and LINK. More are planned.',
    cta: { to: '/chart', label: 'Start here: pick a coin', preLabel: 'Start here: get notified' },
  },
  {
    id: 'phone',
    question: 'Can I use it on my phone?',
    answer: 'Yes. It fits small screens, and you can add it to your home screen from your browser.',
    cta: {
      to: '/chart',
      label: 'Start here: open it on your phone',
      preLabel: 'Start here: get notified',
    },
  },
  {
    id: 'cap',
    question: 'Why is leverage capped at 10x and the balance only $10,000?',
    answer:
      'On purpose. Huge pretend balances and very high leverage build false confidence. This way you practise with the account you would really have, and you learn what a loss feels like at a size that matters.',
    cta: {
      to: '/register',
      label: 'Start here: learn the risks first',
      preLabel: 'Start here: get notified',
    },
  },
] as const;

// ─── Where the pretend money lives (the practice desk section) ───────────────

export const PRETEND_MONEY = {
  title: 'Where does the pretend money live?',
  text: 'In your account, right under the chart, in the Order & Account panel. It is only numbers saved on our server, so it can never turn into real money. Every practice trade changes it, and it is still there next time you come back.',
  callout: 'Your $10,000 of pretend money',
  resetTitle: 'Start again any time',
  resetText:
    'Open the account settings and press Reset account. It asks you twice, so you cannot do it by accident. Your balance goes back to $10,000.',
  /** The post-it beside the reset window: what a reset wipes, and what it leaves alone */
  resetLose: [
    'Your open trades and orders',
    'Your trade history, balance history and journal notes',
    'The coins you hold: your balance goes back to $10,000',
    'Your per-coin leverage settings',
  ],
  resetKeep: ['Your lessons and progress', 'Your account, name and sign-in'],
  panelAlt:
    'The Order and Account panel under the chart: a balance of $10,000.00, and one asset, USDT, 10,000.00.',
  resetAlt: 'The Account Settings window with a Reset account button and a Done button.',
} as const;
