/**
 * The lessons (guided-learning plan, owner 2026-10-22): a few illustrated cards, a short tour on the
 * real screen, two or three questions, one journal line. Tick (green, the curious one) and Tock
 * (red, the calm one) present them — red is never the villain.
 *
 * Rules the tests hold every lesson to: at most six cards of at most 80 words, two or three
 * questions with a "Why", praise for the plan and never for a lucky guess, no hype. Every dated
 * price is checked against Bybit's daily candles before it ships (noted beside it).
 *
 * Card text marks up to two tappable terms (`[[label|concept]]`, learn/terms.ts) that open a peek, a
 * one-sentence definition (owner 2026-11-18: no article behind it any more, the Blog is separate);
 * history cards show a real mini chart (`chart`); the close lists what the learner can now do.
 *
 * Pure data: no React, so the tests can walk every lesson.
 */

import { FREE, type Entitlement } from '@/learn/access';
import type { WidgetId } from '@/components/widgets/widgetIds';
import { plainText, termIds } from '@/learn/terms';
import pizzaDay from '@/assets/lessons/pizza-day.jpg';
import type { TourId, PracticeTourId } from './tours';

export const LESSON_IDS = [
  'lesson-01',
  'lesson-ownership',
  'lesson-02',
  'lesson-04',
  'lesson-coins',
  'lesson-stablecoins',
  'lesson-wallets',
  'lesson-fees',
  'lesson-dapps',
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
] as const;
export type LessonId = (typeof LESSON_IDS)[number];

export function isLessonId(value: string): value is LessonId {
  return (LESSON_IDS as readonly string[]).includes(value);
}

/** The pictures `LessonArt` can draw, all from our own tokens */
export type LessonArtId =
  | 'ledger'
  /** Lesson 2's Bitcoin card: the mark rising with its burst */
  | 'bitcoin'
  | 'etf'
  /** Lesson 3's cold open without a photo: Bybit's quiet minute candles, and Binance.US's wick */
  | 'flashCrash'
  /** A thin queue of buy offers eaten step by step */
  | 'staircase'
  | 'deepThin'
  | 'candleAnatomy'
  | 'swings'
  | 'checkCoin'
  // Pictures that tell most of their card (owner 2026-11-17), each with its `ART_LABELS` line
  /** Lesson 1, Up or down: a price that climbs, one that slides, one that drifts sideways */
  | 'threePaths'
  /** Lesson 1, Buy and Sell: money for a coin, a coin for money */
  | 'buySell'
  /** Lesson 1, Close it to keep it: a result on paper, then locked in */
  | 'closeToKeep'
  /** Lesson 1, Going short: the borrowed game sold at $60, bought back at $40, $20 kept */
  | 'shortGame'
  /** Lesson 1, The market never sleeps: a shop's week of hours against crypto's */
  | 'alwaysOpen'
  /** Lesson 2, The hash links the chain: blocks carrying the one before's fingerprint */
  | 'hashChain'
  /** Lesson 2, Sealed by hard work: one old number changed, every later block broken */
  | 'sealBroken'
  /** Lesson 4 (owner 2026-11-18): Lena the calm investor and Zoe the active trader (Open Peeps, CC0) */
  | 'friends'
  | 'lena'
  | 'zoe'
  // Chapter 2, Lesson 5 (owner's visual Q&A 2026-11-19): coins are roads, tokens are shops on them
  | 'twoRoads'
  | 'coinRoad'
  | 'tollBooth'
  | 'tickerBadges'
  | 'shopRoad'
  | 'arcadeCredits'
  | 'shareCertificate'
  | 'ballotBox'
  | 'calmStormy'
  | 'stopCoin'
  // Chapter 2, Lesson 6 (owner's visual Q&A 2026-11-19): stablecoins as a cloakroom ticket
  | 'wobbleSteady'
  | 'steadyPeg'
  | 'cloakroom'
  | 'vaultDollar'
  | 'vaultCrypto'
  | 'vaultRule'
  | 'vaultCheck'
  | 'usdtPair'
  | 'parkProfit'
  | 'pegDip'
  | 'tooSweet'
  // Chapter 2, Lesson 7 (owner's visual Q&A 2026-11-22): the mailbox and its key, hot and cold
  | 'mailboxWall'
  | 'keyRing'
  | 'slotAndKey'
  | 'walletJobs'
  | 'samGlass'
  | 'phoneSea'
  | 'bankHolds'
  | 'lockedCounter'
  | 'ownKeys'
  | 'noReset'
  | 'phraseCard'
  | 'phraseNever'
  | 'hotPhone'
  | 'coldDevice'
  | 'purseSafe'
  // Chapter 2, Lesson 8 (2026-11-22): a block is a bus, the fee is the offer for a seat
  | 'sendFee'
  | 'busBlock'
  | 'waitingLine'
  | 'feeBids'
  | 'feeSpike'
  | 'chainsCompare'
  | 'simpleComplex'
  | 'feeCheck'
  // Chapter 2, Lesson 9 (2026-11-28): a smart contract is a vending machine, a pool two jars
  | 'cexMiddle'
  | 'handOver'
  | 'vending'
  | 'dappParts'
  | 'webTwoThree'
  | 'swapSteps'
  | 'twoJars'
  | 'jarPrice'
  | 'jarFillers'
  | 'swapCosts'
  | 'otherChains'
  | 'siteCheck'
  | 'approveAsk'
  // Chapter 3, Lesson 10 (owner's visual Q&A 2026-11-30): the route from cash to coin and back
  | 'buyRoute'
  | 'idCheck'
  | 'payIn'
  | 'lastScreen'
  | 'cashOut'
  | 'hurryTrap'
  // Chapter 3, Lesson 11 (owner's visual Q&A 2026-11-30): what the two names in a pair mean
  | 'pairParts'
  | 'pairArrows'
  | 'quoteCoins'
  | 'steadyPair'
  | 'twoHops'
  | 'quoteTabs'
  // Chapter 3, Lesson 12 (owner's visual Q&A 2026-12-03): the order book
  | 'bookSides'
  | 'bidAsk'
  | 'spreadGap'
  | 'matchMeet'
  | 'lastDeal'
  | 'bookWalk'
  | 'twoBooks'
  // Chapter 3, Lesson 13 (visual Q&A answered by the UX role 2026-12-19): market and limit orders
  | 'marketNow'
  | 'limitLine'
  | 'waitingOrder'
  | 'roundTrip'
  | 'chartOrders'
  // Chapter 3, Lesson 14 (visual Q&A answered by the UX role 2026-12-19): slippage and tolerance
  | 'twoJarsAgain'
  | 'quoteVsGot'
  | 'twoCauses'
  | 'bookLink'
  | 'quoteThenSwap'
  | 'toleranceBar'
  | 'jarsMoved'
  // Chapter 4, Lesson 15 (visual Q&A answered by the UX role 2026-12-19): the hype trap and six checks
  | 'hypeSurge'
  | 'crowdLast'
  | 'pumpPlot'
  | 'fallClimb'
  | 'checkTile'
  | 'holdersBar'
  // Chapter 4, Lesson 16 (visual Q&A answered by the UX role 2026-12-19): ten coins, no plan
  | 'watchlist'
  | 'feesStack'
  | 'eggsBasket'
  | 'planCardThree'
  // Chapter 4, Lesson 17 (visual Q&A answered by the UX role 2026-12-19): how much to put in
  | 'sameDrop'
  | 'badRun'
  | 'exitLine'
  // Chapter 4, Lesson 18 (visual Q&A answered by the UX role 2026-12-19): one chart is not the whole story
  | 'twoCharts'
  | 'fakeHeadline'
  // The sneak peek's own graphic, one per lesson (owner 2026-11-22)
  | 'peekOwnership'
  | 'peekSwings'
  | 'peekStyle'
  | 'peekCoins'
  | 'peekStable'
  | 'peekWallets'
  | 'peekFees'
  | 'peekDapps'
  | 'peekFirstBuy'
  | 'peekPairs'
  | 'peekBook'
  | 'peekOrders'
  | 'peekSlippage'
  | 'peekHype'
  | 'peekFocus'
  | 'peekSize'
  | 'peekPicture'
  /** Lesson 19 (2026-12-19): Bitcoin's average volume by hour of day, spot, 3 to 30 Nov 2025 */
  | 'hoursBars'
  | 'weekBars'
  /** The one wide 23:00 hour of 20 Nov 2025 (spot), drawn: the history loader reads daily candles only */
  | 'quietCandle'
  | 'rangeBox'
  | 'twoRanges'
  | 'peekQuiet'
  /** Lesson 20 (2026-12-19): a margin under a position, a forced sell down the queue, the loop, two leverages */
  | 'marginBar'
  | 'forcedSell'
  | 'cascadeLoop'
  | 'twoLeverageSizes'
  | 'peekChain'
  /** Lesson 21 (2026-12-19): a stop is a trigger; the one real hour (8 Nov 2022) is drawn, the lesson charts read daily candles only */
  | 'stopNight'
  | 'stopTrigger'
  | 'stopToMarket'
  | 'stopLossLine'
  | 'stopWhere'
  | 'limitVsStop'
  | 'stopGap'
  | 'gapCandle'
  | 'stopLimitFork'
  | 'peekStops'
  /** Lesson 22 (2026-12-19): the plan, take-profit, reward against risk, the linked pair (SunCoin at 80.00, made up) */
  | 'planThree'
  | 'takeProfitLine'
  | 'sizeFromRisk'
  | 'rewardRisk'
  | 'exitPair'
  | 'staleOrder'
  | 'peekOrderPlan'
  /** Lesson 23 (2026-12-19): three trades on one account, and a stop against the liquidation price (SunCoin at 80.00, made up) */
  | 'threeTrades'
  | 'liqBeyondStop'
  | 'peekExposure'
  /** Lesson 24 (2026-12-19): two made-up coins at 100, a stop past the usual swing, the sizes, and Bitcoin's real ranges */
  | 'rangeBand'
  | 'stopNoise'
  | 'twoCoinSizes'
  | 'quietThenWild'
  | 'peekWildCoins'
  /** Lesson 25 (2026-12-19): nine coins in one red week (real closes), two ways to move, the 50/30/20 mix, and the drifted mix; reuses `threeTrades` */
  | 'sameWeek'
  | 'togetherApart'
  | 'mixBars'
  | 'driftPie'
  | 'peekSpreadRisk'
  /** Lesson 26 (2026-12-19): one chart through four windows, and bus fares */
  | 'fourWindows'
  | 'fares'
  | 'peekSpeeds'
  /** Lesson 27 (2026-12-19): two weeks, a pot, two account sizes, a desk, four questions */
  | 'weekGrids'
  | 'pot'
  | 'twoAccounts'
  | 'desk'
  | 'fourQuestions'
  | 'peekFit'
  /** Lesson 28 (2026-12-19): two receipts, the plan card, the checklist, the Journal tab, a pattern */
  | 'twoReceipts'
  | 'tradePlanCard'
  | 'checklist'
  | 'journalTab'
  | 'journalPattern'
  | 'peekTradePlan'
  /** Lesson 29 (2026-12-21): a record of candles, footprints, a known date, three people, and what a candle cannot show; reuses `checkCoin` and `planThree` */
  | 'chartRecord'
  | 'peekChartIdeas'
  | 'footprints'
  | 'knownNews'
  | 'crowdSame'
  | 'chartCannot'
  /** Lesson 30 (2026-12-21): two real days, a candle's parts, four real shapes, hours into a day, a chain of days */
  | 'peekReadCandle'
  | 'twoCandles'
  | 'bodyWick'
  | 'candleShapes'
  | 'hoursToDay'
  | 'candleChain'
  /** Lesson 31 (2026-12-21): a zigzag, five real highs, two steps of SunCoin; the peek is not `peekSwings` (Lesson 3's) */
  | 'peekSwingPoints'
  | 'zigzag'
  | 'swingLate'
  | 'stairs'
  /** Lesson 32 (2026-12-21): a ramp under two lows, a stop under a swing low, the five steps of a read */
  | 'peekReadChart'
  | 'trendRamp'
  | 'stopFromLow'
  | 'fiveSteps'
  /** Lesson 33 (2026-12-21, chapter 10): a rope pulled both ways, the three doji shapes, one candle at three moments of a day */
  | 'peekDoji'
  | 'tugOfWar'
  | 'dojiFamily'
  | 'forming'
  /** Lesson 34 (2026-12-21, chapter 10): the hammer and the star drawn, three made-up candles, one shape in two places, a wait for the next close, a stop under the low, a count in bars */
  | 'peekHammer'
  | 'hammerShape'
  | 'starShape'
  | 'threeCandles'
  | 'placeMatters'
  | 'confirmStep'
  | 'hammerStop'
  | 'countBars'
  /** Lesson 35 (2026-12-21, chapter 10): the engulfing pair drawn both ways, a stop under the pair, the count in bars */
  | 'peekEngulf'
  | 'bullEngulf'
  | 'bearEngulf'
  | 'engulfStop'
  | 'countBarsEngulf'
  /** Lesson 36 (2026-12-21, chapter 10): daily volume drawn from real numbers, its colour, a coin against its own usual, the count in bars, one coin on three exchanges, the symbol bar's stat */
  | 'peekVolume'
  | 'volumeBars'
  | 'volumeUsual'
  | 'volumeColour'
  | 'volumeVsAverage'
  | 'countBarsVolume'
  | 'venueBars'
  | 'symbolBarStat'
  /** Lesson 37 (2026-12-21, chapter 11): a price bouncing between a floor and a ceiling, the orders that wait at a remembered price */
  | 'peekFloors'
  | 'floorCeiling'
  | 'memoryOrders'
  /** Lesson 38 (2026-12-21): a level drawn as a band, round numbers, a flipped floor and our two counts */
  | 'peekZones'
  | 'levelBand'
  | 'roundNumber'
  | 'flipZone'
  | 'countBarsRound'
  | 'countBarsHold'
  /** Lesson 39 (2026-12-21): a close over the line, through and back, a retest, the stops past a level and our two counts */
  | 'peekBreakouts'
  | 'closeAbove'
  | 'breakBack'
  | 'breakRetest'
  | 'stopsBeyond'
  | 'countBarsBreak'
  | 'volumeBreaks'
  /** Lesson 40 (2026-12-21): a plan read off two zones, and a rising floor */
  | 'peekLevelPlan'
  | 'levelTrade'
  | 'slopingFloor'
  /** Lesson 41 (2026-12-21, chapter 12): a dip against a turn beside a bounce in a fall, and our count in bars */
  | 'peekDips'
  | 'dipOrTurn'
  | 'countBarsBounce'
  /** Lesson 42 (2026-12-21): the four-part map, the seasons, volume per part and the parts' lengths */
  | 'peekCycle'
  | 'cycleLoop'
  | 'seasons'
  | 'phaseBars'
  | 'cycleLengths'
  /** Lesson 43 (2026-12-21): a lean with a flip price, the three leans and the steps between, a falling line, our count */
  | 'peekLean'
  | 'leanBend'
  | 'flipSteps'
  | 'downLine'
  | 'countBarsLean'
  /** Lesson 44 (2026-12-21): the unlabelled three charts and the three questions the chapter added */
  | 'peekFullRead'
  | 'addedThree'
  /** Lesson 45 (2026-12-21, chapter 13): a made-up double top measured twice, a made-up head and shoulders, our count in bars */
  | 'peekTurnShapes'
  | 'measuredMove'
  | 'headShoulders'
  | 'measuredMoveUp'
  | 'countBarsNecklines'
  /** Lesson 46 (2026-12-21, chapter 13): the box and the two wedges, channel and flag, and our two counts in bars */
  | 'peekPauseShapes'
  | 'pauseShapes'
  | 'channelFlag'
  | 'countBarsPause'
  | 'countBarsWedges'
  /** Lesson 47 (2026-12-21, chapter 13): three made-up triangles, a triangle's two lines and the way out, our count in bars */
  | 'peekTriangles'
  | 'triangleTrio'
  | 'triangleLines'
  | 'countBarsTriangles'
  /** Lesson 48 (2026-12-21, chapter 13): a break that fails, the counts in bars, and one chart with two readings */
  | 'peekPatternFails'
  | 'countBarsFailed'
  | 'countBarsShapeLean'
  | 'cloudFaces'
  /** Lesson 49 (2026-12-22, chapter 14): lines worked out from candles, a window of closes sliding, a season, the four jobs, our count in bars */
  | 'peekIndicators'
  | 'fromCandles'
  | 'windowSlide'
  | 'seasonLine'
  | 'indicatorKinds'
  | 'countBarsCross'
  /** Lesson 50 (2026-12-22, chapter 14): every line runs late, a vane and a windmill, the weight of each close, the price of waiting */
  | 'peekEarlyLate'
  | 'earlyLate'
  | 'windVanes'
  | 'weightBars'
  | 'lagBars'
  /** Lesson 51 (2026-12-22, chapter 14): price and the crowd, a climb on a thinner crowd, a shop, a running volume total, two coins' disagreements, a weighted line, one opinion said three times, our count */
  | 'peekPriceVolume'
  | 'climbVolume'
  | 'shopDoor'
  | 'obvSteps'
  | 'obvPanel'
  | 'vwapPull'
  | 'oneOpinion'
  | 'countBarsCrowd'
  /** Lesson 52 (2026-12-22, chapter 15): a ladder of lines under a high, the Fibonacci row, one bar of climbs split, our count of dip depths */
  | 'peekFibLevels'
  | 'ladderDip'
  | 'fibNumbers'
  | 'legSplit'
  | 'dipDepths'
  /** Lesson 53 (2026-12-22, chapter 15): a line beside an old floor, two bars of our line-up count */
  | 'peekLineUp'
  | 'lineUp'
  | 'lineBars'
  /** Lesson 54 (2026-12-22, chapter 15): the first move copied up from the dip low and its mirror, our count of targets reached, coins sold in two pieces */
  | 'peekFibTargets'
  | 'extProject'
  | 'extMirror'
  | 'targetBars'
  | 'scaleOut'
  /** Lesson 55 (2026-12-22, chapter 16): a gap over ten candles, a speedometer, a 0 to 100 dial (with its two marks), 14 real daily changes, our count after an RSI over 70 */
  | 'peekMomentumRsi'
  | 'pushGauge'
  | 'speedometer'
  | 'rsiGauge'
  | 'rsiMarks'
  | 'upDownBars'
  | 'countBarsRsi'
  /** Lesson 56 (2026-12-22, chapter 16): two lines and the gap between them, two runners on one track, our count of signal crosses */
  | 'peekMacd'
  | 'macdParts'
  | 'twoRunners'
  | 'countBarsMacd'
  /** Lesson 57 (2026-12-22, chapter 16): two thermometers in one room, the two panes' fallback, our count after both lines lean the same way */
  | 'peekSpeedPlan'
  | 'twoThermometers'
  | 'clashPanes'
  | 'countBarsAgree'
  /** Lesson 58 (2026-12-22, chapter 17): four closes round their average, three lines round made-up candles (the charts' fallback), 100 squares of our inside count, our count after a first close beyond a line */
  | 'peekBands'
  | 'distanceBars'
  | 'bandLines'
  | 'bandsInside'
  | 'countBarsBands'
  /** Lesson 59 (2026-12-22): what the lesson covers, our count after a squeeze, our count of a first close beyond a band, a made-up squeeze with two ways out */
  | 'peekSqueeze'
  | 'countBarsSqueeze'
  | 'countBarsPoke'
  | 'squeezeExits'
  /** Lesson 60 (2026-12-22): what the lesson covers, our count of a flat 3% stop, three distances of one day, fourteen days smoothed, our count of stops in ATRs, a stop two ATRs under an entry, our count of a target against a stop, and Bitcoin's real days with an ATR line (the charts' fallback) */
  | 'peekAtr'
  | 'fixedStops'
  | 'trueRange'
  | 'atrSmooth'
  | 'atrStops'
  | 'atrStopSum'
  | 'countBarsTarget'
  | 'atrBars';

/**
 * What a picture shows, for screen readers. `null`: decorative (the card's text carries it all).
 * The pictures drawn to tell most of their card (owner 2026-11-17) say what they show.
 */
export const ART_LABELS: Record<LessonArtId, string | null> = {
  ledger: null,
  bitcoin: null,
  etf: null,
  flashCrash: null,
  // The $8,200 moment: one order eats down a thin list of buyers (owner 2026-11-17: moved here)
  staircase:
    'Buy offers waiting at $65,000, $60,000 and $40,000, then nobody until $8,200: one big sale ate down the list.',
  deepThin:
    'The same big sell order: where many buyers wait close to the price it barely moves (deep); where few wait far apart it jumps (thin).',
  candleAnatomy: null,
  swings: null,
  checkCoin: null,
  threePaths:
    'Three price paths: one climbs, where betting up wins; one slides, where betting down wins; one drifts sideways.',
  buySell: 'Buy: you pay money and get a coin. Sell: you hand over the coin and get money.',
  closeToKeep:
    'An open position shows +$120 on paper, which can still shrink. Closed, the +$120 is locked in and yours to keep.',
  shortGame:
    'A game’s price falls from $60 to $40: you sell a borrowed game at $60, buy one back at $40 to return, and keep $20.',
  alwaysOpen:
    'A week of opening hours: a shop opens only by day and closes on Sunday; crypto is open all day, every day.',
  hashChain:
    'Three blocks in a row: each carries the fingerprint, or hash, of the block before it, which links them into a chain.',
  sealBroken:
    'An old block’s number is changed from 5 to 9, so its fingerprint changes and the blocks after it no longer match: each must be redone.',
  friends:
    'Lena, a calm long-term investor, holding a mug; Zoe, an active trader, looking at her phone.',
  lena: 'Lena, a calm long-term investor, holding a mug.',
  zoe: 'Zoe, an active trader, looking at her phone.',
  twoRoads:
    'Two roads: one is a coin’s own road, the other belongs to someone else, with a shop built beside it.',
  coinRoad: 'A coin on its own road, with a signpost naming its blockchain.',
  tollBooth:
    'A coin pays a fee at a toll booth on its road, and the people who keep the road running are paid in the same coin.',
  tickerBadges:
    'Eight round badges for the coins BTC, ETH, SOL, BNB, XRP, ADA, AVAX and DOGE, and a ninth, LINK, set apart in an amber ring: a token.',
  shopRoad: 'A token is like a shop built beside someone else’s road, with its own house rules.',
  arcadeCredits: null,
  shareCertificate: null,
  ballotBox: null,
  calmStormy: 'A steady line and a line that swings up and down.',
  stopCoin: null,
  wobbleSteady: 'A coin whose line swings up and down beside a stablecoin’s line that sits still.',
  steadyPeg: 'A stablecoin’s price line staying on the dashed $1.00 line.',
  cloakroom: 'You hand in one dollar at the cloakroom counter and get a ticket.',
  vaultDollar: 'Behind the counter, a vault holds real money for the tickets.',
  vaultCrypto: 'Behind the counter, a vault holds more crypto than the tickets are worth.',
  vaultRule: 'Behind the counter there is no vault of money, only a note with a rule on it.',
  vaultCheck: 'A vault under a magnifying glass: who checks what is inside?',
  usdtPair: 'The pair BTC / USDT, with USDT lit up: the price of one bitcoin is quoted in USDT.',
  parkProfit: 'A coin now worth $300 is sold for 300 USDT, which stays steady.',
  pegDip:
    'A drawn example: a stablecoin’s price falls from the $1.00 line to about $0.87, then climbs back.',
  tooSweet: null,
  mailboxWall: null,
  keyRing:
    'A key ring holding keys, beside a row of mailboxes: the wallet holds the keys, and the coins stay on the blockchain.',
  slotAndKey: 'Two panels: an address, safe to share, and a private key, to keep secret.',
  walletJobs: 'A wallet’s three jobs: see what an address holds, receive, and sign a payment.',
  samGlass:
    'Sneaky Sam looks at a mailbox through glass: it shows 2 BTC and a lock, so he can look but not spend.',
  phoneSea:
    'A phone with the key sinks into the sea, while the mailbox with 2 BTC stays where it was, with no key to spend it.',
  bankHolds: null,
  lockedCounter: 'A company building holds your key behind a locked counter: withdrawals frozen.',
  ownKeys: null,
  noReset: null,
  phraseCard: 'A card with twelve numbered slots, one word to write in each, in order.',
  phraseNever:
    'A camera, a cloud and an envelope, each crossed out: never a photo, a cloud or an email.',
  hotPhone:
    'A phone with the key on it and signal bars, tagged online: handy, but on a connected device.',
  coldDevice:
    'A small hardware wallet with a screen and two buttons, tagged offline: it signs inside, and the key never leaves.',
  purseSafe:
    'A purse tagged hot for a little today, and a safe tagged cold for the rest, for later.',
  sendFee: 'Coins travel to a mailbox, with a small fee tag riding along.',
  busBlock: 'A bus with six seats, five taken and one left: a block has limited seats.',
  waitingLine:
    'Four payments wait in line, each showing the fee it offers; the higher fees board the next bus first.',
  feeBids:
    'Five bars rising from quiet to busy: the busier the network, the higher the fee people offer.',
  feeSpike:
    'A line through three reported averages, not to scale: bitcoin’s average fee, about $4 in early April 2024, about $128 on 20 April, about $35 on 21 April.',
  chainsCompare: 'Two panels: a cheap chain, often cents, and a pricier chain, dollars when busy.',
  simpleComplex: 'A plain send is less work and a lower fee; a swap is more work and a higher fee.',
  feeCheck:
    'A send of $40 showing a $12 network fee beside a magnifying glass: look before you confirm.',
  cexMiddle: 'A company stands between a buyer and a seller and matches them.',
  handOver:
    'To an exchange you give your ID and control; you get easy use and help, and you trust the company.',
  vending:
    'A smart contract drawn as a vending machine: coins go in, the result comes out, with no clerk.',
  dappParts:
    'A DApp in three parts: your wallet, a website and a contract; the main rules live on the blockchain.',
  webTwoThree:
    'Two panels: in Web2 a company keeps your account; in Web3 your wallet is your login.',
  swapSteps: 'A swap in three moves: connect, check, sign; then the contract swaps.',
  twoJars:
    'A pool as two jars, one of ETH and one of USDC: you put one coin in and take the other out.',
  jarPrice:
    'The pool before and after taking 1 ETH: 10 ETH and 20,000 USDC become 9 ETH and 22,222 USDC.',
  jarFillers:
    'Providers fill both jars of a pool and earn a share of the fees, and can end with less than by holding.',
  swapCosts:
    'A swap’s costs: the pool fee mostly to providers, the network fee to the network, and price impact.',
  otherChains: 'The same app on two chains, with a bridge between them: check your network.',
  siteCheck: 'Two web addresses one letter apart: the official one ticked, the copy crossed out.',
  approveAsk:
    'A wallet asks to approve USDC with no limit, with Reject and Sign: read it before you sign.',
  buyRoute: 'Five stops in a row: your key, a place, your ID, money, then the order.',
  idCheck:
    'An ID card beside a selfie in a frame: name, birth date, address and photo, sent only through the real app or website.',
  payIn: 'A bank transfer or a card leads to a Buy button: check the price and fees first.',
  lastScreen:
    'An order summary at $60,000 a bitcoin: you pay $200, a card fee of $6, a trading fee of about $0.19, and you get about 0.00323 BTC.',
  cashOut:
    'Three stops in a row: an exchange, where you sell the coin, then your bank, where you withdraw the money.',
  hurryTrap:
    'A message saying only 10 minutes left, tap here now, beside a clock and a warning sign.',
  pairParts:
    'The pair BTC / USDT: BTC, the base, is what you trade; USDT, the quote, is what pays.',
  pairArrows: 'Buy: you give USDT and get BTC. Sell: you give BTC and get USDT.',
  quoteCoins: 'Four pairs with the quote lit: BTC/USDT, BTC/USDC, ETH/BTC and BTC/EUR.',
  steadyPair:
    'USDC and USDT beside a nearly flat line close to 1: a price that stays close to one, as a goal and not a promise.',
  twoHops: 'ADA to USDT, then USDT to LINK: two trades, a fee on each.',
  quoteTabs:
    'An exchange’s market list with USDT, USDC and BTC tabs; the BTC tab is lit and shows ETH/BTC, SOL/BTC and LINK/BTC.',
  bookSides:
    'An order book as two columns: green bids to buy on the left, red asks to sell on the right, the best price on top.',
  bidAsk: 'The same book with the best bid, 14.98, and the best ask, 15.00, ringed.',
  spreadGap:
    'A best bid of 14.98 and a best ask of 15.00 with an arrow between them: the 0.02 gap is the spread.',
  matchMeet: 'A new Buy order meets the best ask at 15.00: they meet, and that is a deal.',
  lastDeal:
    'Three deals in a row at 15.00, 15.02 and 15.01: the last one is the price on the chart.',
  bookWalk: 'A buy of 12 uses up the 15.00 asks, then the 15.02 asks, then part of the 15.05 asks.',
  twoBooks: 'Two exchanges, each with its own book: the same coin has a different queue on each.',
  marketNow:
    'A Buy now button points at the best ask, 15.00: the order trades right away at that price.',
  limitLine:
    'A price chart with a dashed line at 14.90, below the price now, 15.00: a limit buy waits at that line.',
  waitingOrder:
    'A price chart that climbs away from a dashed line at 14.90: the waiting buy is never reached, so it does not trade.',
  roundTrip:
    'Buy at 15.00, sell at 14.98 with the price unchanged: the spread costs 0.27, the two fees 0.40, in all 0.67.',
  chartOrders:
    'The trading screen: a chart with a labelled line for a waiting limit order, and an order panel with Market and Limit tabs.',
  peekBook:
    'The lesson’s four topics as a numbered path: what the book shows, the spread, offers meet, big orders cost more.',
  twoJarsAgain:
    'The two jars of a pool, with their coins mixed: each swap moves coins between them, so the price you see is a snapshot.',
  quoteVsGot:
    'A price expected, 15.00, beside the price got, 15.02: the gap of 0.02 between them is slippage.',
  twoCauses:
    'Two causes of slippage side by side: time, the price moves while you wait, and size, a big order uses more than the best price.',
  bookLink:
    'A buy of 12 uses up the 15.00 asks, then the 15.02 asks, then part of the 15.05 asks: 180.22 paid, not 180.00.',
  quoteThenSwap:
    'A swap in three steps: you see a quote, other swaps land, then your swap runs at the price of that moment.',
  toleranceBar:
    'A number line for a swap: the quote 0.09901 ETH on the right, the floor 0.09802 ETH to its left. A swap that gives at least the floor goes through; below it, the swap is refused.',
  jarsMoved:
    'The pool before and after another trader’s 500 USDC swap: 9.76 ETH and 20,500 USDC left, so your swap gives less.',
  peekSlippage:
    'The lesson’s four topics as a numbered path: why the price differs, measuring it on a book, tolerance on a swap, setting it with care.',
  hypeSurge:
    'A made-up coin, SunCoin, climbing from 1.00 to 10.00 in a week: up 900%. Labelled made-up example.',
  crowdLast:
    'A rising price line: a few early buyers at the bottom, and a crowd arriving last, near the top.',
  pumpPlot:
    'A price line in four beats: quiet buying, buzz, the group sells at the top, then the crash.',
  fallClimb:
    'A bar falling from 8.00 to 1.00, a loss of 87.5%, and the climb back to 8.00 that needs a gain of 700%.',
  checkTile:
    'Six numbered tiles, one for each of the six checks, asked one at a time before you buy.',
  holdersBar:
    'One bar of all the coins: three wallets hold 30%, 30% and 20%, 80% together, and the rest holds 20%.',
  watchlist:
    'A watchlist of ten made-up coins, A to J, each with a small line, and one pair of eyes trying to follow them all.',
  feesStack:
    'The same $500 in one coin or in five coins of $100: both cost about $1.00 in fees to buy and sell.',
  eggsBasket:
    'Eggs in two baskets: one basket breaks, the other stays whole; a flood would wet both.',
  planCardThree:
    'A plan card with three numbered lines: why I buy, what makes me sell, how much I put in.',
  sameDrop:
    'The same 22.8% fall on two accounts: Lena’s $200 loses about $45.60, Zoe’s $2,000 loses about $456. Same percent, ten times the money.',
  badRun:
    'Six bars from 100 down to about 59, one for each of five losses of 10% in a row, with the climb back to 100 needing about 69%.',
  exitLine:
    'A price line falling to a stop-loss 5% under the buy price: buy at 100, stop at 95, and a risk of $10 divided by 0.05 gives a $200 position.',
  twoCharts:
    'Two small charts side by side, Bitcoin and Solana, both falling over the same days, 6 to 11 October.',
  fakeHeadline:
    'A made-up post from an official-looking account saying funds are approved, marked not true: the account was hacked.',
  peekPicture:
    'The lesson’s four topics as a numbered path: the bigger picture, fear and greed, checking a headline, news that lasts.',
  hoursBars:
    'Twenty-four bars, one for each hour of the day in UTC, of Bitcoin’s average trading on Bybit’s spot market over 28 days in November 2025: the busiest hour, 14:00, about 740 BTC, and the quietest, 22:00, about 330.',
  weekBars:
    'Two bars: an average weekday traded about 13,500 BTC and an average weekend day about 7,800 BTC, about 42% less, on Bybit’s Bitcoin spot market in November 2025.',
  quietCandle:
    'One hourly candle, Bitcoin on Bybit’s spot market, 20 November 2025, 23:00 UTC: it opened at $88,071 and closed at $86,629, a low of $86,550, 1.6% lower, the widest 23:00 hour of the month.',
  rangeBox:
    'A day’s candle with its high of 104,205 and its low of 100,289: the range is the gap between them, 3,916.',
  twoRanges:
    'Two bars for the same day: Bitcoin’s range was about 3.9% of its close and Dogecoin’s about 6.7%.',
  peekQuiet:
    'The lesson’s four topics as a numbered path: busy and quiet hours, thin queues, a day’s range, costs that add up.',
  marginBar:
    'A 10x position of $1,000 drawn as a wide bar, with its $100 margin, a tenth of it, as a small bar under it: the cushion that losses come out of first.',
  forcedSell:
    'A queue of buyers waiting, best price first: a forced sell takes them one by one, the nearest two already taken, and the price slips down the queue.',
  cascadeLoop:
    'Four steps in a loop: the price falls, liquidations are reached, forced sells follow, the price slips lower, and round again.',
  twoLeverageSizes:
    'Two bars for the same 6% fall on $100 of margin each: a 2x position of $200 loses $12, a 10x position of $1,000 loses $60, which is 60% of the margin.',
  peekChain:
    'The lesson’s four topics as a numbered path: a big size on a small margin, a forced close, a chain reaction, your limits.',
  peekStops:
    'The lesson’s four topics as a numbered path: a trigger, not a price; a stop-loss; a jump past the stop; where to find it.',
  stopNight:
    'A price line sliding down in the night under a moon: overnight the price slides, and no one is watching the screen.',
  stopTrigger:
    'A price line falling from 80.00 to a dashed stop line at 76.00, where a bell rings: nothing happens until the price reaches the stop, and it wakes at a price.',
  stopToMarket:
    'Three boxes in a row: a stop sell waits, the price hits 76.00, a market sale follows at once at the best bid, usually near 76.00 and often a little below.',
  stopLossLine:
    'SunCoin at 80.00 as a solid line and a dashed stop-loss sell at 76.00 under it, 5% below: a sell that waits below the price, which limits a loss and does not remove one.',
  stopWhere:
    'Two panels: on Spot, the Exits section with a Stop loss field and TP/SL on your coins, with no Stop tab; on USDT Perpetual, the Stop tab with a stop sell below and a stop buy above.',
  limitVsStop:
    'Two small charts: a limit sell waits above the price, for a better price; a stop sell waits below it, for a worse price. A limit is about the price, a stop is about the moment.',
  stopGap:
    'A price falling fast through a dashed stop line at 76.00 and landing at 75.60, in made-up numbers: after a stop wakes it takes what is on offer, so a stop is not a promised price.',
  gapCandle:
    'One hourly candle of Bybit’s Bitcoin perpetual, 8 November 2022, 19:00 UTC: open 18,591.5, high 18,712.5, close 18,250.5 and a low of 16,800, about 9.6% under the open, with a dashed line for a stop at 18,000.',
  peekOrderPlan:
    'The lesson’s four topics as a numbered path: the three parts of a plan, is the trade worth the risk, exits together, placing a plan and buying.',
  planThree:
    'Zoe’s note with three boxes: In, buy 80.00; Out up, sell 88.00; Out down, sell 76.00. Three decisions made before the click, and a note with one line is not yet a plan.',
  takeProfitLine:
    'SunCoin bought at 80.00 as a solid line and a dashed take-profit sell at 88.00 above it, 10% higher: a sell that waits above the price, a gain chosen in advance.',
  sizeFromRisk:
    'The loss you accept divided by the stop distance gives how much to buy, from Lesson 17: a wider stop means a smaller size, and the order form shows an estimate under each exit.',
  rewardRisk:
    'A price line at the entry 80.00 with a dashed target at 88.00, 8.00 above, and a dashed stop at 76.00, 4.00 below: the gain you hope for against the loss you accept is 2 to 1.',
  exitPair:
    'A take-profit sell at 88.00 and a stop-loss sell at 76.00 joined by or, both on the same 2.5 SunCoin under one lock: when one fires, the other is cancelled.',
  staleOrder:
    'A clock and a panel, weeks later: two waiting sells still in Orders at the same prices with the coins still locked. A plan you dropped can still be waiting, so open the Orders tab now and then.',
  peekExposure:
    'The lesson’s four topics as a numbered path: how open trades add up, how much of the account is at risk at once, where the stop sits against the liquidation price, what to do when it is too much.',
  threeTrades:
    'Zoe’s account of $2,000 with three open trades, each risking $20: together $60 is at risk, 3% of the account, and the account feels all three at once.',
  liqBeyondStop:
    'SunCoin at 80.00 on a 10x long, with a dashed stop at 76.00 and a dashed liquidation line at about 72.00 below it: a stop at 70.00 comes too late, so the stop must sit before the liquidation.',
  rangeBand:
    'Two weeks of daily bands for two made-up coins, both at 100: CalmCoin’s bands are short, about 3 a day, and StormCoin’s are tall, about 9 a day.',
  stopNoise:
    'StormCoin entered at 100 with a usual day about 9 wide shown as a shaded band: a stop at 95 sits inside it, so an ordinary day hits it, and a stop at 88 sits past it.',
  twoCoinSizes:
    'The same $20 at risk on two coins at 100: CalmCoin with a gap of 4 buys 5 coins, StormCoin with a gap of 12 buys 1.67 coins, so the wilder coin gets the smaller size.',
  quietThenWild:
    'Bitcoin’s daily range on Bybit spot as a share of the close: 11 to 13 December about 3.2%, 14 to 18 December about 5.9%, drawn to scale.',
  peekWildCoins:
    'The lesson’s four topics as a numbered path: how coins swing differently, a stop past the usual swing, why a wilder coin gets a smaller size, and measuring again.',
  peekSpreadRisk:
    'The lesson’s four topics as a numbered path: whether coins fall alone, how spreading risk really works, what a stablecoin share does, and limits for a bad week.',
  sameWeek:
    'Nine bars, one for each of our markets, all pointing down: the change from 29 July to 5 August 2024 was Bitcoin −19.1%, BNB −19.1%, XRP −18.8%, Cardano −22.6%, Dogecoin −26.5%, Ether −27.1%, Avalanche −27.6%, Solana −28.9% and Chainlink −29.9%.',
  togetherApart:
    'Two pairs of lines: on the left two coins rise and fall together, like boats tied to one rope; on the right two coins move apart, one rising as the other falls.',
  mixBars:
    'Zoe’s $1,000 as one bar: 50% a large coin, 30% a smaller coin, 20% a stablecoin. On a bad day they fall 10%, 20% and 0%, and the mix loses 11%, which is $110.',
  driftPie:
    'Two bars of Zoe’s mix: before, $500, $300 and $200 of $1,000, which is 50%, 30% and 20%; after the smaller coin doubled, $500, $600 and $200 of $1,300, so the smaller coin is about 46% of the money.',
  fourWindows:
    'One price line seen through four nested dashed windows, from the widest to the narrowest: months for a position trader, days for a swing trader, hours for a day trader and minutes for a scalper. The same coin, a different clock.',
  fares:
    'Two rows of bus tickets: many rides a day pay many tickets, two rides a week pay two. Every trade pays its fee like a ticket, whatever the move.',
  peekSpeeds:
    'The lesson’s four topics as a numbered path: what the four speeds are, how long each one holds, what each speed costs, and which risk grows with time.',
  weekGrids:
    'Two blank weeks as grids, seven days across and four parts of the day down. Lena’s week is dark with a few small amber gaps. Zoe’s has long amber blocks on most mornings. The week decides what is possible.',
  pot: 'Two pots on the stove. A simmer needs a glance now and then. A fast boil needs you at the pot, stirring.',
  twoAccounts:
    'The same 2% gain as two bars: $10 on a $500 account, a short bar, and $100 on a $5,000 account, a bar ten times as long. Same percent, ten times the dollars.',
  desk: 'What each speed asks of the desk. Faster speeds want a screen, a steady link and no interruptions. Slower speeds fit a phone and an alarm you set yourself. Tools are the easiest limit to fix.',
  fourQuestions:
    'Four tiles, four questions: hours, how many can I give; nerves, how do I feel; money, how big is it; tools, what do I have. Four answers point to a speed.',
  peekFit:
    'The lesson’s four topics as a numbered path: your hours, your nerves, your money, and testing a speed on paper.',
  twoReceipts:
    'Two receipts that look alike, both a loss of about $10. Mia’s lists an entry at 15.00 and a stop, a target and a size written first. Leo’s says he bought on a feeling, had no stop and sold in a hurry. Only Mia can say what to change.',
  tradePlanCard:
    'A trade plan card with four numbered lines to fill in before the click: entry, stop, target and size.',
  checklist:
    'A pre-trade checklist of five yes-or-no questions: bigger picture looked at, entry set, stop set, size from my loss, target set. One no means wait.',
  journalTab:
    'The Journal tab under the chart: two columns, Time and Text, newest line first, and a pencil in the header to add your own line. Three lines are shown: the plan, the fill and the stop.',
  journalPattern:
    'Five days of journal lines, three of them the same slip, bought above my price, marked in amber. Read what repeats, then test it.',
  peekTradePlan:
    'The lesson’s four topics as a numbered path: the trade plan, what you ask first, how to review the trade, and why a few trades prove little.',
  chartRecord:
    'A page of daily candles with no labels and a question mark where the next one would be: a chart is a record of the past, not a crystal ball.',
  peekChartIdeas:
    'The lesson’s four topics as a numbered path: what chart reading is, why known news is in the price, why trends carry on, and what a chart cannot promise.',
  footprints:
    'A line of footprints in sand heading right, the last ones fading, with a question mark where they might stop: they show where someone walked and which way, not where they will stop.',
  knownNews:
    'A price line rising toward a circled calendar date and then flat on the day: a date everyone knows is mostly priced in before it arrives.',
  crowdSame:
    'Three people with a similar curve above each, a fall, a pause and a bounce: similar feelings can leave similar shapes, as a tendency and not a rule.',
  chartCannot:
    'One candle shows what happened, with three faded tags beside it for what it cannot say: why price moved, what comes next and how much you can lose.',
  peekReadCandle:
    'The lesson’s four topics as a numbered path: what the length of a body shows, what a long wick shows, how hours build one day, and how to read where a candle closed.',
  twoCandles:
    'Two real Bitcoin days side by side: 20 August 2026, a long green body that closed far from its open, and 23 January 2026, a tiny body with wicks at both ends that closed near its open.',
  bodyWick:
    'One green candle with its parts named: the upper wick above the body, the body from the open to the close, and the lower wick below it. The lengths are what you read.',
  candleShapes:
    'Four real Bitcoin days, each drawn to its own range: 20 August, a long body; 21 November, a long lower wick; 23 January, a small body with wicks at both ends; 14 April, a red candle with a long upper wick.',
  hoursToDay:
    'The 24 hourly candles of 21 November 2026 on one scale, then an arrow to the one daily candle they make: the same open, high, low and close.',
  candleChain:
    'Seven daily Bitcoin candles from 17 to 23 November 2026 in a row, with a dashed amber line from each close to the next open at the same price: each candle opens where the last closed.',
  peekSwingPoints:
    'The lesson’s four topics as a numbered path: swing points, higher or lower, up, down or sideways, and late signs.',
  zigzag:
    'A zigzag price line whose tops and bottoms both climb, with a dashed guide through the tops and another through the bottoms.',
  swingLate:
    'Five real Bitcoin daily candles from 15 to 19 April 2026, the middle one, 17 April, dotted as the swing high with the two after it labelled stay lower, and the newest slot on the right labelled today, not yet.',
  stairs:
    'Two small staircases of made-up SunCoin prices: swing highs 70.00 then 74.00, a step up of 4.00, and swing lows 62.00 then 65.00, a step up of 3.00.',
  peekReadChart:
    'The lesson’s four topics as a numbered path: a trend line, waiting for a sign, a stop from the chart, and five steps.',
  trendRamp:
    'A price line riding above a straight amber ramp that joins two dots, the lows of 16 April and 29 April, with the caption two lows draw the line.',
  stopFromLow:
    'Three levels of made-up SunCoin prices, top to bottom: bought 80.00, swing low 76.00, and a stop at 75.50 a little under the low, with a small gap between them labelled room.',
  fiveSteps:
    'Five numbered steps in a row: the clock, the swing points, the line, your stop, and act or wait, with the caption skipping is a choice.',
  peekDoji:
    'The lesson’s four topics as a numbered path: a small body, the doji and its two odd shapes, why the place matters, and waiting for the close.',
  tugOfWar:
    'A rope with a flag in the middle, pulled far to the left and far to the right, with the flag ending where it began and the caption a lot of effort, no winner.',
  dojiFamily:
    'Three made-up candles with a thin body, each drawn to its own range: a plus with lines on both sides, a T with a long line below, and an upside-down T with a long line above, with the caption open and close nearly equal.',
  forming:
    'One made-up candle at three moments of a day: at 06:00 a long body, at 14:00 a long body with a long line below, and at 24:00 a T with a thin body, with the caption the shape can change all day.',
  peekHammer:
    'The lesson’s four topics as a numbered path: the hammer and the shooting star, why the place matters as much as the shape, why you wait for the next candle, and where a stop goes.',
  hammerShape:
    'A drawn hammer after three falling candles: a small body in the upper part, a lower wick at least twice the body, and little or no wick above, with the caption long tail below, after falls.',
  starShape:
    'A drawn shooting star after three rising candles: a small body low in the range, an upper wick at least twice the body, and little or no wick below, with the caption long tail above, after rises.',
  threeCandles:
    'Three made-up SunCoin candles on one scale, labelled A, B and C: A has a long wick above, B has a big body and short wicks, and C has a small body and a long wick below.',
  placeMatters:
    'Two small charts side by side with the same candle, a small body and a long lower wick: on the left it comes after falling candles, on the right after rising candles, with the caption same shape, another place.',
  confirmStep:
    'A hammer, a dashed line at its high, and the next candle closing above that line, with the caption a close above its high is a sign.',
  hammerStop:
    'A hammer, the next candle closing above its high, and a stop line a little under the hammer’s low, with the caption the stop sits under the low.',
  countBars:
    'Four bars in two pairs. Next close higher: hammers 42.1% against any day 49.3%. Next close lower: stars 61.1% against any day 50.4%, with the caption a clue, not a promise.',
  peekEngulf:
    'The lesson’s four topics as a numbered path: two candles, a body covered, wait and plan, and not a promise.',
  bullEngulf:
    'Made-up candles: two falling, a small red one from 100 down to 96, then a green one from 96 up to 101. A dashed line at the red open, 100, sits under the green close, 101, with the caption the new body covers the old one.',
  bearEngulf:
    'Made-up candles: two rising, a small green one from 100 up to 104, then a red one from 104 down to 99. A dashed line at the green open, 100, sits above the red close, 99, with the caption the new body covers the old one.',
  engulfStop:
    'An engulfing pair, a dashed line at its high, the next candle closing above that line, and a stop line just under the pair’s lowest low, with the caption the stop sits under the pair.',
  countBarsEngulf:
    'Four bars in two pairs. Next close higher: bullish engulfings 51.5% against any day 49.3%. Next close lower: bearish engulfings 41.5% against any day 50.4%, with the caption a clue, not a promise.',
  peekVolume:
    'The lesson’s four topics as a numbered path: what volume is, how to tell high from low, how it goes with the size of a move, and why it is one exchange’s number.',
  volumeBars:
    'Twelve made-from-real-numbers bars, one a day, for Bitcoin’s volume from 3 to 14 March 2023, each green or red as its candle was, with the bar of 10 March ringed, and the caption real numbers; the app draws no bars.',
  volumeUsual:
    'The same twelve bars of Bitcoin’s daily volume, 3 to 14 March 2023, with the five days before 10 March bracketed under a dashed line at their average, 3,824, and the bar of 10 March ringed, with the caption real numbers; the app draws no bars.',
  volumeColour:
    'Two bars of the same height, one green for an up candle and one red for a down candle, with the labels same height, same amount traded and the caption colour = the candle; height = amount.',
  volumeVsAverage:
    'Two made-up bars, a small coin at 800 and Bitcoin at 8,000, each beside a dashed line at its own usual and each about twice that line, with the labels both about 2x their usual and the caption judge a coin against itself.',
  countBarsVolume:
    'Four bars in two pairs, days with a crowd (at least 1.5 times their usual) against thin ones (under 1 times). Next close higher: loud 58.8%, quiet 51.7%, against any day 49.3%. Next close lower: loud 33.3%, quiet 42.6%, against any day 50.4%, with the caption dashed: any day, 49.3% and 50.4%.',
  venueBars:
    'Three made-up bars of different heights for one coin on Exchange A, Exchange B and Exchange C, with the label one coin, three volumes and the caption made up: each place counts its own.',
  symbolBarStat:
    'A drawn copy of the symbol bar’s Volume (base) stat with a made-up total, an arrow from a row of candles up to it, and the caption a sum for the candles loaded.',
  peekFloors:
    'The lesson’s four topics as a numbered path: what a floor and a ceiling are, why price turns at the same place, how to find one from swing points, and why a level can still give way.',
  floorCeiling:
    'A made-up price bouncing between a dashed floor and a dashed ceiling, three bounce marks on each, with the labels ceiling and floor and the caption bounces, but a level can break.',
  memoryOrders:
    'A made-up price turning at a dashed ceiling, small order tags stacked at the line and just above it, and a thought bubble of that price, with the caption orders often wait near it.',
  peekZones:
    'The lesson’s four topics as a numbered path: a band, not a line, round numbers, roles that can flip, and did it hold.',
  levelBand:
    'Three made-up candles whose highs sit at about the same height, a dashed band across their tops, with the label zone and the caption a band, not a line.',
  roundNumber:
    'A made-up price falling to a dashed line at a big round number and hovering around it, with the label round number and the caption price near a round number.',
  flipZone:
    'A made-up price falling under a dashed band, climbing back up to its underside without passing it, then rising above it, with the label old floor and the caption a floor can turn into a ceiling.',
  countBarsRound:
    'Two bars of swing points near a round number: 12.2% within 50 of a multiple of 1,000 and 9.9% within 250 of a multiple of 5,000, each against a dashed line at 10.0% that luck gives, with the caption dashed: what luck gives, 10.0%.',
  countBarsHold:
    'Four bars in two pairs. Held three days: levels 53% against spots 3% away 52%. Held five days: levels 37% against spots 3% away 44%, with the caption a small, overlapping sample.',
  peekBreakouts:
    'The lesson’s four topics as a numbered path: close beyond, false breaks, our count, retest holds.',
  closeAbove:
    'A made-up price climbing in steps to a dashed line labelled ceiling and ending just over it, with the label close and the caption a close beyond the line.',
  breakBack:
    'A made-up price pushing up through a dashed ceiling, labelled through, then falling back under it, labelled back under, with the caption through, then back under.',
  breakRetest:
    'A made-up price breaking above a dashed level, coming back down to touch it, labelled retest, then rising again, with the caption a return to the old level.',
  stopsBeyond:
    'A flat dashed ceiling line with several small stop tags just above it and an arrow of price pushing up through them, the next tags tipping over, with the caption made up: stops wait past a level.',
  countBarsBreak:
    'Two bars of false breakouts, closed back under the top. Under 1% beyond the level: 25 of 40 false. 1% or more beyond: 20 of 55 false. A dashed line at all: 45 of 95 (47%), with the caption our recipe: small, overlapping.',
  volumeBreaks:
    'Two bars, Solana on 18 September at 2.60x and Bitcoin on 13 August at 1.42x, each against one dashed line at the usual, 1x, with the caption usual = the five days before.',
  peekLevelPlan:
    'The lesson’s four topics as a numbered path: bounce or break, the stop beyond, the target at the next level, skip the middle.',
  levelTrade:
    'A floor zone and a ceiling zone as two dashed bands, with three dashed plan lines: in at the top of the floor zone, stop just under it, out just under the ceiling zone, and a faded dot with a question mark between the zones, with the caption in, stop and out from the zones.',
  slopingFloor:
    'Five candles climbing a rising dashed band, the last one closing under it, with the label close under and the caption a rising floor is still a band.',
  peekDips:
    'The lesson’s four topics as a numbered path: a dip or a turn, a bounce in a fall, the last swing, not an all clear.',
  dipOrTurn:
    'Two small panels of made-up prices. Left, a climb with a dip that stays above a dashed fence at the last swing low. Right, a fall with a bounce that stops under a dashed fence at the last lower high. An arrow past each fence is captioned a close beyond, under the caption the fence: the last swing point.',
  countBarsBounce:
    'Three bars out of 40 big bounces: 19 of 40 under again, 9 of 40 past the old peak, 12 of 40 neither, with the caption our recipe: small, overlapping.',
  peekCycle:
    'The lesson’s four topics as a numbered path: four phases, a base and a climb, a stall and a fall, labels that come late.',
  cycleLoop:
    'A loop of four parts joined by arrows: base, climb, stall, fall. The base is lit, with the caption Bitcoin, 5 July to 18 August 2026: 61,308.80 to 66,968.50.',
  seasons:
    'Four columns tying each season to a part of the map: winter to base, spring to climb, summer to stall, autumn to fall, each with a small line of its shape, under the caption a map, not a calendar.',
  phaseBars:
    'Four bars of the typical daily volume in Bitcoin for each part: base 6,938, climb 7,236, stall 7,308 and fall 14,490, with the caption drawn from real numbers, the app draws no volume bars.',
  cycleLengths:
    'Four bars of how many days each part lasted: base 45, climb 34, stall 37 and fall 53 so far, with the caption no calendar, no fixed length.',
  peekLean:
    'The lesson’s four topics as a numbered path: your lean, set by swings, the flip price, a line helps.',
  leanBend:
    'A drawn road with one bend and a small figure leaning into it, with a dotted marker labelled flip price where the road straightens, under the caption a lean, until the flip price.',
  flipSteps:
    'Three boxes, up, neutral and down, joined by arrows. Up to neutral: first close under the last low. Neutral to down: a lower high and a lower low. Down to neutral: a close over the last lower high.',
  downLine:
    'A drawn falling zigzag with a dashed line sloping down over two of its tops and a third top just under the line, with the caption two highs draw the line.',
  countBarsLean:
    'Two bars of 32 first closes under the last swing low: 14 closed 5% higher first and 18 closed 5% lower first, then a thin second pair, 37 and 35 of 73, for the last two highs and lows, with the caption small, overlapping sample.',
  peekFullRead:
    'The lesson’s four topics as a numbered path: three charts, name the part, dip or turn, your lean.',
  addedThree:
    'Three small charts side by side: a falling staircase, a bounce under a flat dashed line, and a small dip above a dashed floor, with the questions under them: which part, dip or turn, my lean, and the caption the same read, three times.',
  peekTurnShapes:
    'The lesson’s four topics as a numbered path: double tops, head and shoulders, the neckline, the measured target.',
  measuredMove:
    'A made-up double top for SunCoin, tops 60.00 and 59.00, a dashed neckline at 52.00 and the 8.00 height measured twice, from the top to the neckline and again below it, down to a dotted target at 44.00, with the caption SunCoin, made up.',
  measuredMoveUp:
    'A made-up double bottom for SunCoin, lows 44.00 and 45.00, a dashed neckline at 52.00 and the 8.00 height measured twice, from the low to the neckline and again above it, up to a dotted target at 60.00, with the caption SunCoin, made up.',
  headShoulders:
    'A made-up head and shoulders for SunCoin: a left shoulder, a higher head and a right shoulder over a flat dashed neckline at 36.00, with the caption SunCoin, made up.',
  countBarsNecklines:
    'Two pairs of bars out of 85 closes beyond a neckline: reached the target 47 of 85 against 56% for random days, and 20 days later 41 of 85 against 50% for any day, with the caption our recipe: small, overlapping.',
  peekPauseShapes:
    'The lesson’s four topics as a numbered path: the box, the rising wedge, the falling wedge, do pauses go on?',
  pauseShapes:
    'Three made-up shapes for SunCoin side by side: a box between two flat dashed lines, a rising wedge whose two dashed lines rise and close in, and a falling wedge whose two dashed lines fall and close in, with the caption SunCoin, made up.',
  channelFlag:
    'Two drawn shapes: a channel, price zigzagging between two parallel rising dashed lines, and a flag, a steep climb followed by a short tilted box of two parallel dashed lines, with the caption drawn, not a real chart.',
  countBarsPause:
    'Two bars of how often a break went the same way as the move before it: a pause after a move of 10% or more, 22 of 42 (52%), and any day after such a move, 1,802 of 3,390 (53%), with the caption our recipe, overlapping days.',
  peekTriangles:
    'The lesson’s four topics as a numbered path: three triangles, measure the target, which way our count says, a usable triangle.',
  triangleTrio:
    'Three drawn triangles side by side for a made-up coin: ascending with a flat top and rising lows, descending with a flat floor and falling tops, symmetrical with both lines leaning in, with the caption made up: the lines decide the name.',
  triangleLines:
    'A triangle with its flat side marked floor or ceiling, Lessons 37 and 38, its sloped side marked trend line, Lesson 32, and an arrow out marked a close beyond, Lesson 39.',
  countBarsTriangles:
    'Three pairs of bars, ours against a random day: ascending triangles went up 8 of 19 (42%) against 46%, descending went down 4 of 10 (40%) against 49%, and the target was reached 23 of 36 (64%) against 56%, with the caption our rule, three coins, small and overlapping samples.',
  peekPatternFails:
    'The lesson’s four topics as a numbered path: back inside, rules first, with or against, one chart two shapes.',
  countBarsFailed:
    'Two bars of shape breaks that closed back inside within five days: under 1% beyond the line, 26 of 43, and 1% or more beyond, 39 of 122, with a dashed line at all, 65 of 165 (39%), and the notes a plain 20-day break came back across 723 of 1,304 times, ours small, overlapping days.',
  countBarsShapeLean:
    'Two bars of shape breaks that closed back inside within five days: with the 90 days before them, 31 of 87, and against them, 33 of 75, with the caption a small gap: a question, not a rule.',
  cloudFaces:
    'Three clouds in a row, the middle one shaped like a face, with a question mark above and the caption the cloud never promised one.',
  peekIndicators:
    'The lesson’s four topics as a numbered path: lines from math, averages of closes, crosses counted, not a forecast.',
  fromCandles:
    'A row of candles feeding a small sum box that draws one smooth line, with the caption same candles, same settings, same line.',
  windowSlide:
    'A strip of 20 daily closes with the oldest leaving at the left and a new one entering at the right, an arrow marking one place of slide and the caption add 20, divide by 20.',
  seasonLine:
    'Jagged daily temperature dots with one smooth curve through them tagged season, with the caption the season, not tomorrow’s weather.',
  indicatorKinds:
    'Four icons in a row: an arrow for trend, a gauge for momentum, a stack of coins for volume and a wide bracket for volatility, with this lesson’s trend marked.',
  countBarsCross:
    'Three bars of how often the price was higher 10 days later: after the 10-day line crossed over the 20-day line 53.8%, after it crossed under 57.7%, on any day 51.4%, with the caption our count, Bitcoin spot since July 2021, overlapping days.',
  peekEarlyLate:
    'The lesson’s four topics as a numbered path: always late, short or long, noisy or slow, fit your plan.',
  earlyLate:
    'One made-up price path in white, a smooth amber line trailing behind it with the gap marked late, and a dashed line a little ahead that zigzags, tagged more false alarms.',
  windVanes:
    'A small weather vane tagged 5 that swings at every gust beside a heavy windmill tagged 50 that turns late and steadily, with the caption a line’s length is its weight.',
  weightBars:
    'Three rows of bars, how much each close counts: a 5-day line of five bars at 0.2 each, a 20-day line of twenty bars at 0.05 each, and a 20-day EMA sloping from 0.095 to 0.014, newest on the right.',
  lagBars:
    'Three bars for the days to the first close back above each line after a major low, with the share of the climb already gone: the 5-day line 2 days and 28%, the 20-day line 7 days and 40%, the 50-day line 11 days and 45%, with the caption Bitcoin, about 30 lows, hindsight.',
  peekPriceVolume:
    'The lesson’s four topics as a numbered path: price lines, crowd lines, a running total, agree or not.',
  climbVolume:
    'Bitcoin’s closes from 8 April to 10 May 2026 as a line rising from 70,743 to 82,216, with a volume bar for each day under it and two dashed averages: about 11,440 coins a day for 9 to 15 April and about 7,380 for 4 to 10 May, with the caption drawn from real numbers, the app draws no volume bars.',
  shopDoor:
    'A shop shelf with a price tag marked price, what one pays, and a crate leaving it marked volume, how much leaves.',
  obvSteps:
    'A table of five real Bitcoin days, 4 to 8 May 2026, with each close, an up or down arrow, the day’s volume and the running total: 11,030, 18,041, 26,032, 17,739 and 25,373, with the caption up adds, down takes away.',
  obvPanel:
    'Two panels, Bitcoin on 12 August 2025 and LINK on 8 August 2025, each with its close above its on-balance total and a dashed line at the total’s early high: the total sat 55,500 BTC under it for Bitcoin and 2.6 million under it for LINK.',
  vwapPull:
    'Five candles of different heights, each with a volume bar, the tallest bar under the highest candle, a grey dashed plain average and an amber dashed VWAP pulled toward the biggest crowd.',
  oneOpinion:
    'On the left, one price path with three amber lines hugging it, tagged 3 lines, 1 opinion. On the right, a price line beside a crowd line, with the caption mix kinds: price, crowd, and keep your plan.',
  countBarsCrowd:
    'Three pairs of bars, higher 5 days later after a 20-day high close, a loud day against a quiet one: Bitcoin 57.4 against 39.5, Solana 67.1 against 59.4, LINK 50.0 against 46.0, each beside a dashed line for every 20-day high close, with the caption 12 comparisons, 10 lean this way.',
  peekFibLevels:
    'The lesson’s four topics as a numbered path: where the numbers come from, a share given back, two clicks, just a mark.',
  ladderDip:
    'A made-up climb from a low up to a high and then a dip, with five dashed lines under the high at 23.6%, 38.2%, 50%, 61.8% and 78.6% of the climb, with the caption lines at shares of the climb.',
  fibNumbers:
    'The row 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 with an arrow from 34 to 55, and the sums 34 ÷ 55 about 0.618 and 21 ÷ 55 about 0.382, with the note 0.5 is just half.',
  legSplit:
    'One bar of 411 climbs split in two: 129 (31%) whose dip fell under the low and undid the climb, and 282 (69%) whose low held, for Bitcoin, Solana and Chainlink since 2021.',
  dipDepths:
    'Ten bars counting the 282 dips by how much of the climb they gave back, from none to all: 1, 2, 12, 32, 41, 35, 43, 54, 31 and 31, the busiest tenth in amber, with five dashed marks and a faint ladder moved 4 points.',
  peekLineUp:
    'The lesson’s four topics as a numbered path: what a line-up is, which two points, one opinion, look then plan then wait.',
  lineUp:
    'An old floor drawn as a band with a thin dashed line inside it, labelled lines up, and a second thin dashed line well above it, labelled far from it.',
  lineBars:
    'Two bars from our count of dips at the 38.2, 50 and 61.8 lines: lined-up levels, 59 of 289, 20.4%, and levels not lined up, 53 of 360, 14.7%, with the note that most dips ended elsewhere.',
  peekFibTargets:
    'The lesson’s four topics as a numbered path: copy the move, three clicks, how often reached, sell in pieces.',
  extProject:
    'A made-up climb from a low to a high and a dip, with a bracket on the first move, a bracket of the same size copied up from the dip low, and three dashed lines above the old high at 1.0, 1.272 and 1.618 times the move, with the caption first move, copied up.',
  extMirror:
    'The same drawing upside down: a fall from a high to a low and a bounce, with a bracket of the first move copied down from the bounce and three dashed lines at 1.0, 1.272 and 1.618 times the move, with the caption first move, copied down.',
  targetBars:
    'Three bars from our count of 282 dips: a target one first move above the dip low came before a close under the dip low 48% of the time for the 1.0 line, 41% for 1.272 and 32% for 1.618, each with a white tick for a stop that fires on a touch, at 42%, 36% and 28%.',
  scaleOut:
    'Six made-up coins in two rows of three: the first row marked sell at 70.00, the second sell at 75.44, with one dashed stop line at 47.00 under both rows.',
  peekMomentumRsi:
    'The lesson’s four topics as a numbered path: the speed of price, RSI from 0 to 100, the 70 and 30 marks, a weaker push.',
  pushGauge:
    'Eleven made-up candles climbing, with a dashed line at the oldest close, a short one at the newest close and a bracket between them marked gap, with the caption now minus 10 ago.',
  speedometer:
    'A dial with an amber needle marked now, and a road arrow running off its right side marked the road ahead is not on the dial, with the caption how fast now.',
  rsiGauge:
    'A half-dial from 0 on the left, all down, to 100 on the right, all up, with the needle straight up at 50, even, and the caption share of the movement that was up.',
  rsiMarks:
    'The same half-dial with the stretches from 0 to 30 and from 70 to 100 lit in amber and labelled 30 and 70, the needle at 50, the note 0 = all down, 100 = all up, and the caption the 30 and 70 marks.',
  upDownBars:
    'Bitcoin, 14 daily changes: fourteen bars for the days from 6 to 19 August 2026, seven up days above a line and seven down days below it, each marked in dollars: 334.60, 595.60, 40.10, 55.10, 929.10, 376.70, 112.30, 2.60, 446.30, 45.90, 184.60, 1,632.70, 192.80 and 4,612.40.',
  countBarsRsi:
    'Three pairs of bars, higher 10 days later after an RSI over 70 against any day: Bitcoin 67.9 against 50.6, Solana 57.9 against 47.7, LINK 56.8 against 47.2, with the caption days overlap, a tendency, not a rule.',
  peekMacd:
    'The lesson’s four topics as a numbered path: the fast line minus the slow, the signal line, the gap bars, a cross and the zero line.',
  macdParts:
    'Two smooth lines, a fast one in amber and a slow one in white behind it, with a bracket marked fast minus slow at their right end, and under them one line drawn from that gap round a dashed zero, with the caption the gap, drawn as one line.',
  twoRunners:
    'Two runners on one oval track, a sprinter in amber ahead and a jogger in white behind, with a bracket between them marked the gap and the caption one track, one gap.',
  countBarsMacd:
    'Three bars for Bitcoin, higher 10 days later: after a cross up 52.2, after a cross down 55.1 and on any day 50.9, with the caption days overlap: a tendency, not a rule.',
  peekSpeedPlan:
    'The lesson’s four topics as a numbered path: agree or clash, the same closes, a flat stretch or a trend, a plan that sets the size.',
  twoThermometers:
    'Two thermometers on one wall with a window between them, one reading 22 and the other 24, with the words same air and one room.',
  peekBands:
    'The lesson’s four topics as a numbered path: an average and a gap, wide or narrow lines, not a fence, a touch is no signal.',
  distanceBars:
    'SunCoin, made up: four closes, 96, 104, 96 and 104, round a dashed average line at 100, each with a bar showing it sits 4 from the average, with the caption average 100: every close is 4 away.',
  bandLines:
    'Made-up candles with three lines round them, a white middle line and two amber outer ones, close together on the left and far apart on the right, with the captions top, middle and bottom line and close: calm, far apart: wild.',
  bandsInside:
    'A grid of 100 small squares, 87 amber and 13 grey, marked 87 inside, 13 outside, of 100 closes, with the caption 3 coins, daily closes, Bybit spot.',
  countBarsBands:
    'Two pairs of bars after a first close beyond a line: back to the middle in 10 days, 44.7 after a close over the top line and 33.9 after one under the bottom line, and the next close also beyond, 62.1 and 53.7, with the captions amber: over the top line, white: under the bottom line, and 132 and 121 events, Bybit spot.',
  peekSqueeze:
    'The lesson’s four topics as a numbered path: a calm and what comes after, which way, a close and not a poke, a plan first.',
  countBarsSqueeze:
    'Three bars: after a squeeze, wider swings followed 74.5% of the time; after any very calm stretch, 80.4%; after any day, 48.5%, on Bitcoin, Solana and LINK.',
  countBarsPoke:
    'Three bars: after a squeeze, 36% of first closes beyond a band were followed by a close back inside; 10 days later 66.7% had gone further the same way, against 50.2% for any first close beyond a band.',
  peekAtr:
    'The lesson’s four topics as a numbered path: true range, the 14-day ATR, a stop at some multiple of ATR, swings carry on.',
  fixedStops:
    'Three bars for a stop 3% under the close, reached within five days: Bitcoin 54, Solana 75 and LINK 75, with the captions reached within 5 days and the same 3%, three very different coins, Bybit spot, daily.',
  trueRange:
    'One made-up SunCoin candle that opened at 54.00 after a close of 50.00, with three dashed lines for its high, its low and yesterday’s close and three arrows between them: high minus low 4.00, high minus yesterday’s close 6.00 (lit) and yesterday’s close minus low −2.00, with the caption the biggest counts: 6.00.',
  atrSmooth:
    'Fourteen short made-up bars and one tall amber bar, with a white line that sits across the short ones and steps up a little at the tall one, with the captions one wild day lifts the line a little, by a 14th of how far it beat the line.',
  atrStops:
    'Three bars for a stop 1, 2 or 3 ATRs under the close, reached within five days: 44.4, 15.7 and 6.0, with the captions reached within 5 days, 5,603 days, Bitcoin, Solana and LINK ended close, Bybit spot, daily.',
  atrStopSum:
    'Made-up SunCoin: a white entry line at 100.00, two brackets of ATR 4.36 under it and an amber dashed stop line at 91.28, with the captions stop 2 × ATR below the entry and before fees and any fill below the stop.',
  countBarsTarget:
    'Four bars of days a target or a stop the same distance from the close was touched within five days: at 1 × ATR target 43.4 and stop 44.4, at 2 × ATR target 16.6 and stop 15.7, with the captions a distance, not an edge, and 3 coins, 5,603 days.',
  atrBars:
    'Bitcoin’s daily candles from 1 to 6 December 2026, each with a white bar of its true range under it and an amber line that climbs from the ATR of 2,827 to 3,940, with the caption bars: true range · line: ATR.',
  squeezeExits:
    'Made-up candles with three lines round them, close together on the left and then opening: one path of closes climbs over the top line, the other falls under the bottom line, with the caption same calm, two ways out.',
  clashPanes:
    'Rising candles, and under them an amber RSI line high above its dashed 70 line, marked RSI 80.1, and a row of white gap bars that keep getting taller, marked MACD gap still wider, with the caption two lines, two readings.',
  countBarsAgree:
    'Three groups of three bars, higher 10 days later after both lines leaned up, both leaned down, and on any day: Bitcoin 55, 48 and 52, Solana 50, 48 and 48, LINK 44, 48 and 47, with the caption days overlap, a tendency, not a rule.',
  countBarsWedges:
    'Four pairs of bars, ours against a random day: rising wedges broke down 17 of 22 (77%) against 65%, falling wedges broke up 12 of 18 (67%) against 60%, the target was reached 23 of 40 (58%) against 63%, and 20 days on the textbook way 15 of 40 (38%) against 50%.',
  stopLimitFork:
    'A trigger forking in two: a plain stop fills at once with no fixed price, and a stop-limit places a limit order, which gives your price or no fill. A stop-limit is not available here.',
  peekSize:
    'The lesson’s four topics as a numbered path: position size, the same move on two sizes, risk per trade, working out the size from the exit.',
  peekFocus:
    'The lesson’s four topics as a numbered path: split focus, the costs of trades, what spreading does for risk, a plan of three lines.',
  peekHype:
    'The lesson’s four topics as a numbered path: why a fast surge is a warning, how a pump-and-dump works, six checks, why passing proves nothing.',
  peekOrders:
    'The lesson’s four topics as a numbered path: market orders, limit orders, the costs of a trade, a waiting order on the chart.',
  peekOwnership:
    'The lesson’s four topics as a numbered path: why Bitcoin exists, one ledger copied, nodes and blocks, no one in charge.',
  peekSwings:
    'The lesson’s four topics as a numbered path: swings both ways, news and hype, thin or deep markets, check the coin.',
  peekStyle:
    'The lesson’s three topics as a numbered path: trading or investing, spreading money, your time, nerves and goals.',
  peekCoins:
    'The lesson’s four topics as a numbered path: coin or token, kinds of token, altcoins and swings, check fast gains.',
  peekStable:
    'The lesson’s four topics as a numbered path: steady coins, three kinds, park and pay, not a promise.',
  peekWallets:
    'The lesson’s four topics as a numbered path: keys not coins, who holds the key, the recovery phrase, hot and cold.',
  peekFees:
    'The lesson’s four topics as a numbered path: send to confirmed, why fees move, a real fee spike, check the fee.',
  peekDapps:
    'The lesson’s four topics as a numbered path: using an exchange, DApps and swaps, pools set prices, stay safe.',
  peekFirstBuy:
    'The lesson’s four topics as a numbered path: cash to coin, check first, the way back, no hurry.',
  peekPairs:
    'The lesson’s four topics as a numbered path: two names, give and get, coin to coin, the price.',
};

export type Speaker = 'tick' | 'tock';

/**
 * What the learner calls the guides (owner 2026-11-08: Pulin and Berwyn). The ids stay `tick` and
 * `tock` in the code; only these names are shown.
 */
export const GUIDE_NAMES: Record<Speaker, string> = { tick: 'Pulin', tock: 'Berwyn' };

/**
 * The guides' faces (owner's visual Q&A 2026-10-24; `frank` 2026-10-25: eyes straight at the
 * learner, a level mouth, for a plain truth). `worried` is for warnings only (scams, never
 * share your key), never a reaction to a wrong answer: red is never the villain.
 */
export const MOODS = [
  'smile',
  'grin',
  'wink',
  'surprised',
  'curious',
  'thinking',
  'worried',
  'calm',
  'frank',
] as const;
export type Mood = (typeof MOODS)[number];

/** `point`: one arm raised toward the scene, as a presenter does */
export type Pose = 'stand' | 'point' | 'wave';

/** Who presents a card or a question, and how */
export interface Presenter {
  who: Speaker;
  mood: Mood;
  pose?: Pose;
}

export interface LessonLine {
  speaker: Speaker;
  text: string;
}

/** A dated marker on a lesson chart */
export interface ChartMarker {
  /** YYYY-MM-DD (UTC), the candle it sits on */
  date: string;
  text: string;
  position: 'above' | 'below';
}

/**
 * A real mini chart on a card (owner's visual Q&A 2026-10-23): daily candles from our market
 * history (Bybit's USDT perpetual by default, which reaches back before 2021 — spot doesn't), with
 * markers.
 */
export interface ChartScene {
  /** Bitcoin, or Solana for the "smaller coins swing harder" comparison (Lesson 1, owner 2026-11-16) */
  symbol: 'BTCUSDT' | 'SOLUSDT' | 'LINKUSDT';
  /**
   * Which Bybit market the candles come from: `linear` (the USDT perpetual, the default) or `spot`,
   * when the card's text is about a spot trade and its prices must match (Lesson 1's worked long,
   * fact check 2026-11-17)
   */
  category?: 'spot' | 'linear';
  /** The newest candle's date (YYYY-MM-DD, UTC) and how many daily candles end there */
  end: string;
  bars: number;
  markers: ChartMarker[];
  /** Show only up to this date until the learner has answered (the "what happened next?" moment) */
  freezeAt?: string;
  /** A Choose buy or sell plan's price, drawn as a dashed line across the chart */
  planLine?: { price: number; label: string };
  /**
   * A straight line over the candles (Lesson 32's trend line, 2026-12-21), from one dated price to
   * another, drawn in green
   */
  trendLine?: { from: { date: string; price: number }; to: { date: string; price: number } };
  /**
   * More sloped lines (chapter 13, 2026-12-21): wedges and triangles need two on one chart. They are
   * drawn after `trendLine`, and a scene draws at most two sloped lines in all
   */
  trendLines?: {
    from: { date: string; price: number };
    to: { date: string; price: number };
  }[];
  /**
   * Flat levels across the candles (Lesson 38, 2026-12-21): up to 6 dashed horizontal lines, each at
   * one price with a label. Two of them make a band. `planLine` stays for a single plan price
   */
  levels?: { price: number; label: string }[];
  /**
   * Moving-average lines over the candles (Lesson 49, 2026-12-22): up to three simple averages of the
   * closes (Lesson 50 draws three), each worked out exactly as the Indicators menu's SMA works (the mean of the last `length`
   * closes, today's included). The loader asks for `length - 1` candles before the first bar, so a
   * line is full from the first candle shown. The first line is blue, the second orange, the third purple
   */
  lines?: { kind: 'sma'; length: number; label: string }[];
  /**
   * Lines drawn under the candles in their own panes (Lesson 55, 2026-12-22): up to two, in order, each
   * sharing the candles' dates. `momentum` is the Indicators menu's Momentum (Length 10, worked out by
   * the app's own function); `rsi` is Wilder's RSI over 14 days (not in the app: the lessons draw it
   * from the same closes), with its 30, 50 and 70 lines. The loader asks for extra candles before the
   * first bar so a line is settled from the first day shown. `macd` (Lesson 56, 2026-12-22) is the Indicators
   * menu's MACD (12, 26, 9) worked out by the app's own `calculateMacd`: the MACD line, its signal line and
   * the gap bars in the app's colours, with a dashed zero, all in one pane. `atr` (Lesson 60, 2026-12-22) is Wilder's
   * average true range over 14 days (not in the app: the lessons draw it from the same candles), one line in a pane of its
   * own, in the coin's own units; a failed pane request leaves the candles and their markers, which carry its figures
   */
  panes?: { kind: 'momentum' | 'rsi' | 'macd' | 'atr' }[];
  /**
   * Bollinger Bands over the candles (Lesson 58, 2026-12-22): three lines, the 20-day SMA (worked out as the
   * Indicators menu's SMA is) and two population standard deviations above and below it, from `calcBollinger`.
   * Not in the Indicators menu: the lessons draw them from the same closes. The loader asks for the bars and the
   * 19 candles before them in one request, so the lines are full from the first candle shown. The middle line
   * is blue, the outer two purple, their prices to the nearest coin
   */
  bands?: { length: 20; mult: 2 };
  /** What the chart shows, for screen readers */
  label: string;
  /** The drawn picture shown instead when the history can't be loaded */
  fallback: LessonArtId;
  /**
   * A second scene drawn beside this one, each with its coin's name (Lesson 18's two charts). Its
   * `end`, `bars` and markers follow the same rules; it has no `beside` of its own
   */
  beside?: ChartScene;
}

/**
 * One line of a cold open (owner's visual Q&A 2026-10-25): the lines appear one after another, like
 * a trailer, before the Next button shows. A `counter` ticks from `from` to `to`; its `text` is the
 * finished line, which screen readers and reduced motion get straight away.
 */
export type Beat =
  | { kind: 'kicker'; text: string }
  | { kind: 'headline'; text: string; /** the words drawn big and amber */ emphasis?: string }
  | { kind: 'fact'; text: string }
  | { kind: 'counter'; text: string; label: string; from: number; to: number; prefix: string }
  | { kind: 'line'; speaker: Speaker; mood: Mood; text: string };

export interface GuidesMeeting {
  tick: string;
  tock: string;
  /** The line above the list */
  lead: string;
  list: string[];
}

export interface CardPoint {
  label: string;
  text: string;
}

export interface LessonPhoto {
  src: string;
  /** What the photo shows, for screen readers */
  alt: string;
  /**
   * Shown under the image. `null` only where the owner confirmed the rights and chose no credit
   * line: every photo states its attribution decision
   */
  credit: string | null;
}

/**
 * A worked sum under a card (owner 2026-11-17): a guide in glasses says "Let's do the math", then
 * numbered steps, one operation each with its result, and the answer set apart. Every figure comes
 * from the card's own data (the dated candles beside it) and is checked when written.
 */
export interface MathBreakdown {
  /** The guide doing the math, in glasses */
  who: Speaker;
  /** In order: what the step does ("Divide by the start") and the sum ("1.50 ÷ 12.34 = 0.12") */
  steps: { label: string; sum: string }[];
  /** The result in words, highlighted under the steps */
  answer: string;
}

/**
 * A new, harder idea told as an analogy by one guide in glasses (owner 2026-11-17), in place of the
 * guides' chit-chat. It says where the analogy stops matching when that matters.
 */
export interface Analogy {
  who: Speaker;
  text: string;
}

/**
 * The sheet's one label set, in every lesson (owner 2026-11-17): the main button always says
 * Continue, the back link Back, and the summary's button (the last screen that teaches) Finish
 * lesson. A card has no label of its own, so a question-style one can't come back.
 */
export const LESSON_LABELS = {
  next: 'Continue',
  back: 'Back',
  finish: 'Finish lesson',
} as const;

export interface LessonCard {
  title: string;
  /** Pulin or Berwyn, standing in the picture and presenting it (a photo stands alone) */
  presenter?: Presenter;
  /** The picture (a card with a `chart` shows the chart instead; a `meet` card is its own scene) */
  art?: LessonArtId;
  /** A real photograph in place of a drawing (owner 2026-11-08), with its credit */
  photo?: LessonPhoto;
  chart?: ChartScene;
  /** Either plain text (may mark `[[terms]]`), or a short exchange between the two guides */
  text?: string;
  lines?: LessonLine[];
  /** A cold open: lines revealed one by one (a card with beats shows no `text` or `lines`) */
  beats?: Beat[];
  /**
   * The guides introduce themselves (owner 2026-10-25): Tick slides in from the left, Tock from the
   * right, they meet in the middle, then what the lesson will answer fades in
   */
  meet?: GuidesMeeting;
  /** A worked sum under the text (gain, loss, percent): numbered steps, one operation each */
  math?: MathBreakdown;
  /** A new, harder idea as an analogy, told by one guide in glasses (under the text) */
  analogy?: Analogy;
  /** Bold-labelled points under the text ("**Print coins.** Write …") */
  points?: CardPoint[];
  /**
   * The sneak peek (owner 2026-11-22): 3 or 4 short lines, what the lesson will teach, in place of the
   * guides' chat. The card's `title` is always 'What you will learn'; its picture sits on top, no
   * presenter. Drawn from the lesson's own recap, so the promise and the summary match
   */
  preview?: string[];
  /**
   * A quick check between cards (owner 2026-11-16: quizzes can sit mid-lesson). The card is then a
   * question screen: its `title` is the heading, the question replaces the text, and Next waits for
   * an answer.
   */
  quiz?: LessonQuestion;
  /**
   * A practice trade from this card (owner 2026-11-16): a guided arrow on the real chart, then the
   * lesson carries on at the next screen
   */
  practice?: { tour: PracticeTourId; label: string };
}

/** One "You can now…" line on the close */
export interface CanDo {
  text: string;
}

/**
 * How a question is answered: a list of options (multiple choice), or Buy and Sell side by side
 * under a chart and a stated plan (owner's visual Q&A, 2026-11-16). A buy-or-sell question's
 * options are exactly `['Buy', 'Sell']` and its answer follows from the plan, never a guess.
 * Drag and drop (`order`) puts `steps` into numbered slots; Match boxes (`match`) pairs each
 * `pairs` term with its meaning. Those two have no `options` (their `correct` is 0): the stored
 * answer is `correct` when every slot or pair was right, -1 otherwise.
 */
export type QuestionFormat = 'choice' | 'buy-sell' | 'order' | 'match' | 'pick' | 'draw';

/** The icons a Pick-the-right tile can carry (Phosphor duotone, mapped in `PickQuiz.tsx`) */
export type TileIcon =
  | 'calendar'
  | 'pie'
  | 'calm'
  | 'repeat'
  | 'lightning'
  | 'eye'
  // Lesson 5 (2026-11-19)
  | 'road'
  | 'link'
  | 'coins'
  | 'people'
  | 'vote'
  | 'certificate'
  // Lesson 7 (2026-11-22): where to keep a recovery phrase
  | 'note'
  | 'image'
  | 'safe'
  | 'mail'
  | 'pin'
  // Lesson 8 (2026-11-22): what makes a fee higher
  | 'gear'
  | 'moon'
  | 'cloud';

/** A day's close on the chart, where a drawn line should start or end */
export interface DrawPoint {
  /** YYYY-MM-DD (UTC), the candle */
  date: string;
  /** Its close, the price the line is checked against */
  price: number;
  /** The pin's words ("Buy"), read out to keyboard users */
  label: string;
}

export interface LessonQuestion {
  /** Default `choice` */
  format?: QuestionFormat;
  /** A buy-or-sell question's plan, shown under the chart ("Your plan: … Today it closed at …") */
  plan?: string;
  /** Drag and drop: the steps in their right order (shown shuffled) */
  steps?: string[];
  /** Match boxes: each term with its meaning (the meanings are shown shuffled) */
  pairs?: { term: string; meaning: string }[];
  /**
   * Pick the right ones (owner's visual Q&A 2026-11-18): a 2 × 3 grid of tiles; the learner picks
   * exactly the tiles marked `right` (their number is the question's `pickCount`). No `options`.
   */
  tiles?: { label: string; icon: TileIcon; right: boolean }[];
  /**
   * Draw a line (owner's visual Q&A 2026-11-18): one freehand line over the question's `chart`,
   * from the buy to the sell. Graded against the two points (their dated close prices); the dotted
   * model path is the closes between them. No `options`. `straight` (Lesson 32, 2026-12-21): the
   * two points are lows, not closes, so the model path is the straight line between them and a
   * freehand line must run straight to be right. `'high'` (Lesson 43, a falling line over two highs): the same, and
   * the keyboard way places each end on the day's high.
   */
  draw?: { buy: DrawPoint; sell: DrawPoint; hint: string; straight?: boolean | 'high' };
  /** A picture above the question (owner 2026-11-18: Lena or Zoe on their quiz) */
  art?: LessonArtId;
  question: string;
  /** A short context line above the question (a headline, a situation) */
  context?: string;
  options: string[];
  /** Index into `options` */
  correct: number;
  /** Shown after any answer: why the right one is right */
  explain: string;
  /** A chart shown with the question; a frozen one plays on once the learner has answered */
  chart?: ChartScene;
  /** The guide beside the question before it's answered (after it, the guides react) */
  presenter?: Presenter;
}

export interface Lesson {
  id: LessonId;
  number: number;
  title: string;
  stage: string;
  minutes: number;
  /** "Try it": a tour on the real screen (desktop), or an interactive piece inside the sheet */
  tour?: TourId;
  tryWidget?: WidgetId;
  /** What the learner will do in "Try it", on the screen before it (none: a lesson with no practice) */
  tryIntro?: string;
  cards: LessonCard[];
  /** The mid-lesson moment: a question where the honest answer is the praised one */
  moment: LessonQuestion;
  /**
   * The card the moment follows (an index into `cards`; default the last card), so a lesson can go
   * on teaching after it (Lesson 3's volatility card comes after the ETF answer, owner 2026-11-12)
   */
  momentAfter?: number;
  checks: LessonQuestion[];
  notePrompt: string;
  /** One line on the close, above the way on: what the next lesson brings (owner 2026-11-12) */
  teaser?: string;
  /** What the learner can do after the lesson, shown on the close */
  canDo: CanDo[];
  /**
   * The close's summary, in place of "You can now" (owner 2026-11-08): a few plain lines (no article
   * links since 2026-11-18). Lessons without one list `canDo` instead.
   */
  recap?: {
    title: string;
    points: CanDo[];
    /** The conclusion (Lesson 1's ending, owner 2026-11-12) */
    highlight?: { text: string };
  };
  /**
   * The lesson the close offers next. None: the path shows what comes next (Lesson 3 since the
   * rewrite: the map's practice stops, buy then sell, come next)
   */
  next?: LessonId;
  access: Entitlement;
  /**
   * Added to the screen number in the funnel's step ids (`lesson-01.61` = screen 1 at 60), so steps
   * stored before the lesson's screens changed aren't counted as today's screens
   */
  stepBase?: number;
}

// ─── Lesson 1 — Up, down and your first trade ────────────────────────────────
// From the owner's notes on Kevin and Colt's lectures (Drive docs 01–06), rewritten in our voice;
// each card's terms open a peek (learn/concepts.ts). Owner 2026-10-23: the Pizza Day
// hook, and "Try it" is Nora cheating in the notebook, inside the sheet, on every screen size.

/** Lesson 1's length: its card, the guides' meeting and the welcome card all say it */
const LESSON_01_MINUTES = 9;

// ─── Lesson 1's charts: Bybit BTCUSDT / SOLUSDT perpetual daily candles (UTC closes, read and
// fact-checked 2026-11-16, guided-learning-topics notes 13) ─────────────────────────────────────

// Choose buy or sell 1: no close above $31,000 from 11 Sep to 22 Oct 2023; 23 Oct closed 33,092.9;
// 9 Nov closed 36,726.5
const BREAKOUT_2023: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2023-11-09',
  bars: 60,
  markers: [],
  freezeAt: '2023-10-23',
  planLine: { price: 31_000, label: 'Your plan' },
  label:
    'Bitcoin daily candles from mid September to 23 October 2023, under a dashed line at $31,000; once answered, on to 9 November.',
  fallback: 'swings',
};

// Choose buy or sell 2: every close from 15 Jul to 4 Aug 2024 above $58,000 (4 Aug 58,131.6);
// 5 Aug closed 53,988.2; the best later August close 64,181 (25 Aug), never back to 67,500
const EXIT_2024: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2024-08-19',
  bars: 36,
  markers: [],
  freezeAt: '2024-08-05',
  planLine: { price: 58_000, label: 'Your exit line' },
  label:
    'Bitcoin daily candles from mid July to 5 August 2024, falling through a dashed line at $58,000; once answered, on to 19 August.',
  fallback: 'swings',
};

// The worked long, a spot buy, so spot candles (fact check 2026-11-17; the perpetual closed 27,484.1
// and 73,133.0): Bybit BTCUSDT spot, 2 Oct 2023 closed 27,499.97; 13 Mar 2024 closed 73,079.40
const LONG_2023: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2024-03-20',
  bars: 178,
  markers: [
    { date: '2023-10-02', text: 'Buy $27,500', position: 'below' },
    { date: '2024-03-13', text: 'Sell $73,079', position: 'above' },
  ],
  label:
    'Bitcoin daily candles from late September 2023 to March 2024: a buy on 2 October at $27,500, a sale on 13 March at $73,079.',
  fallback: 'swings',
};

// The worked short: 10 Nov 2021 high 69,138.5, closed 64,893.5; 18 Jun 2022 closed 18,964.5
const SHORT_2021: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2022-06-25',
  bars: 240,
  markers: [
    { date: '2021-11-10', text: 'Short $64,894', position: 'above' },
    { date: '2022-06-18', text: 'Buy back $18,965', position: 'below' },
  ],
  label:
    'Bitcoin daily candles from late October 2021 to June 2022: a short on 10 November at $64,894, bought back on 18 June at $18,965.',
  fallback: 'swings',
};

// Smaller coins swing harder: 29 Jul → 5 Aug 2024 closes, SOL 182.57 → 129.70 (−29%), BTC
// 66,757.7 → 53,988.2 (−19%)
const SOL_2024: ChartScene = {
  symbol: 'SOLUSDT',
  end: '2024-08-12',
  bars: 28,
  markers: [
    { date: '2024-07-29', text: '$182.57', position: 'above' },
    { date: '2024-08-05', text: '−29%', position: 'below' },
  ],
  label:
    'Solana daily candles from mid July to mid August 2024: from $182.57 on 29 July down 29% to $129.70 on 5 August.',
  fallback: 'swings',
};

// Each lesson's `stepBase` is the SDK's `LESSON_FIRST_STEPS` − 1, written out rather than imported:
// 29 client test files mock `@crypto-dashboard/sdk` wholesale, and any of them that loads a lesson
// would then fail to load. The server keeps its own copy too (the SDK ships TypeScript source, so the
// server takes only types from it at runtime). A test on each side holds its copy to the SDK's.
const lesson01: Lesson = {
  id: 'lesson-01',
  number: 1,
  // Owner 2026-11-16: the rewrite (trading basics); our own title
  title: 'Up, down and your first trade',
  stage: 'Getting started',
  minutes: LESSON_01_MINUTES,
  // Rewritten 2026-11-16 (and everyone's progress reset): today's screens are steps 61 on; the
  // versions before used 1–20 and 21–40
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Buy only (owner 2026-11-17: one job per practical lesson): the buy tour, then its look at the
  // coin bought; selling is the map's next practice stop, no longer handed over from here
  tour: 'buy-first-coin',
  tryIntro:
    'Time to try it for real, with paper money. We’ll guide you to buy a little Bitcoin on the live chart, then show you what changed in your account. Selling it is its own practice on the learning map. Nothing here is real money.',
  cards: [
    {
      // bitcointalk.org, 22 May 2010: Laszlo Hanyecz in Jacksonville, Florida, paid 10,000 BTC for
      // two pizzas; the coins were worth about $41 then. 10,000 BTC passed $1 billion once Bitcoin
      // traded above $100,000 (December 2024). The owner holds the rights to the photo (2026-11-08)
      title: 'Two pizzas',
      photo: {
        src: pizzaDay,
        alt: 'Laszlo Hanyecz at a table with two children and two large pizzas in open boxes.',
        credit: 'Photo: Laszlo Hanyecz',
      },
      beats: [
        { kind: 'kicker', text: '22 May 2010 · Florida' },
        {
          kind: 'headline',
          text: 'Laszlo Hanyecz paid 10,000 bitcoin for two pizzas.',
          emphasis: '10,000 bitcoin',
        },
        { kind: 'fact', text: 'Back then, those coins were worth about $41.' },
        {
          kind: 'headline',
          text: 'Those same coins later passed $1 billion. Prices move. A lot.',
          emphasis: '$1 billion',
        },
      ],
    },
    {
      title: 'Meet your guides',
      presenter: { who: 'tick', mood: 'smile', pose: 'wave' },
      meet: {
        tick: 'Hi, I’m Pulin. I ask the questions you’re too polite to ask.',
        tock: 'And I’m Berwyn. I answer them. Usually.',
        lead: `In the next ${LESSON_01_MINUTES} minutes you’ll learn:`,
        list: [
          'how you can win when a price goes up or down',
          'what Buy, Sell, long and short really mean',
          'why your plan beats your gut',
        ],
      },
    },
    {
      title: 'Up or down, you can win',
      art: 'threePaths',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Over time a price climbs, slides or drifts sideways. Most people think you only win when it climbs. Not quite. Traders can profit either way, as long as they picked the right side before the move.',
      lines: [
        { speaker: 'tick', text: 'Wait, I can make money when things go down?' },
        {
          speaker: 'tock',
          text: 'You can. You can also lose money when things go up. Same coin, two sides.',
        },
      ],
    },
    {
      title: 'Buy and Sell',
      art: 'buySell',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Think of it like a shop. **Buy** means you pay to own some coin, hoping it’s worth more later. **Sell** means you hand over coin for money: to cash in, to cut a loss, or (as you’ll see) to bet on a fall.',
      practice: { tour: 'practice-buy', label: 'Try a buy on the real chart' },
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'buy-sell',
        plan: 'Your plan: buy if a day closes above $31,000. On 23 October 2023, Bitcoin closed at $33,093.',
        question: 'What does your plan say to do?',
        options: ['Buy', 'Sell'],
        correct: 0,
        explain:
          'Your plan set the rule before the move: a close above $31,000 means buy. It closed at $33,093, so the plan says buy. Notice you didn’t have to guess where the price goes next.',
        chart: BREAKOUT_2023,
      },
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'buy-sell',
        plan: 'You bought Bitcoin at $67,500 in July 2024. Your plan: sell if a day closes below $58,000. On 5 August 2024 it closed at $53,988.',
        question: 'What does your plan say to do?',
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'The close went under your $58,000 line, so the plan says sell and keep the loss small. It recovered to about $64,000 later that month, still below the $67,500 you paid. A plan can’t promise the best price; it promises you won’t freeze while a loss grows.',
        chart: EXIT_2024,
      },
    },
    {
      title: 'Going long',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'Going **long** is the classic move: buy now, sell later, hope it’s higher. Think of buying concert tickets early because you expect the show to sell out.',
      lines: [
        { speaker: 'tick', text: 'So “long” just means… buy and wait?' },
        { speaker: 'tock', text: 'Buy and plan to sell. The “later” part matters just as much.' },
      ],
      practice: { tour: 'practice-long', label: 'Try a long on the real chart' },
    },
    {
      title: 'A real long',
      presenter: { who: 'tock', mood: 'curious', pose: 'point' },
      chart: LONG_2023,
      text: 'Say you bought $1,000 of Bitcoin on the spot market at the close on 2 October 2023, at $27,500. Over the winter the price climbed. On 13 March 2024 you sold at the close: $73,079.',
    },
    {
      // Owner 2026-11-17: rewritten around the math (the hindsight line dropped). From LONG_2023's
      // spot closes (fact check 2026-11-17), rounded to $27,500 and $73,079: 73,079 − 27,500 =
      // 45,579; ÷ 27,500 = 1.6574; $1,000 → $2,657 before fees (unrounded 73,079.40 ÷ 27,499.97 =
      // 2.6574: $2,657.44); a 0.1% fee each way keeps 0.999² = 99.8%: $2,651.69 ($2,652.13 unrounded)
      title: 'The result',
      presenter: { who: 'tock', mood: 'grin', pose: 'stand' },
      text: 'You bought $1,000 of Bitcoin at $27,500 and sold it at $73,079. How much is that, in percent and in dollars? One more thing: Spot takes a 0.1% fee when you buy and again when you sell, so you keep about 99.8%.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Price rise', sum: '73,079 − 27,500 = 45,579' },
          { label: 'Divide by the start', sum: '45,579 ÷ 27,500 = 1.657' },
          { label: 'As a percent', sum: '1.657 × 100 = 165.7%' },
          { label: 'Your gain', sum: '$1,000 × 1.657 = $1,657' },
          { label: 'Add your $1,000', sum: '$1,000 + $1,657 = $2,657' },
          { label: 'Keep 99.8% after fees', sum: '$2,657 × 0.998 ≈ $2,652' },
        ],
        answer:
          'Bitcoin rose about 166%. After fees, your $1,000 became about **$2,652**: about **$1,652 profit**.',
      },
    },
    {
      title: 'Close it to keep it',
      art: 'closeToKeep',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'While you hold a position, the profit on screen is only on paper: it changes as the price moves. It becomes real when you **close** the position. In our app that’s the ✕ (Close) at the end of your position row. Until then, it can still shrink.',
    },
    {
      // Owner 2026-11-17: the borrowing analogy, by one guide in glasses, replaces the chit-chat; it
      // says where it stops matching (a perpetual borrows nothing)
      title: 'Going short',
      art: 'shortGame',
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: 'Going **short**, on our USDT Perpetual market, is the mirror move: you win when the price falls.',
      analogy: {
        who: 'tock',
        text: 'Think of it as borrowing. A friend lends you a $60 game, and you sell it. Next month it’s $40: buy one, give it back, keep $20. If it hits $90, you lose $30. Our perpetual borrows nothing: you put up USDT as margin, the contract settles the difference in USDT, and while it’s open you pay or receive a small funding fee.',
      },
      practice: { tour: 'practice-short', label: 'Try a short on the real chart' },
    },
    {
      title: 'A real short',
      presenter: { who: 'tock', mood: 'curious', pose: 'point' },
      chart: SHORT_2021,
      text: 'On 10 November 2021 Bitcoin hit a then-record near $69,000 and closed at $64,894. Say you shorted 0.01 BTC there. Over the next months the price slid. On 18 June 2022 you bought it back at the close: $18,965.',
    },
    {
      // A real warning (the lesson rules): a short's loss has no ceiling; liquidation on a perpetual.
      // The math (owner 2026-11-17), from SHORT_2021's closes: 0.01 × 64,893.5 = 648.94;
      // 0.01 × 18,964.5 = 189.65; 459.29 ÷ 648.94 = 0.7078
      title: 'The catch',
      presenter: { who: 'tock', mood: 'worried', pose: 'stand' },
      text: 'Back to your short of 0.01 BTC: opened at $64,894, bought back at $18,965. What did it make?',
      math: {
        who: 'tock',
        steps: [
          { label: 'Value when opened', sum: '0.01 × 64,894 = $648.94' },
          { label: 'Value when closed', sum: '0.01 × 18,965 = $189.65' },
          { label: 'Your profit', sum: '$648.94 − $189.65 = $459.29' },
          { label: 'Divide by the start', sum: '459.29 ÷ 648.94 = 0.708' },
          { label: 'As a percent', sum: '0.708 × 100 = 70.8%' },
        ],
        answer:
          'Bitcoin fell about 71%, and your short made about **$459**, before fees and funding.',
      },
      lines: [
        {
          speaker: 'tock',
          text: 'Now the catch: a price can only fall to zero, but it can rise without a ceiling. On a perpetual, the exchange closes a losing short before your margin runs out (liquidation), and that margin is lost. Shorts need a stop, always.',
        },
      ],
    },
    {
      title: 'Quick check',
      quiz: {
        context:
          'A friend messages you: “Buy Glimmer coin now, it can’t lose, trust me!” You’ve never heard of it, and you have no plan.',
        question: 'What’s your move?',
        options: ['Go long, quickly', 'Go short, it’s probably hype', 'Stay out for now'],
        correct: 2,
        explain:
          'No plan, no reason, just a tip. Long or short, you’d be guessing, and hyped tiny coins can jump 50% in an hour. Staying out is a real choice, and here it’s the smart one.',
      },
    },
    {
      title: 'The market never sleeps',
      art: 'alwaysOpen',
      presenter: { who: 'tick', mood: 'surprised', pose: 'stand' },
      text: 'Shops close at night. Crypto doesn’t. It trades **24 hours a day, 7 days a week**, holidays included. Big moves can happen while you sleep.',
      lines: [
        { speaker: 'tick', text: 'So I should never sleep?' },
        {
          speaker: 'tock',
          text: 'Please sleep. Set your plan, your stop and your target first. Fast moves can fill a stop a little worse than its price ([[slippage]]), but it still works while you sleep.',
        },
      ],
    },
    {
      title: 'Smaller coins swing harder',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      chart: SOL_2024,
      text: 'In the week to 5 August 2024, Bitcoin fell about **19%**. Solana, a smaller coin, fell about **29%**, from $182.57 to $129.70. That’s [[volatility]]: smaller coins usually swing harder, up and down. Bigger moves mean bigger chances, and bigger losses.',
      // The math (owner 2026-11-17), from SOL_2024's closes: 52.87 ÷ 182.57 = 0.2896; Bitcoin's
      // 66,757.7 → 53,988.2: 12,769.5 ÷ 66,757.7 = 0.1913
      math: {
        who: 'tick',
        steps: [
          { label: 'Price fall', sum: '182.57 − 129.70 = 52.87' },
          { label: 'Divide by the start', sum: '52.87 ÷ 182.57 = 0.290' },
          { label: 'As a percent', sum: '0.290 × 100 = 29.0%' },
        ],
        answer:
          'Solana fell about **29%**. The same three steps for Bitcoin ($66,758 → $53,988) give about **19%**.',
      },
    },
    {
      title: 'Big swings, big risks',
      presenter: { who: 'tock', mood: 'worried', pose: 'stand' },
      text: 'Fast swings attract people who promise quick riches. Some coins are hyped only to be dumped on newcomers (a [[rug pull|rug-pull]]), and some are outright scams. Rule of thumb: if someone promises a sure thing, it isn’t one. Lesson 3 shows you how to spot the tricks.',
    },
  ],
  // Your call follows the long-short-or-stay-out quiz
  momentAfter: 13,
  moment: {
    question: 'You’re about to open your first trade. Which is the best habit?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Decide when you’d buy, when you’d sell, and why, before you click',
      'Click first, then watch how it feels',
      'Copy whatever the chart did yesterday',
    ],
    correct: 0,
    explain:
      'Deciding the when and the why in advance is what turns a guess into a plan. It’s also what stopped you from panicking in the August example.',
  },
  // The quizzes sit between the cards (owner 2026-11-16)
  checks: [],
  notePrompt: 'One sentence: what will your plan say before your next trade?',
  teaser: 'Next: where Bitcoin came from, and how thousands of computers agree on one record.',
  canDo: [],
  recap: {
    title: 'What you learned',
    points: [
      { text: 'You can profit when a price rises or falls.' },
      { text: 'Buy to own; sell to cash in, cut a loss, or go short.' },
      { text: 'Long: buy now, sell later. Short: win when the price falls.' },
      { text: 'Closing a position makes the result real.' },
      {
        text: 'Crypto never closes, and smaller coins swing harder.',
      },
    ],
    highlight: { text: 'Decide when and why before you click.' },
  },
  next: 'lesson-ownership',
  access: FREE,
};

// ─── Lesson 2 — What is Bitcoin? ─────────────────────────────────────────────
// Owner 2026-11-08: split from Lesson 1. It answers Lesson 1's cliffhanger (many notebooks), then
// what makes bitcoin yours. A term first taught in Lesson 1 says so in the card's words.

/** Lesson 2's length: its stated objective says it too */
const LESSON_02_MINUTES = 9;

// ─── Lesson 2 — Money nobody controls (rewritten 2026-11-16) ─────────────────

const lessonOwnership: Lesson = {
  // The id stays, as accounts store it (it held "what makes coins yours" until the rewrite)
  id: 'lesson-ownership',
  number: 2,
  // Owner 2026-11-16: our own title
  title: 'Money nobody controls',
  stage: 'Getting started',
  minutes: LESSON_02_MINUTES,
  // Rewritten 2026-11-16, then moved again by the sneak peek card (2026-11-22), each time with
  // everyone's progress reset: today's screens are steps 101 on, past its earlier versions' 1–20,
  // 21–40 and 61–100
  stepBase: 100, // the SDK's LESSON_FIRST_STEPS − 1; raised from 60 when the sneak peek card was added (2026-11-22)
  tryWidget: 'block-chain',
  tryIntro:
    'Your turn: change a number in an old block and watch what happens to every block after it.',
  cards: [
    {
      // Block 0, created 3 January 2009; its coinbase text: "The Times 03/Jan/2009 Chancellor on brink
      // of second bailout for banks" (mempool.space/block/0; fact-checked 2026-11-16)
      title: 'A headline in the first block',
      art: 'bitcoin',
      beats: [
        { kind: 'kicker', text: '3 January 2009 · The first block' },
        {
          kind: 'headline',
          text: 'Bitcoin’s very first block carries a newspaper headline.',
          emphasis: 'newspaper headline',
        },
        {
          kind: 'fact',
          text: '“Chancellor on brink of second bailout for banks”, from The Times that morning.',
        },
        {
          kind: 'headline',
          text: 'Someone wrote it into the record on purpose. Why?',
          emphasis: 'Why?',
        },
      ],
    },
    {
      title: 'What you will learn',
      art: 'peekOwnership',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Why Bitcoin exists: paying online without a bank in the middle',
        'One ledger, copied on thousands of computers',
        'How nodes and blocks check every payment',
        'Why no one is in charge: the network agrees',
      ],
    },
    {
      title: 'From the price to the thing',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      lines: [
        {
          speaker: 'tick',
          text: 'In Lesson 1 I traded Bitcoin’s price. But what is the thing I was trading?',
        },
        {
          speaker: 'tock',
          text: 'Money that nobody controls. To see why anyone wanted that, go back to 2008.',
        },
      ],
    },
    {
      // Lehman Brothers, founded 1850, filed for bankruptcy on 15 September 2008 (bitcoin-story)
      title: '2008: trust broke',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'In September 2008 Lehman Brothers, a bank founded in 1850, collapsed. Others nearly followed. Governments rushed to rescue the banks with taxpayers’ money and newly created money. Many people asked a hard question: if the people in charge of money can get it this wrong, why must we trust them?',
    },
    {
      // The paper is dated 31 October 2008 (bitcoin.org/bitcoin.pdf); block 0 was created on 3 January
      // 2009 and the network launched on 9 January (fact-checked 2026-11-16)
      title: 'A paper, then a block',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'On 31 October 2008 someone called **Satoshi Nakamoto** shared a short paper: *Bitcoin: A Peer-to-Peer Electronic Cash System*. Money that people send each other directly, with no bank in the middle. On 3 January 2009 the first block was created, with that newspaper headline inside. Nobody knows who Satoshi is.',
    },
    {
      title: 'One record, many copies',
      art: 'ledger',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Picture a class score sheet. Instead of one teacher keeping it, every pupil has a copy on their laptop. Change your own copy and it won’t match the others, so nobody accepts it. Bitcoin works like that: one [[ledger]] of every payment, copied on thousands of computers called [[nodes|node]].',
      lines: [
        { speaker: 'tick', text: 'So there’s no one teacher to bribe.' },
        { speaker: 'tock', text: 'Exactly. And no one teacher to lose the sheet.' },
      ],
    },
    {
      title: 'Sending bitcoin',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'When you send bitcoin, your wallet signs the payment with your private key, a secret that only its holder can use, a bit like a signature nobody else can copy. Then it shares the payment with the network. Nodes pass it on to each other, and within seconds thousands of computers have seen it.',
    },
    {
      title: 'Two checks, then a block',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Nodes make two key checks: is the signature really yours, and do you still have those coins, not already spent? A payment that fails is dropped. [[Miners|mining]] then pick waiting payments, mostly by fee, and bundle them into a **block**, a new page of the ledger, on average every 10 minutes.',
    },
    {
      // Proof of work (white paper §4, §11): costly to redo, not impossible (fact check 2026-11-16)
      title: 'Sealed by hard work',
      art: 'sealBroken',
      presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
      text: 'Each block is sealed with a code that took huge computing work to find. Change one number in an old block and the code changes. To fake it, you’d have to redo that work for the block and every block after it, faster than all the other miners together. Practically, nobody can.',
    },
    {
      title: 'The hash links the chain',
      art: 'hashChain',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Every block carries the **hash** of the block before it: a short code that works like a fingerprint. Change anything in an earlier block and its fingerprint changes, so the next block no longer matches, and the next. That’s why it’s called a [[blockchain]].',
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'order',
        question: 'Put a payment’s journey in order.',
        steps: [
          'You sign the payment',
          'Nodes check it',
          'It goes into a block',
          'The block is sealed and linked to the block before',
          'Every copy of the ledger adds the block',
        ],
        options: [],
        correct: 0,
        explain:
          'Sign, check, bundle, seal, share. No one in the middle approves it: the network does.',
      },
    },
    {
      title: 'No one in charge',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'That’s what [[decentralized]] means: no one in charge. No bank can freeze the ledger and no single company can switch it off. There will never be more than 21 million bitcoin, nobody can print more, and anyone can read the whole ledger. Changing the rules needs most of the network to adopt the change.',
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'match',
        question: 'Match each part of the network to its job.',
        pairs: [
          { term: 'Node', meaning: 'Keeps a full copy and checks payments' },
          { term: 'Miner', meaning: 'Bundles payments into a new block' },
          { term: 'Hash', meaning: 'Links each block to the one before' },
          { term: 'Signature', meaning: 'Proves the owner approved the payment' },
        ],
        options: [],
        correct: 0,
        explain:
          'Nodes check, miners bundle, the hash links, and your signature proves it’s yours.',
      },
    },
    {
      title: 'No borders',
      presenter: { who: 'tick', mood: 'surprised', pose: 'stand' },
      text: 'Bitcoin follows the same rules everywhere. Sending it from Lisbon to Lagos works like sending it next door: no bank holidays, no opening hours. The network itself has no borders.',
    },
    {
      title: 'Liquidity, briefly',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'How easily you can buy or sell something without moving its price is called [[liquidity]]. Bitcoin has lots of buyers and sellers, so it usually trades smoothly. Smaller coins have fewer, and prices jump more. Lesson 3 shows what that looks like.',
    },
    {
      title: 'Money that runs code',
      presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
      text: 'Bitcoin is mostly money. Other networks let people write small programs on top: rules that run by themselves, like “pay this person when that happens”. That’s why those networks are called programmable. Code can have bugs, though, so new and clever doesn’t mean safe.',
    },
    {
      // EIP-721: the token points to metadata, usually off-chain (fact check 2026-11-16)
      title: 'NFTs, briefly',
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: 'An NFT is a unique token on a blockchain, often linked to a digital ticket or a piece of art. The token usually points to the item rather than holding it, and holding it doesn’t always mean you own the item or its copyright. Like any collectible, its price is whatever someone will pay, and that can be nothing.',
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'match',
        question: 'Match each feature of Bitcoin to what it means.',
        pairs: [
          { term: 'Decentralized', meaning: 'No one is in charge' },
          { term: 'Fixed supply', meaning: 'Never more than 21 million' },
          { term: 'Open to check', meaning: 'Anyone can read the ledger' },
          { term: 'Borderless', meaning: 'The same rules in every country' },
        ],
        options: [],
        correct: 0,
        explain:
          'Together they make money that no one controls, no one can print, and anyone can check.',
      },
    },
  ],
  momentAfter: 16,
  moment: {
    context:
      'Your friend’s copy of the ledger says you paid Leo twice. Thousands of other copies say once.',
    question: 'Which do you trust?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'The thousands of copies that agree',
      'Your friend’s copy: they’re your friend',
      'Neither: ask a bank',
    ],
    correct: 0,
    explain:
      'Every copy checks the same rules, so one that disagrees is wrong or edited. When thousands of independent copies agree, that’s the ledger. No bank needed, and that’s the whole point.',
  },
  // The quizzes sit between the cards (owner 2026-11-16)
  checks: [],
  notePrompt: 'In your own words: why does Bitcoin need thousands of copies?',
  teaser: 'Next: why prices swing so hard, and how to spot a trap.',
  canDo: [],
  // Plain lines (owner 2026-11-17: the staged birth of Bitcoin dropped after the makeover); the
  // fact check (2026-11-17) put the actual why first
  recap: {
    title: 'Why Bitcoin exists',
    points: [
      {
        text: 'Bitcoin was made so people can pay each other online without trusting a bank in the middle.',
      },
      {
        text: 'Bitcoin keeps one ledger, copied on thousands of computers.',
      },
      {
        text: 'Nodes check every payment, and blocks are linked by their hash.',
      },
      {
        text: 'No one is in charge: the network agrees.',
      },
    ],
  },
  next: 'lesson-02',
  access: FREE,
};

/** Lesson 3's length: its cold open says it */
const LESSON_03_MINUTES = 9;

const ETF_2024: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2024-01-23',
  bars: 40,
  markers: [
    { date: '2024-01-10', text: 'Approved', position: 'above' },
    { date: '2024-01-23', text: '−14.5%', position: 'below' },
  ],
  freezeAt: '2024-01-10',
  label:
    'Bitcoin daily candles from mid December 2023 to 10 January 2024; once answered, on to 23 January, about 15% lower.',
  fallback: 'etf',
};

// Bybit BTCUSDT perpetual daily: 19 May 2021 open 42,903.5, low 28,801 (−32.9%), close 36,727;
// 20 May +10.3% (36,727 → 40,500.5); 24 May +12.0% (34,658 → 38,817)
const MAY_2021: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2021-05-26',
  bars: 17,
  markers: [
    { date: '2021-05-19', text: 'Low $28,801', position: 'below' },
    { date: '2021-05-24', text: '+12.0%', position: 'above' },
  ],
  label:
    'Bitcoin daily candles from 10 to 26 May 2021: a long fall on 19 May to a low of $28,801, then days that rose by 10% and 12%.',
  fallback: 'swings',
};

// The halving, 20 April 2024 (block 840,000): 19 Apr closed 63,774.8; 1 May 58,298.5 (the lowest close
// after it); 20 May 71,436.9 (fact-checked 2026-11-16)
const HALVING_2024: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2024-05-31',
  bars: 61,
  markers: [
    { date: '2024-04-20', text: 'Halving', position: 'above' },
    { date: '2024-05-01', text: '$58,299', position: 'below' },
    { date: '2024-05-20', text: '$71,437', position: 'above' },
  ],
  label:
    'Bitcoin daily candles from April to May 2024: the halving on 20 April, a fall to $58,299 by 1 May, then a rise to $71,437 by 20 May.',
  fallback: 'swings',
};

// FTX halted withdrawals on 8 Nov 2022: 7 Nov closed 20,582.5, 9 Nov 15,891.5 (−22.8%)
const FTX_2022: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2022-11-21',
  bars: 21,
  markers: [
    { date: '2022-11-08', text: 'FTX in trouble', position: 'above' },
    { date: '2022-11-09', text: '$15,892', position: 'below' },
  ],
  label:
    'Bitcoin daily candles from 1 to 21 November 2022: a fall from $20,583 on 7 November to $15,892 on 9 November as FTX stopped paying out.',
  fallback: 'swings',
};

// 13 Apr 2021 closed 63,587.5 (a record close then); 20 Jul 2021 closed 29,765 (−53%); back above
// on 19 Oct 2021
const PEAK_2021: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2021-07-31',
  bars: 122,
  markers: [
    { date: '2021-04-13', text: '$63,588', position: 'above' },
    { date: '2021-07-20', text: '$29,765', position: 'below' },
  ],
  label:
    'Bitcoin daily candles from April to July 2021: a record close of $63,588 on 13 April, then $29,765 on 20 July.',
  fallback: 'swings',
};

// ─── Lesson 3 — News, swings and traps (rewritten 2026-11-16) ────────────────

const lesson02: Lesson = {
  // The id stays, as accounts store it (Lesson 3 since 2026-11-08)
  id: 'lesson-02',
  number: 3,
  // Owner 2026-11-16: our own title
  title: 'News, swings and traps',
  stage: 'Getting started',
  minutes: LESSON_03_MINUTES,
  // Rewritten 2026-11-16, then moved again by the sneak peek card (2026-11-22), each time with
  // everyone's progress reset: today's screens are steps 101 on; the versions before used 1–40,
  // 41–60 and 61–100
  stepBase: 100, // the SDK's LESSON_FIRST_STEPS − 1; raised from 60 when the sneak peek card was added (2026-11-22)
  tour: 'primer',
  tryIntro:
    'Now read the real chart: tap the price (the last deal), then two candles. We’ll tell you when each is done. Your 10,000 USDT of practice money waits in the account panel under the chart.',
  cards: [
    {
      title: 'One Bitcoin for $8,200',
      art: 'flashCrash',
      beats: [
        { kind: 'kicker', text: '21 October 2021 · Binance.US' },
        {
          kind: 'headline',
          text: 'For a moment, one Bitcoin sold for $8,200.',
          emphasis: '$8,200',
        },
        {
          kind: 'fact',
          text: 'A minute earlier it cost more than $65,000. On other exchanges it barely moved.',
        },
        {
          kind: 'headline',
          text: 'Nothing was hacked. One trader’s program sold far too much, far too fast.',
        },
      ],
    },
    {
      title: 'What you will learn',
      art: 'peekSwings',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'Why prices swing hard, both ways',
        'How news, shocks and hype move a price',
        'Thin and deep markets: why some jump and some absorb',
        'How to check who runs a coin before you trust it',
      ],
    },
    {
      title: 'Why so much?',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      lines: [
        { speaker: 'tick', text: 'Lesson 1 said prices move. Why do they move so much?' },
        {
          speaker: 'tock',
          text: 'News, hype, thin markets, and sometimes a trap. Let’s take them one by one.',
        },
      ],
    },
    {
      title: 'Big swings, both ways',
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      chart: MAY_2021,
      text: 'Swings like these are [[volatility]] (Lesson 1). On 19 May 2021 Bitcoin fell from about $42,900 to as low as $28,800 on Bybit’s perpetual chart, then closed near $36,700. It can swing up just as hard, often without warning, so no one can reliably time it. So size for the fall: only put in what you could watch drop by a third.',
      // The math (owner 2026-11-17), from MAY_2021: (42,903.5 − 28,801) ÷ 42,903.5 = 0.3287. Kept
      // (reviewed 2026-11-17): the text never states the percent, and the sum is where "a third", the
      // sizing rule's number, comes from
      math: {
        who: 'tock',
        steps: [
          { label: 'Price fall', sum: '42,900 − 28,800 = 14,100' },
          { label: 'Divide by the start', sum: '14,100 ÷ 42,900 = 0.329' },
          { label: 'As a percent', sum: '0.329 × 100 = 32.9%' },
        ],
        answer: 'At its low that day, Bitcoin was down about **33%**: a third.',
      },
    },
    {
      title: 'News moves it, fast',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'Crypto trades all day, every day, so news hits the price within minutes, even at 3 a.m. A new law, an exchange in trouble, a big company buying: people react, and the price moves before most of us have read the headline.',
    },
    {
      title: 'Same news, either way',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      chart: HALVING_2024,
      text: 'About every four years, the reward for each new block halves: the halving. It happened on 20 April 2024, expected for years. After the 19 April close at $63,775, the price fell to $58,299 by 1 May, then rose to $71,437 by 20 May. Expected news, both directions.',
    },
    {
      title: 'The power of hype',
      presenter: { who: 'tock', mood: 'worried', pose: 'stand' },
      text: 'Hype is a crowd getting excited at once: posts, videos, “everyone’s buying”. It can push a price up fast, and it can vanish just as fast, leaving late buyers with the loss. When you feel you must buy *right now*, that’s the hype talking: a warning sign. Your plan should do the deciding.',
    },
    {
      title: 'Thousands of deals, one candle',
      art: 'candleAnatomy',
      presenter: { who: 'tock', mood: 'smile' },
      text: 'Thousands of deals happen every minute, so charts sum them up. A [[candle]] covers one slice of time: its body runs from the first deal (the open) to the last (the close), and thin wicks reach the highest and lowest deals. Green means it closed higher than it opened; red, lower. Crypto never closes, so new candles keep coming, nights and holidays too. A candle shows what happened, never what comes next.',
    },
    {
      title: 'A market shock',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      chart: FTX_2022,
      // No math (owner 2026-11-17, reviewed): the text states the 23% itself (4,691 ÷ 20,582.5 =
      // 0.2279), the sum would be the third identical fall-in-percent in a row, and the card's point is
      // one company shaking the whole market, not the size of the fall
      text: 'In November 2022 FTX, then one of the biggest exchanges, ran into trouble and stopped paying people out. Bitcoin closed at $20,583 on 7 November and at $15,892 two days later, down about 23%. One company’s collapse shook the whole market.',
    },
    {
      title: 'A plan beats panic',
      presenter: { who: 'tick', mood: 'calm', pose: 'stand' },
      lines: [
        { speaker: 'tick', text: 'If I’d held during that, I’d have panicked.' },
        {
          speaker: 'tock',
          text: 'That’s why the plan comes first: your stop, your target, how much you’d risk. Then a shock is something you prepared for, not something that decides for you. And no plan says “hurry in”.',
        },
      ],
    },
    {
      title: 'Up, then down',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      chart: PEAK_2021,
      text: 'On 13 April 2021 Bitcoin closed at $63,588, a record close at the time. Three months later, on 20 July, it closed at $29,765, down more than half. People who bought at the top waited about six months to get back to even.',
      // The math (owner 2026-11-17), from PEAK_2021: 33,822.5 ÷ 63,587.5 = 0.5319. Kept (reviewed
      // 2026-11-17): the text says only "more than half", and the sum turns two five-digit closes into
      // the 53% that proves it
      math: {
        who: 'tock',
        steps: [
          { label: 'Price fall', sum: '63,588 − 29,765 = 33,823' },
          { label: 'Divide by the start', sum: '33,823 ÷ 63,588 = 0.532' },
          { label: 'As a percent', sum: '0.532 × 100 = 53.2%' },
        ],
        answer: 'Bitcoin fell about **53%**: more than half.',
      },
    },
    {
      title: 'Thin or deep',
      art: 'deepThin',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'Remember [[liquidity]] from Lesson 2? Picture buyers and sellers waiting with their prices. When many wait close to the price, the market is **deep**: a big order barely moves it. When few wait, it’s **thin**: a big order runs through them and the price jumps.',
    },
    {
      title: 'The $8,200 moment',
      art: 'staircase',
      presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
      text: 'Back to 21 October 2021. One program sold a huge amount at once on one exchange. It took the best buyer, then the next, then the next, down a list that ran thin fast. Each deal was lower, and each was “the price” for a moment, until buyers came back.',
    },
    {
      title: 'Bitcoin is deep',
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: 'On the big exchanges, Bitcoin is one of the deepest markets in crypto: billions of dollars change hands every day. Smaller coins are thinner, which is one reason they swing harder. Deep doesn’t mean calm, though. It just means one order rarely moves it far.',
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'match',
        question: 'Match each situation to what usually happens.',
        pairs: [
          {
            term: 'Few buyers waiting near the price',
            meaning: 'A big order moves the price a long way',
          },
          { term: 'Many buyers waiting near the price', meaning: 'A big order barely moves it' },
          {
            term: 'Everyone suddenly wants out',
            meaning: 'Prices fall fast, even in deep markets',
          },
          { term: 'A sudden wave of hype', meaning: 'Prices rise fast, then often fall back' },
        ],
        options: [],
        correct: 0,
        explain: 'Thin markets jump, deep ones absorb. Panic and hype can move even deep markets.',
      },
    },
    {
      title: 'A rug pull',
      presenter: { who: 'tock', mood: 'worried', pose: 'stand' },
      text: 'Some coins are traps from the start. The creators hype a new coin, people buy, the price climbs, and then the creators sell everything at once or make sure buyers can’t sell. The price collapses and the creators vanish with the money. That’s a [[rug pull|rug-pull]] (Lesson 1), a scam.',
    },
    {
      title: 'Check before you trust',
      art: 'checkCoin',
      presenter: { who: 'tock', mood: 'frank' },
      text: 'Before you trust any coin, check: who runs it, and are they named? Can you actually sell it? Does anyone promise easy or sure profits? A rising price only means people traded. It doesn’t mean the coin is real.',
    },
    {
      title: 'Quick check',
      quiz: {
        format: 'order',
        question: 'Put a rug pull’s steps in order.',
        steps: [
          'Creators hype a new coin',
          'People rush to buy',
          'The price climbs',
          'The creators sell everything',
          'The price collapses',
        ],
        options: [],
        correct: 0,
        explain:
          'Hype, buying, a climb, the creators cash out, the collapse. The first two steps are your chance to check and stay out.',
      },
    },
  ],
  // Your call follows the halving card (owner-approved outline: screen 6; screen 7 since the sneak
  // peek became card 2, 2026-11-22)
  momentAfter: 5,
  moment: {
    context:
      '10 January 2024: the US approves the first funds that hold Bitcoin directly, widely called the year’s biggest crypto news. The chart stops on that day.',
    question: 'What happened to the price next?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: ['It went up', 'It went down', 'No one could know in advance'],
    correct: 2,
    explain:
      'It fell about 15% in two weeks, but that’s hindsight: on the day, no one could know, and the halving went both ways. Careful traders plan for both directions before they act.',
    chart: ETF_2024,
  },
  // The quizzes sit between the cards (owner 2026-11-16)
  checks: [],
  notePrompt: 'Which check will you always do before buying a new coin?',
  // No teaser and no way on (review 2026-11-16): the map's practice stops (buy, then sell) come
  // next, so the path, not this close, shows what comes next
  canDo: [],
  recap: {
    title: 'What moves a price',
    points: [
      {
        text: 'Prices swing hard, both ways: size for the fall.',
      },
      {
        text: 'News, shocks and hype move prices, often fast.',
      },
      {
        text: 'Thin markets jump; deep ones absorb.',
      },
      {
        text: 'Check who runs a coin and whether you can sell it.',
      },
    ],
    highlight: { text: 'Your plan decides, not the headline.' },
  },
  access: FREE,
};

// ─── Lesson 4 — Trader or investor? Find your style ──────────────────────────
// Owner 2026-11-18: the topic's fourth lesson, placed after the practical stops. Our own examples,
// computed from Bybit BTCUSDT perpetual daily candles (UTC closes, fetched and fact-checked
// 2026-11-18, guided-learning-topics notes 18). Lena and Zoe are our own pair (Open Peeps, CC0).

// The traced trade: bought at the 8 Apr 2025 close 76,286.90, sold at the 22 Apr close 93,400.00
// (+22%); the pullback on 10 Apr closed 79,557.50 after 82,593.90 (−3.7%)
const TRACE_2025: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2025-04-24',
  bars: 24,
  markers: [],
  label:
    'Bitcoin perpetual daily candles from 1 to 24 April 2025: a dip to 8 April, a rise to 22 April.',
  fallback: 'swings',
};

// A trader's day: 22 Apr 2025, low 87,013.60, high 94,000.00 (6,986.40, +8.03% of the low)
const TRADER_DAY_2025: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2025-04-24',
  bars: 14,
  markers: [
    { date: '2025-04-22', text: 'High $94,000.00', position: 'above' },
    { date: '2025-04-22', text: 'Low $87,013.60', position: 'below' },
  ],
  label:
    'Bitcoin perpetual daily candles from 11 to 24 April 2025: on 22 April the price ran from $87,013.60 up to $94,000.00 in one day.',
  fallback: 'swings',
};

// An investor's year: close 69,495.50 on 1 Nov 2024, 110,046.00 on 1 Nov 2025 (+40,550.50, +58.35%)
const INVESTOR_YEAR: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2025-11-01',
  bars: 366,
  markers: [
    { date: '2024-11-01', text: '$69,495.50', position: 'below' },
    { date: '2025-11-01', text: '$110,046.00', position: 'above' },
  ],
  label:
    'Bitcoin perpetual daily candles from 1 November 2024 to 1 November 2025: from $69,495.50 up to $110,046.00.',
  fallback: 'swings',
};

const lesson04: Lesson = {
  id: 'lesson-04',
  number: 4,
  title: 'Trader or investor? Find your style',
  stage: 'Getting started',
  minutes: 8,
  stepBase: 100, // the SDK's LESSON_FIRST_STEPS − 1; raised from 60 when the sneak peek card was added (2026-11-22)
  // No practice trade here, so no Try it screen (owner 2026-11-18)
  cards: [
    {
      title: 'Two paths, one goal',
      art: 'swings',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Crypto can be fast and exciting, but people use it in two different ways. Some jump in and out of trades to catch short moves. Others buy and hold for a long time.',
    },
    {
      title: 'What you will learn',
      art: 'peekStyle',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What trading is, and what investing is',
        'Why spreading money helps, but is not a shield',
        'How to choose by your time, your nerves and your goals',
      ],
    },
    {
      title: 'What trading is',
      art: 'candleAnatomy',
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: '**Trading** means buying and selling to profit from short moves. Think in minutes, hours or days. Traders watch charts, prices and news. It’s fast and hands-on, and it’s risky: you can lose money as fast as you can make it.',
    },
    {
      title: 'Trace a trade',
      quiz: {
        format: 'draw',
        chart: TRACE_2025,
        draw: {
          buy: { date: '2025-04-08', price: 76_286.9, label: 'Buy' },
          sell: { date: '2025-04-22', price: 93_400, label: 'Sell' },
          hint: 'Start at the candle for 8 April and end at the candle for 22 April. The price is the day’s close.',
        },
        question:
          'Here’s a real trade on Bitcoin. A trader bought at the close on 8 April 2025, held through a pullback, and sold at the close on 22 April. Draw one line from the buy to the sell, following the price.',
        options: [],
        correct: 0,
        explain:
          'A trade is a path: the buy, the days you hold, and the sell. The hard part is the pullback in the middle: on 10 April the price slipped back about 4% in a day, and holding through it takes a plan.',
      },
    },
    {
      title: 'What investing is',
      art: 'threePaths',
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: '**Investing** means buying and holding for months or years, hoping the value grows. Investors don’t chase every move. They look at the big picture: new technology, how many people use a coin, and the slow cycles of the market. No gain is certain.',
    },
    {
      title: 'The split in one line',
      art: 'swings',
      presenter: { who: 'tick', mood: 'grin', pose: 'point' },
      lines: [
        { speaker: 'tick', text: 'Traders hunt quick gains and react fast.' },
        { speaker: 'tock', text: 'Investors wait for growth and stay calm.' },
        { speaker: 'tick', text: 'Both can win. Both can lose.' },
        { speaker: 'tock', text: 'Their styles are just very different.' },
      ],
    },
    {
      title: 'Two ways to study',
      art: 'checkCoin',
      presenter: { who: 'tock', mood: 'curious', pose: 'point' },
      text: 'Traders mostly use technical analysis (many also read the news): studying charts and indicators. Investors lean on fundamental analysis: what a project is for, who builds it, and how the coin works behind the scenes.',
    },
    {
      title: 'How traders pick',
      art: 'candleAnatomy',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A trader picks coins by speed and pattern. A coin that moves a lot, or shows a clear pattern on its chart, gets attention. The trader cares more about how a coin moves than about what it is.',
    },
    {
      title: 'How investors pick',
      art: 'checkCoin',
      presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
      text: 'Investors often spread their money across several coins, for example Bitcoin and Ether, so one bad coin doesn’t sink everything. It helps, but it isn’t a shield: crypto coins often move together, so in a big crash many fall at once.',
    },
    {
      title: 'Investor habits',
      quiz: {
        format: 'pick',
        question: 'Pick the three habits of a long-term investor.',
        tiles: [
          { label: 'Holds for years', icon: 'calendar', right: true },
          { label: 'Buys and sells every day', icon: 'repeat', right: false },
          { label: 'Spreads money across coins', icon: 'pie', right: true },
          { label: 'Chases the fastest mover', icon: 'lightning', right: false },
          { label: 'Stays calm in price swings', icon: 'calm', right: true },
          { label: 'Watches the chart all day', icon: 'eye', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Investors hold for years, spread their money and stay calm. The other three are typical trader habits.',
      },
    },
    {
      title: 'On to real numbers',
      art: 'swings',
      presenter: { who: 'tick', mood: 'wink', pose: 'wave' },
      text: 'Nice work. Now let’s put numbers on the two styles, using real Bitcoin days, so you can compare them side by side.',
    },
    {
      title: 'A trader’s day',
      chart: TRADER_DAY_2025,
      presenter: { who: 'tick', mood: 'smile', pose: 'stand' },
      text: 'On 22 April 2025, Bitcoin traded between **$87,013.60** and **$94,000.00** in one day. A trader with perfect timing, buying the low and selling the high, would have made about **8%**. But nobody knows the low or the high in advance, so real trades earn less, and can lose.',
      math: {
        who: 'tick',
        steps: [
          { label: 'The rise', sum: '94,000.00 − 87,013.60 = 6,986.40' },
          { label: 'Divide by the low', sum: '6,986.40 ÷ 87,013.60 = 0.0803' },
          { label: 'As a percent', sum: '0.0803 × 100 = 8.03%' },
        ],
        answer: 'About **8%** in one day, seen in hindsight.',
      },
    },
    {
      title: 'An investor’s year',
      chart: INVESTOR_YEAR,
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: 'An investor who bought Bitcoin on 1 November 2024 at **$69,495.50** and held for a year saw it close at **$110,046.00** on 1 November 2025. No trades, just waiting. But holding carries risk too: Bitcoin has fallen far below past prices before, and another year could end lower. These two days were picked in hindsight.',
      math: {
        who: 'tock',
        steps: [
          { label: 'The rise', sum: '110,046.00 − 69,495.50 = 40,550.50' },
          { label: 'Divide by the start', sum: '40,550.50 ÷ 69,495.50 = 0.5835' },
          { label: 'As a percent', sum: '0.5835 × 100 = 58.35%' },
        ],
        answer: 'About **58%** in one year, seen in hindsight.',
      },
    },
    {
      title: 'What it means',
      art: 'threePaths',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'Trading can move faster, in both directions, and needs good timing and steady nerves. Investing needs patience and means fewer decisions, and it carries risk too. Neither is better. The right one depends on your time, your nerves and your goals.',
    },
    {
      title: 'Meet Lena and Zoe',
      art: 'friends',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Meet my friends Lena and Zoe. Both want to grow their money, but they work very differently. Let’s see which style fits each of them.',
    },
    {
      title: 'What suits Lena?',
      quiz: {
        art: 'lena',
        context:
          'Lena is a nurse on long shifts. She checks her accounts once a week, dislikes big risks, and wants her money to grow slowly over many years.',
        question: 'Which style fits Lena?',
        options: ['Investing', 'Trading'],
        correct: 0,
        explain:
          'Investing. Lena has little time, wants low stress and can wait years. Those are an investor’s strengths.',
      },
    },
    {
      title: 'What suits Zoe?',
      quiz: {
        art: 'zoe',
        context:
          'Zoe designs apps and enjoys charts. She checks the market every morning, decides fast, and accepts more risk for the chance of quicker gains.',
        question: 'Which style fits Zoe?',
        options: ['Trading', 'Investing'],
        correct: 0,
        explain:
          'Trading. Zoe has time for charts, likes quick decisions and accepts the risk. Fast trading can also mean fast losses, so she needs a plan for every trade.',
      },
    },
  ],
  // Your call follows the two friends' quizzes (the last card): the honest answer is the praised one
  moment: {
    context:
      'A friend says: “Trading is for the clever ones, investing is for the boring ones. So which is better?”',
    question: 'What’s the honest answer?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Trading is better',
      'Investing is better',
      'It depends on you: your time, your nerves and your goals',
    ],
    correct: 2,
    explain:
      'Neither is better for everyone. Trading suits people with time, quick nerves and a plan for losses. Investing suits people who can wait and stay calm. Your style can change, and on paper you can try both with no real money.',
  },
  checks: [],
  notePrompt: 'Which style sounds more like you, and why?',
  canDo: [],
  recap: {
    title: 'Trader or investor',
    points: [
      { text: 'Trading means short moves: it needs timing and carries risk.' },
      { text: 'Investing means long holds: it needs patience and carries risk too.' },
      { text: 'Spreading money helps, but it isn’t a shield.' },
      { text: 'Neither is better: choose by your time, your nerves and your goals.' },
    ],
    highlight: { text: 'Pick the style that fits your life, not the one that sounds exciting.' },
  },
  access: FREE,
};

// ─── Chapter 2, Lesson 5 — Coins and tokens: who has their own road ──────────────────────────────
// Owner 2026-11-19: the benchmark's topic order, our own words, our own road-and-shop metaphor. Text
// fact checked by a technical-writer agent 2026-11-19 (guided-learning-topics notes 15).

// A token you can trade here: LINK's daily candles (Bybit USDT perpetual), the last 120 days to 1 Nov 2025
const LINK_NOW: ChartScene = {
  symbol: 'LINKUSDT',
  end: '2025-11-01',
  bars: 120,
  markers: [],
  label: 'Chainlink’s LINK token: daily candles for the four months to 1 November 2025.',
  fallback: 'swings',
};

// Bitcoin and LINK, 29 Jul → 5 Aug 2024 (Bybit USDT perpetual daily closes, UTC, checked 2026-11-19):
// BTC 66,757.7 → 53,988.2 (−12,769.5, −0.191, −19.1%); LINK 13.524 → 9.475 (−4.049, −0.299, −29.9%)
const LINK_2024: ChartScene = {
  symbol: 'LINKUSDT',
  end: '2024-08-12',
  bars: 28,
  markers: [
    { date: '2024-07-29', text: '$13.524', position: 'above' },
    { date: '2024-08-05', text: '−29.9%', position: 'below' },
  ],
  label:
    'LINK daily candles from mid July to mid August 2024: from $13.524 on 29 July down 29.9% to $9.475 on 5 August.',
  fallback: 'swings',
};

const lessonCoins: Lesson = {
  id: 'lesson-coins',
  number: 5,
  title: 'Coins and tokens: who has their own road',
  stage: 'Your crypto toolbox',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // No practice trade here: nothing in it teaches a buy or a sell (the stablecoin lesson offers one)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekCoins',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'A coin has its own road; a token uses one',
        'Three common kinds of token: credits, shares and votes',
        'What altcoin means, and why altcoins often swing more',
        'Why a promise of fast gains is a reason to check first',
      ],
    },
    {
      title: 'A coin has its own road',
      art: 'coinRoad',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[coin]] has its own road. The road is a blockchain, and it belongs to that coin alone. Bitcoin runs on the Bitcoin blockchain. Ether runs on the Ethereum blockchain. The coin is that road’s own money. “Coin” and “token” are everyday words. The law mostly looks at what a thing does, not what it is called.',
    },
    {
      title: 'The road needs upkeep',
      art: 'tollBooth',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A road needs upkeep, so its coin pays for it. You pay a little of the coin to use the road. The people who keep the road running are paid in it too. On some roads, part of the fee is even destroyed. Some roads also let you put coins aside to help keep them safe, and earn a reward. That is called [[staking]]. Rewards are not promised.',
    },
    {
      title: 'The coins in our market',
      art: 'tickerBadges',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Our practice market lists eight coins. Each has its own blockchain: BTC (Bitcoin), ETH (Ethereum), SOL (Solana), BNB (BNB Chain), XRP (XRP Ledger), ADA (Cardano), AVAX (Avalanche) and DOGE (Dogecoin). Eight coins, eight roads. LINK, one more name on the list, is not a coin. Tokens come next.',
    },
    {
      title: 'What does a coin have?',
      quiz: {
        format: 'pick',
        question: 'What does a coin have? Pick three.',
        tiles: [
          { label: 'Its own blockchain', icon: 'road', right: true },
          { label: 'Lives on another blockchain', icon: 'link', right: false },
          { label: 'Pays for its road’s upkeep', icon: 'coins', right: true },
          { label: 'A vote on how a project changes', icon: 'vote', right: false },
          { label: 'Pays the people who keep the road running', icon: 'people', right: true },
          { label: 'Is a digital share', icon: 'certificate', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A coin and its road go together: its own blockchain, paid for and kept running in the coin. The other three describe tokens.',
      },
    },
    {
      title: 'A token uses a road that exists',
      art: 'shopRoad',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A [[token]] has no road of its own. It uses a road that already exists, often Ethereum’s.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a shop built along an existing road. It uses the road and follows its traffic rules, and it adds its own house rules. Where it stops matching: a token is not a building but a record of balances, kept in a program on that road.',
      },
    },
    {
      title: 'A token you can trade here',
      chart: LINK_NOW,
      presenter: { who: 'tick', mood: 'smile', pose: 'stand' },
      text: 'LINK is a token. It began on Ethereum and is also available on other blockchains. You can trade it here. The chart looks like any other. You only learn it is a token from where it lives.',
    },
    {
      title: 'Token job 1: utility',
      art: 'arcadeCredits',
      presenter: { who: 'tick', mood: 'grin', pose: 'point' },
      text: 'Tokens come in many kinds. Three common ones are next. First, **utility** tokens. They work like credits in an arcade: you spend them inside one app or game to get something.',
    },
    {
      title: 'Token job 2: security',
      art: 'shareCertificate',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Second, **security** tokens. They stand for a share in something real, like a piece of a company. In many places, securities law applies to them.',
    },
    {
      title: 'Token job 3: governance',
      art: 'ballotBox',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Third, **governance** tokens. Holding one gives you a vote on how a project changes, such as its fees or its next feature. In most projects, more tokens mean more voting power.',
    },
    {
      title: 'Match each token to its job',
      quiz: {
        format: 'match',
        question: 'Match each token to its job.',
        pairs: [
          { term: 'Utility', meaning: 'Credits inside an app or game' },
          { term: 'Security', meaning: 'A share in something real' },
          { term: 'Governance', meaning: 'A vote on how a project changes' },
        ],
        options: [],
        correct: 0,
        explain: 'Ask what the token is for. Use it, own a share, or vote.',
      },
    },
    {
      title: 'Altcoins',
      art: 'calmStormy',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Every crypto except bitcoin is called an [[altcoin]], short for “alternative coin”. Most altcoins are smaller than bitcoin. Smaller here means a smaller total value, not a lower price. Smaller things often move more, so the swings can be bigger. Stablecoins are altcoins that try not to swing. We meet them next.',
    },
    {
      title: 'Two assets, one week',
      chart: LINK_2024,
      presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
      text: 'Same two days, two assets. We use each day’s closing price in USDT, from the USDT perpetual market, for bitcoin and for LINK, from 29 July to 5 August 2024. The chart shows LINK.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Bitcoin: the change', sum: '53,988.2 − 66,757.7 = −12,769.5' },
          { label: 'Bitcoin: divide', sum: '−12,769.5 ÷ 66,757.7 = −0.191' },
          { label: 'Bitcoin: as a percent', sum: '−0.191 × 100 = −19.1%' },
          { label: 'LINK: the change', sum: '9.475 − 13.524 = −4.049' },
          { label: 'LINK: divide', sum: '−4.049 ÷ 13.524 = −0.299' },
          { label: 'LINK: as a percent', sum: '−0.299 × 100 = −29.9%' },
        ],
        answer:
          'From 29 July to 5 August 2024, **LINK** fell more than bitcoin. One week is only one example.',
      },
    },
    {
      title: 'What is LINK?',
      quiz: {
        art: 'zoe',
        context: 'Zoe holds LINK.',
        question: 'What is LINK?',
        options: ['A coin', 'A token', 'A wallet', 'An exchange'],
        correct: 1,
        explain:
          'LINK has no blockchain of its own. It lives on existing ones, such as Ethereum, so it is a token.',
      },
    },
    {
      title: 'Who pays the fee?',
      quiz: {
        question: 'You send a token on Ethereum from your own wallet. In what do you pay the fee?',
        options: [
          'In the token you sent',
          'In ETH, the road’s own coin',
          'In dollars to a bank',
          'You pay no fee',
        ],
        correct: 1,
        explain:
          'The road’s upkeep is paid in the road’s coin. The lesson on network fees goes deeper.',
      },
    },
  ],
  // Your call follows the last quiz: the honest answer is the praised one
  moment: {
    art: 'stopCoin',
    context: 'A brand-new token you have never heard of promises “triple in a week”.',
    question: 'What do you do first?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buy a small amount with real money, to see',
      'Find out who made it and what it is for',
      'Ask a friend if they are in',
    ],
    correct: 1,
    explain:
      'Find out who made it and what it is for. A token’s rules are code that someone wrote. A promise of fast gains is a reason to slow down.',
  },
  checks: [],
  notePrompt: 'Name one coin or token you have heard of. Which road does it use?',
  canDo: [],
  recap: {
    title: 'Coins and tokens',
    points: [
      { text: 'A coin has its own road. A token uses one.' },
      { text: 'Three common kinds of token: credits, shares and votes.' },
      { text: 'Altcoin means any crypto that is not bitcoin.' },
      { text: 'A promise of fast gains is a reason to check first.' },
    ],
    highlight: {
      text: 'You can now tell a coin from a token, name three common kinds of token, and say why altcoins often swing more. Next up: stablecoins, crypto that tries to sit still.',
    },
  },
  access: FREE,
};

// ─── Chapter 2, Lesson 6: stablecoins (owner 2026-11-19: text approved after the fact check) ─────
// One metaphor all lesson: the cloakroom ticket. Practice trade: the Lesson 1 spot buy, paid in USDT.

const lessonStablecoins: Lesson = {
  id: 'lesson-stablecoins',
  number: 6,
  title: 'Stablecoins: the coins that try to sit still',
  stage: 'Your crypto toolbox',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekStable',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What a stablecoin is built to do: hold one dollar',
        'The three kinds, and what stands behind each',
        'Why traders park money in them, and pay with them',
        'Why “stable” is a goal, not a promise',
      ],
    },
    {
      title: 'The steady coin',
      art: 'steadyPeg',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[stablecoin]] aims to keep one steady price, almost always one US dollar. It should be worth about $1 today, next week and next year. That makes it a calm place to park money. Most stablecoins are tokens that live on someone else’s road, such as Ethereum.',
    },
    {
      title: 'A ticket for a dollar',
      art: 'cloakroom',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Why should a coin stay at $1? Because of what stands behind it.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a cloakroom ticket. You hand in one dollar and get a ticket. Give the ticket back and you get your dollar. The ticket holds its value because the dollar is kept safe. Where it stops matching: only the first kind works exactly like this, and most people sell the ticket on an exchange instead. The three kinds of counter come next.',
      },
    },
    {
      title: 'Kind 1: dollar-backed',
      art: 'vaultDollar',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Kind one is **dollar-backed**. The company behind it holds reserves, mostly cash and short-term US government debt, to cover its tickets. It is the most common kind. USDT and USDC are both called dollar-backed, but USDT also holds other assets, and companies differ in how often and how well they show their reserves.',
    },
    {
      title: 'Kind 2: crypto-backed',
      art: 'vaultCrypto',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Kind two is **crypto-backed**. Other crypto is locked away as a deposit, and there is more in the deposit than the tickets are worth, because crypto prices swing. The rules run as code on a blockchain, not on a company’s promise.',
    },
    {
      title: 'Kind 3: rule-based',
      art: 'vaultRule',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Kind three is **rule-based**, also called algorithmic. There is no vault of dollars, only a rule meant to steer the price back to $1. It is the riskiest of the three: if people stop believing the rule, nothing solid stands behind the ticket. In May 2022 one of these, TerraUSD, lost its dollar price and collapsed.',
    },
    {
      title: 'What stands behind the ticket?',
      quiz: {
        format: 'match',
        question: 'Match each kind to what stands behind it.',
        pairs: [
          { term: 'Dollar-backed', meaning: 'Real money and short-term assets in a bank or fund' },
          { term: 'Crypto-backed', meaning: 'Extra crypto locked as a deposit' },
          { term: 'Rule-based', meaning: 'Only a rule, no vault' },
        ],
        options: [],
        correct: 0,
        explain: 'Ask what is behind the ticket: money, a crypto deposit, or only a rule.',
      },
    },
    {
      title: 'Why traders keep them',
      art: 'usdtPair',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Traders keep stablecoins for three reasons. They are a calm place to park money. They can usually move at any hour. And they are what you trade with: our markets are priced in USDT, so a BTC/USDT price tells you how many USDT one bitcoin costs.',
      practice: { tour: 'practice-buy', label: 'Try a buy, paid in USDT, on the real chart' },
    },
    {
      title: 'Park your profit',
      art: 'parkProfit',
      presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
      text: 'You bought a coin at $200 and it is now $300. You sell it for USDT.',
      math: {
        who: 'tick',
        steps: [
          { label: 'The gain', sum: '300 − 200 = 100' },
          { label: 'Divide', sum: '100 ÷ 200 = 0.5' },
          { label: 'As a percent', sum: '0.5 × 100 = 50%' },
        ],
        answer:
          'You lock in a **50% gain**, held as 300 USDT, and the coin’s next swing can’t touch it. You also miss its next rise, and the stablecoin has risks of its own: the next cards. Fees are left out to keep the sum simple.',
      },
    },
    {
      title: 'Parking a profit, in order',
      quiz: {
        format: 'order',
        question: 'Put the steps of parking a profit in order.',
        steps: [
          'Your coin has gone up',
          'You sell it for USDT',
          'Later, the coin’s price moves again',
          'Your USDT is still worth about the same, whichever way the coin went',
        ],
        options: [],
        correct: 0,
        explain:
          'You left the swinging coin before it moved, and your USDT keeps its value as long as the stablecoin holds its peg.',
      },
    },
    {
      title: 'The catch: the peg can slip',
      art: 'pegDip',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'The catch: a stablecoin can lose its [[peg]], its link to $1. In March 2023 USDC, a dollar-backed coin, fell to about 87 cents over a weekend. A bank holding part of its cash had failed, and holders got scared. The money was not gone: when the US government protected the bank’s depositors, the price came back.',
    },
    {
      title: '“Stable” is a goal',
      art: 'vaultCheck',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: '“Stable” is a goal, not a promise. Not every stablecoin has a full vault, and not every vault is checked by someone independent. A useful question is: what is behind it, and who checks the reserves? A big reward just for holding one is often a warning sign, not a bonus.',
    },
    {
      title: 'A stablecoin at $0.92',
      quiz: {
        question: 'A stablecoin trades at $0.92. What is the most likely reason?',
        options: [
          'People doubt it is fully backed',
          'The dollar lost 8% in one day',
          'Stablecoins are meant to trade at 92 cents',
          'Its company had a good year',
        ],
        correct: 0,
        explain:
          'Below $1 usually means holders are rushing out because they doubt the backing, or the rule that steers the price.',
      },
    },
    {
      title: 'A key advantage',
      quiz: {
        question: 'What is a key advantage of holding a stablecoin while you trade?',
        options: [
          'It always rises in a bull market',
          'Its value is meant to stay steady while you wait for your next move',
          'It pays a profit for sure',
          'It can never lose its peg',
        ],
        correct: 1,
        explain: 'Steady is the point. The other three are promises no stablecoin can make.',
      },
    },
  ],
  // Your call follows the last quiz: the honest answer is the praised one
  moment: {
    art: 'tooSweet',
    context: 'A new “stablecoin” you have never heard of pays 20% a year just for holding it.',
    question: 'What do you check first?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Put in a small amount with real money, to see',
      'What stands behind it, and who checks',
      'Ask a friend if they hold it',
    ],
    correct: 1,
    explain:
      'What stands behind it, and who checks. A reward that big has to come from somewhere: find out where before anything else.',
  },
  checks: [],
  notePrompt: 'Which stablecoin have you heard of? Which kind do you think it is?',
  canDo: [],
  recap: {
    title: 'Stablecoins',
    points: [
      { text: 'A stablecoin is a ticket meant to hold one dollar.' },
      { text: 'Three kinds: dollar-backed, crypto-backed and rule-based.' },
      { text: 'Traders park money in them, and pay with them.' },
      { text: 'A stablecoin can sometimes lose its peg.' },
    ],
    highlight: {
      text: 'You can now say what a stablecoin is built to do, name the three kinds and what stands behind each, and explain why “stable” is a goal, not a promise. Next up: wallets, and who holds your keys.',
    },
  },
  access: FREE,
};

// ─── Lesson 7 — Your wallet, your keys: who holds them? ──────────────────────
// Chapter 2, one PR a lesson (owner 2026-11-19). Outline and text approved 2026-11-22, fact checked
// by a technical-writer agent. One metaphor: the mailbox and its key (Lesson 2 taught the private key and signing; the address is new here). Mira and Sneaky
// Sam are our own characters (flat pictures, no faces). No practice trade: a wallet has no trade,
// and the paper account is not a wallet (card 11 says so). The hardware wallet is drawn generic:
// no maker's shape or logo (owner 2026-11-22).
const lessonWallets: Lesson = {
  id: 'lesson-wallets',
  number: 7,
  title: 'Your wallet, your keys: who holds them?',
  stage: 'Your crypto toolbox',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows the card on the missing reset button (index 10)
  momentAfter: 10,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekWallets',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'Where your crypto really lives: a wallet holds keys, not coins',
        'Custodial or non-custodial: who holds the key',
        'How to keep a recovery phrase safe',
        'Which wallet fits which job: hot for spending, cold for keeping',
      ],
    },
    {
      title: 'A wallet holds keys, not coins',
      art: 'keyRing',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A [[wallet]] does not hold coins. Your coins are records on the blockchain. The wallet holds your keys, and the keys let you spend them.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a key ring. The mailboxes stay in the building; the ring holds the keys to yours. Where it stops matching: a mailbox holds real post, but a coin is only a line in the ledger.',
      },
    },
    {
      title: 'Address and private key',
      art: 'slotAndKey',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Two words to know. Your **address** is like a mailbox slot: share it and anyone can pay in. Your [[private key|private-key]], from Lesson 2, is the only key that can spend: share it and anyone can empty the box. A **signature** is the proof, made with your key, that you approved a payment.',
    },
    {
      title: 'Who is who?',
      quiz: {
        format: 'match',
        question: 'Match each word to what it means.',
        pairs: [
          { term: 'Address', meaning: 'Safe to share: lets people pay you' },
          { term: 'Private key', meaning: 'Secret: lets its holder spend' },
          { term: 'Wallet', meaning: 'The app or device that keeps your keys' },
          { term: 'Signature', meaning: 'Proof that the key holder approved a payment' },
        ],
        options: [],
        correct: 0,
        explain:
          'Share the address, guard the key. The wallet keeps the key, and a signature shows the key holder approved the payment.',
      },
    },
    {
      title: 'What a wallet is for',
      art: 'walletJobs',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A wallet does three jobs. It shows what your address holds. It gives you an address to receive on. And it signs a payment with your key when you send. The key never has to leave it. Anyone who has your address can look up its balance: the blockchain is open.',
    },
    {
      title: 'Mira and Sneaky Sam',
      art: 'samGlass',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Mira has 2 bitcoin at an address. Sneaky Sam finds the address. He can see that it holds 2 bitcoin, but he can only look. To spend it he needs a signature, and only her private key can make one. So he sends a fake “support” message asking for her key. Mira never answers. Her bitcoin stays hers.',
    },
    {
      title: 'The phone in the sea',
      art: 'phoneSea',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Later, Mira’s phone falls in the sea. Her coins are fine: they were never in the phone. But her key was, and she had no backup. Nobody can reset a key, not the wallet’s maker and not the blockchain. Her 2 bitcoin stay visible and out of reach, for good. Next: what she could have done.',
    },
    {
      title: 'Custodial: a company keeps your key',
      art: 'bankHolds',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Many people start on an exchange. It holds your keys for you. That is a **custodial** wallet: you log in with a password, and the company signs for you.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a bank account. The bank holds the money, and you ask it to move some. Where it stops matching: bank deposits usually have legal protection, and crypto on an exchange often has none like it.',
      },
    },
    {
      title: 'The trade-off',
      art: 'lockedCounter',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'Easy is the upside. Forgot your password? The company resets it. The downside: your coins are only as safe as the company. [[Custody|custody]] means someone else holds your key. An exchange can be hacked, or fail. In November 2022 FTX, from Lesson 3, froze withdrawals and went bankrupt, and many customers could not get their coins out.',
    },
    {
      title: 'Non-custodial: you keep the key',
      art: 'ownKeys',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'In a **non-custodial** wallet, you hold the key yourself. No company stands in the middle, so none can stop you signing a payment, and you need no sign-up or ID check to make one. (Buying crypto with cash usually does need ID.) One catch: the company behind a stablecoin can freeze that coin at an address. Your key is yours, but not every coin obeys only you.',
    },
    {
      title: 'Control, privacy, no reset button',
      art: 'noReset',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Control has a price. If you lose the key and the phrase, there is no “forgot password” and no support line. The blockchain is also public: every payment from your address can be seen, not under your name, but it can be linked to you, for example through an exchange. Here, your balance is practice money in an account we hold, so nothing real is at risk.',
    },
    {
      title: 'The recovery phrase',
      art: 'phraseCard',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'When you set up a non-custodial wallet it shows a list of words, usually 12 or 24. That is your [[recovery phrase|recovery-phrase]], also called a seed phrase. In a compatible wallet, the words rebuild that wallet’s keys. So the phrase is the real master key: whoever has it can take everything. Lose the phone but keep the words, and you are fine.',
    },
    {
      title: 'Three rules for the phrase',
      art: 'phraseNever',
      presenter: { who: 'tock', mood: 'worried', pose: 'point' },
      text: 'One: write it on paper (or metal) and keep it offline, somewhere safe. Two: never save it as a photo, in a cloud or in an email, and type it only to restore your own wallet, into the app or device itself, never a website. Three: never tell anyone. Real support never asks for it. Anyone who does is a scammer.',
    },
    {
      title: 'Where would you keep it?',
      quiz: {
        format: 'pick',
        question: 'Where should a recovery phrase live? Pick three.',
        tiles: [
          { label: 'Written on paper, in a locked drawer at home', icon: 'note', right: true },
          { label: 'A photo in your phone’s gallery', icon: 'image', right: false },
          { label: 'Stamped on metal, in a safe', icon: 'safe', right: true },
          { label: 'An email to yourself', icon: 'mail', right: false },
          {
            label: 'A second paper copy, kept in a different safe place',
            icon: 'pin',
            right: true,
          },
          { label: 'A note in a cloud app', icon: 'cloud', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'The safe places are offline and only you can reach them. A photo, an email or a cloud note can be copied from far away.',
      },
    },
    {
      title: 'Setting up safely, in order',
      quiz: {
        format: 'order',
        question: 'Put the steps of setting up a wallet safely in order.',
        steps: [
          'You make a new wallet',
          'It shows the recovery phrase',
          'You write the words on paper, offline',
          'You check your copy against the screen',
          'You put the paper in a safe place and tell no one',
        ],
        options: [],
        correct: 0,
        explain:
          'Write it down before you rely on the wallet, check it, then store it safely. The paper is the backup of your key.',
      },
    },
    {
      title: 'Hot wallets',
      art: 'hotPhone',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A **hot wallet** lives on a device that is online: a phone app, a browser extension or a desktop program. It is quick and handy for everyday use. The downside is that the key sits on a connected device, so malware, a stolen phone or a fake app can reach it. Hot is for the coins you move.',
    },
    {
      title: 'Cold wallets',
      art: 'coldDevice',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A **cold wallet** keeps the key away from the internet, usually on a small device called a [[hardware wallet|hardware-wallet]]. It signs payments inside itself, and you confirm each one on its own screen. The key never leaves it.',
      analogy: {
        who: 'tock',
        text: 'Think of it as signing a paper inside a locked room and passing out only the signed page. Where it stops matching: a hardware wallet can be lost or broken, so its recovery phrase still matters.',
      },
    },
    {
      title: 'Which wallet for which job?',
      quiz: {
        format: 'match',
        question: 'Match each job to the wallet that fits it.',
        pairs: [
          { term: 'Coins you will not touch for years', meaning: 'Cold wallet' },
          { term: 'A little for everyday payments', meaning: 'Hot wallet' },
          { term: 'Coins you trade on an exchange', meaning: 'Custodial account' },
        ],
        options: [],
        correct: 0,
        explain:
          'Match the wallet to the job: cold for keeping, hot for spending, an exchange for trading.',
      },
    },
    {
      title: 'Lena: a long-term holder',
      quiz: {
        art: 'lena',
        question:
          'Lena adds to her bitcoin each month and means to hold it for years. She rarely looks at it. What fits her best?',
        options: [
          'Leave it all on an exchange and never think about it',
          'A hardware wallet, with the recovery phrase written on paper',
          'A hot wallet, with the phrase saved as a photo',
        ],
        correct: 1,
        explain:
          'She moves it rarely, so safe keeping matters more than speed. Cold storage with a paper backup keeps the key offline.',
      },
    },
    {
      title: 'Zoe: trades every week',
      quiz: {
        art: 'zoe',
        question:
          'Zoe trades on an exchange every week and needs fast access. What fits her best for the money she trades?',
        options: [
          'A hardware wallet she plugs in for every trade',
          'An exchange account holding only what she trades',
          'A hardware wallet left in a drawer',
        ],
        correct: 1,
        explain:
          'She needs speed, and her trading happens on the exchange. She keeps there only what she trades, and the rest elsewhere.',
      },
    },
    {
      title: 'A purse and a safe',
      art: 'purseSafe',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Many people use both. A small hot wallet is a purse: a little cash for today. A cold wallet is the safe at home: the rest, for later. If the purse is lost, you lose a little. A simple habit: keep in the purse only what you can afford to lose.',
    },
  ],
  // Your call, after the card on the missing reset button: the honest answer is the praised one
  moment: {
    art: 'noReset',
    context:
      'Two people forgot their login. One has an exchange account. The other has a non-custodial wallet and never saved a backup.',
    question: 'Which of them can get back in with a reset?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: ['Both: support fixes it', 'Only the exchange user', 'Only the non-custodial user'],
    correct: 1,
    explain:
      'An exchange holds the key, so it can reset your login. In a non-custodial wallet nobody else has the key, so without a backup there is nothing to reset.',
  },
  checks: [
    {
      question:
        'Someone from “wallet support” writes: “Verify your wallet. Send your 12 words.” Their message has a logo and a badge. What do you do?',
      // A warning, not a punishment: the only place a guide looks worried
      presenter: { who: 'tock', mood: 'worried' },
      options: [
        'Send them, it looks official',
        'Send them only if the badge looks real',
        'Never share them: no real support asks',
      ],
      correct: 2,
      explain:
        'The words rebuild your keys. Whoever has them controls the coins. Logos and badges are easy to fake, and real support never asks.',
    },
  ],
  notePrompt: 'Which wallet would you use for coins you plan to keep for years, and why?',
  canDo: [],
  recap: {
    title: 'Wallets and keys',
    points: [
      { text: 'A wallet holds keys, not coins.' },
      { text: 'Custodial: a company holds the key. Non-custodial: you do.' },
      { text: 'Your recovery phrase rebuilds your keys: paper, offline, never shared.' },
      { text: 'Hot for spending, cold for keeping.' },
    ],
    highlight: {
      text: 'You can now say where your crypto really lives, what custodial and non-custodial mean, how to keep a recovery phrase safe, and choose a wallet for a job. Next up: why sending crypto costs a fee.',
    },
  },
  access: FREE,
};

// ─── Lesson 8 — Why sending crypto costs a fee ───────────────────────────────
// Chapter 2, one PR a lesson (owner 2026-11-19). Built 2026-11-22 under the owner's goal ("lesson 8
// implemented, reviewed, pushed to develop"): outline and draft in the git-ignored notes (files 23
// and 24), fact checked by a technical-writer agent, to be read by the owner. One metaphor, carried
// from Lesson 5's toll booth: a block is a bus with limited seats, and the fee is the offer for a
// seat. Our own example: bitcoin's average fee in April 2024, a few dollars early in the month (The Block:
// the 7-day average was $4.11 earlier in April; we say about $4), about $128
// on 20 April (halving day and the launch of Runes) and about $35 on 21 April, from The Block and
// YCharts reports (the sources differ by cents with the day's time base; the picture says "drawn
// from reported averages"). The $200 payment is ours. No practice trade: the paper account has no
// network fee, and card 15 says so.
const lessonFees: Lesson = {
  id: 'lesson-fees',
  number: 8,
  title: 'Why sending crypto costs a fee',
  stage: 'Your crypto toolbox',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Plan before you send" (index 14)
  momentAfter: 14,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekFees',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What happens between “send” and “confirmed”',
        'Why a fee exists, and why it moves',
        'How a real fee spike hit a small payment',
        'How to check the cost before you send',
      ],
    },
    {
      title: 'Sending has a price',
      art: 'sendFee',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Sending crypto is not free. Each send carries a small [[network fee|network-fee]]. The fee itself does not go to us or to your wallet app. It goes toward the people and computers that keep the network running, and some chains burn part of it. A wallet or exchange may charge its own fee on top. In Lesson 5 you met the toll booth: this is that toll.',
    },
    {
      title: 'A block is a bus',
      art: 'busBlock',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Payments are not confirmed one by one. They travel in groups called blocks, and each block has room for only so many.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a bus with limited seats. A payment needs a seat, and the fee is what it offers for one. Where it stops matching: the bus leaves on the network’s schedule, so a payment may wait for the next one.',
      },
    },
    {
      title: 'Who picks the passengers?',
      art: 'waitingLine',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Sent payments wait in line. A [[validator]] picks payments from the line and adds them to the next block. On Bitcoin, as Lesson 2 showed, [[miners|mining]] do the same job, while nodes check the payments. Payments that offer higher fees usually board first.',
    },
    {
      title: 'From send to confirmed',
      quiz: {
        format: 'order',
        question: 'Put the steps of a payment, from send to confirmed, in order.',
        steps: [
          'You send a payment',
          'It waits in line with others',
          'A validator picks it for the next block',
          'The block joins the chain: confirmed',
        ],
        options: [],
        correct: 0,
        explain:
          'A payment counts as confirmed once its block is added to the chain. The fee decides how soon it is picked.',
      },
    },
    {
      title: 'Why a fee exists',
      art: 'tollBooth',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Two reasons. First, it pays the people and computers who keep the network honest and running, as a toll pays for a road. Second, it stops abuse: if sending were free, anyone could flood the network with junk payments and push real ones out.',
    },
    {
      title: 'Why the fee moves',
      art: 'feeBids',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'There are only so many seats in a block, so when many people want one, they offer more. The fee is a price set by demand, not a fixed charge: quiet hours cost little, busy hours cost more. No company sets it.',
    },
    {
      title: 'Who is who?',
      quiz: {
        format: 'match',
        question: 'Match each word to what it means.',
        pairs: [
          { term: 'Block', meaning: 'A group of payments added to the chain together' },
          { term: 'Validator', meaning: 'Picks waiting payments and adds the next block' },
          { term: 'Network fee', meaning: 'What you offer for a seat in a block' },
          { term: 'Confirmation', meaning: 'Your payment is in a block, so it counts' },
        ],
        options: [],
        correct: 0,
        explain:
          'A fee buys a seat in a block, a validator fills the block, and a payment counts once its block is added.',
      },
    },
    {
      title: 'A real fee spike',
      art: 'feeSpike',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'In early April 2024 the average fee to send bitcoin was a few dollars, about $4. On 20 April, halving day and the launch of Runes, a new way to make tokens on Bitcoin, it hit about $128. A day later it was about $35. Same network, same coin, a different price for a seat.',
    },
    {
      title: 'Is it worth it?',
      presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
      text: 'You want to send $200. How much of it would the fee take?',
      math: {
        who: 'tick',
        steps: [
          { label: 'A quiet day’s share', sum: '4 ÷ 200 = 0.02' },
          { label: 'As a percent', sum: '0.02 × 100 = 2%' },
          { label: 'The spike day’s share', sum: '128 ÷ 200 = 0.64' },
          { label: 'As a percent', sum: '0.64 × 100 = 64%' },
        ],
        answer:
          'On a quiet day the fee takes **2%** of the payment. On the spike day it took **64%**. The numbers are the rounded averages above. The same $200 can be fine to send one day and not worth sending the next.',
      },
    },
    {
      title: 'Cheap chains and pricey chains',
      art: 'chainsCompare',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Fees depend on the chain too. Some chains are built to be cheap, often a few cents a send. Others cost dollars when busy. Cheap is not always better: chains also differ in how many people run them and how they are kept safe, so choose with your eyes open.',
    },
    {
      title: 'A plain send or a swap',
      art: 'simpleComplex',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'The fee also depends on the work. A plain send is one small step. A swap, or any action that runs a small program on the chain, does more work, so it costs more. Same network, same hour, a bigger fee.',
    },
    {
      title: 'What makes a fee higher?',
      quiz: {
        format: 'pick',
        question: 'What makes a fee higher? Pick three.',
        tiles: [
          { label: 'Many people sending at once', icon: 'people', right: true },
          { label: 'A swap or other complex action', icon: 'gear', right: true },
          { label: 'Asking to be confirmed faster', icon: 'lightning', right: true },
          { label: 'Sending in a quiet hour', icon: 'moon', right: false },
          { label: 'The amount you send', icon: 'coins', right: false },
          { label: 'How long you held the coin', icon: 'calendar', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Fees follow demand and work: a busy network, a bigger job, or a higher offer for a seat. A quiet hour lowers them, and most chains charge for the work, not for how much you send.',
      },
    },
    {
      title: 'Busy days',
      quiz: {
        question: 'Why do fees rise on busy days?',
        options: [
          'The network adds a fixed surcharge every Friday',
          'Validators charge more when the coin’s price falls',
          'Seats in a block are limited, so people offer more to get one',
          'Your wallet app quietly raises its own fee',
        ],
        correct: 2,
        explain:
          'Limited room and many senders mean the higher offers win the seats. Nobody sets the price by hand.',
      },
    },
    {
      title: 'Plan before you send',
      art: 'feeCheck',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Before you confirm, look at the fee your wallet shows. If the network is busy, you can wait for a quieter time, or use a cheaper chain if both sides support it. Public fee trackers show today’s level. After a trade, subtract the fee before you call it profit: a $30 gain with a $4 fee leaves $26.',
    },
    {
      title: 'Two different fees',
      art: 'sendFee',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Here, practice orders pay a trading fee, shown as Commission in Order History. A real exchange charges it for matching your order; here it is simulated. A network fee is different: it is paid when crypto moves between wallets on a blockchain, and no practice trade has one.',
    },
    {
      title: 'Which costs the most?',
      quiz: {
        question: 'Which of these will most likely cost the highest fee?',
        options: [
          'A plain send, in a quiet hour',
          'A swap, sent in a busy hour',
          'A plain send of a small amount, in a quiet hour',
        ],
        correct: 1,
        explain:
          'More work and more demand both push the fee up. A plain send in a quiet hour is the cheapest case, whatever the amount.',
      },
    },
  ],
  // Your call, after the planning card: the honest answer is the praised one
  moment: {
    art: 'feeCheck',
    context:
      'You want to send $40 of crypto to a friend. The wallet shows a $12 fee because the network is busy.',
    question: 'What do you do first?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Confirm it: the fee is the fee',
      'Check whether waiting, or a cheaper chain, would cost less',
      'Ask your friend to pay the fee',
    ],
    correct: 1,
    explain:
      'A fee that big is a signal to look, not a rule. It moves with demand, so a quieter hour or another chain may cost far less.',
  },
  checks: [],
  notePrompt: 'Which payment would you only send when the fee is low, and why?',
  canDo: [],
  recap: {
    title: 'Network fees',
    points: [
      { text: 'A payment waits in line, then a validator puts it in a block.' },
      { text: 'The fee pays for a seat in the block, and rises when many want one.' },
      { text: 'A busy day can turn a $4 fee into $128 and swallow a small payment.' },
      { text: 'Look at the fee before you confirm, and send when it is worth it.' },
    ],
    highlight: {
      text: 'You can now say what happens between send and confirmed, why a fee exists and moves, and check the cost before you press confirm. Next up: trading without a middleman.',
    },
  },
  access: FREE,
};

// ─── Lesson 9 — Trading without a middleman: DApps and pools ────────────────
// Chapter 2, one PR a stop (owner 2026-11-19). Built 2026-11-28 under the owner's "approved to build now
// and review later": outline and draft in the git-ignored notes (files 27 and 28), fact checked by a
// technical-writer agent (the draft, then the built lesson), to be read by the owner. One metaphor: a
// smart contract is a vending machine, and a pool is two jars inside it. The pool in the math card is
// ours: 10 ETH and 20,000 USDC under the constant-product rule (x × y stays the same), fees left out:
// 10 × 20,000 = 200,000; buying 1 ETH leaves 9, so 200,000 ÷ 9 = 22,222.2 USDC; the buyer pays 2,222.2.
// The pool fee range (0.01% to 1%) is Uniswap's standard tiers, read 2026-11-28. No practice trade on a
// card: the paper account has no wallet and no swap (that is the next stop's job).
const lessonDapps: Lesson = {
  id: 'lesson-dapps',
  number: 9,
  title: 'Trading without a middleman: DApps and pools',
  stage: 'Your crypto toolbox',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Read before you sign" (index 17)
  momentAfter: 17,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekDapps',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What an exchange does for you, and what you hand over',
        'What a DApp is, and how a swap works',
        'How a pool of two tokens sets a price',
        'What to check before you connect or sign',
      ],
    },
    {
      title: 'The exchange in the middle',
      art: 'cexMiddle',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On an exchange, you say what you want to buy or sell, and the exchange matches you with someone on the other side. It keeps the list of offers and does the matching, usually in a split second. One company runs the whole thing, so it is called a **centralized exchange**.',
    },
    {
      title: 'What you hand over',
      art: 'handOver',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Easy trading comes with conditions. A regulated exchange usually asks for your name and an ID check. It holds the keys to your coins, which is [[custody|custody]] from Lesson 7. And it makes the rules: it can pause withdrawals or close an account. You get a help desk and a simple screen, and you trust the company.',
    },
    {
      title: 'Withdrawals paused',
      quiz: {
        question:
          'Emi keeps her coins in an exchange account. One morning the exchange pauses all withdrawals. Can she move them to her own wallet right now?',
        options: [
          'Yes: her password is enough',
          'No: the company holds the keys, so she cannot for now',
          'Yes: the blockchain moves them if she asks it',
        ],
        correct: 1,
        explain:
          'Coins in an exchange account sit under the company’s keys. While withdrawals are paused, only the company can move them.',
      },
    },
    {
      title: 'A machine with no shopkeeper',
      art: 'vending',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Some blockchains can run small programs, as you saw in Lesson 2. Such a program is a [[smart contract|smart-contract]]. It does what its code says each time someone uses it, with no clerk to approve each step.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a vending machine: put in the right coins, press a button, and the machine does the rest. Where it stops matching: a mistake in the code can lose money, and often nobody can undo it.',
      },
    },
    {
      title: 'What is a DApp?',
      art: 'dappParts',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A [[DApp|dapp]], short for decentralized app, is an app whose main rules run as smart contracts on a blockchain. You usually do not need an account: you connect your [[wallet]] from Lesson 7 and sign what you want done. People still build and run it. A team often runs the website, and some teams can pause or change the contracts.',
    },
    {
      title: 'Web2 and Web3',
      art: 'webTwoThree',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Most apps you know work the Web2 way: a company keeps your account and your data on its own computers. **Web3** is a name for apps built another way: your wallet is your login, and a blockchain records who owns which coins and tokens. It is a young idea, and some apps use the name but still depend on one company.',
    },
    {
      title: 'A swap with no order desk',
      art: 'swapSteps',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A **decentralized exchange**, or DEX, is a DApp for swapping tokens, and no company holds them for you. Open its website, connect your wallet, pick the token to give and the token to get, and check the price and fees. The first time, your wallet may ask you to approve the token. Then you sign the swap. The contract swaps, and the new tokens arrive at your address. A failed swap can still cost a network fee.',
    },
    {
      title: 'Your swap, in order',
      quiz: {
        format: 'order',
        question: 'Put the steps of a swap on a DEX in order.',
        steps: [
          'You open the app’s real web address',
          'You choose the tokens and check the price and fees',
          'You sign the swap in your wallet',
          'A block confirms it and the new tokens arrive',
        ],
        options: [],
        correct: 0,
        explain:
          'Check first, sign second. After you sign and the network confirms the swap, there is usually no taking it back.',
      },
    },
    {
      title: 'Two jars instead of a queue',
      art: 'twoJars',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Many DEXs keep no list of buyers and sellers. They use a [[liquidity pool|liquidity-pool]]: usually two tokens held in a smart contract. A formula sets the price from the mix. This is an **automated market maker**, or AMM.',
      analogy: {
        who: 'tock',
        text: 'Think of it as two jars inside the vending machine: you pour one token in and scoop the other out. Where it stops matching: here every scoop changes the price.',
      },
    },
    {
      title: 'Scoop a token, move the price',
      art: 'jarPrice',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A pool holds 10 ETH and 20,000 USDC, so 1 ETH looks like 2,000 USDC. (Many real pools hold a token form of ETH, called wrapped ETH.) A common rule: the two amounts, multiplied, must stay the same after a swap. You want 1 ETH.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Multiply the two jars', sum: '10 × 20,000 = 200,000' },
          { label: 'ETH left in the pool', sum: '10 − 1 = 9' },
          { label: 'USDC the pool needs', sum: '200,000 ÷ 9 ≈ 22,222' },
          { label: 'What you pay in', sum: '22,222 − 20,000 = 2,222' },
        ],
        answer:
          'You pay about **2,222 USDC** for that ETH, not 2,000. Your own trade moved the price: apps call this **price impact**. The more you take, the worse it gets. This pool is tiny, so the impact is big. Fees are left out.',
      },
    },
    {
      title: 'Who fills the jars?',
      art: 'jarFillers',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'A [[liquidity provider|liquidity-provider]] puts two tokens into a pool and earns a share of the swap fees. It is not free money. When one token’s price changes compared with the other’s, the provider can end up with less value than by just holding both. This gap is called **impermanent loss**, and fees may not cover it. It can shrink if prices return. Taking the tokens out makes it final. A faulty or dishonest contract can cost you even more.',
    },
    {
      title: 'What a swap costs',
      art: 'swapCosts',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A swap has several costs. The **pool fee**, often between 0.01% and 1%, goes mostly to the providers. The [[network fee|network-fee]] from Lesson 8 goes toward running the blockchain, and a swap is more work than a plain send. Some apps add their own fee. Price impact lowers what you get. So can slippage, a gap that opens if the price moves while your swap waits. Check the amount you will get, and the minimum, before you sign.',
    },
    {
      title: 'Who does what?',
      quiz: {
        format: 'match',
        question: 'Match each word to what it does.',
        pairs: [
          {
            term: 'Centralized exchange',
            meaning: 'A company that holds coins and matches orders',
          },
          { term: 'Smart contract', meaning: 'A program on a blockchain that runs its code' },
          { term: 'Liquidity provider', meaning: 'Puts tokens into a pool and earns from fees' },
          { term: 'Your own wallet', meaning: 'Keeps your key and signs what you approve' },
        ],
        options: [],
        correct: 0,
        explain:
          'The exchange is a company, the contract is code, providers fill the pool, and your wallet signs what you approve.',
      },
    },
    {
      title: 'Big pool, tiny pool',
      quiz: {
        question:
          'Two pools use the same rule and hold the same two tokens at the same starting price. One is huge, one is tiny. You make the same swap in each. Which is true?',
        options: [
          'The tiny pool moves your price more',
          'The huge pool moves your price more',
          'Both give you exactly the same price',
        ],
        correct: 0,
        explain:
          'Your swap takes a bigger share of the tiny pool, so its mix shifts more. It is the thin market from Lesson 3 again.',
      },
    },
    {
      title: 'Same app, other chains',
      art: 'otherChains',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Many DApps run on several blockchains under the same name. Fees and speed differ between them, and you can switch. Check which network your wallet and the app are using. Tokens on one chain do not appear on another by themselves. Moving them usually needs a **bridge**, an extra service with its own fees and risks, or an exchange that supports both.',
    },
    {
      title: 'No help desk',
      art: 'siteCheck',
      // A warning: a copied app is a scam, and a phrase is never shared
      presenter: { who: 'tock', mood: 'worried', pose: 'point' },
      text: 'A scam can copy a real app’s look exactly, and a DApp often has no help desk to undo a mistake. Check the web address letter by letter, and reach it through the project’s own official links, not an advert or a message. No DApp or website needs your recovery phrase: never share it, and never type it into a website. A confirmed payment usually cannot be reversed.',
    },
    {
      title: 'Read before you sign',
      art: 'approveAsk',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Before an app’s contract can move your token, your wallet may ask you to **approve** it. Many requests have no limit, so that contract could take all of that token, now or later. A free signature, often called a **permit**, can give the same power. Read each request, set a limit if you can, and refuse what you do not understand. Disconnecting does not cancel an approval. To remove one you **revoke** it, for a network fee.',
    },
    {
      title: 'What should make you stop?',
      quiz: {
        format: 'pick',
        question: 'Which should make you stop? Pick three.',
        tiles: [
          { label: 'A web address with one letter changed', icon: 'link', right: true },
          { label: 'A request for your recovery phrase', icon: 'note', right: true },
          { label: 'An unknown site asking to spend all of a token', icon: 'coins', right: true },
          { label: 'A button to connect your wallet', icon: 'pin', right: false },
          { label: 'The price and fees shown before you sign', icon: 'eye', right: false },
          { label: 'A list of tokens to choose from', icon: 'repeat', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A look-alike web address, a request for your phrase and a stranger asking for all of a token are reasons to stop. Connecting, seeing fees and picking tokens are everyday steps, on a site you have checked.',
      },
    },
  ],
  // Your call, after the card on approvals: the honest answer is the praised one
  moment: {
    art: 'approveAsk',
    context:
      'A message says you have won free tokens. The link opens a page that looks like a swap app you know. It asks you to approve all of your USDC, “to claim”.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Approve it: claiming is free',
      'Approve it, then disconnect right away',
      'Close it, and check on the project’s official site',
    ],
    correct: 2,
    explain:
      'A gift never needs permission to spend your tokens. Disconnecting afterwards does not cancel an approval. Closing the page costs you nothing.',
  },
  checks: [],
  notePrompt: 'What will you check before you connect a wallet to any app?',
  canDo: [],
  recap: {
    title: 'DApps and pools',
    points: [
      { text: 'A centralized exchange matches orders and holds your coins for you.' },
      { text: 'A DApp runs on smart contracts: you connect your wallet and sign.' },
      { text: 'In a pool the mix of two tokens sets the price; providers earn fees and can lose.' },
      { text: 'Check the web address, read what you sign, and never share your phrase.' },
    ],
    highlight: {
      text: 'You can now say what an exchange does for you, how a swap on a DApp works, how a pool sets a price, and what to check before you sign. Next up: try a swap with a practice wallet.',
    },
  },
  access: FREE,
};

// ─── Lesson 10 — Your first buy, from cash to coin ──────────────────────────
// Chapter 3's first stop, one PR a stop. Text approved by the owner 2026-11-30 after the technical-writer
// fact check (git-ignored notes, files 35 to 37). Every price, fee and person is our own example: $200 by
// card at an example price of $60,000 a bitcoin, a 3% card fee and a 0.1% trading fee (the practice Spot
// rate): 200 × 0.03 = 6; 200 − 6 = 194; 194 × 0.001 = 0.194; 194 − 0.19 = 193.81; 193.81 ÷ 60,000 =
// 0.0032302. No practice trade on a card: chapter 1's Buy stop covers it.
const lessonFirstBuy: Lesson = {
  id: 'lesson-first-buy',
  number: 10,
  title: 'Your first buy, from cash to coin',
  stage: 'From money to order',
  minutes: 7,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Hurry is the trick" (index 11)
  momentAfter: 11,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekFirstBuy',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'The steps from cash to your first coin',
        'What to check before you confirm',
        'How to turn crypto back into money',
        'Why hurry is a warning sign',
      ],
    },
    {
      title: 'Five stops from cash to coin',
      art: 'buyRoute',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A first crypto buy often follows a short route: decide who will hold your key, pick a place to buy, show who you are, add money, then check and order. We will walk it stop by stop. Real crypto can lose value, even all of it. In this lesson you do not need to spend any real money.',
    },
    {
      title: 'Stop 1: who holds the key?',
      art: 'walletJobs',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Remember Lesson 7. With a custodial account, a company holds your key: that is [[custody|custody]]. It can usually reset a lost password. With your own wallet, you hold the key. If you lose your device, you need your recovery phrase or another backup to get back in. Easier is not the same as safer: in a custodial account, your coins depend on that company. Many people buy on an exchange first, then move coins to their wallet, for a fee.',
    },
    {
      title: 'Stop 2: pick a place',
      art: 'cexMiddle',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A common place to start is a [[centralized exchange|exchange]], the company in the middle from Lesson 9. Before you sign up, check four things. Is it licensed or registered where you live? Are its fees easy to find? Does it offer two-step (two-factor) login? How has it handled trouble before? Registered does not always mean your money is protected. We do not rank or recommend any exchange.',
    },
    {
      title: 'Stop 3: show who you are',
      art: 'idCheck',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A regulated exchange usually asks for your name, birth date, address and a photo of an ID document, sometimes a selfie too. The rules differ by country and company, and the check can take minutes or days. Send documents only through the real app or website, never through a chat message. Turn on two-step login while you are there.',
    },
    {
      title: 'Stops 4 and 5: pay, then order',
      art: 'payIn',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Add money first, for example by bank transfer, or pay by card as you buy. Pick the coin and the amount, check the price and fees, and press Buy. When the order fills, the coin shows in your account. You do not need a whole coin: you can buy a small slice, if it meets the minimum.',
    },
    {
      title: 'Two ways to pay',
      quiz: {
        question:
          'Zoe is paying $200 and is in no rush. The screen offers a card, with a 3% fee, ready at once, or a bank transfer, with a $1 fee, ready tomorrow. Which has the lower fee?',
        options: [
          'The card, because it is faster',
          'The bank transfer: $1 instead of $6',
          'Both cost the same',
        ],
        correct: 1,
        explain:
          '3% of $200 is $6, so the bank transfer saves her $5 in fees. The price may move while she waits. A card company may add its own fee too. These fees are our example: read the real ones each time.',
      },
    },
    {
      title: 'The other door: a swap app',
      art: 'swapSteps',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'On a DEX, the swap [[DApp|dapp]] from Lesson 9, you trade one token for another. So your wallet first needs a token to give, and usually the network’s coin for the fee. Many people buy these on an exchange and send them over on the right network; some apps sell them through a partner. Then: open the real site, connect, choose, check the fees and the minimum you will get, approve only what you understand, and sign.',
    },
    {
      title: 'Read the last screen',
      art: 'lastScreen',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Say you pay $200 by card for bitcoin at $60,000 a coin. The card fee is 3% and the trading fee 0.1%. Before you confirm, follow the money. The price and fees are our example. A real app may show a short timer while it holds a price. If it ends, check the new price.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Card fee', sum: '200 × 0.03 = 6' },
          { label: 'Money left', sum: '200 − 6 = 194' },
          { label: 'Trading fee', sum: '194 × 0.001 ≈ 0.19' },
          { label: 'Spent on bitcoin', sum: '194 − 0.19 = 193.81' },
          { label: 'Bitcoin you get', sum: '193.81 ÷ 60,000 ≈ 0.00323' },
        ],
        answer:
          'You get about **0.00323 BTC**, and fees take about **$6.19**. Some apps also build their cut into the price, so compare the price too.',
      },
    },
    {
      title: 'The way back',
      art: 'cashOut',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'To get money for crypto, you usually sell it on an exchange, then withdraw to your bank. From your own wallet, you first send it to an exchange or cash-out service: check the address, network and fee, as a mistake can lose it. Swapping into a [[stablecoin]], as in Lesson 6, steps away from big price swings, but it is still crypto and can lose its peg. Selling or swapping may be taxed.',
    },
    {
      title: 'Zoe cashes out',
      quiz: {
        format: 'order',
        question:
          'Zoe needs money for a bill. Her bitcoin is on an exchange. Put the steps in order.',
        steps: [
          'She chooses how much bitcoin to sell',
          'She checks the price and fee, then sells',
          'The money shows in her exchange balance',
          'She withdraws it to her bank account',
        ],
        options: [],
        correct: 0,
        explain:
          'Sell first, withdraw second. A bank withdrawal can take minutes or several days, so she starts early.',
      },
    },
    {
      title: 'Hurry is the trick',
      art: 'hurryTrap',
      // A warning: pressure messages and copied sites are how scams work
      presenter: { who: 'tock', mood: 'worried', pose: 'point' },
      text: 'Warning: scams love hurry. “Only 10 minutes left!” “Your account is locked, act now.” Hurry stops you from checking. Adverts and messages can also lead to a copied site. Slow down, do not tap their links, and open the official app or web address yourself. Real support will never ask for your password, login code or recovery phrase.',
    },
    {
      title: 'Before you press confirm',
      quiz: {
        format: 'pick',
        question: 'Which should you check before you confirm a buy? Pick three.',
        tiles: [
          { label: 'That the app or web address is the real one', icon: 'link', right: true },
          { label: 'The total, with every fee', icon: 'coins', right: true },
          { label: 'The coin and the amount you will get', icon: 'eye', right: true },
          { label: 'How much time the countdown shows', icon: 'calendar', right: false },
          { label: 'How many people cheer in the chat', icon: 'people', right: false },
          { label: 'A stranger’s guess about the price', icon: 'note', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'The address, the cost and what you get are facts you can check. Cheering, guesses and a countdown in a message only push you. A real app’s price timer is different: if it runs out, check the new price.',
      },
    },
  ],
  // Your call, after the warning: leaving the countdown alone is the praised answer
  moment: {
    art: 'hurryTrap',
    context:
      'Someone in a group chat posts a link to a new coin: “It doubles tonight. Buy in the next 10 minutes!” A timer is counting down.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buy a little right now, just in case',
      'Leave it, and check calmly, ignoring the timer',
      'Ask for the timer to be extended',
    ],
    correct: 1,
    explain:
      'A big promise with a countdown is a pressure trick. If you do not buy, you cannot lose money on it. A real chance can be checked calmly, with sources you find yourself.',
  },
  checks: [],
  notePrompt: 'If you ever buy with real money, what will you check before you press confirm?',
  canDo: [],
  recap: {
    title: 'Your first buy',
    points: [
      { text: 'Choose who holds the key, pick a place, show ID, pay, then order.' },
      { text: 'Check the real address, every fee and the amount you will get.' },
      { text: 'To turn crypto into money, sell it, then withdraw to your bank.' },
      { text: 'A countdown or a pushy message means stop and check.' },
    ],
    highlight: {
      text: 'You can now follow the route from cash to coin and back, and spot common pressure tricks. Next up: what the two names in a trading pair mean.',
    },
  },
  access: FREE,
};

// ─── Lesson 11 — BTC/USDT: what the slash tells you ─────────────────────────
// Chapter 3's second stop. Text approved by the owner 2026-12-02 after the technical-writer fact check
// (git-ignored notes, files 38 to 40). Our own examples: Zoe's SOL plan on real spot candles, ADA to LINK
// by way of USDT with a 0.1% fee on each trade (the practice Spot rate), SOL/USDT at its 24 September
// 2024 close for the conversion sums. No practice trade: chapter 1 has the Buy stop.
// Spot SOL/USDT (the default candles are the perpetual, which closed 152.70): no close above 150 from 8
// to 23 Sep 2024 (highest 149.43 on 21 Sep); 24 Sep closed 152.72; 25 Sep 147.96; 26 Sep 155.54;
// 29 Sep 158.46; 1 Oct 145.13; 7 Oct 143.97.
const ZOE_PLAN_2024: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2024-10-07',
  bars: 30,
  markers: [],
  freezeAt: '2024-09-24',
  planLine: { price: 150, label: 'Her plan' },
  label:
    'Solana daily candles on the spot market from early September to 24 September 2024, under a dashed line at 150 USDT; once answered, on to 7 October.',
  fallback: 'swings',
};

const SOL_CLOSE_2024: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2024-10-07',
  bars: 30,
  markers: [{ date: '2024-09-24', text: '152.72', position: 'above' }],
  label:
    'Solana daily candles on the spot market from 8 September to 7 October 2024, with the 24 September close of 152.72 USDT marked.',
  fallback: 'swings',
};

const lessonPairs: Lesson = {
  id: 'lesson-pairs',
  number: 11,
  title: 'BTC/USDT: what the slash tells you',
  stage: 'From money to order',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Where would you find it?" (index 14)
  momentAfter: 14,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekPairs',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What the two names in a pair mean',
        'What you give and what you get',
        'How to get from one coin to another',
        'How to read a pair’s price',
      ],
    },
    {
      title: 'Two names, one market',
      art: 'pairParts',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[trading pair|trading-pair]] is one market where you swap two assets, written like BTC/USDT. The first name is the [[base currency|base-currency]]: the thing being bought or sold. The second name is what pays for it when you buy.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a stall sign, “apples / dollars”: apples are on offer, dollars change hands. Where it stops matching: on an exchange, you can either buy the apples or sell them.',
      },
    },
    {
      title: 'One price, read it right',
      art: 'usdtPair',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'The second name is the [[quote currency|quote-currency]]. A pair’s price says how much of the quote one unit of the base costs. If BTC/USDT shows 60,000, one bitcoin costs 60,000 USDT. If it shows 61,000 later, bitcoin costs more USDT than before. Change the quote and the number can change a lot: bitcoin priced in euros shows a different number from bitcoin priced in USDT.',
    },
    {
      title: 'What moves on Buy and Sell',
      art: 'pairArrows',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'On a spot market, where you trade the coins themselves, Buy and Sell talk about the base. **Buy** BTC/USDT: you give USDT and get BTC. **Sell** BTC/USDT: you give BTC and get USDT. One market, two directions. A fee usually comes out of what you get, so you receive a little less. Before you press the button, say it: “I give this, I get that.”',
    },
    {
      title: 'Which way does it go?',
      quiz: {
        question: 'Berwyn sells 2 LINK on the spot LINK/USDT market. What does Berwyn get?',
        options: ['More LINK', 'Money in a bank account', 'USDT'],
        correct: 2,
        explain:
          'Selling gives the base, LINK, and gets the quote, USDT. USDT is still crypto: for money in a bank, you sell it for ordinary money, then withdraw, as in Lesson 10.',
      },
    },
    {
      title: 'Zoe’s SOL plan',
      quiz: {
        format: 'buy-sell',
        plan: 'Zoe holds USDT. Her plan: buy SOL on spot if a day closes above 150 USDT. On 24 September 2024, SOL/USDT closed at 152.72.',
        question: 'What does her plan say to do?',
        options: ['Buy', 'Sell'],
        correct: 0,
        explain:
          'The close was above 150, so her rule says buy: she gives USDT and gets SOL. After that the price went both ways: back under 150 the next day, above it again later. A plan tells you what to do, not what happens next.',
        chart: ZOE_PLAN_2024,
      },
    },
    {
      title: 'What a pair is priced in',
      art: 'quoteCoins',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'The quote is often a [[stablecoin]], such as USDT or USDC, from Lesson 6. It can be another coin too: ETH/BTC is priced in bitcoin. Say it shows 0.05: one ether costs 0.05 bitcoin. Many exchanges also price pairs in ordinary money, such as BTC/EUR. In this app, every market is priced in USDT.',
    },
    {
      title: 'Two steady coins',
      art: 'steadyPair',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'USDC/USDT pairs two coins that both aim at $1. So its price usually sits very close to 1, such as 0.9998 or 1.0003. It compares the two coins with each other, not with the dollar. People use it to change one into the other, and a trade can still cost a fee. “Steady” is a goal, not a promise: Lesson 6 showed USDC fall to about 87 cents in March 2023.',
    },
    {
      title: 'Every coin has its own story',
      art: 'tickerBadges',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Lesson 5 showed that coins differ. SOL runs on its own network. LINK is a token that lives on networks others built, such as Ethereum. Some assets, the stablecoins, aim to stay steady. People get crypto for different reasons: to use a network, to hold for later, or, as in Lesson 4, to trade price moves. Before you buy, know what the base is.',
    },
    {
      title: 'No direct pair',
      art: 'twoHops',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Say you hold ADA and want LINK, but your exchange has no ADA/LINK pair. You can go through a middle asset: sell ADA for USDT, then buy LINK with that USDT. That is two trades, so two fees. Some apps offer a one-tap swap, often called “convert”. It is handy, but its price may include a cost, so check how much you will receive.',
    },
    {
      title: 'Two trades, two fees',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Your ADA is worth 200 USDT, and each trade costs 0.1%. The fee is our example. To keep it simple, prices stay still.',
      math: {
        who: 'tick',
        steps: [
          { label: 'First fee', sum: '200 × 0.001 = 0.20' },
          { label: 'USDT after it', sum: '200 − 0.20 = 199.80' },
          { label: 'Second fee', sum: '199.80 × 0.001 ≈ 0.20' },
          { label: 'Worth of LINK', sum: '199.80 − 0.20 = 199.60' },
        ],
        answer:
          'You end with LINK worth about **199.60 USDT**, so about **0.40** went on fees. A gap between buy and sell prices adds to your cost. A price move can change the result, up or down.',
      },
    },
    {
      title: 'From ADA to LINK',
      quiz: {
        format: 'order',
        question: 'No pair joins your ADA to LINK. Put the steps in order.',
        steps: [
          'Open the ADA/USDT pair',
          'Sell your ADA for USDT',
          'Open the LINK/USDT pair',
          'Buy LINK with that USDT',
        ],
        options: [],
        correct: 0,
        explain:
          'Each pair does one swap. USDT is the asset in the middle, and each trade has its own fee.',
      },
    },
    {
      title: 'How much is that?',
      chart: SOL_CLOSE_2024,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'To turn a base amount into quote, multiply by the price. To go the other way, divide. Use SOL/USDT at 152.72, the close from Zoe’s plan.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Cost of 2.5 SOL', sum: '2.5 × 152.72 = 381.80' },
          { label: 'SOL for 100 USDT', sum: '100 ÷ 152.72 ≈ 0.655' },
        ],
        answer:
          '**2.5 SOL** cost **381.80 USDT**, and **100 USDT** buys about **0.655 SOL**, before fees.',
      },
    },
    {
      title: 'Finding a market',
      art: 'quoteTabs',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A large exchange can list hundreds of pairs. Many group them by the quote: a USDT tab, a USDC tab, a BTC tab, sometimes a EUR tab. So ETH/BTC sits under BTC. A search box helps too. Read both names before you trade, and watch for look-alike coin names. Our practice market has one short list, all priced in USDT.',
    },
    {
      title: 'Where would you find it?',
      quiz: {
        format: 'match',
        question: 'An exchange groups pairs by quote. Match each pair to its group.',
        pairs: [
          { term: 'ETH/BTC', meaning: 'BTC group' },
          { term: 'SOL/USDC', meaning: 'USDC group' },
          { term: 'BTC/EUR', meaning: 'EUR group' },
          { term: 'ADA/USDT', meaning: 'USDT group' },
        ],
        options: [],
        correct: 0,
        explain: 'Read the second name. That is the quote, and it names the group.',
      },
    },
  ],
  // Your call, after the match: the one-tap swap that says "no fee"
  moment: {
    art: 'pairArrows',
    context:
      'A swap screen says: “ADA to LINK in one tap. No fee!” You have not checked any prices yet.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Compare how much LINK each route would give you',
      'Tap it, because no fee means no cost',
      'Send all your ADA through before the offer changes',
    ],
    correct: 0,
    explain:
      '“No fee” can still hide a cost inside the price. Check how much you will receive. Compare it with the two-trade route, fees included, then choose.',
  },
  checks: [],
  notePrompt:
    'Pick any pair. In your own words, what do you give and what do you get when you press Buy on a spot market?',
  canDo: [],
  recap: {
    title: 'Reading a pair',
    points: [
      { text: 'The first name is the base. The second is the quote: what you pay or receive.' },
      {
        text: 'On spot, when you buy, you give the quote and get the base. Selling does the reverse.',
      },
      { text: 'With no direct pair, you may need two trades and two fees.' },
      { text: 'A pair’s price is how much quote one unit of base costs.' },
    ],
    highlight: {
      text: 'You can now read a pair and say what you give and what you get. Next up: the two queues of offers behind a price.',
    },
  },
  access: FREE,
};

// ─── Lesson 12 — Two queues and a price (chapter 3, 2026-12-03) ──────────────

const lessonOrderBook: Lesson = {
  id: 'lesson-order-book',
  number: 12,
  title: 'Two queues and a price',
  stage: 'From money to order',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Try it: sell into a busy queue and a thin one (the order book widget from Lesson 3's article)
  tryWidget: 'eat-the-queue',
  tryIntro:
    'Your turn: slide the size of a sell order and watch it eat the offers to buy, best price first. Then compare a busy queue with a thin one.',
  // Your call follows "Same coin, different queues" (index 15)
  momentAfter: 15,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekBook',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What an order book shows',
        'How to work out the spread',
        'How two offers become a price',
        'Why a big order can pay more',
      ],
    },
    {
      title: 'Someone in the middle',
      art: 'cexMiddle',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'On an exchange, buyers and sellers rarely meet face to face. Each posts an offer, usually a price and an amount. The exchange is the venue: it keeps every open offer in two sorted lists and matches them, but it is not the other side of your trade. Those lists are the order book. This lesson reads one, using a made-up book for LINK/USDT.',
    },
    {
      title: 'The order book',
      art: 'bookSides',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'An order book is a live list of open offers to buy and to sell, sorted by price. Buyers wait on one side, sellers on the other, with a gap between them.',
      analogy: {
        who: 'tock',
        text: 'Think of it as two queues at a market stall: one of people who want to buy, one of people who want to sell, each naming a price. Where it stops matching: these queues change all the time, as people join, trade or leave.',
      },
    },
    {
      title: 'Bids and asks',
      art: 'bidAsk',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A [[bid|bid]] is an offer to buy: the most one buyer will pay. An [[ask|ask]] is an offer to sell: the least one seller will take. The best bid is the highest bid, and the best ask is the lowest ask. Here the best bid is 14.98 for 5 LINK, and the best ask is 15.00 for 4 LINK. A buy offer at or above the best ask trades at once, up to the amount on offer.',
    },
    {
      title: 'Which side is Berwyn on?',
      quiz: {
        question:
          'Berwyn wants to sell 3 LINK, but only at 15.10 or more. Where does that offer wait in the book?',
        options: [
          'Among the bids',
          'Among the asks',
          'Nowhere: the book lists only trades already made',
        ],
        correct: 1,
        explain:
          'An offer to sell is an ask. At 15.10 it would join as a new level above 15.05, behind the cheaper sellers. Nothing matches it until buyers reach that price.',
      },
    },
    {
      title: 'The spread',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'The gap between the best bid and the best ask is the spread. Use our book.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Spread', sum: '15.00 − 14.98 = 0.02' },
          { label: 'Share of the price', sum: '0.02 ÷ 15.00 ≈ 0.00133' },
          { label: 'As a percent', sum: '0.00133 × 100 ≈ 0.13' },
        ],
        answer: 'The spread is **0.02 USDT** per LINK, about **0.13%** of the price.',
      },
    },
    {
      title: 'The first cost of a trade',
      art: 'spreadGap',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Buy a small amount right now and you pay the best ask, 15.00. Sell it straight back and you get the best bid, 14.98, if the book has not moved. You lose the spread, before any fee. A tight spread means a cheap round trip. A wide one means you start the trade a little behind.',
    },
    {
      title: 'Work out the gap',
      quiz: {
        question:
          'Another book shows a best bid of 59,990 and a best ask of 60,010 USDT for one bitcoin. What is the spread?',
        options: ['20 USDT', '60,000 USDT', '10 USDT'],
        correct: 0,
        explain:
          'The spread is the best ask minus the best bid: 60,010 − 59,990 = 20. The middle, 60,000, is only a halfway point, and 10 is just half the gap.',
      },
    },
    {
      title: 'When two offers meet',
      art: 'matchMeet',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'A trade happens when a buyer and a seller agree on a price. A new buy order that reaches the best ask is matched with that seller at once, at the seller’s price. A new offer that does not reach the other side joins its queue and waits. So the book changes all the time: offers arrive, match or are cancelled.',
    },
    {
      title: 'The last deal is the price',
      art: 'lastDeal',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'The price on your chart is usually the price of the **last** trade. It is not a fixed number: each match sets a new one. When buyers keep paying more, the last price climbs. When sellers accept less, it falls. Buyers and sellers finding it, deal by deal, is [[price discovery|price-discovery]]. The last price is not a price you can count on getting.',
    },
    {
      title: 'Best price first',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      art: 'bookWalk',
      text: 'The book fills the best prices first. A buyer meets the lowest ask first, a seller meets the highest bid first. At the same price, the offer that arrived first usually goes first. If a buyer wants more than the best ask holds, the rest moves on to the next price up.',
    },
    {
      title: 'Which offer goes first?',
      quiz: {
        format: 'order',
        question: 'Bob buys 12 LINK with a market order. Put the asks in the order he meets them.',
        steps: ['15.00 for 4 LINK', '15.02 for 6 LINK', '15.05 for 10 LINK'],
        options: [],
        correct: 0,
        explain:
          'A buyer starts at the lowest ask and works upward. Each price level is used up before the next one is used.',
      },
    },
    {
      title: 'How deep is the queue?',
      art: 'deepThin',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: '[[Market depth|market-depth]] is how much is on offer near the price. A deep book has plenty of coins at each price, so a big order, a buy or a sell, barely moves it. A thin book has few. In our book only 20 LINK are for sale near the price. A buy of 50 LINK would use up every offer shown and go on up.',
    },
    {
      title: 'Walking the book',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'You buy 12 LINK with a market order. Walk up the asks.',
      math: {
        who: 'tock',
        steps: [
          { label: 'First 4 LINK', sum: '4 × 15.00 = 60.00' },
          { label: 'Next 6 LINK', sum: '6 × 15.02 = 90.12' },
          { label: 'Last 2 LINK', sum: '2 × 15.05 = 30.10' },
          { label: 'First two sums', sum: '60.00 + 90.12 = 150.12' },
          { label: 'Total cost', sum: '150.12 + 30.10 = 180.22' },
          { label: 'Average price', sum: '180.22 ÷ 12 ≈ 15.018' },
        ],
        answer:
          'You pay **180.22 USDT**, an average of about **15.018**, a little above the best ask of 15.00. A bigger order walks further and pays a higher average price per coin. Fees are extra.',
      },
    },
    {
      title: 'Depth is one part of liquidity',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Liquidity is how easily you can trade without moving the price. Depth is one part: how much is waiting near the price. Others are a tight spread and steady trading. A liquid market usually has all three. A quiet one may show a price but have little behind it.',
    },
    {
      title: 'Same coin, different queues',
      art: 'twoBooks',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Each exchange keeps its own order book, so the same coin can be deeper on one and thinner on another. Our practice market is simpler. It fills a market order in full at the best price, as long as you have the money or coins, and our trading screen has no depth panel. The walk you just did is how a real exchange behaves.',
    },
    {
      title: 'Signs of a thin market',
      quiz: {
        format: 'pick',
        question: 'Which three signs suggest a thin market? Pick three.',
        tiles: [
          { label: 'A wide spread', icon: 'eye', right: true },
          { label: 'Few coins for sale near the price', icon: 'coins', right: true },
          { label: 'Big jumps between one price level and the next', icon: 'link', right: true },
          { label: 'Many people cheering for the coin online', icon: 'people', right: false },
          { label: 'A bright, colourful chart', icon: 'image', right: false },
          { label: 'Many people sharing the coin on social media', icon: 'mail', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A wide spread, few offers near the price and big gaps between levels are things you can read in the book itself. Cheering, colours and shares say nothing about how much is on offer.',
      },
    },
  ],
  // Your call, after the same-coin card: a big buy into a thin book
  moment: {
    context:
      'You want to buy 3,000 USDT of a small coin. The book shows only about 400 USDT for sale near the price, and the spread is wide.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Press market buy: the price on screen is what you pay',
      'Look at the depth first, then use a smaller order or a limit price',
      'Wait until the spread closes, then buy it all',
    ],
    correct: 1,
    explain:
      'A market order would walk far up a thin book and pay much more than the screen price. Checking the depth first, and splitting the order or naming your own price, keeps the cost in your hands. A tight spread does not add depth. A limit price comes in the next lesson.',
  },
  checks: [],
  notePrompt:
    'Pick one coin. In your own words, what would a thin order book look like, and what would you change about your order?',
  canDo: [],
  recap: {
    title: 'Reading an order book',
    points: [
      { text: 'An order book lists open offers to buy (bids) and to sell (asks).' },
      { text: 'The spread is the gap between the best bid and the best ask.' },
      { text: 'Trades match at the best prices first, and the last deal sets the price.' },
      { text: 'A big order can walk past the best price, so check the depth.' },
    ],
    highlight: {
      text: 'You can now read an order book and see why a big order can pay more. Next up: market orders and limit orders.',
    },
  },
  access: FREE,
};

// ─── Lesson 13 — Now, or at your price? (chapter 3, 2026-12-19) ──────────────
// Fact-checked text (guided-learning-topics notes 53, 2026-12-19). One made-up LINK/USDT book, the
// Lesson 12 one (bids 14.98 × 5, 14.96 × 8, 14.92 × 12; asks 15.00 × 4, 15.02 × 6, 15.05 × 10). The
// practice engine fills a market order whole at the best price and a waiting limit order whole, with
// no partial fills; spot fees are 0.1% both ways. No Try it screen: the practice buy sits on card 2.

const lessonOrders: Lesson = {
  id: 'lesson-orders',
  number: 13,
  title: 'Now, or at your price?',
  stage: 'From money to order',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Where it sits on screen" (index 14)
  momentAfter: 14,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekOrders',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What a market order gets you',
        'How a limit order waits for your price',
        'Maker, taker and the costs of a trade',
        'What a waiting order looks like here',
      ],
    },
    {
      title: 'Market order: now',
      art: 'marketNow',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A [[market order|market-order]] says: buy or sell right now, at the best price on offer. It is the fastest way in. Press buy on any pair and you meet the best ask, the lowest price a seller will take. The catch: you know the price on screen, not the exact price you will get. Want to feel it? Place a small practice buy, 100 USDT, on the chart. Its price is the live one, not our made-up LINK book.',
      practice: { tour: 'practice-buy', label: 'Try it on the chart' },
    },
    {
      title: 'Our practice market is simpler',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A real exchange fills a market order from the book, level by level. Our practice market is simpler. It fills a market order in full at the best price: the best ask when you buy, the best bid when you sell. The size of your order does not move the price here. Real prices can change just before your order arrives, so the price you get can differ a little from the price you saw.',
    },
    {
      title: 'Limit order: your price',
      art: 'limitLine',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A [[limit order|limit-order]] says: trade only at this price or better. For a buy, better means lower. For a sell, better means higher. You choose the price, so you give up speed. Your order waits in the order book until the price reaches your number, and you may never get a trade at all.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a note at a shop: call me at this price. Unlike the shop, nobody promises to call.',
      },
    },
    {
      title: 'Below to buy, above to sell',
      art: 'limitLine',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A waiting buy sits below the current price. A waiting sell sits above it. Say LINK trades at 15.00. A limit buy at 14.90 waits for the price to fall to it. A limit buy at 15.10 is different: a seller already offers 15.00, so it trades at once, at 15.00. A limit buy never costs you more than your price.',
    },
    {
      title: 'Does it fill?',
      quiz: {
        question:
          'LINK last traded at 15.00, and the best ask is 15.00. You place a limit buy for 14.90. What happens?',
        options: [
          'It trades at once at 14.90',
          'It trades at once at 15.00',
          'It waits, and trades only if the price falls to 14.90 or lower',
        ],
        correct: 2,
        explain:
          '14.90 is below the best ask, so no seller offers it yet. Your order waits. It trades if the price falls to 14.90, at your price. A price that only drifts close is not enough, and it may never get there.',
      },
    },
    {
      title: 'It may never fill',
      art: 'waitingOrder',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'If the price falls to 14.90, your buy trades. If LINK climbs and never comes back, it never trades, and you stay out while the price moves on. That is the price of choosing your price. A market order trades at once, at a price you cannot know in advance. A limit order is sure about the price, not about the trade.',
    },
    {
      title: 'Part now, part later',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'On a real exchange an order can fill in pieces. With a book like ours, a limit buy for 10 LINK at 15.00 meets only 4 on offer at 15.00, so you get 4 now, and the other 6 wait as a buy order. That is a [[partial fill|partial-fill]]. Our practice market does not do this: a waiting order fills all at once, when the price reaches it.',
    },
    {
      title: 'It stays until you cancel',
      art: 'waitingOrder',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On our practice market a waiting order stays open until it fills or you cancel it. Days later it can still trade, even when you forgot about it, or your view of the coin has changed. So a waiting order needs a look now and then. Cancel one you no longer want: it costs nothing. Until then that money is reserved: you cannot spend it elsewhere.',
    },
    {
      title: 'Order for the job',
      quiz: {
        format: 'match',
        question: 'Match each wish to the order that fits it.',
        pairs: [
          { term: '“I want in now, at the best price on offer”', meaning: 'Market order' },
          { term: '“I will buy only at 14.90 or lower”', meaning: 'Limit buy' },
          { term: '“I will sell only at 15.20 or more”', meaning: 'Limit sell' },
        ],
        options: [],
        correct: 0,
        explain:
          'A market order buys speed and gives up certainty about the price. A limit order buys certainty about the price and gives up speed. Buy limits wait below the price, sell limits wait above it.',
      },
    },
    {
      title: 'Maker and taker',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Add an order that waits in the book for others to take and you are the [[maker|maker-taker]]. Take an order that is already there and you are the taker. A market order is always a taker. A limit order is a maker while it waits, a taker if it trades at once. On our practice market both pay 0.1%, like the standard spot rate on the exchange Bybit. Other exchanges differ: some charge makers less.',
    },
    {
      title: 'Math: there and back',
      art: 'roundTrip',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Spend 200 USDT on LINK with a market order and sell it straight back. The price does not move. Use our book.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Buy at the best ask', sum: '200 ÷ 15.00 ≈ 13.333 LINK' },
          { label: 'Sell at the best bid', sum: '13.333 × 14.98 ≈ 199.73' },
          { label: 'Lost to the spread', sum: '200 − 199.73 = 0.27' },
          { label: 'Fee on the buy', sum: '200 × 0.001 = 0.20' },
          { label: 'Both fees, 0.20 each', sum: '0.20 × 2 = 0.40' },
          { label: 'Total cost', sum: '0.27 + 0.40 = 0.67' },
        ],
        answer:
          'A quick round trip costs about **0.67 USDT**, with the price unchanged: the spread plus a fee each way. (The sell fee rounds to 0.20 too. Fees are rounded to the cent.)',
      },
    },
    {
      title: 'A big order, a short queue',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Our book holds only 4 LINK at 15.00. On a real exchange, a big market buy would use up that level, then the next, and pay more as it goes. The gap between the price you saw and the price you got is [[slippage|slippage]], the subject of Lesson 14. Our practice market skips this and fills at the best price. The [[order book|order-book]] from Lesson 12 shows why it matters.',
    },
    {
      title: 'Which price would I get?',
      quiz: {
        art: 'bidAsk',
        question:
          'Look at the LINK book. You buy 3 LINK with a market order on our practice market. Which price does it fill at?',
        options: ['15.00, the best ask', '14.98, the best bid', '15.05, the last ask in the list'],
        correct: 0,
        explain:
          'A buyer meets the sellers, so the price is the best ask, 15.00. Three coins fit inside the 4 on offer at that price, so a real book would give the same. The book tells you the price you will meet. It does not tell you which way the price will go next.',
      },
    },
    {
      title: 'Where it sits on screen',
      art: 'chartOrders',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Our dashboard has a chart and an order panel, but no order-book panel. The panel shows the best bid, the best ask and the spread. From the top it has the Market and Limit tabs, the price, the amount, then the Buy button. A waiting limit order draws a labelled line on the chart. It also shows in the Orders tab as Working, with a small cross (x) to cancel it.',
    },
    {
      title: 'Place a waiting order',
      quiz: {
        format: 'order',
        question:
          'Put the steps in the order of the order panel, top to bottom, to place a waiting buy.',
        steps: [
          'Pick Buy, then the Limit tab',
          'Type your price, below the market price',
          'Enter the amount',
          'Press Buy',
        ],
        options: [],
        correct: 0,
        explain:
          'The panel runs from the order type, to the price, to the amount, to the button. Pressing Buy comes last, once every box is right: it sends the order.',
      },
    },
  ],
  // Your call, after the screen card: the price runs away from a waiting buy
  moment: {
    context:
      'Your plan says: buy LINK at 14.92 or not at all. You place a limit buy there. The price rises to 15.30 and keeps going. Your order has not filled.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Cancel it and buy at market now, so you do not miss out',
      'Leave it waiting: the plan said this price or not at all',
      'Move the limit above the market so it trades at once',
    ],
    correct: 1,
    explain:
      'Your plan named a price, and the price moved away from it. Chasing means paying more than the price you chose, usually because of a feeling. Leaving the order waiting keeps the plan in charge. If you no longer want it, you can cancel it for free. Nobody can say what the price does next.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you might buy. Would you use a market order or a limit order, and what price would you name?',
  canDo: [],
  recap: {
    title: 'Now, or at your price?',
    points: [
      {
        text: 'A market order trades now at the best price, but you do not know the exact price in advance.',
      },
      { text: 'A limit order trades only at your price or better, and it may never fill.' },
      { text: 'Makers wait in the book, takers take what is there, and each trade has costs.' },
      { text: 'A waiting order stays until it fills or you cancel it.' },
    ],
    highlight: {
      text: 'You can now choose between speed and your own price. Next up: place a waiting order on the chart.',
    },
  },
  access: FREE,
};

// ─── Lesson 14 — The price you saw, the price you got (chapter 3, 2026-12-19) ─────────────────────
// Fact-checked text (guided-learning-topics notes 55, 2026-12-19). The book is the Lesson 12 one
// (LINK/USDT, bids 14.98 × 5, 14.96 × 8, 14.92 × 12; asks 15.00 × 4, 15.02 × 6, 15.05 × 10), the pool
// the Lesson 9 one (10 ETH and 20,000 USDC, fees left out). The practice market has no depth and no
// tolerance setting (a fixed 0.5% floor on the swap), and the lesson says so. No Try it screen.

const lessonSlippage: Lesson = {
  id: 'lesson-slippage',
  number: 14,
  title: 'The price you saw, the price you got',
  stage: 'From money to order',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Here, in practice" (index 14); the last pick quiz comes after it
  momentAfter: 14,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekSlippage',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Why the price you get can differ',
        'How to measure it on a book',
        'What tolerance does on a swap',
        'How to set it with care',
      ],
    },
    {
      title: 'Back to the two jars',
      art: 'twoJarsAgain',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Remember the two jars from Lesson 9? A swap scoops one coin out and pours the other in, so the pool’s price shifts a little with every swap. That makes the price you see a snapshot.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a photo of a price tag. The tag may have changed by the time you reach the checkout. Where it stops matching: a shop tag changes only when someone decides. A jar changes with every scoop.',
      },
    },
    {
      title: 'Expected, then received',
      art: 'quoteVsGot',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Before you trade, you see a price. When the trade is done, you got a price. The gap between them is [[slippage|slippage]], first met in Lesson 1. Often the gap is small, or zero. It can hurt you or, sometimes, help you: you may get a better price than you expected. Slippage is a difference in price, not a fee.',
    },
    {
      title: 'Two causes: time and size',
      art: 'twoCauses',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Two things can make the gap. Time: the price moves between the moment you look and the moment your order runs. Another trader’s swap can arrive first. Size: your order is bigger than the best price can fill, so it uses the next prices too. On a pool, your own swap’s size is price impact (Lesson 9). The quote already counts it, so there only others’ swaps can surprise you.',
    },
    {
      title: 'Which cause?',
      quiz: {
        format: 'match',
        question: 'Match each story to its cause.',
        pairs: [
          {
            term: '“The price on my screen was a few seconds old when my order ran”',
            meaning: 'Time: the quote went stale',
          },
          {
            term: '“My order was bigger than the best offer, so it used the next ones”',
            meaning: 'Size: it used the next prices',
          },
          {
            term: '“A swap by another trader arrived just before mine”',
            meaning: 'Time: another swap went first',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Time is about waiting: the world moves on before your order runs. Size is about your own order being too big for the best price. A swap that arrives before yours moves the price first, and that happens while you wait, so it is time. Either way the price differs from the one you saw.',
      },
    },
    {
      title: 'Math: on an order book',
      art: 'bookLink',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'You buy 12 LINK with a [[market order|market-order]], from Lesson 13, on a real exchange. Our book offers 4 at 15.00, 6 at 15.02 and 10 at 15.05. At the best ask alone, 12 LINK would cost 12 × 15.00 = 180.00. Fees left out to keep it clear.',
      math: {
        who: 'tock',
        steps: [
          { label: 'First 4 LINK', sum: '4 × 15.00 = 60.00' },
          { label: 'Next 6 LINK', sum: '6 × 15.02 = 90.12' },
          { label: 'Last 2 LINK', sum: '2 × 15.05 = 30.10' },
          { label: 'First two sums', sum: '60.00 + 90.12 = 150.12' },
          { label: 'Total cost', sum: '150.12 + 30.10 = 180.22' },
          { label: 'Extra 0.22 as a share', sum: '0.22 ÷ 180.00 ≈ 0.12%' },
        ],
        answer:
          'You pay **180.22 USDT**, which is **0.22 USDT** more than the 180.00 the best ask showed: about **0.12%** slippage from size. On our practice market this buy would cost 180.00 before the fee, because it has no depth.',
      },
    },
    {
      title: 'A limit caps it, with a catch',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A [[limit order|limit-order]] can stop the price from rising too far. Say you set a limit buy for 12 LINK at 15.02. It takes 4 at 15.00 and 6 at 15.02, 150.12 in all, but it will not touch 15.05. The last 2 LINK stay unfilled on the book: that is a [[partial fill|partial-fill]], from Lesson 13. So a limit guards the price. It does not promise the whole order.',
    },
    {
      title: 'On a swap: in the quote or after it',
      art: 'quoteThenSwap',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'When you swap in a pool, the app first shows a quote: how much you would receive. (Not the “quote” coin of a pair, from Lesson 11.) Then you sign, which means you confirm in your wallet, and the swap runs a moment later. In between, other people’s swaps may arrive. Your swap uses the pool as it is then. The quote is an estimate for one moment. Your swap happens at another.',
    },
    {
      title: 'The tolerance setting',
      art: 'toleranceBar',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Swap apps let you set a [[slippage tolerance|slippage-tolerance]]: the biggest drop in what you receive that you accept, as a percent of the quote. Below it, the swap is refused.',
      analogy: {
        who: 'tick',
        text: 'Think of it as telling a taxi driver: “If the fare goes above this, stop and let me out.” Where it stops matching: a taxi can stop mid-trip. A swap is checked at the moment it runs, and it happens all at once or not at all.',
      },
    },
    {
      title: 'Math: the least you accept',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'You swap 200 USDC for ETH in the 10 ETH and 20,000 USDC pool, with a tolerance of 1%. Fees left out to keep it clear.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Pool USDC after', sum: '20,000 + 200 = 20,200' },
          { label: 'Keep the product', sum: '10 × 20,000 = 200,000' },
          { label: 'ETH left in pool', sum: '200,000 ÷ 20,200 ≈ 9.90099' },
          { label: 'Quote', sum: '10 − 9.90099 = 0.09901' },
          { label: 'Share you accept', sum: '1 − 0.01 = 0.99' },
          { label: 'Floor: least you accept', sum: '0.09901 × 0.99 ≈ 0.09802' },
        ],
        answer:
          'The quote is **0.09901 ETH**. With 1% tolerance, the swap is completed only if you would get at least **0.09802 ETH**.',
      },
    },
    {
      title: 'Does it go through?',
      quiz: {
        question:
          'Your floor is 0.09802 ETH. Just before your swap runs, other swaps arrive, and your 200 USDC would now give 0.09852 ETH. What happens?',
        options: [
          'The swap is refused, because it gives less than the quote of 0.09901',
          'The swap is completed and you receive exactly 0.09802 ETH',
          'The swap is completed and you receive 0.09852 ETH',
        ],
        correct: 2,
        explain:
          'The floor is a minimum, not a target. 0.09852 is above 0.09802, so the swap is completed and you get what the pool gives at that moment: 0.09852. It is less than the quote, and that gap is slippage you accepted. It would be refused only below the floor.',
      },
    },
    {
      title: 'Someone swaps first',
      art: 'jarsMoved',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Say another trader swaps just before you. If they swap 50 USDC, your 200 USDC gets 0.09852 ETH. That is above your floor, so the swap is completed. If they swap 500 USDC first, you would get only 0.09426 ETH. That is below the floor, so the swap is refused. You keep your coins, but a refused swap on a real blockchain usually still pays the network fee. The network fee goes to the network, not to the app.',
    },
    {
      title: 'Too tight, too loose',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Both extremes cost you. Too tight, say 0.1%, and a small move can refuse your swap again and again. Too loose, and you accept almost any price. A bot can also sandwich a swap. It sees yours waiting and buys just before it, which pushes the price up, so you pay more. It sells just after. The looser your setting, the more room it has. Neither setting is safe by itself.',
    },
    {
      title: 'Choosing a number',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Ask two questions. How deep is the pool? A big pool barely moves, so a small number is enough. A small pool moves a lot, so you may need more, or a smaller swap. How fast is the market? In a calm hour a small number works. In a fast one, prices jump. Some apps choose for you, usually between about 0.1% and 5%. Start low, for example 0.5%. Raise it only when you know why the swap keeps failing.',
    },
    {
      title: 'Here, in practice',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Our practice market has no order book depth. A market order fills in full at the best price, whatever its size, so only time can move your price. The quote may be up to 10 seconds old. Our practice swap has a fixed floor, 0.5% under its quote. It is shown as “Minimum you get”, and you cannot change it. Real exchanges and pools do move the price with size.',
    },
    {
      title: 'What makes it bigger?',
      quiz: {
        format: 'pick',
        question: 'Which three things make slippage bigger? Pick three.',
        tiles: [
          { label: 'A small pool', icon: 'coins', right: true },
          { label: 'A coin that costs less', icon: 'coins', right: false },
          { label: 'A busy, fast-moving market', icon: 'lightning', right: true },
          { label: 'A tolerance set higher', icon: 'gear', right: false },
          { label: 'A big order, thin book', icon: 'pie', right: true },
          { label: 'Swapping in a big pool when prices are steady', icon: 'calm', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Slippage comes from time and size. A big order on a thin book, a small pool and a fast market all push the price further before your order runs. A higher tolerance lets more slippage through, but it does not cause it. A coin’s price alone makes no difference. A steady market and a big pool make slippage smaller, not bigger.',
      },
    },
  ],
  // Your call, after the practice card: a friend’s “set it to 49%”
  moment: {
    context:
      'Your plan says: swap a small amount of a coin you have not used before. Your first swaps were refused. A friend says: “Just set slippage to 49%, then it always works.”',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Keep a small number, and make the swap smaller or wait for a calmer moment',
      'Set 49%, so the swap never fails',
      'Set the maximum, to be completely safe',
    ],
    correct: 0,
    explain:
      '49% means you would accept getting as little as about half of what you were quoted. The swap would go through, but possibly at a terrible price, and a loose setting is what a sandwich bot needs. A swap that fails is annoying. A swap that runs at a bad price costs you more. Your plan said small, so keep the number small.',
  },
  checks: [],
  notePrompt: 'Think of a swap you might make. Would you set the tolerance low or high, and why?',
  canDo: [],
  recap: {
    title: 'The price you saw, the price you got',
    points: [
      { text: 'Slippage is the gap between the price you expected and the price you got.' },
      {
        text: 'Time and size are the two causes: waiting, and an order bigger than the best price.',
      },
      {
        text: 'Tolerance is the least you accept on a swap: below it, the swap is refused.',
      },
      { text: 'Too tight fails, too loose lets in bad prices, so choose it with care.' },
    ],
    highlight: {
      text: 'You can now see why the price you get can differ, and set a limit on it with care. Next up: the chapter 3 checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 15 — The coin everyone is talking about (chapter 4, 2026-12-19) ────────────────────────
// Fact-checked text (guided-learning-topics notes 74, 2026-12-19). SunCoin and MoonPaw are made up
// (no logo, labelled "made-up example"); the one real case is the 30 March 2026 US indictment on
// "It has happened for real", worded as an accusation. Spot, USDT only, fees left out of the sums.
// No engine or order-form claim, no practice trade, no Try it screen.

const lessonHypeTrap: Lesson = {
  id: 'lesson-hype-trap',
  number: 15,
  title: 'The coin everyone is talking about',
  stage: 'Beginner traps',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Spot the trap" (index 18)
  momentAfter: 18,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekHype',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'Why a fast surge is a warning',
        'How a pump-and-dump works',
        'Six checks before you buy',
        'Why passing them still proves nothing',
      ],
    },
    {
      title: 'Up ten times in a week',
      art: 'hypeSurge',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'SunCoin is a made-up coin. In one week it went from 1.00 to 10.00 USDT: ten times the price. Every chat says “Still early!” Videos show people smiling at their phones. You have 100 USDT, and the line to join keeps growing. Is it too late, or just in time?',
    },
    {
      title: 'Rising is not value',
      art: 'crowdLast',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A price rises when buyers will pay more than sellers ask. It does not mean the coin became worth more. Early buyers push the price up, and the crowd often hears last, so it buys near the top.',
      analogy: {
        who: 'tock',
        text: 'Think of it as an auction where bids climb because more hands go up, not because the painting changed. Where it stops matching: a painting stays a painting, but a coin without its crowd can fall to almost nothing.',
      },
    },
    {
      title: 'Pump-and-dump',
      art: 'pumpPlot',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Some coins are pushed up on purpose. A group buys a small coin quietly. Then it spreads excitement: posts, videos, big promises. Newcomers rush in and the price jumps. That is the pump. Then the group sells its coins to the newcomers, often within minutes. That is the dump, and the price falls. The whole trick is a [[pump-and-dump]]. The group usually gains. The latecomers pay.',
    },
    {
      title: 'Put the plot in order',
      quiz: {
        format: 'order',
        question: 'Put a pump-and-dump in order.',
        steps: [
          'A group buys a small coin quietly',
          'Posts and videos spread the buzz',
          'The price jumps and newcomers buy',
          'The group sells its coins to them',
          'The price crashes',
          'The newcomers are left holding the loss',
        ],
        options: [],
        correct: 0,
        explain:
          'The group sells while the buzz is loud, and the crash comes after the selling, not before. That is why the first steps are quiet and the last is not. Newcomers arrive in step 3, so they buy near the top and meet the crash in step 5.',
      },
    },
    {
      title: 'What a late buyer loses',
      art: 'fallClimb',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Zoe, from Lesson 4, buys SunCoin at 8.00, late in the surge. Then the price falls back to 1.00. Fees left out to keep it clear.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Price lost', sum: '8.00 − 1.00 = 7.00' },
          { label: 'Share lost', sum: '7.00 ÷ 8.00 = 0.875' },
          { label: 'Lost, as a percent', sum: '0.875 × 100 = 87.5%' },
          { label: 'Share to win back', sum: '7.00 ÷ 1.00 = 7.00' },
          { label: 'Win back, as a percent', sum: '7.00 × 100 = 700%' },
        ],
        answer:
          'Zoe lost **87.5%** of her money. To get back to 8.00, SunCoin must rise **700%**. A loss and the gain to repair it are not the same size.',
      },
    },
    {
      title: 'Pump-and-dump or rug pull?',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Two tricks, one result: late buyers lose. In a [[rug pull|rug-pull]], from Lessons 1 and 3, insiders take the money out of the pool or make selling impossible, so you cannot get out. In a pump-and-dump, insiders sell their own coins into the buzz. You can still sell, but far below what you paid. The two overlap, and some schemes do both. Ask: where did the money go, and could I still sell?',
    },
    {
      title: 'It has happened for real',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'This is not only a story. On 30 March 2026, US prosecutors announced charges against ten people at four crypto market-making firms. They are accused of inflating token prices with fake trading, then selling at the inflated prices. Two have already pleaded guilty. An indictment is an accusation: anyone not yet convicted is presumed innocent until proven guilty in court. It is the pattern you just saw.',
    },
    {
      title: 'Which trick is this?',
      quiz: {
        question:
          'A new token’s price triples in two days after paid posts. Then the people behind the posts sell all their coins to the buyers, and the price falls 90%. The pool stays full, and buyers can still sell, but only at a loss. Which trick is this?',
        options: [
          'A rug pull, because the pool was drained or selling was blocked',
          'A pump-and-dump',
          'Nothing wrong, because buyers could still sell',
        ],
        correct: 1,
        explain:
          'What happened to the money tells you. Here the price was pushed up, then the group sold into the buyers, and the buyers could still sell, only at a loss. That is a pump-and-dump. In a rug pull the money is taken out of the pool, or selling is blocked.',
      },
    },
    {
      title: 'Check 1: what does it do?',
      art: 'checkTile',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Six checks come next, one at a time. First: what is the coin for? Lesson 5 showed the jobs a token can have: credits inside an app, a share in something real, a vote. “It will go up” is not a job. A good answer is one sentence you can repeat, such as “You spend it to do this.”',
    },
    {
      title: 'Check 2: who is behind it?',
      art: 'checkTile',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Look for named people whose history you can check, not just a logo. A name alone is not proof, because profiles and photos can be faked. Bitcoin’s creator is unknown (Lesson 2), yet Bitcoin has open code and years of public scrutiny. A new coin with a hidden team usually has little of that, so be more careful.',
    },
    {
      title: 'Check 3: does it work today?',
      art: 'checkTile',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A slide deck is not a product. Can you use it now? An app you can open, a swap that runs, a payment that goes through. “Coming soon” is fine for a plan, but it is not a reason to buy today. Ask: if the team left tomorrow, would anything still work?',
    },
    {
      title: 'Which checks does it fail?',
      quiz: {
        question:
          'MoonPaw, a made-up token, has a slick website. Its team uses only cartoon pictures and nicknames. Its “app” is a page that says “Launching soon”. It does state a clear use: you spend it to join fan events. Which checks does it fail?',
        options: [
          'Check 1 only: what does it do?',
          'Checks 1, 2 and 3',
          'Checks 2 and 3: who is behind it, and does it work today?',
        ],
        correct: 2,
        explain:
          'It passes check 1, since it states a clear use. It fails check 2, because nobody can be named or looked up, and check 3, because nothing can be used today. A website is only a page.',
      },
    },
    {
      title: 'Check 4: who holds the coins?',
      art: 'holdersBar',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'On many blockchains, anyone can see which wallets hold a token. Say three wallets hold 80% of all the coins. If just one of them sells, the price can crash. Some big holders are harmless, such as an exchange’s wallet or the pool itself, so look at who they are, not only how big. Spread across many wallets is a better sign, but one person can own many wallets.',
    },
    {
      title: 'Check 5: is the pool locked?',
      art: 'checkTile',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A new token usually trades in a [[liquidity pool|liquidity-pool]], like the one in Lesson 9, and its creators can often take their money out of it. A lock puts the creators’ share of the pool in a program that refuses withdrawals until a set date. That blocks one trick only. Insiders can still sell their own coins, and “locked” can be a false claim. Look for who locked it, how much of the pool, and until when.',
    },
    {
      title: 'Check 6: how do they treat questions?',
      art: 'checkTile',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Healthy projects usually answer questions in the open, even sharp ones. Warning signs: a countdown, as in Lesson 10’s hurry trick; a promise of sure gains; deleted questions and banned askers; no help desk when something goes wrong, as in Lesson 9. A good project can wait a day. A tip that cannot survive one day of questions is not worth buying.',
    },
    {
      title: 'Pick three safer signs',
      quiz: {
        format: 'pick',
        question: 'Which three are safer signs in a new token? Pick three.',
        tiles: [
          { label: 'A countdown: “last chance to get in”', icon: 'lightning', right: false },
          { label: 'A product you can use today', icon: 'gear', right: true },
          { label: 'A famous face posted about it', icon: 'eye', right: false },
          {
            label: 'A team with names and a history you can check',
            icon: 'people',
            right: true,
          },
          { label: 'Coins spread across many wallets', icon: 'pie', right: true },
          { label: 'A promised 10x return', icon: 'coins', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A working product, a team you can look up and coins spread across many holders are things you can check. They are signs, not proof. A countdown, a famous face and a promised return are pushes. Anyone can post, and anyone can promise.',
      },
    },
    {
      title: 'Checks do not prove safety',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'The six checks lower your odds of a trap. They do not remove them. A team can be real, a product can work, and the price can still fall. Clever scams can also pass checks, and a coin that rose looks safe only in [[hindsight]]. So checks tell you when to say no. They never promise a yes. When unsure, put in less than you could bear to lose, or nothing.',
    },
    {
      title: 'Spot the trap',
      quiz: {
        question:
          'A token has gone up twenty times this week. Nobody knows who runs it. A video says “Still early!” What do you do first?',
        options: [
          'Run the checks first, starting with who is behind it',
          'Buy a small amount fast, before it rises more',
          'Ask the video’s author if it is safe',
        ],
        correct: 0,
        explain:
          'A big rise and a hidden team are exactly when check 2 matters. Run the checks before any money moves: who is behind it, does it work today, who holds the coins. The video’s author gains if you buy, so their answer is not a check.',
      },
    },
  ],
  // Your call, after the checks: a tip from a group chat
  moment: {
    context:
      'You ran all six checks on SunCoin. It has a clear use, a named team, a working app, spread-out holders, a locked pool and open answers. It is still rising. What do you do?',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Put in all you can, since it passed every check',
      'Put in only an amount you could lose without harm',
      'Treat it as safe from now on',
    ],
    correct: 1,
    explain:
      'Passing the checks lowers the odds of a trap. It does not remove them, and a price can still fall. So size the risk, not the hope: only money you could lose without harm. Safe is a word for looking back.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you have heard people talking about. Which of the six checks could you run on it today, and what would worry you?',
  canDo: [],
  recap: {
    title: 'The coin everyone is talking about',
    points: [
      { text: 'A fast surge is not a reason to buy.' },
      { text: 'A pump-and-dump sells to late buyers.' },
      { text: 'Six checks: use, team, product, holders, lock, questions.' },
      { text: 'Passing the checks is not proof of safety.' },
    ],
    highlight: {
      text: 'You can now tell a hype surge from a coin worth a look, and you know six checks to run first. Next up: why ten coins and no plan is its own trap.',
    },
  },
  access: FREE,
};

// ─── Lesson 16 — Ten coins, no plan (chapter 4, 2026-12-19) ────────────────────────────────────────
// Fact-checked text (guided-learning-topics notes 75, 2026-12-19). Zoe's coins are letters (made up,
// no logos). The one real case is Lesson 1's week to 5 August 2024, with no figure repeated. Spot,
// USDT only; the fee sums use the 0.1% spot fee (`FEE_RATES`), rounded. No practice trade (owner
// 2026-12-19: `practice-buy` stays in Lesson 13), no Try it screen. The draft's "Write your three
// lines" card is folded into the close prompt, as the draft recommends (no card type takes a note).

const lessonTooManyCoins: Lesson = {
  id: 'lesson-too-many-coins',
  number: 16,
  title: 'Ten coins, no plan',
  stage: 'Beginner traps',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Plan before the click" (index 12)
  momentAfter: 12,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekFocus',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What too many coins costs your attention',
        'What costs follow the number of trades',
        'What spreading really does for risk',
        'A three-line plan before you buy',
      ],
    },
    {
      title: 'Zoe’s watchlist of ten',
      art: 'watchlist',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe has a watchlist of ten coins. Every morning she checks all of them: ten prices, ten charts, ten stories on her phone. By lunch she has looked at a lot and decided nothing. It feels like careful work. But does it help her? In this lesson we look at what ten coins really cost, and what helps instead.',
    },
    {
      title: 'One week, two coins in focus',
      art: 'watchlist',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Zoe’s week, with two of her ten coins in focus. On Monday she watches coin A, and coin B jumps while she is not looking. On Wednesday she turns to B, and A has dropped. On Friday she sees both moves, too late to use either. Your attention is limited. Follow more coins and you know each less, and miss more moves. Coins that swing a lot, their [[volatility]] from Lesson 1, ask for even more of your eyes.',
    },
    {
      title: 'The panic sale',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'On Friday night a coin Zoe barely knows falls fast. She had no reason to own it, so she has no reason to stay. She sells in a hurry. It may not come back to her price, and she no longer holds it. In [[hindsight]] (Lesson 15) it looks easy. On the night it did not. Lesson 3 showed that a plan beats panic. Many coins with no plan give many chances to panic.',
    },
    {
      title: 'Pick three real problems',
      quiz: {
        format: 'pick',
        question: 'Following or holding too many coins causes some real problems. Pick the three.',
        tiles: [
          { label: 'You miss a move on a coin you were not watching', icon: 'eye', right: true },
          { label: 'You sell in a hurry, with no reason to hold', icon: 'lightning', right: true },
          {
            label: 'The exchange charges a fee for every coin on your watchlist',
            icon: 'coins',
            right: false,
          },
          { label: 'You have less time to understand any one coin', icon: 'calendar', right: true },
          {
            label: 'The more coins you hold, the safer you are',
            icon: 'safe',
            right: false,
          },
          { label: 'Your account locks after ten coins', icon: 'safe', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Attention is the cost. With many coins you miss moves, you sell in a hurry because you never had a reason to hold, and you understand each coin less. Watching is free: no exchange charges for a watchlist. And more coins is not safer by itself, since you understand each one less.',
      },
    },
    {
      title: 'Fees follow the money, not the count',
      art: 'feesStack',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Does more coins mean more fees? Let’s test it. Spot (buying coins outright) costs 0.1% of the money moved, each time you buy and each time you sell. Prices stay still, to keep it simple.',
      math: {
        who: 'tock',
        steps: [
          { label: '$500, one side', sum: '500 × 0.001 = 0.50' },
          { label: '$500, in and out', sum: '0.50 + 0.50 = 1.00' },
          { label: '$100, one side', sum: '100 × 0.001 = 0.10' },
          { label: '$100, in and out', sum: '0.10 + 0.10 = 0.20' },
          { label: 'Five coins', sum: '0.20 × 5 = 1.00' },
        ],
        answer:
          '$500 in one coin costs about **$1.00** in fees to buy and sell. The same $500 split into five coins of $100 also costs about **$1.00**. The fee follows the money moved, not the number of coins. (Rounded.) What raises the bill is more trades and more money moved.',
      },
    },
    {
      title: 'Costs you do not see',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Fees are not the real price of ten coins. The costs hide elsewhere. A thin coin has few offers, so the gap between bid and ask, the spread (Lesson 12), is wider and each trade starts further behind. Chasing a new coin is another round trip: a buy, a sell, two fees. Time goes too, and so do your records, which grow with every trade.',
    },
    {
      title: 'Match the habit and its cost',
      quiz: {
        format: 'match',
        question: 'Match each habit to its cost.',
        pairs: [
          { term: 'Chasing a new coin', meaning: 'Another round trip of fees' },
          { term: 'Trading a thin, small coin', meaning: 'A wider spread' },
          { term: 'Ten screens open at once', meaning: 'A missed move' },
          { term: 'No plan for the coin', meaning: 'A panic sale' },
        ],
        options: [],
        correct: 0,
        explain:
          'Each habit has its own bill. A new coin means another buy and sell, so two more fees. A thin coin has few offers, so the gap between bid and ask is wider. Watching too much means you miss a move. And with no plan, a fall feels like an emergency. None of these is a fee that grows with the number of coins you own.',
      },
    },
    {
      title: 'Spreading, honestly',
      art: 'eggsBasket',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: '[[Diversification|diversification]] means spreading your money over several coins. It helps when one coin fails: you lose a part, not the whole. A few coins you understand help; ten you cannot follow do not. It fails when the whole market falls, because coins often move together (Lesson 4).',
      analogy: {
        who: 'tick',
        text: 'Think of it as eggs in two baskets. If you trip, one basket breaks, not both. Where it stops matching: if a flood hits the whole street, both baskets get wet.',
      },
    },
    {
      title: 'Eight coins, one bad week',
      quiz: {
        question:
          'Zoe holds eight different coins. One week the whole market falls. What is most likely?',
        options: [
          'Only one coin falls, because they are different',
          'Many of the eight fall at about the same time',
          'Seven fall and one rises, to balance them out',
        ],
        correct: 1,
        explain:
          'Coins often move together, so a market-wide fall tends to pull many of them down at once. Not always, and not by the same amount: in the week to 5 August 2024 (Lesson 1), Bitcoin and Solana both fell hard, Solana more. Eight coins help against one coin failing. They help much less against a market fall.',
      },
    },
    {
      title: 'Fewer coins, understood',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Try this test before you hold a coin. Can you say, in one sentence, what it does and why you own it? If you cannot, wait. There is no perfect number of coins. It depends on how much time you have. A short list you can explain is easier to watch than a long one you cannot. And if you add a coin, add it for a reason.',
    },
    {
      title: 'A plan of three lines',
      art: 'planCardThree',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A plan can be three short lines, written before you click, in this order. Line one: why you buy this coin. Line two: what makes you sell, either a price that shows your reason was wrong or a goal you reached. Line three: how much you put in, an amount you could watch fall and stay calm. Example: I buy X because I can explain it; I sell if it falls below my line; I put in $50.',
    },
    {
      title: 'Plan before the click',
      quiz: {
        format: 'order',
        question: 'Put the steps in the order a careful trader takes them.',
        steps: [
          'Write why you want the coin',
          'Decide what makes you sell',
          'Decide how much to put in',
          'Place the buy',
        ],
        options: [],
        correct: 0,
        explain:
          'The reason comes first, because without it nothing else makes sense. Then the exit and the amount, in the order of the three lines, while you are calm. The buy comes last, when the decisions are already made. Doing it the other way round means you decide in the middle of a price move.',
      },
    },
  ],
  // Your call, after the plan: a coin that is trending
  moment: {
    context:
      'Your plan says: hold a few coins you understand. Today a coin you never heard of is everywhere. A chat says: “Everyone is in. Do not miss it.”',
    question: 'What do you do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Buy a little now, so you do not miss out',
      'Sell one of your coins to buy it too',
      'Stay with your plan, and add the new coin only if you can write its three lines',
    ],
    correct: 2,
    explain:
      'A coin that is trending is a reason to look, not a reason to buy. If you cannot write why you would hold it, when you would sell and how much you would put in, you do not have a plan for it yet. A plan can say yes to a new coin later. It says no to a rush today. (An exercise: it says nothing about where any price goes.)',
  },
  checks: [],
  // The draft's "Write your three lines" card, folded into the close (no card type takes a note)
  notePrompt:
    'Pick a coin you might buy one day. Write three short lines: why you would buy it, what would make you sell, and how much you would put in.',
  canDo: [],
  recap: {
    title: 'Ten coins, no plan',
    points: [
      { text: 'Too many coins costs your attention: missed moves and hurried sales.' },
      { text: 'Fees follow the money and the trades, not the number of coins.' },
      { text: 'Spreading limits what one coin can do to you, not a fall of the whole market.' },
      { text: 'Write the reason before you buy.' },
    ],
    highlight: {
      text: 'You can now say what ten coins really cost, what spreading really does, and how to start with three lines. Next up: how much to put in.',
    },
  },
  access: FREE,
};

// ─── Lesson 17 — How much to put in (chapter 4, 2026-12-19) ────────────────────────────────────────
// Fact-checked text (guided-learning-topics notes 76, 2026-12-19). Lena ($200) and Zoe ($2,000) and the
// $1,000 and $2,000 accounts are made up. The one real figure is Bybit's BTCUSDT daily closes of 7 and
// 9 Nov 2022 (the perpetual's, as Lesson 3). Spot, USDT only; the fee sums use the 0.1% spot fee. No
// practice trade (Lesson 21 owns the stop-loss practice), no Try it screen. This lesson owns sizing
// for the path: later lessons call back to it and never repeat the formula.

// 7 Nov 2022 closed 20,582.5 and 9 Nov 15,891.5 (the same closes as Lesson 3's FTX card)
const SAME_DROP_2022: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2022-11-14',
  bars: 14,
  markers: [
    { date: '2022-11-07', text: '$20,583', position: 'above' },
    { date: '2022-11-09', text: '$15,892', position: 'below' },
  ],
  label:
    'Bitcoin daily candles from 1 to 14 November 2022: a fall from $20,583 on 7 November to $15,892 on 9 November.',
  fallback: 'sameDrop',
};

const lessonPositionSize: Lesson = {
  id: 'lesson-position-size',
  number: 17,
  title: 'How much to put in',
  stage: 'Beginner traps',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Fees come on top" (index 16)
  momentAfter: 16,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekSize',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What position size is',
        'Why the same move hurts two sizes differently',
        'How much to risk on one trade',
        'How to work out the size from your exit',
      ],
    },
    {
      title: 'One drop, two accounts',
      chart: SAME_DROP_2022,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'On Bybit’s chart, Bitcoin closed at $20,583 on 7 November 2022 and at $15,892 on 9 November, as FTX stopped paying people out. Lena held $200 of it. Her friend Zoe held $2,000. Same coin, same fall. One of them lost ten times more money. Why? Because of how much each one put in.',
    },
    {
      title: 'Position size, plainly',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Your [[position size|position-size]] is how much money you put into one trade. Buy $200 of a coin, and your position size is $200. You choose it before the trade, and it matters as much as the coin you pick.',
      analogy: {
        who: 'tick',
        text: 'Think of it as how high you climb a ladder. The same slip hurts more from the top than from the second rung. Where it stops matching: a ladder has one height, but you choose your position size every time.',
      },
    },
    {
      title: 'Same move, two sizes',
      art: 'sameDrop',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let us put numbers on it. Lena and Zoe faced the same fall.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Fall in price', sum: '20,583 − 15,892 = 4,691' },
          { label: 'Fall as a share', sum: '4,691 ÷ 20,583 ≈ 0.228' },
          { label: 'Lena’s loss on $200', sum: '200 × 0.228 ≈ 45.60' },
          { label: 'Zoe’s loss on $2,000', sum: '2,000 × 0.228 ≈ 456' },
        ],
        answer:
          'The coin fell about **22.8%**. Lena lost about **$45.60** and Zoe about **$456**: the same percent, ten times the money.',
      },
    },
    {
      title: 'Check the size',
      quiz: {
        question:
          'Two traders each see a coin fall 6%. One had put in $1,000, the other $100. How much did each lose?',
        options: ['$6 and $60', '$60 and $6', '$6 each', '$60 each'],
        correct: 1,
        explain:
          '6% of $1,000 is $60, and 6% of $100 is $6. The percent is the same, so the money lost follows the size. That is why size is a choice worth making on purpose.',
      },
    },
    {
      title: 'Too much: all in',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'The biggest beginner mistake is putting in too much. Say you put your whole account into one trade. A small fall hurts. A big fall takes most of it, and a coin that goes to zero takes all of it. Then nothing is left to try again with. A safer plan sets an exit first: a price where you sell if the trade falls.',
    },
    {
      title: 'A bad run',
      art: 'badRun',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Losses also pile up. Say you lose 10% of what is left, five trades in a row, starting from 100. Each loss takes a tenth of a smaller amount. The climb back works as in Lesson 15.',
      math: {
        who: 'tick',
        steps: [
          { label: 'After loss 1', sum: '100 × 0.9 = 90' },
          { label: 'After loss 2', sum: '90 × 0.9 = 81' },
          { label: 'After loss 3', sum: '81 × 0.9 = 72.9' },
          { label: 'After loss 4', sum: '72.9 × 0.9 = 65.61' },
          { label: 'After loss 5', sum: '65.61 × 0.9 ≈ 59.05' },
          { label: 'Climb back to 100', sum: '100 ÷ 59.05 ≈ 1.69' },
        ],
        answer:
          'Five losses of 10% leave about **59** of 100, not 50. To get back to 100 you need a gain of about **69%**, because the climb starts from less.',
      },
    },
    {
      title: 'Pick the signs of too big',
      quiz: {
        format: 'pick',
        question: 'Which three are signs a position is too big? Pick three.',
        tiles: [
          {
            label: 'Your whole account is in one trade, with no exit set',
            icon: 'coins',
            right: true,
          },
          { label: 'A loss would be a small share of your account', icon: 'pie', right: false },
          {
            label: 'A single loss would cost most of your account',
            icon: 'lightning',
            right: true,
          },
          { label: 'You set an exit before you bought', icon: 'pin', right: false },
          {
            label: 'You keep checking the price, and it ruins your sleep',
            icon: 'eye',
            right: true,
          },
          {
            label: 'You decided the most you can lose before you started',
            icon: 'note',
            right: false,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'A position is too big when one trade can hurt the whole account, or when the worry runs your day. A small planned loss, an exit set early and a loss decided in advance are signs of a size you chose with care.',
      },
    },
    {
      title: 'Too little, and borrowed size',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Too small has a cost too. A $10 trade that gains 5% earns 50 cents, so even a good call changes little. A flat network fee (Lesson 8) is the same for a small trade, so it takes a bigger share of it.',
    },
    {
      title: 'Decide the loss first',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Before a trade, decide how much you accept to lose if it goes wrong. That is your [[risk per trade|risk-per-trade]]. Many traders keep it small, often 1% to 2% of the account. That is a rule of thumb, not advice.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a budget for one trip. You set it before you leave. Where it stops matching: a budget is spent on purpose, but risk is lost only if the price falls to your exit.',
      },
    },
    {
      title: 'One percent of $1,000',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Say your account is $1,000 and your risk per trade is 1%.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Percent as a number', sum: '1 ÷ 100 = 0.01' },
          { label: 'Your risk', sum: '1,000 × 0.01 = 10' },
        ],
        answer:
          'Your risk is **$10**: the most you accept to lose on this trade. It is not the money you put in.',
      },
    },
    {
      title: 'Risk or size?',
      quiz: {
        question: 'You plan to risk $10 on a trade. What does the $10 mean?',
        options: [
          'The most you accept to lose if the trade fails',
          'The money you put into the trade',
          'The profit you hope to make',
          'The fee you will pay',
        ],
        correct: 0,
        explain:
          'Risk is the loss you accept, not the money you put in. The money you put in is the position size, and it can be much bigger than the risk. The next cards show how the two connect.',
      },
    },
    {
      title: 'Where the exit goes',
      art: 'exitLine',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'The loss you accept needs an exit. A [[stop-loss|stop-loss]] is an order that sells for you when the price falls to a level you pick. Buy at 100 and set the stop at 95, and your stop distance is 5%. Lesson 21 lets you place one.',
    },
    {
      title: 'Size from your risk',
      art: 'exitLine',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Now join the two. Size is the loss you accept divided by the stop distance. A wide stop means a smaller size. Try a $10 risk and a stop 5% below your entry.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Stop as a number', sum: '5 ÷ 100 = 0.05' },
          { label: 'Size', sum: '10 ÷ 0.05 = 200' },
          { label: 'Check the loss', sum: '200 × 0.05 = 10' },
        ],
        answer:
          'Put in **$200**. If the price falls 5% and the stop is hit, you lose **$10**, the loss you chose (fees aside, next cards).',
      },
    },
    {
      title: 'Wider stop, smaller size',
      quiz: {
        format: 'match',
        question: 'Each stop keeps the loss at $10. Match the stop distance to the position size.',
        pairs: [
          { term: 'Stop 2% below', meaning: '$500' },
          { term: 'Stop 5% below', meaning: '$200' },
          { term: 'Stop 10% below', meaning: '$100' },
        ],
        options: [],
        correct: 0,
        explain:
          'Size is the risk divided by the distance: 10 ÷ 0.02 = 500, 10 ÷ 0.05 = 200, 10 ÷ 0.10 = 100. The wider the stop, the smaller the position. The loss stays $10 each time.',
      },
    },
    {
      title: 'Which size?',
      quiz: {
        question:
          'Your account is $2,000, your risk is 1% and your stop is 4% below your entry. What position size fits?',
        options: ['$80', '$2,000', '$500', '$20'],
        correct: 2,
        explain:
          '1% of $2,000 is $20, the risk. Then $20 ÷ 0.04 = $500. $20 is the risk, not the size. $2,000 is the whole account. $80 is 4% of the account, a mix-up of two numbers.',
      },
    },
    {
      title: 'Fees come on top',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Fees come on top. The spot fee here is 0.1% of the money moved, on the buy and on the sell. So a stop that hits costs a little more than your $10, and the stop estimate in the order form (find Exits) leaves fees out. Leave room for them. Take the $200 position, stopped out 5% lower.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Fee on the buy', sum: '200 × 0.001 = 0.20' },
          { label: 'Value at the stop', sum: '200 × 0.95 = 190' },
          { label: 'Fee on the sell', sum: '190 × 0.001 = 0.19' },
          { label: 'Both fees', sum: '0.20 + 0.19 = 0.39' },
        ],
        answer:
          'The loss is **$10** plus about **$0.39** in fees: about **$10.40**. A stop that fills a little worse costs a bit more.',
      },
    },
  ],
  // Your call, after the sums: size up after two wins
  moment: {
    context:
      'Your plan says: risk 1% a trade, sized from the stop. You win twice in a row and feel sure. You want to put in three times the size on the next one.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Raise the size, you are on a roll',
      'Keep the size the plan gives you',
      'Move the stop wider and keep the bigger size',
    ],
    correct: 1,
    explain:
      'Two wins do not change the market, and a win does not make the next trade safer. The plan sets the size from the loss you accept, not from your mood. A wider stop at the same size raises the loss you accept. Size up after wins and one loss can undo the wins.',
  },
  checks: [],
  notePrompt:
    'Think of your next trade. How much would you accept to lose, where would the exit go, and what size does that give?',
  canDo: [],
  recap: {
    title: 'How much to put in',
    points: [
      { text: 'Size is how much money goes into one trade.' },
      { text: 'Decide the loss you accept before the trade.' },
      { text: 'Size = the loss you accept ÷ the stop distance.' },
      { text: 'Fees come on top, so leave room.' },
    ],
    highlight: {
      text: 'You can now work out how much to put in from the loss you accept. Next up: why one chart is not the whole story.',
    },
  },
  access: FREE,
};

// ─── Lesson 18 — One chart is not the whole story (chapter 4, 2026-12-19) ─────────────────────────
// Fact-checked text (guided-learning-topics notes 77, 2026-12-19). Closes are Bybit spot USDT daily
// candles (UTC), fetched again at the build: BTC 6 Oct 2025 124,662.3, 10 Oct 112,738.6, 11 Oct
// 110,630.7 (12 Oct 114,973.9, 13 Oct 115,168.8); SOL 6 Oct 232.39, 11 Oct 177.58. Sums: BTC 14,031.6
// = 11.26%, SOL 54.81 = 23.59%, ratio 2.09. The cause of the October 2025 fall is not named. The one
// real case on card 10 is the 9 January 2024 takeover of the US SEC's X account (SEC statement,
// TechCrunch), drawn as a generic post with no logo or name; card 12 names the Ethereum Merge (Sep 2022) only as an example of lasting news, no figures. No engine claim, no practice trade, no Try it screen.

const TWO_CHARTS_2025: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2025-10-14',
  bars: 10,
  markers: [
    { date: '2025-10-06', text: '$232.39', position: 'above' },
    { date: '2025-10-11', text: '$177.58', position: 'below' },
  ],
  beside: {
    symbol: 'BTCUSDT',
    category: 'spot',
    end: '2025-10-14',
    bars: 10,
    markers: [
      { date: '2025-10-06', text: '$124,662', position: 'above' },
      { date: '2025-10-11', text: '$110,631', position: 'below' },
    ],
    label: 'Bitcoin daily candles on the spot market from 5 to 14 October 2025.',
    fallback: 'twoCharts',
  },
  label:
    'Solana beside Bitcoin, daily candles on the spot market from 5 to 14 October 2025: Solana closed at $232.39 on 6 October and $177.58 on 11 October; Bitcoin at $124,662 and $110,631.',
  fallback: 'twoCharts',
};

// Spot BTC/USDT: 10 Oct 2025 closed 112,738.6, under the plan line at 115,000; then 11 Oct 110,630.7,
// 12 Oct 114,973.9, 13 Oct 115,168.8, 14 Oct 113,038.4
const PLAN_OR_HEADLINE_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-10-14',
  bars: 30,
  markers: [],
  freezeAt: '2025-10-10',
  planLine: { price: 115000, label: 'Your plan' },
  label:
    'Bitcoin daily candles on the spot market from mid September to 10 October 2025, falling under a dashed line at 115,000 USDT; once answered, on to 14 October.',
  fallback: 'swings',
};

const lessonBiggerPicture: Lesson = {
  id: 'lesson-bigger-picture',
  number: 18,
  title: 'One chart is not the whole story',
  stage: 'Beginner traps',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Pick three hype headlines" (the last card)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekPicture',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Why one chart can mislead you',
        'How fear and greed move prices',
        'How to check a headline before you act',
        'Which news lasts and which fades',
      ],
    },
    {
      title: 'Two charts, one week',
      chart: TWO_CHARTS_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Look at the same six days on two charts, daily closes (the last price of each day). On 6 October 2025 Bitcoin closed at $124,662 and Solana at $232.39. On 11 October Bitcoin closed at $110,631 and Solana at $177.58. Both lines fall, over the same days. If you only had the Solana chart, you might think something is wrong with Solana. What changes when you see both?',
    },
    {
      title: 'The bigger picture',
      art: 'twoCharts',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A coin does not live alone. It sits in a market, and the market reacts to news, to new rules, and to mood. Coins often move together, as Lesson 4 said. Bitcoin is the biggest by value, so a look at Bitcoin is a quick check on the market. Often, never always: a coin can rise on its own news on a day the market falls. Look at the market first: on our chart, open Bitcoin next to your coin.',
    },
    {
      title: 'Which fell more?',
      art: 'twoCharts',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Same dates, two coins. Which fell more, in percent? Closes from our two charts, with their decimals.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Bitcoin fall', sum: '124,662.3 − 110,630.7 = 14,031.6' },
          { label: 'Fall as a part of start', sum: '14,031.6 ÷ 124,662.3 ≈ 0.113' },
          { label: 'Solana fall', sum: '232.39 − 177.58 = 54.81' },
          { label: 'Fall as a part of start', sum: '54.81 ÷ 232.39 ≈ 0.236' },
          { label: 'Bitcoin in percent', sum: '0.113 × 100 = 11.3%' },
          { label: 'Solana in percent', sum: '0.236 × 100 = 23.6%' },
        ],
        answer:
          'Bitcoin fell about **11.3%** and Solana about **23.6%**: roughly twice as far, in the same days. Both fell, and the smaller coin fell harder, as in Lesson 1. The market moved, and Solana moved with it, only more.',
      },
    },
    {
      title: 'Check first',
      quiz: {
        question:
          'Your coin fell 8% today and you do not know why. What is the most useful first step?',
        options: [
          'Decide your coin is broken and sell it',
          'Look at Bitcoin and a few other coins: did they fall today too?',
          'Wait for a post to tell you why',
        ],
        correct: 1,
        explain:
          'When the whole market falls, the reason is often bigger than your coin. Looking at the market first costs a minute and can stop you blaming, or selling, the wrong thing. A post may or may not be right, so it is not the first place to look.',
      },
    },
    {
      title: 'Fear and greed',
      presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
      text: 'When a price falls fast, many people feel fear and sell. When it jumps, many feel greed and buy, worried they will miss out. Together, [[fear and greed|fear-and-greed]] can move a crowd the same way at the same time. Then a price can move further than the news deserves. You saw hype and shock in Lesson 3. You do not have to follow the crowd. You only have to notice it.',
    },
    {
      title: 'Notice, then pause',
      presenter: { who: 'tick', mood: 'calm', pose: 'stand' },
      text: 'The skill is the pause. Notice the feeling, wait a little, then open your plan (Lesson 16) and ask what it says. A plan made when calm is usually a better guide than a rushed choice.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a smoke alarm. It tells you to look, not to leave. You check for fire first. Where it stops matching: an alarm is built to detect smoke, but a feeling is not built to read price.',
      },
    },
    {
      title: 'Your plan or the headline?',
      quiz: {
        format: 'buy-sell',
        plan: 'This is an exercise: the plan and the line are made up, but the prices are real. You hold some Bitcoin. Like the stop in Lesson 17, your plan says: sell if a day closes below the dashed line, 115,000. Today Bitcoin closed at 112,738.6. A headline says: “Smart money is buying this fall. Buy more!”',
        question: 'Buy or sell?',
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'Your plan has a rule, and today closed below the line. The headline gives no rule, no name and no source. The plan decides, not the headline and not the mood of the crowd. The chart then shows the next days. The price came back near the line. Still, a plan is judged by its rule, not by one outcome seen afterwards.',
        chart: PLAN_OR_HEADLINE_2025,
      },
    },
    {
      title: 'News or buzz?',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A price can move for two kinds of reasons. A source: a new rule, an upgrade, a company statement, with a date and a name you can check. Or a crowd: posts, videos, “everyone is buying”. A source can matter for months or years. Buzz mostly changes how many people are posting. Those who buy when the most people are posting can end up paying the most.',
    },
    {
      title: 'A headline that was not true',
      art: 'fakeHeadline',
      presenter: { who: 'tick', mood: 'worried', pose: 'point' },
      text: 'On 9 January 2024 someone got into the official X account of the US SEC, the body that watches the markets. A post said a fund holding real Bitcoin was approved. It was not, and the SEC said so the same afternoon. Nothing but the post said so; a second source you reach yourself, like the project’s own site, did not. A scam can wear a real name: this account was hacked. A name you trust is not proof.',
    },
    {
      title: 'Check a headline in order',
      quiz: {
        format: 'order',
        question: 'Put the checks in order.',
        steps: [
          'Pause: do not act yet',
          'Look at who posted it (a quick filter)',
          'Find a second source you reach yourself',
          'Decide, with your plan',
        ],
        options: [],
        correct: 0,
        explain:
          'A hurry is how a false story wins, so pause first. Who posted takes seconds, but it only rules out copies: a real account can be hacked, as the hacked account showed. So look for a second source, reached yourself, such as the project’s own site. Only then decide, and let your plan decide, not the hurry.',
      },
    },
    {
      title: 'News that lasts',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Some news changes things for years. A rule exchanges must follow. An upgrade to how a network works, like Ethereum’s Merge in September 2022. Real news has a date, a name and a document you can open. It rarely tells you to hurry.',
    },
    {
      title: 'Lasts or fades?',
      quiz: {
        question: 'Which of these is more likely to last?',
        options: [
          'A post from a famous account with many likes',
          'A rumour from an unnamed insider',
          'A new rule with its text published',
        ],
        correct: 2,
        explain:
          'A published rule keeps applying after the posts stop, and you can read it. A viral post usually fades within days, and a rumour with no name behind it can be denied within hours. Lasting news has a source you can check.',
      },
    },
    {
      title: 'Pick three hype headlines',
      quiz: {
        format: 'pick',
        question: 'Which three are hype and not news? Pick three.',
        tiles: [
          {
            label: 'Developers publish notes for an upgrade going live next month',
            icon: 'note',
            right: false,
          },
          { label: '“Sure 10x by Friday!”', icon: 'coins', right: true },
          {
            label: 'Regulator posts a new rule, with a link to the text',
            icon: 'certificate',
            right: false,
          },
          { label: '“Insider says: buy before it is too late!”', icon: 'lightning', right: true },
          {
            label: '“Analyst says: Bitcoin will hit 200,000 this year”',
            icon: 'people',
            right: true,
          },
          {
            label: 'Exchange announces it will list a big new coin on 20 March',
            icon: 'calendar',
            right: false,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Hype promises a result and pushes you to hurry: “sure”, “before it is too late”, or a big prediction with no source. News tells you what happened, who did it, and where to read it. The three news items each name who did what and give something you can open or check. Even then, check who posted it.',
      },
    },
  ],
  // Your call, after the last card: a headline against a plan
  moment: {
    context:
      'Your plan says: keep a small amount of Bitcoin and review it every Sunday. On Wednesday a headline says: “Country to ban crypto trading!” Friends are selling.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Check who reported it and what the text says, then stay with my plan until Sunday',
      'Sell everything now, before it falls',
      'Buy more, a fall is always a chance to buy',
    ],
    correct: 0,
    explain:
      'No one knows how the market will move, as in Lesson 3’s ETF news, and it looks easy afterwards. A real ban has details: which activities, from when, written by an official source. Your plan came first, and a headline is a reason to check, not a reason to rush. If the check shows a real rule that affects you, review the plan on purpose, not in a rush.',
  },
  checks: [],
  notePrompt: 'Think of a headline that made you want to act. What would you check first?',
  canDo: [],
  recap: {
    title: 'One chart is not the whole story',
    points: [
      { text: 'Look at the market before the coin: coins often move together.' },
      { text: 'Fear and greed push the crowd. Your plan does not follow it.' },
      {
        text: 'Check a headline before you act: pause, see who posted it, find a second source.',
      },
      { text: 'Lasting news changes rules or how a network works. Buzz fades.' },
    ],
    highlight: {
      text: 'You can now look past one chart and check a headline before acting. Next up: the chapter 4 checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 19 — When the crowd goes home (chapter 5, 2026-12-19) ────────────
// Fact-checked text note 82 (outline notes 58 with the changes of note 62). Every figure is Bybit's
// spot market (public v5 kline API, UTC, re-fetched 2026-12-19): hourly volume of BTCUSDT averaged over
// 3 to 30 Nov 2025 (672 candles; 14:00 739.2 BTC, 22:00 327.2), daily volume of the same 28 days
// (8 weekend days 7,806, 20 weekdays 13,512), the 20 Nov 23:00 candle (open 88,071.4, low 86,549.8,
// close 86,629.1), and the daily candles of 6 Nov (BTC 104,204.7 / 100,288.7 / 101,347.2; DOGE
// 0.1678 / 0.15695 / 0.1616; 28-day average ranges BTC 4.32%, DOGE 7.48%). The lesson never says quiet
// hours swing more (the 28 days show the opposite for the hourly range). The perpetual's figures differ,
// so every card that cites one says "spot". No practice besides the one round trip on card 15.

const lessonQuietHours: Lesson = {
  id: 'lesson-quiet-hours',
  number: 19,
  title: 'When the crowd goes home',
  stage: 'Market mechanics',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  // Your call follows "Which coin hits the stop?" (card 12)
  momentAfter: 11,
  cards: [
    {
      title: 'What you will learn',
      art: 'peekQuiet',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'Why the crowd’s hours matter',
        'Why a thin queue moves your order more',
        'How to work out a day’s swing',
        'What many small trades add up to',
      ],
    },
    {
      title: 'Busy hours, quiet hours',
      art: 'hoursBars',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Crypto never closes, but the crowd comes and goes. Here is Bitcoin on Bybit’s spot market: the average amount traded in each hour of the day, in UTC (one clock for the whole world; a world-clock app shows it), over 28 days in November 2025. The busiest hour, 14:00, saw about 740 BTC. The quietest, 22:00, about 330. Hours with fewer traders are [[thin hours|thin-hours]]. It is a pattern, not a rule, and it shifts by coin and by season.',
    },
    {
      title: 'Fewer people, thinner queues',
      art: 'hoursBars',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Fewer traders usually means fewer offers waiting in the two queues you met in Lesson 12. Less is on offer near the price, and the gaps between prices often grow.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a market stall at 3 a.m. Only a few shoppers are about, so one big order is noticed by the whole street. Where it stops matching: a stall closes for the night. A crypto market never closes, it only gets quieter.',
      },
    },
    {
      title: 'Thin queue: a bigger jump, a wider gap',
      art: 'deepThin',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Lesson 12 showed a thin book, or thin queue: few coins on offer near the price. In a thin hour, one buy can use up the nearest offers and go on to the next price, so you pay more per coin. The [[spread|spread]] is often wider too: buyers and sellers stand further apart. That is how a real exchange works. Our practice market fills at the best price and has no depth panel.',
    },
    {
      title: 'Which hour costs more?',
      quiz: {
        question:
          'On a real exchange you buy 10 coins with a market order. In the busy hour, 40 coins are on offer at 15.00. In the quiet hour, only 4 are at 15.00 and the next offers start at 15.05. Which hour costs more per coin?',
        options: ['The busy hour', 'The quiet hour', 'Both cost the same'],
        correct: 1,
        explain:
          'In the busy hour all 10 fill at 15.00. In the quiet hour 4 fill at 15.00 and 6 at 15.05: 60 + 90.30 = 150.30, or 15.03 a coin. Same order, thinner queue, bigger jump. These books are made up. On our practice market you would not see this.',
      },
    },
    {
      title: 'Weekends: often quieter',
      art: 'weekBars',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Weekends are often quiet too. On Bybit’s Bitcoin spot market in November 2025, an average Saturday or Sunday traded about 7,800 BTC. An average weekday traded about 13,500. That is 5,700 fewer, about 42% less on the weekend, so a weekend queue is often thinner. It is one month on one exchange, not a promise for every coin or every weekend.',
    },
    {
      title: 'Quiet hours are not safe hours',
      art: 'quietCandle',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: '22:00 and 23:00 UTC are usually among the quiet hours. Yet on 20 November 2025, Bitcoin opened that hour at $88,071 and closed at $86,629 on Bybit’s spot market: 1.6% lower, with a low of $86,550. It was the widest 23:00 hour of the month, an extreme case. A quiet slot can still hold a sharp hour. A stop-loss from Lesson 17 keeps working while you are away, though it can fill a little worse.',
    },
    {
      title: 'Match: cause to effect',
      quiz: {
        format: 'match',
        question: 'Match each cause to what often follows on a real exchange.',
        pairs: [
          { term: 'Fewer traders online', meaning: 'Thinner queues' },
          { term: 'A thin queue and a big order', meaning: 'A bigger jump in price' },
          { term: 'A wider spread', meaning: 'A costlier round trip' },
        ],
        options: [],
        correct: 0,
        explain:
          'Fewer traders leave fewer offers near the price. One big order then has to reach further, so the price jumps. And a wider spread means a bigger gap to cross when you buy and sell straight back (Lesson 13).',
      },
    },
    {
      title: 'One number for a day’s swing',
      art: 'rangeBox',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'How far does a coin travel in a day? The [[daily range|daily-range]] is the day’s highest price minus its lowest. A daily candle shows both. Its close is the day’s last price. On Bybit a day runs 00:00 to 24:00 UTC. The range is one number for one day’s swing. It does not say which way the price went, only how far it travelled between its high and its low.',
    },
    {
      title: 'Math: a day’s range',
      art: 'rangeBox',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'On 6 November 2025, Bitcoin’s daily candle on Bybit’s spot market had a high of 104,205, a low of 100,289 and a close of 101,347. To compare coins fairly, write the range as a share of the close.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Range', sum: '104,205 − 100,289 = 3,916' },
          { label: 'Share of the close', sum: '3,916 ÷ 101,347 ≈ 0.039' },
          { label: 'As a percent', sum: '0.039 × 100 = 3.9%' },
        ],
        answer: 'Bitcoin’s range that day was about **$3,916**, or about **3.9%** of its close.',
      },
    },
    {
      title: 'Big coins, small coins',
      art: 'twoRanges',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Same day, Dogecoin, a smaller coin than Bitcoin. Its candle had a high of 0.1678, a low of 0.15695 and a close of 0.1616. That is a range of 0.01085, about 6.7% of its close, against Bitcoin’s 3.9%. Smaller coins often swing wider in a day, as Lesson 1 said. Over those 28 days Dogecoin’s daily range averaged about 7.5% and Bitcoin’s about 4.3%. Often, never always.',
    },
    {
      title: 'Which coin hits the stop?',
      quiz: {
        question:
          'Your plan buys at the day’s open and holds for a day, with a stop-loss 3% below your entry. Two made-up coins: one moves about 2% from its day’s low to its high, the other about 7%. Which is more likely to touch your stop on an ordinary day?',
        options: ['The coin with the 2% range', 'Both the same', 'The coin with the 7% range'],
        correct: 2,
        explain:
          'A 7% range means an ordinary day often travels more than 3%, so a dip to your stop is likely. A 2% range seldom does. A wider stop, or a smaller size (Lesson 17), is how a plan makes room for a wide-ranging coin.',
      },
    },
    {
      title: 'Costs, counted again',
      art: 'roundTrip',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'In Lesson 13 you counted one round trip: buy, then sell straight back. With 200 USDT of a made-up coin, LINK, in that book it cost about 0.67 USDT: the spread plus a fee each way. That is small. But costs come on every trade, whatever the price does. Trade ten times and you pay ten times. A limit order that waits at your price skips the spread.',
    },
    {
      title: 'Math: ten round trips',
      art: 'roundTrip',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Same made-up book as Lesson 13, 200 USDT each trip, price not moving. Ten quick round trips.',
      math: {
        who: 'tick',
        steps: [
          { label: 'One trip, Lesson 13', sum: '0.27 + 0.40 = 0.67' },
          { label: 'Ten trips', sum: '0.67 × 10 = 6.70' },
          { label: 'Share of 200', sum: '6.70 ÷ 200 = 0.0335' },
          { label: 'As a percent', sum: '0.0335 × 100 = 3.35%' },
        ],
        answer:
          'Ten trips cost about **6.70 USDT**, or about **3.35%** of 200, before the price moves at all.',
      },
    },
    {
      title: 'Try it: there and back',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Try one round trip with practice money, nothing real. Press the button: it opens a $100 practice buy of Bitcoin, and you place the order. Then open Assets, press Sell on the Bitcoin row and place that order. Open Order History and read the fee on each order. On Bitcoin the spread is tiny, so the two fees are nearly all the cost: about $0.20 on $100, or 0.2%. The made-up LINK book cost 0.67 on 200, or 0.34%.',
      practice: { tour: 'practice-buy', label: 'Try it on the chart' },
    },
    {
      title: 'Which habits cost less?',
      quiz: {
        format: 'pick',
        question: 'Which three habits cost less over a month? Pick three.',
        tiles: [
          { label: 'Ten quick in-and-out trades a day', icon: 'repeat', right: false },
          {
            label: 'A plan with two trades a week, each with a reason',
            icon: 'calendar',
            right: true,
          },
          { label: 'Selling right after every buy, “just to see”', icon: 'eye', right: false },
          {
            label: 'A limit buy waiting below the price, instead of a market buy every time',
            icon: 'pin',
            right: true,
          },
          { label: 'Skipping a trade when you have no reason for it', icon: 'calm', right: true },
          { label: 'Trading on every small wiggle of the chart', icon: 'lightning', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Each trade pays a fee, and a market order also pays the spread. Fewer trades and trades with a reason cost less. On our market a limit order that waits fills at your price, pays the same 0.1% fee, and skips the spread, though it may never fill. Quick in-and-out trading, selling “just to see” and chasing wiggles add costs and rarely add a plan.',
      },
    },
  ],
  // Your call, after "Which coin hits the stop?": the 3 a.m. alert
  moment: {
    context:
      'Your plan says: small size, one exit set before you buy. At 3 a.m. an alert says your coin is down 1.5% in an hour. It is a thin hour, and you are wide awake.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Stay with the plan: check that your exit is in place and do not chase',
      'Buy more now, before it bounces back',
      'Sell everything in a hurry',
    ],
    correct: 0,
    explain:
      'A thin hour can jump and go back up, and nobody knows which. Your plan was made when you were calm, so it should decide, not the alert. Buying more breaks your size rule. Selling in a rush gives up the plan you set.',
  },
  checks: [],
  notePrompt:
    'Look up UTC on a world clock. When in your day would you trade, and is the crowd usually there?',
  canDo: [],
  recap: {
    title: 'When the crowd goes home',
    points: [
      { text: 'Quiet hours and weekends are often thinner.' },
      { text: 'A thin queue moves more for one order and gaps wider.' },
      { text: 'A day’s range is the high minus the low.' },
      { text: 'Many small trades add many costs.' },
    ],
    highlight: {
      text: 'You can now read when the crowd is thin and count what a habit of trades costs. Next up: when selling feeds selling.',
    },
  },
  access: FREE,
};

// ─── Lesson 20 charts: Bybit's BTCUSDT perpetual daily candles (public v5 kline API, UTC, re-fetched
// 2026-12-19; fact check note 83) ───────────────────────────────────────────────────────────────────
// 10 Oct 2025: open 121,603, high 122,490, low 101,045.9, close 112,732.5 (16.9% under the open)
const OCT_10_2025: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2025-10-12',
  bars: 20,
  markers: [{ date: '2025-10-10', text: '10 Oct', position: 'below' }],
  label:
    'Bitcoin perpetual daily candles on Bybit from 23 September to 12 October 2025: on 10 October the price opened at $121,603, touched $101,046 and closed at $112,733.',
  fallback: 'swings',
};

// 13 to 16 Jun 2022 closes: 22,476.5; 22,127.5; 22,574; 20,385 (the 14 and 15 Jun lows dipped under
// 21,000 but closed above it, so a daily-close rule first fires on 16 Jun)
const ZOE_EXIT_2022: ChartScene = {
  symbol: 'BTCUSDT',
  end: '2022-06-20',
  bars: 30,
  markers: [],
  freezeAt: '2022-06-16',
  planLine: { price: 21000, label: 'Her plan' },
  label:
    'Bitcoin perpetual daily candles on Bybit from late May to 16 June 2022, ending under a dashed line at 21,000 USDT; once answered, on to 20 June.',
  fallback: 'swings',
};

// ─── Lesson 20 — When selling feeds selling (chapter 5, 2026-12-19) ──────────
// Fact-checked text note 83 (outline notes 58 with the changes of note 62). Owns liquidation for the
// path. A made-up $100 margin and Zoe; the real day is 10 Oct 2025 (Bybit's BTCUSDT perpetual, the
// default `linear` candles); the leveraged total is CoinGlass's, via CoinDesk Research, and no cause is
// named. The chain is taught as a real-exchange idea: our feed is Bybit's price, so our orders never
// move it, and our engine has no insurance fund. No practice offer: the `practice-long` tour sets no
// leverage (default 1x), and a 1x long has no liquidation price to look at.

const lessonChainReaction: Lesson = {
  id: 'lesson-chain-reaction',
  number: 20,
  title: 'When selling feeds selling',
  stage: 'Market mechanics',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekChain',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How a big position can be closed for you',
        'Why a forced sell can push the price down',
        'How one fall can feed the next',
        'What you control before it happens',
      ],
    },
    {
      title: 'Bigger size, thin cushion',
      art: 'marginBar',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A perpetual lets you use leverage: a position bigger than the money you put in, a bit like borrowing. You put up USDT as margin (Lesson 1). At 10x, $100 of margin holds a $1,000 position. The margin is your cushion: losses come out of it first. A fall that is small for the position can be big for the cushion. Our practice market allows up to 10x. Real exchanges often allow far more.',
    },
    {
      title: 'When the exchange closes you',
      art: 'marginBar',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'When the exchange’s fair price, the mark price, reaches your liquidation price, it closes the position for you. That is [[liquidation|liquidation]]. In isolated margin you lose only that position’s margin. Our practice account starts in cross margin, where your whole balance backs it.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a rental deposit. When damage nearly uses it up, the landlord keeps it and ends the rental. Where it stops matching: a landlord decides; an exchange follows a price rule.',
      },
    },
    {
      title: 'A real day',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      chart: OCT_10_2025,
      text: 'On Bybit’s chart, the Bitcoin perpetual opened on 10 October 2025 at $121,603. In the day it touched $101,046, about 17% under the open, then ended the day at $112,733. A data site, CoinGlass, counted more than $19 billion of leveraged positions shut that day across exchanges. Counts differ by source, and the causes are argued about. A candle cannot show why. It shows how fast a fall can move.',
    },
    {
      title: 'Math: how far can it fall?',
      art: 'marginBar',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let us find the line for a 10x long with $100 of margin. Loss is the position size times the fall. The exchange closes it when the loss reaches the margin, so the fall is 100 ÷ 1,000.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Position size', sum: '100 × 10 = 1,000' },
          { label: 'Fall that uses margin', sum: '100 ÷ 1,000 = 0.1' },
          { label: 'As a percent', sum: '0.1 × 100 = 10%' },
        ],
        answer:
          'At 10x, a fall of about **10%** uses up the margin. The real line is a little closer, because the exchange also keeps a small safety margin. On Bitcoin, in isolated margin, it is about 9.7% below the entry. In cross margin the line sits further out.',
      },
    },
    {
      title: 'At 5x, about how far?',
      quiz: {
        question:
          'A trader holds a long at 5x. About how far can the price fall before the margin is used up?',
        options: ['About 5%', 'About 10%', 'About 20%', 'About 50%'],
        correct: 2,
        explain:
          'At 5x, $100 of margin holds $500. 100 ÷ 500 = 0.2, so about 20%, a little less once the exchange’s safety margin counts. Lower leverage gives the price more room before the line.',
      },
    },
    {
      title: 'A forced close goes to market',
      art: 'forcedSell',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'When a long is liquidated, the exchange must close it with a sale you did not choose. This is a [[forced sell|forced-sell]]. Like the market order of Lesson 13, it is not at a price you name. As in Lesson 12, a sell takes the best buyers first, then goes down the queue. Exchanges differ in how they run it.',
    },
    {
      title: 'One falls, the next follows',
      art: 'cascadeLoop',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Many traders have liquidation prices at different levels below the price. The first forced sell pushes the price down. That can reach the next level, and another forced sell follows. The price drops again. This loop is a chain reaction. It needs many leveraged positions close together and a book too thin to absorb the sales. Many falls never turn into a chain.',
    },
    {
      title: 'Put the chain in order',
      quiz: {
        format: 'order',
        question: 'Put the steps of a chain reaction in order.',
        steps: [
          'The price falls to some traders’ liquidation prices',
          'The exchange closes those positions with forced sells',
          'The sells use up the buyers waiting in the book',
          'The price slips lower',
          'The next traders’ liquidation prices are reached',
        ],
        options: [],
        correct: 0,
        explain:
          'A fall reaches the first liquidation prices. The forced sells use up the waiting buyers and push the price lower. That reaches the next prices, and the loop goes round again.',
      },
    },
    {
      title: 'What does a forced sell do to the price?',
      quiz: {
        question: 'A forced sell hits a thin order book. What does it tend to do to the price?',
        options: [
          'It pushes the price up',
          'It does nothing, because forced sells are not real orders',
          'It freezes trading until buyers return',
          'It pushes the price down',
        ],
        correct: 3,
        explain:
          'A forced sell takes the buyers on offer and goes down the queue, so the price tends to fall. It is a real sale like any other, and trading carries on.',
      },
    },
    {
      title: 'Thin queues speed it up',
      art: 'deepThin',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Lesson 12 showed a thin book: few coins on offer near the price, so a big order goes far. In a thin book the same forced sell goes further down the queue, and the next liquidation price comes sooner. Our practice market is different. Our feed is the price of Bybit, a large exchange, so your orders never move it. Your practice positions can still be liquidated, but a chain is something to understand here, not start.',
    },
    {
      title: 'Match: term to meaning',
      quiz: {
        format: 'match',
        question: 'Match each term to its meaning.',
        pairs: [
          {
            term: 'Liquidation',
            meaning: 'The exchange closes your leveraged position when the price reaches your line',
          },
          { term: 'Margin', meaning: 'The money you put up to hold a bigger position' },
          { term: 'Forced sell', meaning: 'A sale the exchange makes for you, not one you chose' },
          { term: 'Chain reaction', meaning: 'One fall causing the next forced sells' },
        ],
        options: [],
        correct: 0,
        explain:
          'Margin is the cushion, liquidation is the close when it runs out, a forced sell is how the close is done, and a chain reaction is what many of them in a row can cause.',
      },
    },
    {
      title: 'What brakes exist',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Large exchanges add some brakes. Some keep an insurance fund, money set aside to cover a forced close that fills worse than planned. Some build the mark price from several exchanges, so one odd trade cannot liquidate you. Brakes soften a fall, they do not remove it, and a real close can still fill worse than planned. Our practice market has no fund: it closes at the bankruptcy price, where the margin is all gone.',
    },
    {
      title: 'Math: same fall, two sizes',
      art: 'twoLeverageSizes',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Two traders each put $100 of margin in, one at 2x and one at 10x. The price falls 6%. As Lesson 17 showed, the same move costs a bigger position more.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Position at 2x', sum: '100 × 2 = 200' },
          { label: 'Loss at 2x', sum: '200 × 0.06 = 12' },
          { label: 'Position at 10x', sum: '100 × 10 = 1,000' },
          { label: 'Loss at 10x', sum: '1,000 × 0.06 = 60' },
          { label: 'Share of margin at 10x', sum: '60 ÷ 100 = 0.6' },
        ],
        answer:
          'The 2x trader loses **$12**. The 10x trader loses **$60**, 60% of the margin, and is not far from the line. Fees are left out.',
      },
    },
    {
      title: 'What you control',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'You cannot steer the market, but you can set four things: your size, your leverage, a stop and your plan. Lower leverage puts the liquidation price further away. A stop, as in Lesson 17, set well inside that price, lets you choose the exit; in a fast fall it can still fill worse. Read your plan before you click. Above 1x, the order form shows the estimated liquidation price. This is about limits, not a forecast.',
    },
    {
      title: 'Buy or sell: the rule says exit',
      quiz: {
        format: 'buy-sell',
        plan: 'Zoe holds a long. Her plan says: sell if a daily close is below $21,000. The chart stops at the close of 16 June 2022: $20,385.',
        question: 'What does her plan say to do?',
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'The close is below her line, so her rule says to leave. She follows the rule she wrote, not a guess about what comes next. Her plan was made before the fall, when she could think clearly.',
        chart: ZOE_EXIT_2022,
      },
    },
  ],
  // Your call, after the last card: everyone is long
  moment: {
    context:
      'Your plan says: a small position at 5x, with a stop. Posts everywhere say everyone is long and the price must rise. A friend says: “Go to 10x, or drop the stop so a dip cannot hit it.”',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Keep the size and the stop your plan set',
      'Go to 10x: everyone is long, so it will not fall',
      'Drop the stop so a dip cannot hit it',
    ],
    correct: 0,
    explain:
      'A crowd that is all on one side is what a chain feeds on, and nobody knows when it ends. Higher leverage moves the liquidation price closer, and with no stop the liquidation line is your only exit. The honest answer is the plan you made, not a guess about the crowd.',
  },
  checks: [],
  notePrompt:
    'Think of a leveraged trade you might take. How far could the price fall before it is closed for you, and where would your stop sit?',
  canDo: [],
  recap: {
    title: 'When selling feeds selling',
    points: [
      { text: 'A big position on a small margin can be closed for you.' },
      { text: 'A forced sell can push the price down.' },
      { text: 'One fall can feed the next.' },
      { text: 'Size, leverage and a stop are yours to set.' },
    ],
    highlight: {
      text: 'You can now explain how a liquidation works and what lowers the chance of one. Next up: the chapter 5 checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 21 — A trigger, not a price (chapter 6, 2026-12-19) ──────────────
// Fact-checked text note 84 (outline notes 59 with the changes of note 62). Owns the stop order, its
// trigger and "a stop is not a promise". One made-up coin, SunCoin at 80.00; the one real figure set
// is Bybit's BTCUSDT perpetual hour of 8 Nov 2022, 19:00 UTC (open 18,591.5, high 18,712.5, low 16,800,
// close 18,250.5; v5 kline, fetched 2026-12-19), drawn as `gapCandle` because the lesson charts read
// daily candles only. No practice offer yet: the draft's `practice-stop-loss` tour is not built, so
// card 19 (Try it) is left out and the lesson is complete without it. Stop-limit is named once (card
// 17) and is never a choice; no trailing stop, partial fill or time in force.

const lessonStopOrders: Lesson = {
  id: 'lesson-stop-orders',
  number: 21,
  title: 'A trigger, not a price',
  stage: 'Order types',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekStops',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What a stop price is',
        'How a stop-loss limits a loss',
        'Why the price you get can differ from the stop',
        'Where to find a stop-loss here',
      ],
    },
    {
      title: 'A plan for when you are away',
      art: 'stopNight',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe, from Lesson 17, holds a coin and goes to sleep. Overnight the price slides, and she is not there to sell. Nobody can watch a screen all night. So traders use an order that waits for them and acts when the price reaches a level they chose in advance. That order is the subject of this lesson, and it comes with one big catch.',
    },
    {
      title: 'The stop price is a trigger',
      art: 'stopTrigger',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[stop order|stop-order]] waits until the last price reaches a level you pick, its [[trigger price|trigger-price]]. Until then, nothing happens. Then it wakes and goes to the market. The stop price is not the price you get. It only says when the order starts.',
      analogy: {
        who: 'tock',
        text: 'Think of it as an alarm clock for your order. It rings only at the time you set. Where it stops matching: an alarm rings at a time. A stop wakes at a price.',
      },
    },
    {
      title: 'A stop turns into a market order',
      art: 'stopToMarket',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'A plain stop order, when it wakes, becomes a market order, as in Lesson 13: it trades at once, at the best price on offer then. So a stop has no price of its own to give you, only a trigger. A stop sell at 76.00 wakes when the price falls to 76.00. It then sells at the best bid, usually near 76.00, often a little below.',
    },
    {
      title: 'Does it wake up?',
      quiz: {
        question:
          'SunCoin trades at 80.00. You set a stop sell at 76.00. The last price falls to 76.50. What happens?',
        options: [
          'It has already sold, because 76.50 is close to 76.00',
          'Nothing yet: the price has not reached 76.00',
          'It sells at 76.50, the last price',
          'It cancels itself, because the price moved',
        ],
        correct: 1,
        explain:
          'A stop wakes only when the last price reaches its trigger. 76.50 is above 76.00, so it still waits. It does not sell early because the price is close, and it does not cancel when the price moves.',
      },
    },
    {
      title: 'Stop-loss: the one you will use most',
      art: 'stopLossLine',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 17 met the [[stop-loss|stop-loss]]. It is a stop order that sells for you when the price falls to a level below today’s price. You hold a coin, you fear a fall, so you set a sell lower down. If the price never falls to it, the stop never acts, and the coin stays yours. It limits a loss. It does not remove one.',
    },
    {
      title: 'Where to find it here',
      art: 'stopWhere',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'On Spot, a buy has an Exits section: switch on Enable stop loss and type a price. For coins you already hold, the TP/SL button (Take profit / Stop loss) in your Assets list opens a Stop loss, price field. While the stop waits, those coins are locked, and a sell of them is refused (“Not enough BTC available…”, with the coin you hold). The Stop tab is on USDT Perpetual only.',
    },
    {
      title: 'Math: where a 5% stop sits',
      art: 'stopLossLine',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let us place a stop 5% under SunCoin at 80.00.',
      math: {
        who: 'tock',
        steps: [
          { label: '5% as a number', sum: '5 ÷ 100 = 0.05' },
          { label: 'Drop in price', sum: '80.00 × 0.05 = 4.00' },
          { label: 'Stop price', sum: '80.00 − 4.00 = 76.00' },
        ],
        answer: 'The stop sell sits at **76.00**, which is **4.00** under the price.',
      },
    },
    {
      title: 'Which side of the price?',
      quiz: {
        context:
          'You bought SunCoin at 80.00 and want to limit a fall. Your stop-loss waits at 76.00.',
        question: 'Does the stop buy or sell?',
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'A stop-loss protects a coin you hold, so it sells. It waits below the price and wakes when the price falls to it. A stop buy waits above the price. That is a different job, and here it lives on Perpetual only.',
      },
    },
    {
      title: 'Limit against stop',
      art: 'limitVsStop',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A limit order, from Lesson 13, waits for a better price: a buy below the price, a sell above it. A stop order waits for a worse one: a stop sell below the price. A limit is about the price you get. A stop is about the moment you act. A stop buy waits above the price and buys if it rises to it (Perpetual only). A limit may never fill; a woken stop trades at once.',
    },
    {
      title: 'Match: the order for the job',
      quiz: {
        format: 'match',
        question: 'Match each wish to the order that fits it.',
        pairs: [
          { term: 'Buy SunCoin now, whatever the price', meaning: 'Market order' },
          { term: 'Buy only if SunCoin is 78.00 or lower', meaning: 'Limit order' },
          { term: 'Sell if SunCoin falls to 76.00', meaning: 'Stop sell' },
          { term: 'Buy if SunCoin rises to 84.00', meaning: 'Stop buy (Perpetual only)' },
        ],
        options: [],
        correct: 0,
        explain:
          'A market order wants speed. A limit order wants a price. A stop sell waits for a fall, and a stop buy waits for a rise. On Spot you set a stop sell with the Stop loss field. A stop buy needs the Perpetual Stop tab.',
      },
    },
    {
      title: 'A stop is not a promise',
      art: 'stopGap',
      presenter: { who: 'tock', mood: 'worried', pose: 'point' },
      text: 'A stop sets when your order wakes, not the price you get. After it wakes, it is a market order, and a market order takes what is on offer. Usually that is near the stop. In a fast move it can be further away. That is slippage, from Lesson 14, and a stop meets it most when prices move fast. Never think of a stop as a promised price.',
    },
    {
      title: 'What our practice market does',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'When the last price reaches your stop, our practice market sells at the live bid, so the fill is usually a little below the stop. The spread from Lesson 12 is part of that gap. If the price jumps, the bid jumps too, so it can land well below.',
    },
    {
      title: 'Why can the fill be lower?',
      quiz: {
        question:
          'A stop sell at 76.00 on a real exchange fills at 75.60. What is the most likely reason?',
        options: [
          'The stop price moved down while the order waited',
          'Fees were taken out of the price',
          'The price fell fast, so the sale met only lower bids',
        ],
        correct: 2,
        explain:
          'A woken stop is a market order. If the price falls fast, there may be few buyers at 76.00, so the sale uses lower bids. A thin book or a delay can do the same. Fees are a separate charge, not a change to the fill price.',
      },
    },
    {
      title: 'Math: a real-exchange case',
      art: 'stopGap',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A made-up case on a real exchange in a fast fall. You hold 2.5 SunCoin, worth 200 at 80.00. Your stop sell is at 76.00, but the price drops so fast that it fills at 75.60. Fees left out to keep it clear.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Planned sale', sum: '2.5 × 76.00 = 190.00' },
          { label: 'Actual sale', sum: '2.5 × 75.60 = 189.00' },
          { label: 'Gap', sum: '190.00 − 189.00 = 1.00' },
        ],
        answer:
          'The stop gave **1.00** less than planned (0.40 a coin), before fees. Plan for that, not only for the stop price.',
      },
    },
    {
      title: 'A jump past the stop',
      art: 'gapCandle',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'In one hour, Bitcoin’s price on Bybit’s perpetual chart fell almost 10%. It was 19:00 UTC on 8 November 2022, the day FTX, a large exchange, stopped processing withdrawals. The hour opened at 18,591.5, fell as low as 16,800 and closed at 18,250.5. A stop sell at 18,000 would have woken in that hour, and a market sale in a fall this quick could land well under it.',
    },
    {
      title: 'The other kind: stop-limit',
      art: 'stopLimitFork',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Real exchanges also offer a [[stop-limit|stop-limit]] order. When its trigger is reached, it places a limit order instead of a market one. You get your price or better, but if the price jumps past it, the order may never fill, and you stay in the trade. It is a trade-off, not a fix. You cannot place a stop-limit here.',
    },
  ],
  // Your call, after the last card: the night ahead
  moment: {
    context:
      'Your plan says: every trade gets an exit before you buy, and you risk at most $10. Your plan puts the exit 5% under your entry. You hold SunCoin and will sleep eight hours.',
    question: 'What do you do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Set a stop-loss at the level your plan gave you',
      'Sell part of it and set no exit on the rest',
      'Set a stop just a few cents under the price, so it cannot lose much',
    ],
    correct: 0,
    explain:
      'The plan asks for an exit, and a stop-loss is an exit that works while you sleep. It can fill a little worse than its price, so the plan leaves room for that. Selling part cuts the risk but leaves the rest with no exit. A stop only cents away wakes on the smallest dip, and it is not the level your plan gave you.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you might hold overnight. Where would your stop sit, and how much worse could it fill?',
  canDo: [],
  recap: {
    title: 'A trigger, not a price',
    points: [
      { text: 'A stop price is a trigger, not the price you get.' },
      { text: 'A stop-loss is a waiting sell below the price.' },
      { text: 'The fill can differ from the stop, most in a fast fall.' },
      { text: 'The Stop tab is on Perpetual. Spot uses the Stop loss field.' },
    ],
    highlight: {
      text: 'You can now place a stop-loss and say what it does and does not promise. Next up: Lesson 22.',
    },
  },
  access: FREE,
};

// ─── Lesson 22 — In, out with a gain, out with a loss (chapter 6, 2026-12-19) ───
// Fact-checked text note 85 (outline notes 59 with the changes of note 62). Owns the three order
// decisions, take-profit, reward against risk, the linked pair (OCO) and stale orders. Sizing is
// Lesson 17's: one callback card, no sum. One made-up coin, SunCoin at 80.00 (Lessons 21 and 23).
// No practice offer yet: the draft's `practice-plan` tour is not built, so card 17 (Try it) is left
// out and the lesson is complete without it. No real candles, so no market data.

const lessonOrderPlan: Lesson = {
  id: 'lesson-order-plan',
  number: 22,
  title: 'In, out with a gain, out with a loss',
  stage: 'Order types',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekOrderPlan',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'The three decisions of a plan',
        'Is the trade worth the risk',
        'How take-profit and stop-loss work together',
        'Placing a plan in one go',
      ],
    },
    {
      title: 'Three decisions before you click',
      art: 'planThree',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe wants to buy 2.5 SunCoin at a made-up price of 80.00. Before she clicks, she writes a note with three decisions. In: how she gets in, with a market order or with a lower limit order from Lesson 13, which may never fill. Out up: where she sells if the price rises. Out down: where she sells if it falls. A note with only the first line is not yet a plan.',
    },
    {
      title: 'The way out up: take-profit',
      art: 'takeProfitLine',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The second decision is the way out upward. A [[take-profit|take-profit]] is an order that sells your coins when the price rises to a level you pick. Zoe sets hers at 88.00, above her 80.00 entry. It turns a hoped-for gain into a choice made in advance. Here it sells at the live bid once the price reaches the level, so the fill can differ a little from 88.00.',
    },
    {
      title: 'The way out down: stop-loss',
      art: 'stopLossLine',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'The third decision is the way out downward. From Lesson 21, and Lesson 17 before it: a [[stop-loss|stop-loss]] is a waiting sell below the price, a kind of [[stop order|stop-order]]. Its price is a trigger, not a promised fill. Zoe sets hers at 76.00, 4.00 under her entry. It is the loss she decided to accept, written down before the trade.',
    },
    {
      title: 'How much to buy',
      art: 'sizeFromRisk',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'How much does Zoe buy? Lesson 17 gave the rule: size is the loss you accept divided by the stop distance. Zoe accepts 10, and her stop is 4 under, so 10 ÷ 4 = 2.5 coins. A wider stop means a smaller size. Type an amount and both exit prices, and the order form shows an estimated result under each exit, so you can check the size against the loss you accept. Those estimates leave fees out.',
    },
    {
      title: 'Put the plan in order',
      quiz: {
        format: 'order',
        question: 'Zoe builds her plan. Drag the steps into the order she does them.',
        steps: [
          'Pick the way in',
          'Set the stop-loss',
          'Work out the amount',
          'Set the take-profit, read the estimates',
          'Place the order',
        ],
        options: [],
        correct: 0,
        explain:
          'The way in comes first, because the stop is measured from the entry. The stop comes before the amount, because size is the loss you accept divided by the stop distance (Lesson 17). The estimates need an amount, so the target is set after it and read against it. The order button is the last step: nothing is placed until every part is set.',
      },
    },
    {
      title: 'Reward against risk',
      art: 'rewardRisk',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A plan with both exits can still be a poor trade. Compare the gap from entry to target with the gap from entry to stop: the gain you hope for against the loss you accept. That is [[reward against risk|risk-reward]]. Twice as far is “2 to 1”; closer is “1 to 2”. Sites write it both ways; here the reward comes first. A 1 to 2 plan must win more often than it loses to break even.',
    },
    {
      title: 'Math: 2 to 1',
      art: 'rewardRisk',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let us measure Zoe’s plan: entry 80.00, stop 76.00, target 88.00. Fees left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Gap to the stop', sum: '80.00 − 76.00 = 4.00' },
          { label: 'Gap to the target', sum: '88.00 − 80.00 = 8.00' },
          { label: 'Reward per 1 of risk', sum: '8.00 ÷ 4.00 = 2' },
          { label: 'Risk on 2.5 coins', sum: '4.00 × 2.5 = 10.00' },
          { label: 'Gain on 2.5 coins', sum: '8.00 × 2.5 = 20.00' },
        ],
        answer:
          'The plan is **2 to 1**: it aims to gain **$20** for each **$10** it risks, before fees.',
      },
    },
    {
      title: 'Is it worth it?',
      quiz: {
        question: 'A plan risks 4.00 a coin and aims to gain 2.00 a coin. What does that tell you?',
        options: [
          'It pays 2 for every 1 it risks',
          'It aims for half of what it risks, so it must win more often than it loses to break even',
          'It is safe, because the target is close',
          'It does not need a stop-loss',
        ],
        correct: 1,
        explain:
          'The target is 2.00 away and the stop is 4.00 away, so the plan is 1 to 2: 2.00 ÷ 4.00 = 0.5. A plan like that has to win more often than it loses to break even: two times in three, before fees. A close target is not a safe one, and every plan needs its stop. A farther target (Zoe’s 2 to 1) needs fewer wins to pay, but it still loses money if the price rarely gets there.',
      },
    },
    {
      title: 'Two exits, one coin',
      art: 'exitPair',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Zoe’s two exits are placed together as [[linked exits|oco-pair]], called OCO: one cancels the other. If the target sells her coins, the stop is cancelled. If the stop sells them, the target is cancelled. Only one can ever fire.',
      analogy: {
        who: 'tock',
        text: 'Think of it as one parcel and two doors. The first door to open gets the parcel, and the other is bolted. Where it stops matching: a courier picks the door, here the price does.',
      },
    },
    {
      title: 'Our exits attach to the buy',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'On our Spot form, open Exits on a buy. It has a Take profit and a Stop loss field. When the buy fills, they become two waiting sells that share one lock on the bought coins. Orders lists them as two rows, and Assets shows the coins as locked. A limit buy with exits attaches them when it fills. Many large exchanges attach exits to the entry too, some only to a limit order. Not all do.',
    },
    {
      title: 'Which exit fired?',
      quiz: {
        question:
          'Zoe’s pair is waiting: a target at 88.00 and a stop at 76.00. The price rises to 88.00 and the target sells her coins. What happens to the stop?',
        options: [
          'It is cancelled, because the pair is linked and the coins are gone',
          'It keeps waiting at 76.00',
          'It sells too, so she loses as well',
          'It moves up to 88.00',
        ],
        correct: 0,
        explain:
          'The two exits share one set of coins. Once one sells them, the other has nothing to sell, so it is cancelled. The same holds the other way: if the stop fires, the target is cancelled. A pair never sells the same coins twice.',
      },
    },
    {
      title: 'Exits cover all the coins they lock',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A pair sells every coin it locks, never part of them. On a buy, the Exits fields cover the whole purchase, so half at 88.00 is not offered there. On coins you hold, TP/SL in Assets asks for an amount, so a pair can cover only part. The locked coins are kept for the exits, so you cannot sell them by hand until the pair fires or you cancel both orders.',
    },
    {
      title: 'A waiting order does not retire',
      art: 'staleOrder',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A waiting order stays until it fills or you cancel it, as Lesson 13 said. A pair of exits does the same. Weeks later the market may have moved: a target far out of reach, a stop far below the price, coins tied up for a plan you dropped. Open the Orders tab now and then. Keep the plan, or cancel both waiting sells to free the coins.',
    },
    {
      title: 'Pick three: the note has',
      quiz: {
        format: 'pick',
        question: 'Which three decisions belong on Zoe’s note before she clicks? Pick three.',
        tiles: [
          { label: 'You are sure the price will go up', icon: 'lightning', right: false },
          { label: 'You know how you get in, market or limit', icon: 'pin', right: true },
          { label: 'You have a price where you take the gain', icon: 'coins', right: true },
          { label: 'You will pick the exit after you see how it goes', icon: 'calm', right: false },
          { label: 'You will watch the screen all day', icon: 'eye', right: false },
          { label: 'You have a price where you accept the loss', icon: 'note', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'The note holds three decisions made before the click: the way in, the way out upward and the way out downward. Being sure, picking later and watching all day are hopes, not decisions. The amount follows from the stop (Lesson 17).',
      },
    },
  ],
  // Your call, after the stale-order card: the report is in 20 minutes
  moment: {
    context:
      'Zoe holds her 2.5 SunCoin with the pair set: stop 76.00, target 88.00. A made-up report is due in 20 minutes, and the price may jump either way. She feels she should do something.',
    question: 'What does she do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Move the stop far lower, so the report cannot reach it',
      'Cancel both exits and watch the screen',
      'Keep the plan as set',
    ],
    correct: 2,
    explain:
      'Waiting is a plan too. She set the exits when she was calm, for a moment like this, and her size came from the loss she accepts. Moving the stop lower raises that loss. Cancelling leaves her with no exit if the price falls. A fast jump can still fill the stop below 76.00 (Lesson 21), and her size already allows for that. Selling now would be a new plan, and the report is a bad time to make one.',
  },
  momentAfter: 13,
  checks: [],
  notePrompt:
    'Think of a coin you might buy. Where do you get in, where do you take the gain, where do you accept the loss, and how far is the target compared with the stop?',
  canDo: [],
  recap: {
    title: 'In, out with a gain, out with a loss',
    points: [
      { text: 'A plan has three decisions: in, out up, out down.' },
      { text: 'Weigh the gap to the target against the gap to the stop.' },
      { text: 'When one exit fires, the other is cancelled.' },
      { text: 'Review a waiting order, do not forget it.' },
    ],
    highlight: {
      text: 'You can now write a trade as a plan and place it in one go. Next up: the chapter 6 checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 23 — Several trades, one account (chapter 7, 2026-12-19) ─────────
// Fact-checked text note 92 (outline notes 60 with the changes of note 62; the outline renamed the old
// `lesson-risk-per-trade` to `lesson-total-exposure`). Owns total exposure, the ceiling, and leverage
// against the stop. Sizing is Lesson 17's (callback only). One made-up coin, SunCoin at 80.00, and
// Zoe's $2,000 practice account (Lesson 4), as in Lessons 21 and 22. No real candle, so no chart. No
// practice offer: no perpetual stop practice is built. Cards 10 and 11 say "isolated margin": our
// practice account starts in cross margin (Lesson 20), where the line sits further out, so a stop
// before the isolated line is before the cross line too. Card 10 says where the form shows the line.

const lessonTotalExposure: Lesson = {
  id: 'lesson-total-exposure',
  number: 23,
  title: 'Several trades, one account',
  stage: 'Risk and your account',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekExposure',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'How open trades add up',
        'How much of the account is at risk at once',
        'Where leverage meets the stop',
        'What to do when it is too much',
      ],
    },
    {
      title: 'Three trades, one account',
      art: 'threeTrades',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe has $2,000 in her practice account. By her 1% habit from Lesson 17, each trade risks $20 if its stop is hit. Today she has three trades open, one in each of three coins. Each one is small and follows her habit. Yet the account does not feel each trade alone. It feels all three at once. So one question matters now: how much can she lose if all three go wrong?',
    },
    {
      title: 'Add the risks',
      art: 'threeTrades',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Your [[total exposure|total-exposure]] is the loss you would take if every open trade hit its stop: the sum of what each trade risks. Some places use “exposure” for the full value of the positions. Here it means the loss at stake.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a bag you fill: each trade drops in a stone, and the bag has a weight limit. Where it stops matching: a stone is the loss a trade could cost, not what you put in.',
      },
    },
    {
      title: 'Math: total at risk',
      art: 'threeTrades',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Zoe has three trades open, $20 at risk in each, on a $2,000 account. Fees left out.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Total at risk', sum: '3 × 20 = 60' },
          { label: 'Share of the account', sum: '60 ÷ 2,000 = 0.03' },
        ],
        answer:
          'Her total risk is **$60**, which is **3%** of the account, three times what any one trade risks.',
      },
    },
    {
      title: 'What is your total risk?',
      quiz: {
        question:
          'Four trades are open on a $1,500 account. Each risks $15. What is the total at risk?',
        options: [
          '$15, which is 1% of the account',
          '$1,500, the whole account',
          '$60, which is 4% of the account',
          '$60, which is 40% of the account',
        ],
        correct: 2,
        explain:
          'Add the four risks: 4 × 15 = 60. Then compare it with the account: 60 ÷ 1,500 = 0.04, so 4%. Each trade is only 1%, but all four together are four times that. The whole account is not at risk, only the loss the four stops allow.',
      },
    },
    {
      title: 'When they lose together',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Zoe’s three coins are not three separate bets. Coins often move together, as Lesson 4 said, and spreading over many coins does not help when the whole market falls (Lesson 16). So one rough day can hit all three stops. Then the $60 is not a worst case she can ignore: it is what that day costs. Lesson 25 shows how to see such trades as one bet. For now, add them up.',
    },
    {
      title: 'A ceiling for the account',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Many traders pick a ceiling for their total at risk: the most they allow across all open trades at once. A few percent of the account is a common choice, often 3% to 6%. It is a rule of thumb, not advice. The right number is the loss you could take without changing how you trade. Zoe picks 5%, $100: room for two more trades like hers. If the total goes over, cut a trade or lower a size.',
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Zoe checks her account. Drag the steps into the order she does them.',
        steps: [
          'List your open trades',
          'Add up what each one risks',
          'Compare the total with your ceiling',
          'If it is over, cut a trade or its size',
        ],
        options: [],
        correct: 0,
        explain:
          'You need the list before you can add. You need the total before you can compare it. And the cut comes last, because you only cut when the total is over the ceiling.',
      },
    },
    {
      title: 'Leverage does not set your risk',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 20 showed that leverage sets how much cash a position locks, the margin. It does not set the loss. The stop and the size do, as Lesson 17 said. Take Zoe’s $20 risk and a stop 5% below the entry: her size is $20 ÷ 5% = $400. At 10x it locks about $40 of margin. At 2x it locks about $200. If the stop is hit, both lose about $20, fees aside.',
    },
    {
      title: 'The stop must come first',
      art: 'liqBeyondStop',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'The stop must sit between your entry and the [[liquidation price|liquidation]] (Lesson 20). Leverage moves that price: at 10x, a fall of about 10% uses up the margin. A stop below that line never gets to act, because the exchange closes the position first. The order form shows this line as Est. liq. price; in cross margin, our default, it is an account-wide estimate that usually sits further out. A stop is not a promise (Lesson 21), so leave room.',
    },
    {
      title: 'Math: is the liquidation past the stop?',
      art: 'liqBeyondStop',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Zoe goes long SunCoin at 80.00 with 10x, in isolated margin. Where does the exchange close her, about? Fees left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Fall to use the margin', sum: '1 ÷ 10 = 0.1' },
          { label: 'Fall in price', sum: '80.00 × 0.1 = 8.00' },
          { label: 'Liquidation price, about', sum: '80.00 − 8.00 = 72.00' },
        ],
        answer:
          'At 10x the liquidation price is about **72.00**, and the real line is a little closer to 80.00, because the exchange keeps a small safety margin. A stop at **76.00** sits before it. A stop at **70.00** sits after it: the position would be closed first.',
      },
    },
    {
      title: 'Which stop is safe at 10x?',
      quiz: {
        question:
          'Zoe’s 10x long on SunCoin is at 80.00, liquidation about 72.00. Which stop sits on the safe side?',
        options: ['76.00', '72.00', '70.00', '65.00'],
        correct: 0,
        explain:
          'A stop only helps if the price reaches it before the liquidation price. 76.00 is above 72.00, so a fall hits the stop first. 72.00 sits right on the line, and the real line is a little above it, so the position is closed first. 70.00 and 65.00 are further below: the position is closed before they matter.',
      },
    },
    {
      title: 'Match: four words',
      quiz: {
        format: 'match',
        question: 'Match each word with its meaning.',
        pairs: [
          {
            term: 'Total exposure',
            meaning: 'The loss at stake if all open trades hit their stops',
          },
          { term: 'Ceiling', meaning: 'The most total risk you allow yourself' },
          { term: 'Stop', meaning: 'An order that closes the trade at a level you pick' },
          {
            term: 'Liquidation price',
            meaning: 'The level where the exchange closes a leveraged position',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Total exposure is the sum of the risks. The ceiling is the limit you set for that sum. The stop is the exit you choose; the liquidation price is the exit the exchange forces on you if yours comes too late.',
      },
    },
  ],
  // Your call, after the last card: a trade idea that feels very sure
  moment: {
    context:
      'Zoe has three trades open: $60 at risk, 3%. Her ceiling is 5%, $100. She sees a trade idea that feels very sure and thinks of risking 10% of the account, $200, on it “just this once”. (A made-up coin, no real signal.)',
    question: 'What does she do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Risk 10% on it, because the feeling is strong',
      'Take it at 1% by her habit: the total becomes $80, under her ceiling',
      'Take it with no stop, so a dip cannot hit it',
    ],
    correct: 1,
    explain:
      'A strong feeling is not a plan. At 10% the total would be $260, 13% of the account, far over her 5% ceiling. At 1% the total is $80, 4%. And with no stop, nothing ends the trade except her own watching or the liquidation price. Her 1% habit from Lesson 17 exists for the moment she feels sure.',
  },
  checks: [],
  notePrompt:
    'Think of the trades you might hold at once. What would each risk, what is your ceiling for the total, and does each stop sit before its liquidation price?',
  canDo: [],
  recap: {
    title: 'Several trades, one account',
    points: [
      { text: 'Open trades add up: total at risk is the sum of each risk.' },
      { text: 'Keep the total under a ceiling you set.' },
      { text: 'Leverage sets the margin, not the loss: the stop and the size do.' },
      { text: 'The stop must sit before the liquidation price.' },
    ],
    highlight: {
      text: 'You can now count the risk of your whole account, not one trade. Next up: Lesson 24.',
    },
  },
  access: FREE,
};

// ─── Lesson 24 — Wild coins, smaller bets (chapter 7, 2026-12-19) ────────────
// Fact-checked text note 93 (outline notes 60 with the changes of note 62). Starts from Lesson 19's
// daily range and teaches only the new step: average it, put the stop past it, size from the gap
// (Lesson 17's rule, a callback). Two made-up coins at 100 (CalmCoin, StormCoin); Bitcoin's real daily
// ranges on Bybit spot (14 full UTC days, 5 to 18 December 2026, re-read from the public API on
// 2026-12-19: mean 6.2% of the close, 2.8% to 11.8%; 11 to 13 December mean 3.2%, 14 to 18 December
// mean 5.9%) are drawn pictures, not a chart. No practice offer: no tour fits (practice tour pending).

const lessonVolatilitySizing: Lesson = {
  id: 'lesson-volatility-sizing',
  number: 24,
  title: 'Wild coins, smaller bets',
  stage: 'Risk and your account',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekWildCoins',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How much a coin usually swings',
        'Where a sensible stop goes',
        'Why a wild coin gets a smaller size',
        'How to re-check as the swing changes',
      ],
    },
    {
      title: 'Two weeks, two coins',
      art: 'rangeBand',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'In Lesson 19 you measured one day: the high minus the low. Now stretch it over two weeks. Here are two made-up coins, both at 100. CalmCoin’s daily ranges are short, about 3 from low to high. StormCoin’s are tall, about 9. Same price, same days, different swing. A range does not say which way a coin went, only how far it moved.',
    },
    {
      title: 'The usual swing',
      art: 'rangeBand',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Add up the last 14 daily ranges and divide by 14. That is the [[average range|average-range]]: how far a coin usually moves in a day. It is built from the [[daily range|daily-range]] of Lesson 19. It is a usual swing, not a limit. For Bitcoin over two weeks in December 2026, the daily range averaged about 6% of the price, yet single days ran from about 3% to about 12%.',
    },
    {
      title: 'Which coin swings more?',
      quiz: {
        question:
          'Two made-up coins both trade at 100. Over two weeks, A’s daily ranges are mostly between 2 and 4. B’s are mostly between 7 and 11. Which coin usually swings more?',
        options: [
          'Coin B',
          'Coin A, because its price is lower',
          'Neither, because both trade at 100',
          'It cannot be told without knowing which way each went',
        ],
        correct: 0,
        explain:
          'The range is the high minus the low, so a taller band means a wider swing. B’s ranges are about three times A’s. The price being the same does not make the swings equal, and the range ignores direction on purpose.',
      },
    },
    {
      title: 'A stop beyond the usual swing',
      art: 'stopNoise',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 17, a [[stop-loss|stop-loss]] sits below your entry. Put it past the coin’s usual swing, so an ordinary day does not reach it. CalmCoin averages about 3, so a stop 4 away is a start. StormCoin averages about 9, so it needs one about 12 away.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a sandcastle built above the tide mark. Build inside the usual tide and the first wave takes it. Where it stops matching: tides keep a timetable, prices do not.',
      },
    },
    {
      title: 'Too tight, too wide',
      art: 'stopNoise',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Too tight: a stop inside the usual swing is hit by an ordinary day. You leave on a normal day and pay costs each time (Lesson 19). Too wide: every coin risks more, so your size has to shrink. Past the swing is no guarantee: a wider day can still reach it, and a quick move can fill below your stop (Lesson 21). With leverage, the stop must still sit before the liquidation price (Lesson 23).',
    },
    {
      title: 'Which stop fits this coin?',
      quiz: {
        question:
          'You plan to buy StormCoin at 100. Its average daily range is about 9. Where does a sensible stop go?',
        options: ['97, 3 below', '95, 5 below', '88, 12 below', '40, 60 below'],
        correct: 2,
        explain:
          'A stop at 97 or 95 sits inside a usual day of 9, so ordinary movement is likely to hit it. 88 is past the usual swing. 40 is so far that a stop hit would cost 60 a coin, and Lesson 17’s rule would leave you almost no coins. Past the usual swing, but not absurdly far.',
      },
    },
    {
      title: 'Same risk, different size',
      art: 'twoCoinSizes',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Lesson 17’s rule: size is the loss you accept divided by the stop distance. Here the gap is in dollars a coin, so the answer is coins. Take $20 of risk on each coin, both at 100. CalmCoin’s stop is 4 away, StormCoin’s 12. The wider gap splits the same $20 into fewer coins. The wilder coin gets the smaller position, and a stop hit costs about $20 on either, before fees and any fill below the stop.',
    },
    {
      title: 'Math: the two sizes',
      art: 'twoCoinSizes',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Both coins are bought at 100 with a stop below, risking $20. Fees left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'CalmCoin gap', sum: '100 − 96 = 4' },
          { label: 'CalmCoin coins', sum: '20 ÷ 4 = 5' },
          { label: 'CalmCoin money put in', sum: '5 × 100 = 500' },
          { label: 'StormCoin gap', sum: '100 − 88 = 12' },
          { label: 'StormCoin coins', sum: '20 ÷ 12 ≈ 1.67' },
          { label: 'StormCoin money put in', sum: '1.67 × 100 ≈ 167' },
        ],
        answer:
          'CalmCoin: **5 coins**, about **$500**. StormCoin: about **1.67 coins**, about **$167**. The same $20 is at risk, with about a third of the size.',
      },
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Drag the steps into the order you do them.',
        steps: [
          'Average the daily range over about two weeks',
          'Put the stop past that average',
          'Find the gap from entry to stop',
          'Divide your dollar risk by the gap',
        ],
        options: [],
        correct: 0,
        explain:
          'The stop is placed against the usual swing, so the average comes first. The gap cannot be read before the stop exists, and the size is the last step because it is the dollar risk divided by that gap (Lesson 17).',
      },
    },
    {
      title: 'The range changes',
      art: 'quietThenWild',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A coin’s swing changes, and so does its average. Bitcoin, 11 to 13 December 2026 (a Friday and a weekend, often quieter): ranges of 3.9%, 2.9% and 2.8% of the price, about 3.2% on average. From Monday 14 to Friday 18: 6.5%, 5.7%, 6.2%, 5.9% and 5.3%, about 5.9%. A stop sized for the quiet days would sit inside the new swing. Measure again now and then, for example every week, or after a few unusually calm or wild days.',
    },
    {
      title: 'Match: coin type, what you do',
      quiz: {
        format: 'match',
        question: 'Match each coin to what you do.',
        pairs: [
          {
            term: 'Quiet for weeks, then wild',
            meaning: 'Measure again and resize',
          },
          {
            term: 'Calm coin, short daily ranges',
            meaning: 'A closer stop, so a larger size for the same $20',
          },
          {
            term: 'Climbing day after day',
            meaning: 'Measure the range, not the direction',
          },
          {
            term: 'Wild coin, tall daily ranges',
            meaning: 'A farther stop, so a smaller size',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'The stop follows the usual swing, and the size follows the stop (Lesson 17). A coin whose swing changes needs a new measure. A steady climb says nothing about the swing: the range still counts, and the direction does not set the stop.',
      },
    },
    {
      title: 'A tight stop with a big size',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'A tempting pair: a tight stop, because it risks little a coin, and a big size to make it count. Say StormCoin at 100, stop 98, $20 risk: that allows 10 coins, a $1,000 position. But the usual day there is about 9, so the stop is inside the usual swing and gets hit often. Ten hits cost $200, plus about $2 in fees each time.',
    },
    {
      title: 'Widen it, then what?',
      quiz: {
        question:
          'A trader risks $20 with a stop 4 away and 5 coins. The stop keeps being hit, so she moves it to 10 away. How many coins keep her loss at $20?',
        options: [
          '5 coins, the same as before',
          '2 coins',
          '10 coins, to make up for the wider stop',
          '1 coin',
        ],
        correct: 1,
        explain:
          'Size is the dollar risk divided by the gap: 20 ÷ 10 = 2 coins. Keeping 5 coins with a 10 gap would risk 50, two and a half times her plan. 10 coins would risk 100. One coin would risk only 10, safe but not her plan. Change the stop and the size together.',
      },
    },
  ],
  // Your call, after the last card: the stop that keeps hitting
  moment: {
    context:
      'Mia buys StormCoin at 100 with a stop at 95 and 4 coins, risking about $20. Three days running the price dips past 95, her stop sells, and the price then climbs again. (Made-up coin and days.)',
    question: 'What does she do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Take the stop off, so nothing sells',
      'Move the stop to 88 and keep 4 coins',
      'Move the stop to 88 and cut the size so the loss stays about $20',
    ],
    correct: 2,
    explain:
      'The dips fit a coin whose usual day is wide, so 95 was inside the usual swing. A farther stop is the fix, but with 4 coins at 88 she would risk 48, not 20. Cutting the size to match is Lesson 17’s rule. No stop leaves the loss open. Skipping the coin is the other honest choice: if the smaller size feels too small, the coin may not suit her plan. Three stops in a row also cost about $60 before fees.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you might trade. How far does it usually travel in a day, where would your stop go past that, and how many coins does your dollar risk allow?',
  canDo: [],
  recap: {
    title: 'Wild coins, smaller bets',
    points: [
      { text: 'Coins swing by different amounts.' },
      { text: 'Put the stop past the usual swing.' },
      { text: 'A wilder coin gets a smaller size for the same dollar risk.' },
      { text: 'Measure again as the swing changes.' },
    ],
    highlight: {
      text: 'You can now size a trade for how wild the coin is. Next up: Lesson 25.',
    },
  },
  access: FREE,
};

// ─── Lesson 25 — Many bets, one storm (chapter 7, 2026-12-19) ────────────────
// Fact-checked text note 94 (outline notes 60 with the changes of note 62). Owns correlation, what a
// stablecoin share does and does not do, correlated trades counting as one (Lesson 23's total), the
// drift of a mix, and the brakes for a bad day and week. Sizing is Lesson 17's (callback only). The 50 / 30 /
// 20 mix is made up (Zoe, $1,000); the red week is real: all nine of our markets, Bybit spot daily
// closes, 29 July to 5 August 2024 (BTC −19.1% to LINK −29.9%), drawn to scale, not a chart. No practice
// offer: no tour fits (practice tour pending). The two limits (2% a day, 4% a week) are "an example, not
// advice": no source was found for them.

const lessonSpreadRisk: Lesson = {
  id: 'lesson-spread-risk',
  number: 25,
  title: 'Many bets, one storm',
  stage: 'Risk and your account',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekSpreadRisk',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'Why coins often fall at the same time',
        'How spreading risk really works',
        'What a stablecoin share does for you',
        'Limits for a bad week',
      ],
    },
    {
      title: 'One red week, nine coins',
      art: 'sameWeek',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Look back at the week to 5 August 2024. In Lesson 1, Bitcoin fell about 19% and Solana about 29%. The picture shows all nine of our markets. Every one fell, from about 19% to about 30%. They did not fall by the same amount, but they fell the same way. Holding many coins that week still meant a loss on every one of them.',
    },
    {
      title: 'Moving together',
      art: 'togetherApart',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Two coins that tend to rise and fall at the same time are [[correlated|correlation]]. Lesson 16’s eggs in two baskets help when one basket breaks. Coins that move together break together.',
      analogy: {
        who: 'tick',
        text: 'Think of it as two boats tied to one rope. When one boat is pulled, the other is pulled too. Where it stops matching: a rope pulls both equally, while coins follow each other only roughly.',
      },
    },
    {
      title: 'Storms pull coins together',
      art: 'sameWeek',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On a calm day, coins often move for their own reasons. In a sell-off (many people selling at once, whatever they hold), coins that moved apart often move closer. Reports on past crypto falls found prices moving closer together. Often is not always, and the size of the effect changes with the period, so we give no figure.',
    },
    {
      title: 'A stablecoin cushion',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A share in a [[stablecoin]] such as USDC lowers the swing of the whole mix, because it aims to stay at $1, its peg. It has its own risks (Lesson 6): USDC fell to about 87 cents for a weekend in March 2023. In our app the cushion also pays no interest. A bigger share means a smaller fall and a smaller gain. There is no right size.',
    },
    {
      title: 'Which holding really spreads it?',
      quiz: {
        question:
          'A storm hits the whole market. Zoe holds $1,000. Which mix gives her the most cushion?',
        options: [
          'Five different coins, $200 each',
          'Ten different coins, $100 each',
          'Five coins, each bought in a different week',
          'Half in five coins, half in a stablecoin',
        ],
        correct: 3,
        explain:
          'A storm tends to pull many coins down together, so more coins alone do not remove the fall: the first three mixes can all drop at once. A share in a stablecoin is built to hold its price, so it should not take part in the fall, as long as it holds its peg (Lesson 6). A cushion is not a guarantee: it cuts the loss, it does not stop it.',
      },
    },
    {
      title: 'Match: kind of holding, how it behaves',
      quiz: {
        format: 'match',
        question: 'Match each kind of holding with how it behaves.',
        pairs: [
          { term: 'A smaller coin', meaning: 'Often swings harder, up and down' },
          { term: 'A stablecoin', meaning: 'Aims to hold about $1, and has its own risks' },
          { term: 'A large coin', meaning: 'Swings, and usually falls in a market fall' },
        ],
        options: [],
        correct: 0,
        explain:
          'Smaller coins often swing more than larger ones (Lesson 1), and a large coin still usually falls in a market fall (Lesson 4). A stablecoin aims to stay at one dollar, and Lesson 6 showed it can slip off its peg.',
      },
    },
    {
      title: 'Math: a bad day for the mix',
      art: 'mixBars',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Zoe’s $1,000 is 50% a large coin, 30% a smaller coin, 20% a stablecoin. On a bad day they fall 10%, 20% and 0%. Fees left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Large coin part', sum: '0.50 × 0.10 = 0.05' },
          { label: 'Smaller coin part', sum: '0.30 × 0.20 = 0.06' },
          { label: 'Stablecoin part', sum: '0.20 × 0 = 0' },
          { label: 'Add the parts', sum: '0.05 + 0.06 + 0 = 0.11' },
          { label: 'Loss in dollars', sum: '1,000 × 0.11 = 110' },
        ],
        answer:
          'The mix lost **11%**, which is **$110**. Each coin counts by its share, so the plain average of the three moves (10%) is not the answer.',
      },
    },
    {
      title: 'What did the portfolio lose?',
      quiz: {
        question:
          'Same mix, a different bad day. The large coin (50%) falls 10%, the smaller coin (30%) falls 30%, the stablecoin (20%) stays flat. What did the $1,000 lose?',
        options: [
          '13.3%, the plain average of 10%, 30% and 0%',
          '14%, which is $140',
          '30%, because the worst coin fell 30%',
          '40%, the sum of 10% and 30%',
        ],
        correct: 1,
        explain:
          'Each move counts by its share: 0.50 × 0.10 = 0.05 and 0.30 × 0.30 = 0.09, so 0.05 + 0.09 + 0 = 0.14, or $140. The plain average ignores that the coins are held in different amounts. The worst coin is only 30% of the money, and the sum of the moves ignores the shares too.',
      },
    },
    {
      title: 'Moving together is one bet',
      art: 'threeTrades',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 23 added up the risk of open trades. Say Zoe has three, each risking $20 (Lesson 17). If the coins move apart, one stop may be hit: $20 lost. If they fall together, all three can be hit in a day: $60, or a little more (Lesson 21). Lesson 23’s sum already counts all three. What this adds: coins that move together are one bet, not three small ones. Keep that $60 inside your ceiling.',
    },
    {
      title: 'Pick the two that lower risk',
      quiz: {
        format: 'pick',
        question: 'Which two choices cut what a market-wide fall can cost you? Pick two.',
        tiles: [
          {
            label: 'Add a second coin that has risen with the first for weeks',
            icon: 'link',
            right: false,
          },
          { label: 'Keep part of the money in a stablecoin', icon: 'safe', right: true },
          {
            label: 'Keep each trade’s risk small',
            icon: 'calm',
            right: true,
          },
          {
            label: 'Buy more of the coin that fell, so the average price drops',
            icon: 'repeat',
            right: false,
          },
          {
            label: 'Put a bigger share in the smallest coin, since it swings most',
            icon: 'lightning',
            right: false,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'A stablecoin share holds back part of the money from the fall, and small risks keep one storm from taking more than you planned. A second coin that moves with the first adds a second bet on the same storm, buying more of what fell adds to the loss if the fall continues, and a bigger share in the smallest coin makes the swings bigger.',
      },
    },
    {
      title: 'The mix drifts',
      art: 'driftPie',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Say the smaller coin doubles: $300 becomes $600. Zoe now holds $500, $600 and $200: $1,300. The smaller coin is about 46% of the money, not 30%, so one storm can hurt more. [[Rebalancing|rebalancing]] means selling some of what grew to bring the shares back. To bring it back to 30% of the $1,300, she sells $210 and keeps the cash. Our spot fee of 0.1% costs $0.21 on that sale. Selling a part is called trimming.',
    },
    {
      title: 'Trim or hold?',
      quiz: {
        question: 'The smaller coin has doubled and is now about 46% of Zoe’s money. What is true?',
        options: [
          'Trimming costs a small fee on each trade, and holding leaves a bigger share at risk, so each is a choice',
          'Trimming removes all her risk',
          'She should hold, because the coin is winning',
          'She should trim, because the app asks her to',
        ],
        correct: 0,
        explain:
          'Trading on spot costs the 0.1% fee, which is small but real, and a larger share in one coin means a bigger hit from its storm. Neither choice is a rule: the plan Zoe wrote decides, such as “I check the shares every month and trim past 40%”. Our app never closes a spot holding because a share grew.',
      },
    },
    {
      title: 'Brakes for a bad week',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A stop-loss limits one trade. A bad week needs its own limits: a loss for the day and for the week, written before you start. For example, 2% a day and 4% a week: an example, not advice. At the limit, stop and review. Our app will not stop you: the brake is your rule. Lesson 15 showed that a loss and the gain to repair it differ in size.',
    },
  ],
  // Your call, after the last card: the urge to double up
  moment: {
    context:
      'Lena, made up, lost 6% of her account this week on trades in coins that moved together. She feels the quickest way back is to double her size tomorrow.',
    question: 'What does she do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Double her size, so one good day repairs the week',
      'Switch to a wilder coin, so the gain comes faster',
      'Stop trading, review the trades, and keep her size',
      'Remove her stops so the trades have room',
    ],
    correct: 2,
    explain:
      'A bigger size makes the next loss bigger too, and a wilder coin or no stops does the same. A loss and the gain to repair it are not the same size (Lesson 15): after a 20% loss you need 25%. Hurry is when mistakes grow. Stopping to review is a plan, not a defeat. The risk per trade she set with Lesson 17 does not change because she is behind.',
  },
  checks: [],
  notePrompt:
    'Think of the coins you hold or plan to trade. Which of them would fall together in a storm, and what limit for a bad day and a bad week will you write down?',
  canDo: [],
  recap: {
    title: 'Many bets, one storm',
    points: [
      { text: 'Coins often fall together, most in a storm.' },
      { text: 'A stablecoin share cushions, with its own risks.' },
      { text: 'Coins that move together are one bet, not several.' },
      { text: 'A bad week gets a brake, never a bigger bet.' },
    ],
    highlight: {
      text: 'You can now tell how much spreading really protects, and write limits for a bad day and a bad week. Next up: the chapter check.',
    },
  },
  access: FREE,
};

// ─── Lesson 26 — Four speeds of trading (chapter 8, 2026-12-19) ──────────────
// Fact-checked text note 95 (outline notes 61 with the changes of note 62). Owns the four speeds by hold
// time, the time-frame, what each costs and what grows with time. Sums are Lessons 13 and 19's (callbacks
// only, no math card). The one real chart is Bitcoin spot daily, Bybit v5 kline fetched 2026-12-19 (UTC
// days): the swing bought at the 22 Sep 2025 close 112,650.9 and sold at the 4 Oct 2025 close 122,397.8
// (12 days, +8.65%), with the 25 Sep close at 108,986.7, 3.81% under the day before. Fees are the engine's
// (`FEE_RATES`: spot 0.1%, perpetual maker 0.02% and taker 0.055%). No practice offer: the chapter has none.

const SWING_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-10-06',
  bars: 16,
  markers: [],
  label:
    'Bitcoin spot daily candles from 21 September to 6 October 2025: a dip to 25 September, then a rise to 4 October.',
  fallback: 'fourWindows',
};

const POSITION_VIEW: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-10-06',
  bars: 180,
  markers: [],
  label:
    'Bitcoin spot daily candles, about six months to 6 October 2025: the long view a position trader works from, one candle a day.',
  fallback: 'fourWindows',
};

const SWING_VIEW: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-10-06',
  bars: 45,
  markers: [],
  label:
    'Bitcoin spot daily candles, about six weeks to 6 October 2025, one candle a day: the scale a swing trader works on, a few days at a time.',
  fallback: 'fourWindows',
};

const lessonTradingSpeeds: Lesson = {
  id: 'lesson-trading-speeds',
  number: 26,
  title: 'Four speeds of trading',
  stage: 'Trading styles and planning',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekSpeeds',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What the four speeds are',
        'How long each one holds',
        'What each speed costs',
        'Which risk grows with time',
      ],
    },
    {
      title: 'One chart, four ways to trade it',
      art: 'fourWindows',
      presenter: { who: 'tock', mood: 'curious', pose: 'point' },
      text: 'Four traders look at the same coin. One holds for months, one for days, one for hours, one for minutes. They do not disagree about the coin. They choose a different [[time-frame|time-frame]]: the clock a trader works by. Each clock gives a style its own name, its own habits and its own costs. These are the four speeds, or styles. This lesson walks through all four, from slowest to fastest.',
    },
    {
      title: 'Position trading: weeks to months',
      chart: POSITION_VIEW,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A [[position trader|position-trading]] holds for weeks or months and looks at the daily or weekly chart, not the minute chart. In Lesson 4 you met investing: buying and holding for months or years. A position trader holds nearly as long, but plans each trade with a target and an exit. Few trades means few fees.',
    },
    {
      title: 'Swing trading: days to weeks',
      chart: SWING_VIEW,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[swing trader|swing-trading]] holds for days up to a few weeks. The aim is one move of a swing: the price climbs for a few days, then slips back. A swing trade crosses many nights, so the price can change while you sleep. That is a cost of the speed, and a later card comes back to it.',
    },
    {
      title: 'Trace a swing',
      quiz: {
        format: 'draw',
        chart: SWING_2025,
        draw: {
          buy: { date: '2025-09-22', price: 112_650.9, label: 'Buy' },
          sell: { date: '2025-10-04', price: 122_397.8, label: 'Sell' },
          hint: 'Start at the candle for 22 September 2025 and end at the candle for 4 October 2025. The price is the day’s close.',
        },
        question:
          'Here is a real stretch of Bitcoin, about 12 days. A swing trader bought at the close (the price at the end of the day) on the first marked day and sold at the close on the last. Draw one line from the buy to the sell, following the price.',
        options: [],
        correct: 0,
        explain:
          'A swing is a path of days: the buy, the days between, and the sell. The price may dip and recover on the way, and holding through the dip is part of the style. A swing found afterwards looks easy; at the time nobody knew how it would end.',
      },
    },
    {
      title: 'Day trading: in and out the same day',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A [[day trader|day-trading]] opens and closes trades within one day and holds nothing overnight. The name comes from stock markets, which close each evening. Crypto has no closing bell, so a crypto day trader picks their own end: “I am flat by 23:00,” which means nothing is left open. One day trader may trade a few times a day, another twenty. Two of them can still hold for very different times.',
    },
    {
      title: 'Scalping: many tiny trades',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: '[[Scalping|scalping]] is the fastest style: many trades, each held from seconds to minutes, each hoping for a very small move. The price must first travel far enough to pay the fees. That distance is the [[break-even|break-even]] move. On spot, with 0.1% charged on the buy and 0.1% on the sell, it is about 0.2%. As Lesson 19 showed, costs come on every trade, so a scalper meets them most often.',
    },
    {
      title: 'How far must the price move?',
      quiz: {
        question:
          'You buy on Spot and sell soon after. Each trade has a 0.1% fee. Roughly how far must the price rise just so that you get back what you paid? (Ignore the spread.)',
        options: ['0.1%', 'About 0.2%', 'Any rise at all is profit', '1%'],
        correct: 1,
        explain:
          'The 0.1% comes off on the buy and again on the sell, so about 0.2% in all (the round trip of Lesson 13). The spread you met in Lesson 12 sits on top of that. “Any rise is profit” skips the fees: a rise smaller than the fees is still a loss.',
      },
    },
    {
      title: 'Perpetuals: cheaper, not free',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A perpetual is a contract that tracks a coin’s price and has no end date. In our practice account its fees are lower: 0.02% for a maker (a limit order that waits) and 0.055% for a taker (a market order). Two market orders, in and out, cost about 0.11% together, against about 0.2% on Spot. Lower is not free: the fee is a share of the whole position, not of your margin.',
      math: {
        who: 'tick',
        steps: [
          { label: 'One order on $1,000', sum: '1,000 × 0.00055 = 0.55' },
          { label: 'In and out, two orders', sum: '0.55 × 2 = 1.10' },
        ],
        answer:
          'About **$1.10** for the round trip on a $1,000 position, against about $2 on Spot.',
      },
    },
    {
      title: 'Think of it as fares',
      art: 'fares',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'A fee comes with every trade, big or small.',
      analogy: {
        who: 'tock',
        text: 'Think of it as bus fares. Every ride costs a ticket, whether you go ten stops or one. Someone who rides forty times a day pays forty tickets, and someone who rides twice a week pays two. Where it stops matching: a bus ticket has one fixed price. A trade’s fee is a share of the amount.',
      },
    },
    {
      title: 'Match: speed and hold time',
      quiz: {
        format: 'match',
        question: 'Match each style to how long it usually holds.',
        pairs: [
          { term: 'Position trading', meaning: 'Weeks to months' },
          { term: 'Swing trading', meaning: 'Days to weeks' },
          { term: 'Day trading', meaning: 'Within one day' },
          { term: 'Scalping', meaning: 'Seconds to minutes' },
        ],
        options: [],
        correct: 0,
        explain:
          'The four styles are the same craft at four speeds. The speed is set by how long you hold, not by the coin or the amount.',
      },
    },
    {
      title: 'Shortest to longest',
      quiz: {
        format: 'order',
        question: 'Drag the four styles into order, from the shortest hold to the longest.',
        steps: ['Scalping', 'Day trading', 'Swing trading', 'Position trading'],
        options: [],
        correct: 0,
        explain:
          'Minutes, then hours within a day, then days to weeks, then weeks to months. A longer hold means fewer trades.',
      },
    },
    {
      title: 'News while you are away',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The longer you hold, the more hours you spend asleep or at work. News can land in those hours, such as a report, a rule change or a hack, and the price can jump before you look. That is the cost of a slow style. A scalper is out within minutes. A stop-loss (Lesson 21) is a waiting sell that acts while you are away, though in a fast jump it can fill below its price.',
    },
    {
      title: 'Holding a perpetual for days',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A perpetual has no end date, so something keeps its price close to the coin’s price: at set times, one side of the market pays the other a small amount. It is called funding. The rate changes and can favour either side, so you may pay or receive. Our practice account books it, with Bybit’s real rate, on a perpetual position held open at a funding time. A trade closed before then never meets it.',
    },
    {
      title: 'Which risk fits the long hold?',
      quiz: {
        question:
          'A trader holds a spot coin for three weeks. Which risk grows most because of how long they hold?',
        options: [
          'The exchange closes for the weekend',
          'The spread vanishes after a day',
          'A new trading fee for every day they hold it',
          'News lands while they are not watching',
        ],
        correct: 3,
        explain:
          'The longer the hold, the more time for news to arrive while you are not looking. Crypto does not close for the weekend, and a spot fee comes only when a trade fills, so holding longer adds none. (A perpetual differs: funding, on the card before.) The spread is a cost of each trade, whatever the speed.',
      },
    },
    {
      title: 'Styles are not boxes',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Nobody has to be one style forever. The same person can hold a long position for months and make a quick trade on a quiet afternoon. What matters is that each trade has a plan that fits its speed: how long you expect to hold, what it costs and what you do if news lands. Decide before you click, not while the price is moving.',
    },
  ],
  // Your call, after the last card: the busy trader who must earn more
  moment: {
    context:
      'Zoe makes forty small trades a day. Lena makes two trades a month. Zoe says: “I trade the most, so I must earn the most.” (Made-up traders, no real results.)',
    question: 'What is the honest answer?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Zoe earns more, because every trade is another chance',
      'Lena earns more, because slow always beats fast',
      'Not by itself: every trade pays fees, and no speed promises a result',
    ],
    correct: 2,
    explain:
      'More trades means more fees to cover before any profit, as Lessons 13 and 19 showed. It does not mean more profit. A slow style has fewer fees but more time with news you cannot watch. Neither speed promises a result. The one that fits is the one you can follow with a plan.',
  },
  checks: [],
  notePrompt:
    'Think of a trade you might make. How long would you hold it, and what would the fees and the news risk be at that speed?',
  canDo: [],
  recap: {
    title: 'Four speeds of trading',
    points: [
      { text: 'There are four speeds, set by how long you hold.' },
      { text: 'Faster means more trades and more fees.' },
      { text: 'Slower means more time with news you cannot watch.' },
      { text: 'A style is a choice, not a label.' },
    ],
    highlight: {
      text: 'You can now tell the four speeds apart, and name what each one costs and risks. Next up: Lesson 27.',
    },
  },
  access: FREE,
};

// ─── Lesson 27 — Which speed fits your life? (chapter 8, 2026-12-19) ─────────
// Fact-checked text note 96 (outline notes 61 with the changes of note 62). Lena (a nurse, calm) and Zoe
// (designs apps, active) are Lesson 4's; all figures are made up. Owns fit by hours, nerves, money and
// tools, and the one sum: a 2% gain on $500 and on $5,000. No practice offer (note 62): card 13 sends the
// learner to Lesson 13's buy in text only. The spot fee is the engine's 0.1% (`FEE_RATES`).

const lessonStyleFit: Lesson = {
  id: 'lesson-style-fit',
  number: 27,
  title: 'Which speed fits your life?',
  stage: 'Trading styles and planning',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekFit',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How many hours each speed needs',
        'How you handle watching a position',
        'How a percent turns into dollars',
        'How to test a speed on paper',
      ],
    },
    {
      title: 'Two weeks on one page',
      art: 'weekGrids',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Lena and Zoe each lay their own blank week on one page. Lena marks her shifts, sleep and family time. Zoe marks her work and her evenings out. What is left is different. Lena finds a few small gaps, Zoe long blocks on most mornings. Before anyone picks a trading speed, the week has already decided what is possible.',
    },
    {
      title: 'Hours you can really give',
      art: 'weekGrids',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Count the hours you can give without strain, not the hours you hope for. A focus block is time at the screen with nobody interrupting you. A check-in is a short look, then back to your day. Scalping and day trading are the fast speeds; swing and position are the slow ones (Lesson 26). Fast speeds ask for focus blocks. Slow speeds fit check-ins, but the trade stays open overnight, so news can land while you are away.',
    },
    {
      title: 'Which speed fits short looks?',
      quiz: {
        question:
          'After a long shift, Lena has about twenty minutes a day, in short looks of a few minutes between other tasks. Which style fits her hours best?',
        options: [
          'Scalping, with many quick trades through the evening',
          'Day trading, watching the screen for hours',
          'A swing or position style, with a plan made in advance and a short look each evening',
          'Any speed, because she can watch on her phone',
        ],
        correct: 2,
        explain:
          'Her free time is a set of short check-ins, not a focus block. Scalping and day trading ask for long, steady time at the screen, and watching on a phone does not make a focus block. A slower speed leans on a plan made earlier, a short look, then waiting. It still holds through the night, so she needs a plan for news while she is away. This is a fit of hours, not a promise of results.',
      },
    },
    {
      title: 'Think of it as a pot on the stove',
      art: 'pot',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'How big a swing you can sit through, and still follow your plan, is your [[risk tolerance|risk-tolerance]]. It differs from person to person, and each speed asks for some.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a pot on the stove. A simmer needs a glance now and then. A fast boil needs you at the pot, stirring. Where it stops matching: you can turn a stove down, but not the market, and a pot never costs money.',
      },
    },
    {
      title: 'The price moves 2% in an hour',
      quiz: {
        question:
          'A coin you hold falls 2% in one hour, and your plan has not changed. Which reaction does a faster speed need, again and again?',
        options: [
          'Look at the plan, check the stop is where you set it, and change nothing unless the plan says so',
          'Sell at once so the worry stops',
          'Double the size to win it back',
          'Stop looking at the screen for a week',
        ],
        correct: 0,
        explain:
          'A fast speed means watching moves like this live, hour after hour. What it asks for is a calm, plan-led reaction, and that is a skill you can practise, not a personality label. Selling in a hurry or doubling down is acting on the feeling, not on the plan. This says nothing about whether a faster speed pays: it only says what it needs.',
      },
    },
    {
      title: 'Math: the same goal on two account sizes',
      art: 'twoAccounts',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Lena has $500, Zoe has $5,000, both made up. Your [[account size|account-size]] is the money you have to trade with. Each pictures a 2% gain on it. Percent first, dollars second.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Gain on $500', sum: '500 × 2 ÷ 100 = 10' },
          { label: 'Gain on $5,000', sum: '5,000 × 2 ÷ 100 = 100' },
          { label: 'How many times more', sum: '100 ÷ 10 = 10' },
        ],
        answer:
          'The same 2% is **$10** on $500 and **$100** on $5,000: the same percent, ten times the dollars. Fees are a percent too, so in dollars they grow the same way.',
      },
    },
    {
      title: 'A small account and big hopes',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A small account makes a big hope loud. On $500 a 2% gain is $10, and some people make the trade bigger than their rule allows. Lesson 17’s rule stands at any size: decide the [[risk per trade|risk-per-trade]] first, then size from the stop. Fees follow the same rule. Our spot fee is 0.1% on each buy or sell: $0.50 on a $500 trade, $5 on a $5,000 one. The dollars change, the percent does not.',
    },
    {
      title: 'The goal does not set your risk',
      quiz: {
        question:
          'A person has $300 and wants to earn $300 a month. What does the goal change about how much they risk on one trade?',
        options: [
          'Raise the risk until the goal looks reachable',
          'Nothing: the risk per trade still follows the rule, and a smaller goal fits',
          'Move to a faster speed to fit more trades in',
          'Drop the stop-loss so a trade can run to the goal',
        ],
        correct: 1,
        explain:
          '$300 a month on a $300 account is the whole account every month: 300 ÷ 300 = 1. A goal is a wish about the result, and risk is a limit on the loss. The size rule from Lesson 17 does not read the goal. More trades also mean more fees, and a missing stop leaves no limit at all.',
      },
    },
    {
      title: 'What each speed needs on your desk',
      art: 'desk',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Each speed asks for tools. Faster speeds want a steady connection, a chart you can read at a glance, and time with no interruptions. Slower speeds can live on a phone and an alarm you set yourself for your own check-in. Our app works on a phone too. Tools are the limit easiest to fix: a better screen is a purchase, not a change of life.',
    },
    {
      title: 'Match: person and fitting speed',
      quiz: {
        format: 'match',
        question: 'Match each person to the speed that fits their hours and nerves best.',
        pairs: [
          {
            term: 'Twenty minutes each evening, happy to hold for a few days',
            meaning: 'Swing trading',
          },
          {
            term: 'A free morning every day, wants no trade open by night',
            meaning: 'Day trading',
          },
          { term: 'Two quick looks a day, happy to wait for months', meaning: 'Position trading' },
        ],
        options: [],
        correct: 0,
        explain:
          'Each pair lines up hours, nerves and the time held. A short evening check fits a hold of days. A free morning and a wish to be flat by night fit trades opened and closed in one day. Two glances a day fit a hold of months. These are fits, not boxes: one person can mix, and a fit can change.',
      },
    },
    {
      title: 'What you will keep doing',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A style you dislike is a style you drop. Ask what you would still study next month on an ordinary dull day: charts all evening, one short weekly review, or a slow read about a coin? Enjoying the work is not a luxury. A speed you quit after a week teaches you little, however well it fits on paper.',
    },
    {
      title: 'Test a speed on paper first',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Before you commit your time, try a speed with practice money. Lesson 13 had you place a small practice buy. The same buy works here: keep it as long as your speed would, then sell it. The Journal tab keeps a line for each fill (Lesson 28 shows it). Add one of your own: what you did, what you felt, what the clock cost you. A calm practice week does not promise a calm real one.',
    },
    {
      title: 'Which limit is hard to move?',
      quiz: {
        question:
          'Lena wants a faster speed. Which of her limits can she not change this week by buying, learning or choosing?',
        options: [
          'The size of her screen',
          'What she knows about charts',
          'How much money she has to trade with',
          'The number of free hours in her week',
        ],
        correct: 3,
        explain:
          'A week has 168 hours, and shifts, sleep and family fill most of Lena’s. A new screen is a purchase, knowledge grows with study, and money can be added. Free hours cannot be bought, so they set the speed first.',
      },
    },
    {
      title: 'Your life changes, so can your style',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A new job, a baby, an exam month: free hours move, and the speed that fit last spring may not fit now. Look at the choice again when something big changes, and now and then when nothing has. Moving to a slower speed is not a failure. It is the fit moving. Lena and Zoe may even swap places one day.',
    },
    {
      title: 'Four questions to ask yourself',
      art: 'fourQuestions',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Four questions give you a profile. Hours: how many can I give, in blocks or check-ins? Nerves: how do I feel when a 2% move goes against me? Money: how big is my account, and what loss can I accept per trade? Tools: what is in front of me? Four honest answers point to a speed. They do not promise a result.',
    },
  ],
  // Your call, after the last card: the video that quit a job
  moment: {
    context:
      'A made-up video says: “I quit my job and now I scalp full time.” It shows a calm trader and a large account. (No real channel, no real person.)',
    question: 'What do you take from it?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Copy the speed in the video',
      'Judge a speed by your own hours, nerves and money, and promise yourself no result',
      'Trust it, because the video shows real money',
    ],
    correct: 1,
    explain:
      'A video shows one person’s week, not yours. It may show the best days, and it cannot show the hours, nerves and money you have. Your four answers pick the speed. No speed comes with a promise of income, and fast trading costs fees on every trade.',
  },
  checks: [],
  notePrompt:
    'Which speed fits my week? Write your free hours, how you feel about a 2% drop, and the speed you would test on paper first.',
  canDo: [],
  recap: {
    title: 'Which speed fits your life?',
    points: [
      { text: 'Your hours, nerves and money pick the speed.' },
      { text: 'Think percent first, dollars second.' },
      { text: 'A goal never sets how much you risk.' },
      { text: 'Try a speed on paper, then choose.' },
    ],
    highlight: {
      text: 'You can now check a speed against your own week. Next up: Lesson 28.',
    },
  },
  access: FREE,
};

// ─── Lesson 28 — Plan the trade, then trade the plan (chapter 8, 2026-12-19) ─
// Fact-checked text note 97 (outline notes 61 with the changes of note 62). Owns the routine around the plan:
// the checklist, the review after the close, patterns and small samples. The plan's parts are Lesson 22's,
// size is Lesson 17's, the market-first look is Lesson 18's: callbacks only, no sum card. LINK at the made-up
// 15.00 (Zoe is the learner of Lessons 21 to 23). No practice offer: card 14 says "write your own plan, as Lesson 22 showed"
// in text only (that lesson has no practice offer). The Journal tab picture is drawn, not a screenshot.

const lessonTradePlan: Lesson = {
  id: 'lesson-trade-plan',
  number: 28,
  title: 'Plan the trade, then trade the plan',
  stage: 'Trading styles and planning',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekTradePlan',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What goes into a trade plan',
        'What you ask before the click',
        'How to review a trade you took',
        'Why a few trades prove little',
      ],
    },
    {
      title: 'Two trades, one result',
      art: 'twoReceipts',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Mia and Leo each buy LINK at a made-up price of 15.00, and each lose about $10. Mia wrote an entry, a stop, a target and a size before she clicked, and her stop was hit at the price she had written. Leo bought on a feeling, had no stop, and sold in a hurry. The two trade records look alike. Only Mia can say what went as planned and what to change next time.',
    },
    {
      title: 'The plan and the checklist',
      art: 'tradePlanCard',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[trade plan|trade-plan]] is a short note, written before you click: the entry, the stop, the target and the size. A [[pre-trade checklist|pre-trade-checklist]] is five yes-or-no questions you answer first. Did I look at the bigger picture (Lesson 18)? Is my entry set? Is my stop set? Is my size from the loss I accept? Is my target set? One “no” means wait.',
    },
    {
      title: 'Match: plan part and its question',
      quiz: {
        format: 'match',
        question: 'Each part of a plan answers one question. Match them.',
        pairs: [
          { term: 'Entry', meaning: 'Where do I buy?' },
          { term: 'Stop', meaning: 'Which price proves me wrong?' },
          { term: 'Target', meaning: 'Where do I take a profit?' },
          { term: 'Size', meaning: 'How much do I put in?' },
        ],
        options: [],
        correct: 0,
        explain:
          'The entry is where you get in. The stop is the price where the idea has failed, so you leave. The target is where you take a gain. The size is the amount, and it comes from the loss you accept and the stop distance (Lesson 17).',
      },
    },
    {
      title: 'Think of it as a pre-flight check',
      art: 'checklist',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A checklist is short, and you read it in the same order every time, before the click.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a pilot’s pre-flight check. The pilot reads the same list before every takeoff, even on the thousandth flight, so a small thing is not missed. Where it stops matching: a check cannot change the weather. Your checklist cannot change the market. It only shows whether you have done your part.',
      },
    },
    {
      title: 'Which answer says “do not trade”?',
      quiz: {
        question:
          'Zoe’s checklist for a LINK buy: bigger picture looked at, yes. Entry 15.00, yes. Target 16.50, yes. Size from her loss, yes. Stop price: none yet. What does the list say?',
        options: [
          'Place a small order now and add a stop later',
          'Do not place it yet: the stop is missing',
          'Place it, because four of five answers are yes',
          'Place it, because the target is set',
        ],
        correct: 1,
        explain:
          'One “no” means wait, and here the “no” is the stop. A stop is where you decided the idea has failed, so without it you have not chosen where the loss ends. Four out of five is not a pass. “Small now, stop later” skips the list: the point is to answer it before the click, not after.',
      },
    },
    {
      title: 'The order of things',
      quiz: {
        format: 'order',
        question: 'Zoe prepares one trade. Drag the steps into the order she does them.',
        steps: [
          'Look at the bigger picture',
          'Write the entry and the stop',
          'Size it from the loss she accepts',
          'Set the target',
          'Place the order with its stop',
        ],
        options: [],
        correct: 0,
        explain:
          'Looking comes first, because the plan answers what you see. The entry comes first among the parts, because the stop is measured from it. The stop sets the size (Lesson 17): size is the loss you accept divided by the stop distance. The target is then weighed against the stop and the amount (Lesson 22). The order is last: nothing is placed until every part is set.',
      },
    },
    {
      title: 'The Journal tab holds your plan',
      art: 'journalTab',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Open the bottom panel under the chart and pick the Journal tab. It lists your lines, newest first. Click the pencil in the header (with an empty journal, the Add a note link), type your plan, press Enter. A line you wrote can be edited with the pencil that shows when you point at its row. Lines the app adds itself, when an order fills or a trade closes, cannot be edited. Write your plan here before the order.',
    },
    {
      title: 'After the close: review',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Right after a trade closes, take a minute. Open your note and compare it with what happened. Did you enter where you wrote? Was the stop where you wrote it? Was the size the one you planned? Then add one line to your [[trade journal|trade-journal]], the Journal tab or any notebook: what you did, not only how much you made or lost. A loss that followed the plan is a trade done right; a win that broke it is not.',
    },
    {
      title: 'The win that broke the plan',
      quiz: {
        question:
          'Zoe’s plan said to buy LINK only under 14.90. The price ran, she bought at 15.30 instead, and the trade closed with a gain. How does she score it?',
        options: [
          'A good trade, because it made money',
          'A bad trade, because only losses count',
          'A win, but it broke the plan',
          'Nothing to review, a win is a win',
        ],
        correct: 2,
        explain:
          'A result and a process are two things. The plan said under 14.90, and she bought above it, so the process broke even though the money came. Her stop and size were also worked out from 14.90, so they no longer fit. Score the plan first, and the result second.',
      },
    },
    {
      title: 'Find the pattern in your own records',
      art: 'journalPattern',
      presenter: { who: 'tock', mood: 'curious', pose: 'point' },
      text: 'Once a week, read your last journal lines in one go. Look for what repeats in what you did, not in what the coin did. Do you buy above the price you wrote? Do you skip the stop after a loss? Do you plan well on calm days and not on busy ones? A pattern is only a hint. A few lines can repeat by chance, so a hint needs more trades before you lean on it.',
    },
    {
      title: 'What can five trades tell you?',
      quiz: {
        format: 'pick',
        question:
          'Sam lost on five Mondays in a row and says “Monday trades lose, so I will skip Mondays.” Which three statements are true? Pick three.',
        tiles: [
          {
            label: 'Five trades are too few to show that Mondays really differ',
            icon: 'eye',
            right: true,
          },
          { label: 'Mondays are unlucky, so skip them for good', icon: 'moon', right: false },
          { label: 'Chance alone could produce five losses in a row', icon: 'repeat', right: true },
          { label: 'Five trades are plenty to be sure', icon: 'certificate', right: false },
          { label: 'The next five will go the same way', icon: 'road', right: false },
          { label: 'More trades could change the picture', icon: 'pie', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'Five trades can hint, not prove. Chance can give a run of losses, and a few more trades could change the picture, so the three honest tiles stay open. The others treat a hint as a fact, or guess the future. Ten trades is still few. Keep recording, and let the notes pile up before you change a habit.',
      },
    },
    {
      title: 'Keep it small, keep it going',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A routine you keep is worth more than a big system you drop in a week. Keep three small things. Before the click: a few lines of plan and five questions. After the close: one line of review. Once a week: one read of the pattern. That is a few minutes a trade, and it gives you records, not results. A routine helps you notice what you do. It does not promise a gain.',
    },
  ],
  // Your call, after the last card: the perfect setup
  moment: {
    context:
      'Zoe watches LINK at a made-up 15.00, right where she hoped it would be. It looks perfect, and writing the plan feels like a waste of time.',
    question: 'What does she do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Write the plan first, even a short one',
      'Skip the plan this once: the setup is exactly the one on my list',
      'Buy a small amount now and write the plan after',
    ],
    correct: 0,
    explain:
      'If the setup is as good as it looks, it will still be there after a minute of writing. If it has gone, she only missed a trade. A trade with no stop can cost money. Feeling sure is a reason to write the plan, not to skip it. Write your own plan the same way, as Lesson 22 showed.',
  },
  checks: [],
  notePrompt: 'What is the first line of my plan?',
  canDo: [],
  recap: {
    title: 'Plan the trade, then trade the plan',
    points: [
      { text: 'A plan has an entry, a stop, a target and a size.' },
      { text: 'Ask your questions before the click.' },
      { text: 'Judge a trade by the plan, not the result.' },
      { text: 'A few trades prove little, so keep recording.' },
    ],
    highlight: {
      text: 'You can now write a plan, check it before the click and review it after. Next up: the chapter checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 29 — What a chart can and cannot tell you (chapter 9, 2026-12-21) ─
// Fact-checked text note 132 (outline notes 122, section 3). Owns technical analysis, priced in and trend as
// ideas: a chart describes what price did, and traders use it to weigh what may come next, never to be sure.
// The two real charts are Solana spot daily candles (Bybit v5 kline, SOLUSDT, UTC days, fetched and checked
// 2026-12-21): the close of 18 Aug 2026 was 77.05 and of 27 Sep 121.99 (41 bars, 40 days, +44.94, 0.5833,
// 58.3%); the high of 27 Sep, 124.96, is the highest of the stretch (the highest close is 25 Sep, 122.14, so
// card 11 says "highest price"); the close of 20 Nov was 68.87 (95 bars from 18 Aug; −53.12, −0.4354, −43.5%).
// No cause is given for the fall. SunCoin on card 7 is made up and says so. No practice offer: no trade
// action is taught.

const SOL_CLIMB_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-09-27',
  bars: 41,
  markers: [
    { date: '2026-08-18', text: '$77.05', position: 'below' },
    { date: '2026-09-27', text: '$121.99', position: 'above' },
  ],
  label:
    'Solana spot daily candles from 18 August to 27 September 2026: a climb from 77.05 to 121.99.',
  fallback: 'swings',
};

const SOL_TURN_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-11-20',
  bars: 95,
  markers: [
    { date: '2026-09-27', text: '$121.99', position: 'above' },
    { date: '2026-11-20', text: '$68.87', position: 'below' },
  ],
  label:
    'Solana spot daily candles from 18 August to 20 November 2026: the climb to 27 September, then a fall to 68.87.',
  fallback: 'swings',
};

const lessonChartIdeas: Lesson = {
  id: 'lesson-chart-ideas',
  number: 29,
  title: 'What a chart can and cannot tell you',
  stage: 'Reading the chart',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'A record, not a crystal ball',
      art: 'chartRecord',
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Zoe opens a chart of real daily candles. No labels, no news, only shapes. She asks a plain question: what can a record of the past tell me? Some people say everything. Others say nothing. The honest answer sits between the two, in three ideas and one limit. A chart is a record, not a crystal ball.',
    },
    {
      title: 'What you will learn',
      art: 'peekChartIdeas',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What chart reading is, and what it is not',
        'Why known news is already in the price',
        'Why trends tend to carry on, and then end',
        'Why people feel alike, and what a chart cannot show',
      ],
    },
    {
      title: 'Reading what price did',
      art: 'checkCoin',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Studying a chart to see what price has done, and which way it has been heading, is [[technical analysis|technical-analysis]]. Traders use it to weigh what may come next, but a chart cannot promise it (a tendency is what often happens, with no promise). From Lesson 4: traders mostly study charts (many also read the news), while investors study what a coin is for. A chart holds past prices, in order, and nothing else.',
    },
    {
      title: 'Think of it as footprints',
      art: 'footprints',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A chart shows where price has been, and which way it has been heading.',
      analogy: {
        who: 'tock',
        text: 'Think of it as footprints in sand. They show where someone walked and which way they were heading, but not where they will stop. Where it stops matching: footprints do not change when you look at them. A price can, when many people read the same chart and act on it.',
      },
    },
    {
      title: 'What does it study?',
      quiz: {
        question: 'Zoe says she is doing technical analysis. What is she studying?',
        options: [
          'The coin’s team and its plans',
          'The past prices on a chart',
          'A forecast of tomorrow’s price',
          'Reports a project publishes',
        ],
        correct: 1,
        explain:
          'Technical analysis reads what price has done: a record of past prices. The team and its reports belong to the other way of studying a coin, from Lesson 4. A forecast is a guess about the future. It is not on the chart.',
      },
    },
    {
      title: 'Idea 1: known news is in the price',
      art: 'knownNews',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Idea 1. People act on what they already know. Say a coin’s big software upgrade has a date, and everyone has known it for weeks. Buyers who liked the news bought early, so the date is mostly [[priced in|priced-in]] before it arrives. A surprise is different: nobody planned for it, so it can move the price at once. Priced in is a tendency, not a rule.',
    },
    {
      title: 'Math: expected, then a surprise',
      art: 'knownNews',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Made-up numbers. SunCoin is at 80.00. An upgrade day was announced weeks ago, and on the day it ends at 80.40. A week later a surprise delay is announced and the price, still 80.40, falls 10%. A surprise can also be a rise or a smaller move.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Move on the day', sum: '80.40 − 80.00 = 0.40' },
          { label: 'As a share', sum: '0.40 ÷ 80.00 = 0.005' },
          { label: 'As a percent', sum: '0.005 × 100 = 0.5' },
          { label: 'A 10% surprise fall', sum: '80.40 × 0.10 = 8.04' },
          { label: 'New price', sum: '80.40 − 8.04 = 72.36' },
        ],
        answer:
          'The expected day moved the price **0.5%**. The surprise moved it **10%**. Real sizes vary.',
      },
    },
    {
      title: 'What does a quiet day say?',
      quiz: {
        question:
          'A coin’s upgrade was announced a month ago. On upgrade day the price barely moves. What is the likeliest reading?',
        options: [
          'The news was fake, so nobody cared',
          'The price will surely fall tomorrow',
          'Many people expected it, so it was mostly in the price already',
        ],
        correct: 2,
        explain:
          'A date known for weeks gives people time to act, so the move can come before the day. A quiet day is not proof that the news was fake, and it says nothing sure about tomorrow. It is the likeliest reading, not a certainty.',
      },
    },
    {
      title: 'Idea 2: trends tend to carry on',
      chart: SOL_CLIMB_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Idea 2. From Lesson 1, a price climbs, slides or drifts sideways. A [[trend|trend]] is a direction a price has held over a stretch. Here Solana (SOL) climbed for weeks. Many traders lean on a tendency: a direction that has held tends to carry on for a while. Studies disagree on whether that pays. It is a tendency, never a law.',
    },
    {
      title: 'Math: how far did it climb',
      chart: SOL_CLIMB_2026,
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'SOL’s close was 77.05 on 18 August 2026 and 121.99 on 27 September.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Rise', sum: '121.99 − 77.05 = 44.94' },
          { label: 'Divide by the start', sum: '44.94 ÷ 77.05 ≈ 0.5833' },
          { label: 'As a percent', sum: '0.5833 × 100 ≈ 58.3' },
        ],
        answer: 'SOL’s close rose about **58%** over those 40 days.',
      },
    },
    {
      title: 'Trends end too',
      chart: SOL_TURN_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Same coin, later. On 27 September 2026 SOL closed at 121.99, the top of the climb. By 20 November it closed at 68.87. A trend carries on until it does not. Looking back, the turn is easy to point at. That is [[hindsight]], from Lesson 15. On the day, nobody could say when it would turn.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Fall', sum: '121.99 − 68.87 = 53.12' },
          { label: 'Divide by the start', sum: '53.12 ÷ 121.99 ≈ 0.4354' },
          { label: 'As a percent', sum: '0.4354 × 100 ≈ 43.5' },
        ],
        answer: 'From the 27 September close to 20 November, SOL’s close fell about **43.5%**.',
      },
    },
    {
      title: 'Which sentence is honest?',
      quiz: {
        question: 'SOL climbed for almost six weeks. Which sentence is honest?',
        options: [
          'A trend tends to carry on for a while, and any trend can end',
          'A trend that has lasted a month must carry on',
          'A trend always turns after six weeks',
          'A climb this long is due to fall',
        ],
        correct: 0,
        explain:
          'A tendency is what often happens, with no promise. A trend can last a while and still end without warning, as SOL’s did. “Must” and “always” turn a tendency into a law, and “due to fall” is the gambler’s belief. No chart supports a law.',
      },
    },
    {
      title: 'Idea 3: people react alike',
      art: 'crowdSame',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Idea 3. People feel alike. From Lesson 18: [[fear and greed|fear-and-greed]] can move a crowd the same way at the same time. Similar feelings can leave similar shapes on a chart, such as a hard fall, a pause, then a bounce. A shape is a reason to look, never a reason to trade: the same shape can end either way.',
    },
    {
      title: 'Match: idea to meaning',
      quiz: {
        format: 'match',
        question: 'Match each word to its meaning.',
        pairs: [
          { term: 'Priced in', meaning: 'Known news has mostly moved the price already' },
          { term: 'Trend', meaning: 'A direction a price has held over a stretch' },
          { term: 'Tendency', meaning: 'What often happens, with no promise' },
          { term: 'Hindsight', meaning: 'Seeing it clearly only after it happened' },
        ],
        options: [],
        correct: 0,
        explain:
          'Priced in is about news, a trend is about direction, a tendency is how sure to be (not very), and hindsight is why old charts look easy. The first three are this lesson’s ideas; hindsight is from Lesson 15.',
      },
    },
    {
      title: 'What a chart cannot show',
      art: 'chartCannot',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 3: a candle shows what happened, never what comes next. A chart cannot tell you why price moved, only that it did. It cannot tell you what comes next. And it cannot tell you how much you can afford to lose. That one is yours: your plan and your money.',
    },
    {
      title: 'What can a chart show?',
      quiz: {
        format: 'pick',
        question: 'Which three things can a chart show? Pick three.',
        tiles: [
          { label: 'Where price has been', icon: 'pin', right: true },
          { label: 'How far price swung over a month', icon: 'calendar', right: true },
          { label: 'Which way price has been heading', icon: 'road', right: true },
          { label: 'Why price moved', icon: 'note', right: false },
          { label: 'What price does next', icon: 'eye', right: false },
          { label: 'Whether you should buy', icon: 'vote', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A chart records where price went, how far it moved and which way it was heading. Why it moved, what comes next and whether to buy are not on the chart. Why needs news, what comes next nobody can know, and whether to buy depends on your plan.',
      },
    },
    {
      title: 'Where the chart fits your plan',
      art: 'planThree',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'From Lesson 28: a plan has an entry, a stop, a target and a size. A chart helps most with the stop: the price where your idea would be wrong (Lesson 32). A later chapter adds lines such as moving averages. The chart helps you choose. It does not choose for you.',
    },
  ],
  // Your call, after the last card: the shape that "always works"
  moment: {
    context:
      'A friend says one shape on a chart “always works”. He has seen it work three times. Zoe is about to trade it.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Trust it fully and skip the stop, because it always works',
      'Treat it as a tendency: keep her size small and her stop in place',
      'Never use a chart again, because charts cannot predict',
    ],
    correct: 1,
    explain:
      'Three times is a hint, not a law, and the same shape can end either way. A small size and a stop let her try the idea and survive being wrong. Skipping the stop treats a tendency as a promise. Dropping charts throws away what a chart does show.',
  },
  checks: [],
  notePrompt: 'Think of a chart you looked at today. What did it show, and what did it not show?',
  canDo: [],
  recap: {
    title: 'What a chart can and cannot tell you',
    points: [
      { text: 'Chart reading describes what price did. It cannot promise what comes next.' },
      { text: 'Known news is already in the price. A surprise moves it.' },
      { text: 'A trend tends to carry on, and it does end.' },
      {
        text: 'People feel alike, so shapes repeat, but a chart cannot show why or what comes next.',
      },
    ],
    highlight: {
      text: 'You can now say what a chart shows, and what it never promises. Next up: Lesson 30.',
    },
  },
  access: FREE,
};

// ─── Lesson 30 — Reading one candle (chapter 9, 2026-12-21) ───────────────────
// Fact-checked text note 133 (outline notes 122, section 4). Owns `candle-body` and `wick` as reading entries
// (Lesson 3 names the parts; this lesson teaches what their lengths say), how 24 hourly candles make one
// daily candle, and "open equals the previous close" on Bybit. Real figures, Bybit public v5 kline, spot
// BTCUSDT, UTC, fetched and recomputed 2026-12-21: 20 Aug 2026 O 69,338.40 H 73,406.50 L 68,907.30 C 73,022.10
// (range 4,499.20, body 3,683.70 = 81.9%, close at 91.5% of the range, range 6.2% of the close); 23 Jan 2026
// O 89,557.90 C 89,600.90; 21 Nov 2026 O 58,951.60 H 61,000.00 L 55,120.00 C 60,214.70 (range 5,880.00, body
// 1,263.10, lower wick 3,831.60 = 65.16%, range 9.8% of the close; low in the 06:00 UTC hour, high in the
// 14:00 UTC hour; the 24 hourly candles aggregate exactly to it); 14 Apr 2026 O 74,415.60 H 76,050.00
// L 73,808.30 C 74,144.40 (art only). Open equals the previous close: 353 of 353 day pairs in 2026 for
// BTCUSDT, SOLUSDT and LINKUSDT spot, so the card says it for Bybit's daily candles only. SunCoin is made
// up. The draft's "Try it" card (tour `read-candle-clocks`) is left out: practice tour pending.

const CANDLE_CHAIN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-11-23',
  bars: 7,
  markers: [{ date: '2026-11-20', text: 'closed $58,951.60', position: 'below' }],
  label:
    'Bitcoin spot daily candles from 17 to 23 November 2026: 20 November closed at 58,951.60 and 21 November opened at 58,951.60, and each day opens where the day before closed.',
  fallback: 'candleChain',
};

const lessonReadCandle: Lesson = {
  id: 'lesson-read-candle',
  number: 30,
  title: 'Reading one candle',
  stage: 'Reading the chart',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Two days, two stories',
      art: 'twoCandles',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Here are two real Bitcoin days from Bybit’s spot market in 2026: 20 August and 23 January. On one, the price ended far above where it began. On the other, it ended almost exactly where it began, though it moved around in between. At first glance, candles all look alike. How can you tell these two days apart in one second?',
    },
    {
      title: 'What you will learn',
      art: 'peekReadCandle',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What the length of a body shows',
        'What a long wick shows',
        'How hours build one day',
        'How a close sits in the range, and joins the next candle',
      ],
    },
    {
      title: 'The body: how far, which way',
      art: 'bodyWick',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 3, a candle has an open and a close. Now read the gap between them. That block is the [[candle body|candle-body]]. A long body means price ended a long way from where it opened. A short body means it ended near where it began. The colour says which way: green is up, red is down. The body hides what happened on the way.',
    },
    {
      title: 'The wicks: where it went and came back',
      art: 'bodyWick',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'The lines above and below the body are [[wicks|wick]]. The tip of the upper one is the high; the tip of the lower one is the low. A long wick means price went that far and came back.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a ball tossed up and caught lower down. It did reach its top, even though you caught it lower. Where it stops matching: a ball follows physics. A price turns when buyers and sellers change their minds.',
      },
    },
    {
      title: 'Read a candle',
      quiz: {
        question:
          'A made-up candle for SunCoin: open 50.00, high 56.00, low 49.00, close 55.00. Which sentence is true?',
        options: [
          'It is red, because it closed under its high',
          'It is green, and it closed near its high',
          'Its wicks are longer than its body',
          'It closed at its low',
        ],
        correct: 1,
        explain:
          'Green means it closed above its open, and 55.00 is above 50.00. Its high is 56.00, so it closed only 1.00 under the top. The body, 5.00, is far longer than each wick, 1.00. Red would need a close under the open.',
      },
    },
    {
      title: 'Math: body and wicks',
      art: 'bodyWick',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'A made-up SunCoin candle: open 80.00, high 86.00, low 78.00, close 84.00. Let us split its range into body and wicks.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Range', sum: '86.00 − 78.00 = 8.00' },
          { label: 'Body', sum: '84.00 − 80.00 = 4.00' },
          { label: 'Upper wick', sum: '86.00 − 84.00 = 2.00' },
          { label: 'Lower wick', sum: '80.00 − 78.00 = 2.00' },
          { label: 'Body share', sum: '4.00 ÷ 8.00 = 0.5' },
          { label: 'As a percent', sum: '0.5 × 100 = 50' },
        ],
        answer:
          'Half of this candle’s range is body. The other half is wicks, **2.00** at each end. A body of half the range or more means the day mostly went one way.',
      },
    },
    {
      title: 'Match: shape to reading',
      quiz: {
        format: 'match',
        question: 'Match each shape to what it says about the day.',
        pairs: [
          {
            term: 'Long body, tiny wicks',
            meaning: 'Went one way most of the day and closed near its end',
          },
          {
            term: 'Small body, wicks at both ends',
            meaning: 'Swung both ways and closed near where it opened',
          },
          { term: 'Long upper wick, closed low', meaning: 'Rose high, then came back down' },
          { term: 'Long lower wick, closed high', meaning: 'Fell low, then came back up' },
        ],
        options: [],
        correct: 0,
        explain:
          'A long body is a long way from open to close, so the day went one way. A small body means the open and the close are near each other, however far the wicks went. A long wick shows how far price reached before it came back. The shape describes the day. It does not predict the next one.',
      },
    },
    {
      title: 'A long body: one way most of the day',
      art: 'candleShapes',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: '20 August 2026, Bitcoin on Bybit’s spot market: the long green day from the start. It opened at 69,338.40 and closed at 73,022.10. The body is about 82% of the high-to-low range, so the close sits near the top, 91% of the way up. Price went one way most of the day. 23 January is the other kind: a short body that ended where it began. A shape describes the day only, not the next one.',
    },
    {
      title: 'A long wick: went there, came back',
      art: 'candleShapes',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: '21 November 2026. Bitcoin opened at 58,951.60 and fell as low as 55,120.00, in the 06:00 UTC hour. Then it climbed back, reached 61,000.00 in the 14:00 UTC hour and closed at 60,214.70, above the open. The lower wick is much longer than the body. Price went there and came back. A wick shows the reach, not the reason: the candle does not say why.',
    },
    {
      title: 'Math: the wick as a share',
      art: 'candleShapes',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'How much of 21 November’s range was the lower wick? Real figures, Bybit spot.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Range', sum: '61,000.00 − 55,120.00 = 5,880.00' },
          { label: 'Lower wick', sum: '58,951.60 − 55,120.00 = 3,831.60' },
          { label: 'Share', sum: '3,831.60 ÷ 5,880.00 ≈ 0.6516' },
          { label: 'As a percent', sum: '0.6516 × 100 = 65.16' },
        ],
        answer:
          'About **65%** of that day’s range was the lower wick: most of the range lay under the open, then price came back.',
      },
    },
    {
      title: 'Which day travelled further?',
      quiz: {
        question:
          'Lesson 19 measured how far a coin travelled in a day: its high minus its low. Two real Bitcoin days. 20 August: high-to-low gap 4,499.20, body 3,683.70. 21 November: gap 5,880.00, body 1,263.10. Which day travelled further?',
        options: [
          '20 August, because its body is bigger',
          'Both the same, because both closed green',
          '21 November, because its high-to-low gap is bigger',
        ],
        correct: 2,
        explain:
          'Travelled counts from the day’s low to its high, wicks included. 21 November’s gap is 5,880.00 against 4,499.20. As a share of each day’s close, that is 9.8% against 6.2%, a fairer way to compare two days. 20 August has the bigger body, but a body only spans the open to the close.',
      },
    },
    {
      title: 'Hours build the day',
      art: 'hoursToDay',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The time menu above the chart sets how long one candle lasts. On Bybit a day runs 00:00 to 24:00 UTC, the world clock (Lesson 19), so a daily candle is 24 hourly candles. Its open is the first hour’s open, its high the highest hourly high, its low the lowest hourly low, and its close the last hour’s close.',
    },
    {
      title: 'Which hour is the daily high?',
      quiz: {
        question:
          'The 24 hourly candles of 21 November 2026 had highs from 56,509.30 up to 61,000.00. The last hour, 23:00 UTC, had a high of 60,335.90. What is the daily candle’s high?',
        options: [
          '61,000.00, the highest of the 24 hourly highs',
          '60,335.90, the high of the last hour',
          'The average of the 24 hourly highs',
        ],
        correct: 0,
        explain:
          'A high is the highest price reached, so the day’s high is the highest of the hourly highs, 61,000.00, reached in the 14:00 UTC hour. The last hour only tells you where the day closed. An average would be lower than a price the market really touched.',
      },
    },
    {
      title: 'Candles join up',
      chart: CANDLE_CHAIN_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 1, crypto never closes, so one candle ends as the next begins. On Bybit’s daily candles, each one opened at exactly the price the last one closed at. From 1 January to 20 December 2026 that held for 353 of 353 day pairs, for Bitcoin, Solana and Chainlink alike. So the candles form a chain. A big jump shows as a long body or a long wick, never a gap.',
    },
    {
      title: 'Pick 3: what a long upper wick tells',
      quiz: {
        format: 'pick',
        question:
          'A candle has a long upper wick and a small body low in its range. Pick the three true statements.',
        tiles: [
          {
            label: 'The tip of the wick is the highest price of that period',
            icon: 'eye',
            right: true,
          },
          { label: 'Price rose high, then came back down', icon: 'repeat', right: true },
          { label: 'The close sits well under the high', icon: 'pie', right: true },
          { label: 'The next candle will fall', icon: 'lightning', right: false },
          { label: 'A long wick is a sign to sell', icon: 'coins', right: false },
          {
            label: 'Every long upper wick marks the end of a rise',
            icon: 'calendar',
            right: false,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'The tip is the high, and the close sits below it, so price came back. That describes the period that is over. One wick cannot tell you which way the next candle goes, and it is not a sign to sell. A plan with an entry, a stop and a target does the deciding (Lesson 28).',
      },
    },
  ],
  // Your call, after the last card: three green days in a row
  moment: {
    context:
      'Sam looks at a chart with three green daily candles in a row. A friend says: “A fourth green one is certain.” (Made-up friend and chart.)',
    question: 'What is the honest answer?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Agree: three green candles in a row never stop',
      'A colour records the day that is over; it does not promise the next one',
      'Sell now, because a red candle must come next',
    ],
    correct: 1,
    explain:
      'From Lesson 3: a candle shows what happened, never what comes next. A green day closed above its open, and that is all it says. A fourth day can be green or red. Both the “certain” and the “must” go past what the chart shows.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart. Pick one candle and say in your own words how far it went and where it closed.',
  canDo: [],
  recap: {
    title: 'Reading one candle',
    points: [
      {
        text: 'A long body is a long way from open to close; a short body ended near where it began.',
      },
      { text: 'A wick is how far price went before it came back.' },
      { text: '24 hourly candles make one daily candle.' },
      {
        text: 'A candle closes somewhere in its range, and on Bybit’s daily candles the next one opens there.',
      },
    ],
    highlight: {
      text: 'You can now read a candle’s shape for what it says about its day. Next up: Lesson 31.',
    },
  },
  access: FREE,
};

// ─── Lesson 31 — Highs, lows and which way it is going (chapter 9, 2026-12-21) ─
// Fact-checked text note 134 (outline notes 122, section 5). Owns `swing-high`, `swing-low`, `uptrend`,
// `downtrend` and `sideways`: our rule (a candle's high is above the highs of the two candles on each side;
// a low likewise), a swing is known two days late, and the first warnings of a broken climb. Real figures,
// Bybit public v5 kline, spot BTCUSDT, UTC, all 354 daily bars of 2026 re-fetched and every swing point,
// bar count and percent recomputed 2026-12-21 (no difference from the fact check): swing highs 14 Apr
// 76,050.00, 17 Apr 78,347.90, 22 Apr 79,472.20, 27 Apr 79,500.00, 6 May 82,853.00, 10 May 82,478.10 (374.90,
// 0.452% lower; known 12 May), 14 May 82,056.20; swing lows 12 Apr 70,504.40, 16 Apr 73,292.00, 20 Apr
// 73,711.30, 29 Apr 74,936.60, 8 May 79,179.80, 18 May 76,028.10; 15 May close 79,110.40 (69.40 under the
// 8 May low; the 13 May wick, low 78,759.10, closed at 79,322.00); 5 Jun close 61,060.80 is 22.8% under it;
// January: highs 97,950.00 / 91,230.50 / 90,611.10, lows 87,253.50 / 86,080.70; July and August: highs
// 64,699.00 to 66,968.50, lows 61,819.50 to 63,761.70; 4 Apr to 18 May 67,300.70 to 76,999.40 (45 bars,
// +14.41%), 12 to 18 May 80,496.40 to 76,999.40 (7 bars, −4.34%). The five candles of `swingLate` are the
// real 15 to 19 Apr days. SunCoin on card 7 is made up. No cause is given for the June fall.

const BTC_SWING_A: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-04-23',
  bars: 10,
  markers: [
    { date: '2026-04-17', text: 'Swing high', position: 'above' },
    { date: '2026-04-20', text: 'Swing low', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 14 to 23 April 2026: the 17 April candle is a swing high and the 20 April candle a swing low.',
  fallback: 'zigzag',
};

const BTC_SWING_B_LETTERS: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-04-22',
  bars: 11,
  markers: [
    { date: '2026-04-14', text: 'C', position: 'above' },
    { date: '2026-04-16', text: 'A', position: 'below' },
    { date: '2026-04-18', text: 'B', position: 'above' },
    { date: '2026-04-20', text: 'D', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 12 to 22 April 2026, four candles marked: A on 16 April, B on 18 April, C on 14 April and D on 20 April.',
  fallback: 'zigzag',
};

const BTC_SWING_B_NUMBERS: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-04-22',
  bars: 11,
  markers: [
    { date: '2026-04-14', text: '1', position: 'above' },
    { date: '2026-04-16', text: '2', position: 'below' },
    { date: '2026-04-17', text: '3', position: 'above' },
    { date: '2026-04-20', text: '4', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 12 to 22 April 2026, four candles numbered: 1 on 14 April, 2 on 16 April, 3 on 17 April and 4 on 20 April.',
  fallback: 'zigzag',
};

const BTC_UP_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-10',
  bars: 31,
  markers: [
    { date: '2026-04-12', text: 'Low', position: 'below' },
    { date: '2026-04-14', text: 'High', position: 'above' },
    { date: '2026-04-20', text: 'Low', position: 'below' },
    { date: '2026-04-22', text: 'High', position: 'above' },
    { date: '2026-05-06', text: 'High', position: 'above' },
    { date: '2026-05-08', text: 'Low', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 10 April to 10 May 2026: swing lows from 70,504.40 up to 79,179.80 and swing highs from 76,050.00 up to 82,853.00, each higher than the last.',
  fallback: 'zigzag',
};

const BTC_DOWN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-02-02',
  bars: 22,
  markers: [
    { date: '2026-01-14', text: 'High', position: 'above' },
    { date: '2026-01-21', text: 'Low', position: 'below' },
    { date: '2026-01-23', text: 'High', position: 'above' },
    { date: '2026-01-25', text: 'Low', position: 'below' },
    { date: '2026-01-28', text: 'High', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 12 January to 2 February 2026: swing highs from 97,950.00 down to 90,611.10 and swing lows from 87,253.50 down to 86,080.70, each lower than the last.',
  fallback: 'chartRecord',
};

const BTC_SIDE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-16',
  bars: 43,
  markers: [
    { date: '2026-07-13', text: 'Low', position: 'below' },
    { date: '2026-07-21', text: 'High', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 16 August 2026: swing highs between 64,699.00 and 66,968.50 and swing lows between 61,819.50 and 63,761.70, a level band.',
  fallback: 'chartRecord',
};

const BTC_BREAK_FIRST: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-12',
  bars: 33,
  markers: [
    { date: '2026-05-06', text: 'High', position: 'above' },
    { date: '2026-05-10', text: 'Lower high', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 10 April to 12 May 2026: the swing high of 6 May, 82,853.00, and a slightly lower swing high on 10 May, 82,478.10.',
  fallback: 'chartRecord',
};

const BTC_BREAK_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-20',
  bars: 41,
  markers: [
    { date: '2026-05-14', text: 'Lower high', position: 'above' },
    { date: '2026-05-18', text: 'Lower swing low', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 10 April to 20 May 2026: a second lower high on 14 May and a lower swing low on 18 May (the close under the last swing low came on 15 May).',
  fallback: 'chartRecord',
};

const BTC_CLOCKS_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-18',
  bars: 45,
  markers: [
    // Arrows only: the chart is half as wide as the card, so a price label here is cut off (the
    // numbers are in the card's text and on the 7-day chart beside it)
    { date: '2026-04-04', text: '', position: 'below' },
    { date: '2026-05-18', text: '', position: 'above' },
  ],
  beside: {
    symbol: 'BTCUSDT',
    category: 'spot',
    end: '2026-05-18',
    bars: 7,
    markers: [
      { date: '2026-05-12', text: '$80,496.40', position: 'above' },
      { date: '2026-05-18', text: '$76,999.40', position: 'below' },
    ],
    label: 'Bitcoin spot daily candles from 12 to 18 May 2026, a 7-day chart.',
    fallback: 'chartRecord',
  },
  label:
    'The same coin on two clocks, spot daily candles ending 18 May 2026: on the 45-day chart the close rose from 67,300.70 to 76,999.40, and on the 7-day chart it fell from 80,496.40 to 76,999.40.',
  fallback: 'chartRecord',
};

const lessonSwingsTrends: Lesson = {
  id: 'lesson-swings-trends',
  number: 31,
  title: 'Highs, lows and which way it is going',
  stage: 'Reading the chart',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Zigs and zags',
      art: 'zigzag',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Look at any price line and you see zigs and zags. Their tops and bottoms carry the story. If every top sits higher than the one before, and every bottom too, what is the price doing?',
    },
    {
      title: 'What you will learn',
      art: 'peekSwingPoints',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How to spot swing highs and swing lows',
        'How highs and lows tell up, down and sideways apart',
        'How a staircase starts to break',
        'Why a swing is only known late',
      ],
    },
    {
      title: 'Swing highs and swing lows',
      chart: BTC_SWING_A,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A swing point is a turning point on the chart, not a swing trader’s whole move (Lesson 26). A [[swing high|swing-high]] is a candle whose high is above the highs of the two candles on each side. A [[swing low|swing-low]] is the same upside down: its low is under the lows of the two candles on each side. This is our rule. Other traders count differently.',
    },
    {
      title: 'A swing is known late',
      art: 'swingLate',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'You cannot spot a swing high on the day it forms. A candle only counts once two later candles stay under its high. On a daily chart that is two days. So the newest two candles are never swing points yet. The 17 April high, 78,347.90, was known as a swing high only after 18 and 19 April stayed lower (77,414.80 and 76,244.00). A swing point is a sign that arrives late. It is not a forecast.',
    },
    {
      title: 'Which marked candle is a swing high?',
      quiz: {
        question: 'One of the four marked candles is a swing high. Which one?',
        chart: BTC_SWING_B_LETTERS,
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: ['A', 'B', 'C', 'D'],
        correct: 2,
        explain:
          'C is the 14 April candle. Its high, 76,050.00, is above the highs of the two days before and the two days after, so it is a swing high. A (16 April) and D (20 April) are swing lows: their lows are under their neighbours’. B (18 April) is neither: its high sits under 17 April’s.',
      },
    },
    {
      title: 'Higher highs, higher lows: an uptrend',
      chart: BTC_UP_2026,
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'An [[uptrend|uptrend]] is a trend (Lesson 29) that climbs: each swing high and each swing low is higher than the one before. On Bybit, from 12 April to 8 May 2026, Bitcoin’s swing lows rose from 70,504.40 to 79,179.80, and its swing highs from 76,050.00 to 82,853.00.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a staircase: every landing sits above the last. Where it stops matching: stairs stay put, but a price staircase can break.',
      },
    },
    {
      title: 'Math: is each step higher?',
      art: 'stairs',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A made-up coin, SunCoin. Its swing lows were 62.00, then 65.00. Its swing highs were 70.00, then 74.00. Is each step up?',
      math: {
        who: 'tick',
        steps: [
          { label: 'Step up in highs', sum: '74.00 − 70.00 = 4.00' },
          { label: 'Step up in lows', sum: '65.00 − 62.00 = 3.00' },
        ],
        answer: 'Both steps are above zero: higher highs and higher lows. That is an **uptrend**.',
      },
    },
    {
      title: 'Label the points',
      quiz: {
        question: 'The four numbered points, in order, are:',
        chart: BTC_SWING_B_NUMBERS,
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        options: [
          'A high, a low, a lower high, a lower low',
          'A high, a low, a higher high, a higher low',
          'A high, a low, a higher high, a lower low',
          'Four swing highs in a row',
        ],
        correct: 1,
        explain:
          'Point 1 is a swing high and point 2 a swing low. Point 3 is a swing high above point 1 (78,347.90 against 76,050.00). Point 4 is a swing low above point 2 (73,711.30 against 73,292.00). Higher highs and higher lows: the start of an uptrend.',
      },
    },
    {
      title: 'Lower highs, lower lows: a downtrend',
      chart: BTC_DOWN_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Turn the staircase upside down and you get a [[downtrend|downtrend]]: each swing high and each swing low is lower than the one before. In January 2026, Bitcoin’s swing highs on Bybit fell from 97,950.00 (14 January) to 91,230.50 (23 January) to 90,611.10 (28 January). Its swing lows fell from 87,253.50 to 86,080.70. A falling trend can end. It is a description, not a promise.',
    },
    {
      title: 'Level highs and lows: sideways',
      chart: BTC_SIDE_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'stand' },
      text: 'From Lesson 1: a price can drift sideways. When the swing highs keep turning back from one zone, and the swing lows too, the price is moving [[sideways|sideways]]. From 10 July to 9 August 2026, Bitcoin’s swing highs stayed between 64,699.00 and 66,968.50, its swing lows between 61,819.50 and 63,761.70. Level means the tops return to one zone; lower means a top stops short of the last. Neither has an exact size.',
    },
    {
      title: 'Match: pattern to name',
      quiz: {
        format: 'match',
        question: 'Match each pattern of swing points with what it tells you.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'Higher highs and higher lows', meaning: 'An uptrend' },
          { term: 'Lower highs and lower lows', meaning: 'A downtrend' },
          { term: 'Highs and lows at about the same levels', meaning: 'Sideways' },
          {
            term: 'A lower high after higher highs',
            meaning: 'A first sign the climb is tiring',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Both rising means up, both falling means down, level means sideways. A lower high after a climb is only the first warning: the price did not reach as high this time. It is a reason to look again, not proof that the climb is over.',
      },
    },
    {
      title: 'The first sign: a lower high',
      chart: BTC_BREAK_FIRST,
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'A climb seldom ends in one step. The 6 May swing high was 82,853.00. The next one, on 10 May, was 82,478.10: lower, but only by 374.90, about 0.45%. You could only be sure of it on 12 May, two days later. A small step like this is a warning, not a verdict. The staircase might still go on.',
    },
    {
      title: 'The break',
      chart: BTC_BREAK_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'On 14 May a second lower high formed, 82,056.20 (known on 16 May). On 15 May the day closed at 79,110.40, just under the last swing low, 79,179.80. A close under a low matters more than a dip under it. The 18 May low, 76,028.10, was a lower swing low, known on 20 May. Hindsight (Lesson 15): the close on 5 June, 61,060.80, was 22.8% under 15 May’s. On the day, nobody knew.',
    },
    {
      title: 'Put the warnings in order',
      quiz: {
        format: 'order',
        question: 'Put the warnings in the order they appeared on the chart, first to last.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'Higher highs and higher lows (the climb)',
          'A lower high',
          'A close under the last swing low',
          'A lower swing low under the old one',
        ],
        options: [],
        correct: 0,
        explain:
          'The climb came first. Then came a lower high (10 May), then a close under the last swing low (15 May), then a lower swing low (18 May, known on 20 May). Each one alone is only a warning. The more of them stack up, the more seriously you take them.',
      },
    },
    {
      title: 'Same coin, two clocks',
      chart: BTC_CLOCKS_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'The same coin looks different on a longer and a shorter view. On a 45-day chart, Bitcoin’s close rose from 67,300.70 (4 April) to 76,999.40 (18 May): up 14.4%. On a 7-day chart, from 80,496.40 (12 May) to the same 76,999.40: down 4.3%. Same coin, same day, two directions.',
    },
    {
      title: 'Who is right?',
      quiz: {
        question:
          'One trader looks at the 45-day chart and says Bitcoin is climbing. Another looks at the 7-day chart and says it is falling. Who is right?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'The 7-day trader, because newer prices always matter more',
          'The 45-day trader, because a longer view always wins',
          'Neither: a chart cannot show a direction',
          'Both: each reads their own view. Choose the view that fits your plan',
        ],
        correct: 3,
        explain:
          'Each trader reads their own view correctly. A swing trader (Lesson 26) holding for days looks at a shorter stretch than someone holding for months. The view should match how long you plan to hold, so write it down before you read the swings.',
      },
    },
  ],
  // Your call, after the last card: the first lower high
  moment: {
    context:
      'You hold Bitcoin from the climb. Your plan, written before: hold while the staircase holds, and sell if a day closes under the last swing low. A swing high from two days ago is now known, and it is lower than the one before. The close is still well above your last swing low.',
    question: 'What do you do?',
    presenter: { who: 'tick', mood: 'curious' },
    options: [
      'Keep the plan and watch: your sell sign has not come',
      'Sell everything now: a lower high means the climb is over',
      'Buy more now, to make up for the weaker high',
    ],
    correct: 0,
    explain:
      'Your plan says what counts as a sell sign, and the sign has not come. A lower high is only a first warning, so you look again and stay ready. Selling in a hurry treats a hint as proof. Buying more adds to a trade that just showed a weak sign.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart of a coin you know. Write down the last swing high and swing low you can find, and whether the pair looks up, down or sideways.',
  canDo: [],
  recap: {
    title: 'Highs, lows and which way it is going',
    points: [
      { text: 'A swing high or swing low is a turn, with candles on both sides.' },
      {
        text: 'Higher highs and lows make an uptrend, lower ones a downtrend, level ones sideways.',
      },
      {
        text: 'A lower high is the first warning, and a close under the last swing low is a stronger one.',
      },
      { text: 'A swing is only known after price turns away.' },
    ],
    highlight: {
      text: 'You can now name the swing points on a chart and say which way it is going. Next up: Lesson 32.',
    },
  },
  access: FREE,
};

// ─── Lesson 32 — Read first, then act (chapter 9, 2026-12-21) ─────────────────
// Fact-checked text note 135 (outline notes 122, section 6). Owns `trend-line`, `confirmation`, a stop
// from the chart and the five-step read; Lesson 17 owns size = loss ÷ stop distance, Lesson 21 the stop as
// a trigger, Lesson 28 the plan. Real figures, Bybit public v5 kline, spot BTCUSDT, daily, UTC, 12 Jan to
// 18 May 2026 re-fetched and every figure recomputed 2026-12-21 (no difference from the fact check): close
// 14 Jan 96,950.80 and 25 Jan 86,669.40 (−10.605%); lows 16 Apr 73,292.00 and 29 Apr 74,936.60, so the line
// rises 126.5077 a day (1,644.60 ÷ 13) and stands at 73,798.03 on 20 Apr (the 20 Apr low, 73,711.30, is
// 86.73 under it), 77,213.74 on 17 May (low 76,713.10, 500.64 under; close 77,460.70, 246.96 over) and
// 77,340.25 on 18 May (close 76,999.40, 340.85 / 0.4407% under, the first close under it); swing low 8 May
// 79,179.80; 13 May low 78,759.10 (420.70 under it) closed 79,322.00, 14 May closed 81,089.40, 15 May
// closed 79,110.40 (69.40 / 0.0876% under); lower highs 14 Jan 97,950.00, 23 Jan 91,230.50, 28 Jan
// 90,611.10, then 8 Feb 72,268.80, 15 Feb 70,973.40, 25 Feb 70,000.90; 6 Feb low 60,000.00; 4 Mar close
// 72,668.20 (+21.11% over it); 25 Jan low 86,080.70 (the 6 Feb low is 30.30% under). Bars: 10 Apr to
// 10 May 31, to 18 May 39, to 20 May 41 (the 18 May swing low needs two later candles), 12 Jan to 6 Feb 26, to 4 Mar 52. SunCoin on cards 9 and 10 is made up. No cause
// is given for the fall. The draw card's two points are lows, so it is `straight` (graded against the
// straight line between them). The practice tour `draw-trend-line` does not exist yet: no Try it card.

const READ_FALL_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-02-06',
  bars: 26,
  markers: [],
  freezeAt: '2026-01-25',
  label:
    'Bitcoin daily candles on the spot market, 12 to 25 January 2026, rising to about 97,000 on 14 January, then falling to about 86,700 on 25 January.',
  fallback: 'chartRecord',
};

const READ_CLIMB_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-10',
  bars: 31,
  markers: [],
  label:
    'Bitcoin daily candles on the spot market, 10 April to 10 May 2026, with a low on 16 April and a higher low on 29 April.',
  fallback: 'zigzag',
};

const READ_BREAK_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-18',
  bars: 39,
  markers: [
    { date: '2026-04-16', text: '73,292.00', position: 'below' },
    { date: '2026-04-29', text: '74,936.60', position: 'below' },
    { date: '2026-05-17', text: 'Wick under', position: 'below' },
    { date: '2026-05-18', text: 'Close 76,999.40', position: 'above' },
  ],
  trendLine: {
    from: { date: '2026-04-16', price: 73_292 },
    to: { date: '2026-05-18', price: 77_340.25 },
  },
  label:
    'Bitcoin daily candles on the spot market, 10 April to 18 May 2026, with a green line through the lows of 16 and 29 April: on 17 May a wick went under it and the day closed above, and on 18 May the close, 76,999.40, was under it.',
  fallback: 'chartRecord',
};

const READ_PLAN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-18',
  bars: 39,
  markers: [],
  freezeAt: '2026-05-15',
  planLine: { price: 79_179.8, label: 'Swing low 8 May' },
  label:
    'Bitcoin daily candles on the spot market from 10 April to 15 May 2026, under a dashed line at the 8 May swing low, 79,179.80; once answered, on to 18 May.',
  fallback: 'chartRecord',
};

const READ_SIGN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-03-04',
  bars: 52,
  markers: [
    { date: '2026-02-06', text: 'Low 60,000.00', position: 'below' },
    { date: '2026-02-08', text: 'First top 72,268.80', position: 'above' },
    { date: '2026-03-04', text: 'Close 72,668.20', position: 'below' },
  ],
  label:
    'Bitcoin daily candles on the spot market, 12 January to 4 March 2026: a low of 60,000.00 on 6 February, a first bounce to 72,268.80 on 8 February, then lower bounces until a close of 72,668.20 on 4 March.',
  fallback: 'chartRecord',
};

const lessonReadChart: Lesson = {
  id: 'lesson-read-chart',
  number: 32,
  title: 'Read first, then act',
  stage: 'Reading the chart',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'It looks cheap',
      chart: READ_FALL_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe, from Lesson 16, studies Bitcoin on Bybit’s chart. It closed at 96,950.80 on 14 January 2026 and at 86,669.40 on 25 January, down 10.6%. “Cheap!” she thinks. But cheap against last week says nothing about next week. Lesson 16 said a coin on the move is a reason to look, not to buy, and a fall is no different. What should she check first?',
    },
    {
      title: 'What you will learn',
      art: 'peekReadChart',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'How to draw a trend line and what a break means',
        'Why you wait for a sign before you act',
        'How a chart helps you place a stop',
        'A five-step way to read any chart',
      ],
    },
    {
      title: 'Draw a trend line',
      art: 'trendRamp',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Join two swing lows (Lesson 31) with a straight line, pushed forward. That is a [[trend line|trend-line]]. A third low on it backs it up. In a fall, join two swing highs. The Trend Line tool (left toolbar) draws one.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a ramp under a rolling ball. While the ball rides the ramp, the climb is steady. Where it stops matching: a ramp is solid, but a price can go straight through a trend line.',
      },
    },
    {
      title: 'Draw the line',
      quiz: {
        format: 'draw',
        chart: READ_CLIMB_2026,
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        draw: {
          buy: { date: '2026-04-16', price: 73_292, label: 'First low' },
          sell: { date: '2026-04-29', price: 74_936.6, label: 'Second low' },
          hint: 'Start at the low wick of 16 April and end at the low wick of 29 April.',
          straight: true,
        },
        question:
          'Here is Bitcoin for a month. Swing lows are turning points where price stops falling. Draw one straight line from the low of 16 April 2026 to the low of 29 April.',
        options: [],
        correct: 0,
        explain:
          'The line climbs 1,644.60 (74,936.60 − 73,292.00) over 13 days. It has only two touches so far, so treat it as a guess until a third low lands on it. Even now it is a judgement: the low of 20 April dipped 86.73 under it, and a wick is not a close. A line is drawn after the fact, so it can look neater than it felt on the day (Lesson 15).',
      },
    },
    {
      title: 'When the line breaks',
      chart: READ_BREAK_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'On 18 May 2026 Bitcoin’s close, 76,999.40, was the first one under the line: 340.85 below it, 0.44%. That is a thin break, a warning and not proof: the line had only two touches. A wick is not a break: on 17 May the low went 500.64 under the line, yet the day closed 246.96 above it. A trend line and a swing low are two rules that can speak on different days: pick yours first.',
    },
    {
      title: 'What does the plan say?',
      quiz: {
        format: 'buy-sell',
        chart: READ_PLAN_2026,
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        plan: 'You hold Bitcoin from the climb. Hold while the staircase holds. Sell if a day closes under the last swing low, 79,179.80 (8 May). Today, 15 May, closed at 79,110.40.',
        question: 'What does the plan say?',
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'The plan said sell on a close under 79,179.80, and today closed under it, at 79,110.40. That is a thin break, and that is exactly why the rule is written first: a rule can be wrong sometimes, but a feeling has no rule at all. A wick is not a close: on 13 May the low dipped under 79,179.80, yet the day closed above it. The trend line broke only on 18 May, so two rules can speak on different days: choose yours before you trade.',
      },
    },
    {
      title: 'Wait for a sign',
      chart: READ_SIGN_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'After a fall, a bounce is not a turn. Wait for [[confirmation|confirmation]]: a close above the last top that held price down. After the 60,000.00 low of 6 February, the bounces stayed under the first, 72,268.80 (then 70,973.40, 68,705.80, 70,000.90). A close above them came on 4 March, at 72,668.20, 21.1% over the low. The cost of waiting: you give up that first part.',
    },
    {
      title: 'A stop from the chart',
      art: 'stopFromLow',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 28: the stop is the price where your idea has failed. On a chart that is often just under the last swing low: lose it, and the staircase is broken. Leave a little room so a quick touch does not trigger it. On Spot, open Exits on the buy form, switch on stop loss and fill in Stop loss, price.',
    },
    {
      title: 'Math: stop, distance, size',
      art: 'stopFromLow',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Lesson 17: size is the loss you accept divided by the stop distance. Here the distance is in price, so the answer is coins. A made-up case on SunCoin: bought at 80.00, last swing low 76.00, a room of 0.50, a loss of 9.00 accepted. Fees and any price jump left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Stop under the low', sum: '76.00 − 0.50 = 75.50' },
          { label: 'Distance to the stop', sum: '80.00 − 75.50 = 4.50' },
          { label: 'Coins to buy', sum: '9.00 ÷ 4.50 = 2' },
          { label: 'Cost of the buy', sum: '2 × 80.00 = 160.00' },
          { label: 'Check the loss', sum: '2 × 4.50 = 9.00' },
        ],
        answer:
          'Buy **2 coins**. If the stop fires, the loss is about **9.00** plus fees, and a late fill can make it larger (Lesson 21).',
      },
    },
    {
      title: 'Where does the stop go?',
      quiz: {
        question:
          'You bought SunCoin (made up) at 80.00 and it trades there now. The last swing low is 76.00. Your plan: the idea has failed if price drops under that low, and the loss stays small. Where does the stop sell go?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          '80.50, above the price',
          '78.00, between the low and the price',
          '75.50, a little under the low',
          '70.00, a round number far below',
        ],
        correct: 2,
        explain:
          'A stop just under the swing low sits where the idea has failed, with a little room for a touch. 78.00 is above the low, so it can fire while the climb is still fine. A stop sell above the price is refused here, because a stop-loss must sit below it. 70.00 ties to no turning point, and the extra distance means a smaller size or a bigger loss (Lesson 17).',
      },
    },
    {
      title: 'Five steps to read a chart',
      art: 'fiveSteps',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A five-step read, for any chart. 1. Pick the clock (Lesson 26), Zoe’s first check: the time menu above the chart sets how long one candle is. 2. Mark the last swing points (Lesson 31). 3. Name the direction and draw the line. 4. Write the price that would prove that direction wrong: your stop. 5. Act only on a sign you wrote down first. With none, wait or skip. Skipping is a choice, not a failure.',
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Drag the five steps of a read into the order you do them.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'Pick the clock',
          'Mark the last swing points',
          'Name the direction and draw the line',
          'Write the price that proves it wrong',
          'Act only on a sign, or wait',
        ],
        options: [],
        correct: 0,
        explain:
          'The clock comes first, because swings change with it (Lesson 26). Swing points come next, since the direction and the line are built from them. Your stop comes after the direction, because it is the price that would prove that direction wrong, and before any order (Lesson 28). The sign you wrote down decides the last step, and “wait” counts as an answer.',
      },
    },
    {
      title: 'Ready to act when',
      quiz: {
        format: 'pick',
        question:
          'You are about to act on a chart. Pick the three things that should be true first.',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'It looks cheap after a fall', icon: 'coins', right: false },
          { label: 'I know which clock I am reading', icon: 'calendar', right: true },
          { label: 'A friend is sure it will turn', icon: 'people', right: false },
          { label: 'I can name the last swing low', icon: 'pin', right: true },
          { label: 'I fear missing out', icon: 'lightning', right: false },
          { label: 'I know the price that proves me wrong', icon: 'eye', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'The three true ones are things you can check on the chart: the clock, the last swing low and the price that proves you wrong. A cheap look, a sure friend and the fear of missing out are feelings, and none of them tells you where the idea fails.',
      },
    },
  ],
  // Your call, after the last card: the cheap-looking fall
  moment: {
    context:
      'Your plan says: no trade without a sign and a stop. Bitcoin has slid from 96,950.80 to 86,669.40 in 11 days, and a friend texts: “It is so cheap now. Buy!”',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    chart: READ_FALL_2026,
    options: [
      'Buy now: it is down 10.6%, so it must be cheap',
      'Wait for a sign, and write the stop before any buy',
      'Buy a little with no stop, since it is only a little',
      'Follow the friend: they sound sure',
    ],
    correct: 1,
    explain:
      'Your plan asks for a sign and a stop, and a fall is neither. Waiting costs you the first part of a turn, if one comes; buying without a stop costs you the choice of where the loss ends. A friend’s certainty is a feeling, not a price. Hindsight (Lesson 15), which nobody had on 25 January: the low of 6 February was 60,000.00, 30.3% under the 25 January low of 86,080.70. That says what happened, not what a rule should have predicted.',
  },
  checks: [],
  notePrompt:
    'Open any chart. Write its last swing low, the way it is heading, and the price that would prove it wrong.',
  canDo: [],
  recap: {
    title: 'Read first, then act',
    points: [
      { text: 'A trend line joins two swing lows or highs; a close beyond it is a warning.' },
      { text: 'Wait for a sign, not for a cheap look.' },
      {
        text: 'Put the stop just beyond the swing point; size follows: the loss you accept ÷ the distance.',
      },
      { text: 'Read in five steps: clock, swing points, direction, stop, then act or wait.' },
    ],
    highlight: {
      text: 'You can now draw a trend line, wait for a sign and place a stop from the chart. Next up: the chapter checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 33 — When a candle stands still (chapter 10, 2026-12-21) ──────────
// Fact-checked text note 136 (outline notes 123, section 4). Owns `indecision`, `doji` and `closed-candle`.
// Real figures, Bybit public v5 kline, spot, daily, UTC, re-fetched and recomputed 2026-12-21: BTCUSDT 23 Jan
// 2025 open 103,708.04, high 106,885.83, low 101,251.41, close 103,906.68 (range 5,634.42, body 198.64 =
// 3.5%; the close of 22 Jan, 103,708.04, is 0.4% under the close of 17 Jan, 104,084.75); BTCUSDT 28 Feb 2025
// open 84,711.75, high 85,155.39, low 78,259.60, close 84,348.33 (range 6,895.79, close 6,088.73 over the
// low = 88%, body 5.3%; the close of 27 Feb, 84,711.75, is 12.2% under the close of 22 Feb, 96,524.54);
// LINKUSDT 14 Apr 2025 open 12.62, high 13.2463, low 12.58, close 12.63 (range 0.6663, upper line 0.6163 =
// 92.5%, body 0.01 = 1.5%). The made-up coin in the first quiz: 40.00, 46.00, 34.00, 40.50 (range 12.00,
// body 0.50, about 4%). Card 10's picture follows a day's rule: a high never falls and a low never rises,
// so a long body can turn into a "T" but never into a plus. No practice (no tour is built), so no Try it.

const BTC_JAN_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-01-27',
  bars: 14,
  markers: [{ date: '2025-01-23', text: 'Zoe’s candle', position: 'above' }],
  label:
    'Bitcoin spot daily candles from 14 to 27 January 2025: the candle of 23 January, marked Zoe’s candle, has a body of 198.64 in a range of 5,634.42, about 3.5%, with thin lines far above and far below.',
  fallback: 'dojiFamily',
};

const BTC_FEB_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-03-03',
  bars: 12,
  markers: [{ date: '2025-02-28', text: 'Long line below', position: 'below' }],
  label:
    'Bitcoin spot daily candles to 3 March 2025: the candle of 28 February, marked Long line below, dipped to 78,259.60 and closed at 84,348.33.',
  fallback: 'dojiFamily',
};

const LINK_APR_2025: ChartScene = {
  symbol: 'LINKUSDT',
  category: 'spot',
  end: '2025-04-17',
  bars: 12,
  markers: [{ date: '2025-04-14', text: 'Long line above', position: 'above' }],
  label:
    'Chainlink spot daily candles to 17 April 2025: the candle of 14 April, marked Long line above, reached 13.2463 and closed at 12.63.',
  fallback: 'dojiFamily',
};

/** Card 7: the two odd shapes side by side, Bitcoin left and Chainlink right */
const DOJI_ODD_SHAPES: ChartScene = {
  ...BTC_FEB_2025,
  // The half chart is narrow: the short word fits where "Long line below" was cut at the edge
  markers: [{ date: '2025-02-28', text: 'Line below', position: 'below' }],
  beside: {
    ...LINK_APR_2025,
    markers: [{ date: '2025-04-14', text: 'Line above', position: 'above' }],
  },
  label:
    'Two real days with a thin body: Bitcoin on 28 February 2025, a long line below with the close near the top, beside Chainlink on 14 April 2025, a long line above with the close near the bottom.',
};

/** Card 11: the same standoff after a sideways stretch (Bitcoin, 23 January) and after a fall (28 February) */
const DOJI_TWO_PLACES: ChartScene = {
  ...BTC_JAN_2025,
  markers: [{ date: '2025-01-23', text: '23 Jan', position: 'above' }],
  beside: { ...BTC_FEB_2025, markers: [{ date: '2025-02-28', text: '28 Feb', position: 'below' }] },
  label:
    'Two Bitcoin spot daily charts side by side: the candle of 23 January 2025, after five days that ended 0.4% lower than they began, and the candle of 28 February 2025, after a fall of 12.2% in five days.',
};

const lessonDojiPause: Lesson = {
  id: 'lesson-doji-pause',
  number: 33,
  title: 'When a candle stands still',
  stage: 'Candle patterns',
  minutes: 8,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekDoji',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What a small body says about a day',
        'The doji and its two odd shapes',
        'Why the place around a candle matters',
        'Why you wait for the candle to close',
      ],
    },
    {
      title: 'A busy day that went nowhere',
      chart: BTC_JAN_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe, from Lesson 17, opens a daily chart and stops at one candle. Thin lines run far above and far below, but the body is almost not there. “So much movement,” she says, “and it ended where it started?” Good question. Let us read it.',
    },
    {
      title: 'Small body: nobody got their way',
      chart: BTC_JAN_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 30: a long body is a long way from open to close. Now turn it around. A tiny body in a big range means price travelled far and ended near where it began. Neither side kept the lead. Traders call this [[indecision|indecision]]. On this day the body is only 3.5% of the range. A candle describes what happened. It does not say what comes next.',
    },
    {
      title: 'Analogy: a rope that went nowhere',
      art: 'tugOfWar',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'So much pulling, so little result. Indecision is a lot of effort with no winner by the close.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a rope pulled both ways: far to one side, far to the other, and the flag ends where it began. Where it stops matching: a candle cannot show how hard each side pulled, and every deal has a buyer and a seller, as in Lesson 12.',
      },
    },
    {
      title: 'Read the numbers',
      quiz: {
        question:
          'A made-up coin opens the day at 40.00, climbs to 46.00, drops to 34.00 and closes at 40.50. What does this candle say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Price hardly moved all day',
          'Price rose all day and closed near the top',
          'Price went far both ways and ended near its start',
          'Sellers beat buyers today',
        ],
        correct: 2,
        explain:
          'The range is 12.00 (46.00 − 34.00), but the body is only 0.50 (40.50 − 40.00), about 4% of it. That is a tiny body in a big range, a standoff. Price did move a lot, so it did not “hardly move”, and it closed near the middle of the range, not the top. Every deal has a buyer and a seller, so nobody “beats” the other.',
      },
    },
    {
      title: 'The doji',
      art: 'dojiFamily',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A [[doji|doji]] is a candle whose open and close are equal, or very close: a rule of thumb is a body of about 5% of the day’s range or less. Add the wicks (the lines above and below) and you get three shapes: a plus, with lines on both sides; a “T”, with a long line below; and an upside-down “T”, with a long line above. The plus is the plain standoff. The other two get names next.',
    },
    {
      title: 'Two odd shapes, two real days',
      chart: DOJI_ODD_SHAPES,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Two real days, each with a thin body. On 28 February 2025 Bitcoin closed near the top of a long line below, close to a dragonfly shape (body about 5% of the range). On 14 April 2025 Chainlink (LINK) closed near the bottom of a long line above, a gravestone shape (body under 2%). The names are only about the shape: a gravestone is not bad news. Neither says what comes next.',
    },
    {
      title: 'What did the long line below report?',
      quiz: {
        question:
          'On 28 February 2025, Bitcoin’s daily low was 78,259.60 and its close was 84,348.33. What did the long line below report?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        chart: BTC_FEB_2025,
        options: [
          'Price traded far lower during the day, then came back by the close',
          'Price will rise tomorrow',
          'Price will fall tomorrow',
          'Nobody traded at the low',
        ],
        correct: 0,
        explain:
          'The close sat 6,088.73 above the low (84,348.33 − 78,259.60), about 88% of that day’s range of 6,895.79. So price did go far lower and came back. A candle reports a finished day. Tomorrow is not in it. Trades did happen at the low: that is what a low is.',
      },
    },
    {
      title: 'Match: shape to story',
      quiz: {
        format: 'match',
        question: 'Match each shape to what it reports.',
        presenter: { who: 'tock', mood: 'smile', pose: 'point' },
        pairs: [
          { term: 'Big body, tiny lines', meaning: 'Price moved one way most of the day' },
          {
            term: 'Tiny body, lines of similar length on both sides',
            meaning: 'A standoff: far both ways, back to the start',
          },
          {
            term: 'Tiny body, long line below, close near the top',
            meaning: 'Price dipped far and came back',
          },
          {
            term: 'Tiny body, long line above, close near the bottom',
            meaning: 'Price rose far and fell back',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'The body tells how far price went from open to close. The lines tell how far it reached and came back. Together they describe a day. They do not describe tomorrow.',
      },
    },
    {
      title: 'A shape counts once it has closed',
      art: 'forming',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A candle is a draft until it [[closes|closed-candle]]. A daily candle’s close is only the latest price until the day ends at 00:00 UTC (Lesson 19), so its shape can change all day. A 1-hour candle closes every hour (Lesson 26). Judge a shape once its candle has closed.',
    },
    {
      title: 'The same shape in two places',
      chart: DOJI_TWO_PLACES,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Same standoff shape, two places. The 23 January 2025 candle came in a sideways stretch: the five days before ended only 0.4% lower than they began. The 28 February 2025 one came after a fall of 12.2% in five days. Some traders look twice at a pause after a fall: the fall stopped for a day, which is a place to wait for a sign (Lesson 34). In sideways chop it is just another day. Neither says what comes next.',
    },
    {
      title: 'Pick 2: true of a doji',
      quiz: {
        format: 'pick',
        question: 'Pick 2 that are true of a doji.',
        presenter: { who: 'tock', mood: 'smile', pose: 'point' },
        tiles: [
          { label: 'Open and close are about equal', icon: 'link', right: true },
          { label: 'It always means price will turn', icon: 'repeat', right: false },
          { label: 'It is a day with no trades', icon: 'moon', right: false },
          { label: 'It says nothing sure about what comes next', icon: 'eye', right: true },
          { label: 'It only appears on green days', icon: 'image', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A doji has an open and a close that are nearly the same, so it is never a colour story. It reports a pause. It does not promise a turn, and the day had plenty of trades.',
      },
    },
  ],
  // Your call, after the doji's place (card 11): the day is half over
  momentAfter: 10,
  moment: {
    context:
      'You watch a daily chart. It is 10:00 UTC. Today’s candle has a tiny body and a long line below, so it looks like a doji. Your plan says: read a shape only after its candle has closed.',
    question: 'What do you do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Act on the shape right now',
      'Wait for the 00:00 UTC close, then read it',
      'Ignore every doji from now on',
    ],
    correct: 1,
    explain:
      'Until 00:00 UTC the close is only the latest price, so the shape can still change. Waiting for the close is the plan. Acting now trusts a candle that is still being drawn. Ignoring every doji throws away a true report: it is a clue, just not a promise.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart and find one candle with a tiny body and long lines. In one sentence, say what it reported, without saying what comes next.',
  canDo: [],
  recap: {
    title: 'When a candle stands still',
    points: [
      { text: 'A small body in a big range is a standoff.' },
      { text: 'A doji is a pause, not a turn.' },
      { text: 'A long line shows where price went and came back.' },
      { text: 'Judge a candle after it closes.' },
    ],
    highlight: {
      text: 'You can now read a doji for what it reports, and for what it does not. Next up: Lesson 34.',
    },
  },
  access: FREE,
};

// ─── Lesson 34 — Long tails at a turn (chapter 10, 2026-12-21) ────────────────
// Fact-checked text note 137 (outline notes 123, section 5). Owns `hammer` and `shooting-star`. Real
// figures, Bybit public v5 kline, spot, daily, UTC, fetched and recomputed 2026-12-21. BTCUSDT 15 Jun 2022
// open 22,150.09, high 22,804.62, low 20,104.50, close 22,582.72 (closes 9 Jun 30,102.09 and 14 Jun
// 22,150.09 = −26.4%; next close 16 Jun 20,401.20 stays under the high; 18 Jun 18,980.40). BTCUSDT 10 Mar
// 2023 open 20,365.80, high 20,365.81, low 19,555.00, close 20,150.39 (body 215.41, lower wick 595.39,
// 2.76 times the body; next close 11 Mar 20,457.85 passes the high; 13 Mar 24,104.02; stop 19,500.00 is
// 957.85 = 4.7% under the confirming close). BTCUSDT 14 Jul 2025 open 119,094.00, high 123,260.20, low
// 118,909.00, close 119,844.50 (after +9.3% in five days). The count (our own rule, 21 Jan 2022 to 19 Dec
// 2026, BTC, SOL and LINK, closed days only, a move of 7% or more in five days): 19 hammers, 8 closed higher
// the next day (42.1%); 18 shooting stars, 11 closed lower (61.1%); any day 2,654 of 5,382 higher (49.3%),
// 2,715 lower (50.4%). Made-up SunCoin elsewhere. No practice (no tour is built): "practice tour pending".

const BTC_JUN_2022: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2022-06-19',
  bars: 14,
  markers: [{ date: '2022-06-15', text: 'Today', position: 'below' }],
  freezeAt: '2022-06-15',
  label:
    'Bitcoin spot daily candles from 6 to 15 June 2022: the newest candle, marked Today, has a short body on top and a long thin line below, after a fall.',
  fallback: 'hammerShape',
};

const BTC_MAR_2023: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2023-03-14',
  bars: 14,
  markers: [{ date: '2023-03-10', text: 'Hammer', position: 'below' }],
  label:
    'Bitcoin spot daily candles from 1 to 14 March 2023: the candle of 10 March, marked Hammer, opened at 20,365.80, fell to 19,555.00 and closed at 20,150.39.',
  fallback: 'hammerShape',
};

const BTC_JUL_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-07-18',
  bars: 14,
  markers: [{ date: '2025-07-14', text: 'Shooting star', position: 'above' }],
  label:
    'Bitcoin spot daily candles from 5 to 18 July 2025: the candle of 14 July, marked Shooting star, opened at 119,094.00, reached 123,260.20 and closed at 119,844.50, after a rise.',
  fallback: 'starShape',
};

/** Card 11: the two hammers side by side, the 2022 one left and the 2023 one right */
const HAMMER_TWO_ENDINGS: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2022-06-19',
  bars: 12,
  markers: [{ date: '2022-06-15', text: 'Hammer', position: 'below' }],
  beside: {
    symbol: 'BTCUSDT',
    category: 'spot',
    end: '2023-03-14',
    bars: 12,
    markers: [{ date: '2023-03-10', text: 'Hammer', position: 'below' }],
    label: 'Bitcoin spot daily candles from 3 to 14 March 2023, the hammer of 10 March marked.',
    fallback: 'placeMatters',
  },
  label:
    'Two Bitcoin spot daily charts side by side: the hammer of 15 June 2022, whose next close, 20,401.20, stayed under its high, 22,804.62, and the hammer of 10 March 2023, whose next close, 20,457.85, passed its high, 20,365.81.',
  fallback: 'placeMatters',
};

const lessonHammerStar: Lesson = {
  id: 'lesson-hammer-star',
  number: 34,
  title: 'Long tails at a turn',
  stage: 'Candle patterns',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekHammer',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'The hammer and the shooting star',
        'Why the place matters as much as the shape',
        'Why you wait for the next candle',
        'Where a stop goes',
      ],
    },
    {
      title: 'A fall, then a candle with a long tail below',
      chart: BTC_JUN_2022,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      lines: [
        {
          speaker: 'tick',
          text: 'Zoe is watching Bitcoin on 15 June 2022. It closed at 30,102.09 on 9 June and at 22,150.09 on 14 June: down 26.4% in five days.',
        },
        {
          speaker: 'tock',
          text: 'Today it dipped to 20,104.50, then came back to close at 22,582.72. A short body on top, a long thin tail below.',
        },
        { speaker: 'tick', text: 'That looks like a bounce! Zoe wants to buy at the close.' },
        {
          speaker: 'tock',
          text: 'Hold on. Keep that picture in mind. The next cards give you the tools to judge it.',
        },
      ],
    },
    {
      title: 'The hammer: shape and place',
      art: 'hammerShape',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A wick, from Lesson 30, is the thin line past the body. A [[hammer|hammer]] is a candle with a small body in the upper part of its range, a lower wick at least twice as long as the body, and little or no wick above. It also needs a place: it comes after a run of falls, the kind Lesson 31’s downtrend begins with. Its tail says price went far down, then came back.',
    },
    {
      title: 'Which one is the hammer?',
      quiz: {
        question:
          'SunCoin (made up) has fallen for five days. Three candles show open, high, low and close. Which one has the hammer shape?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        art: 'threeCandles',
        options: [
          'A: open 50.00, high 56.00, low 49.50, close 50.50',
          'B: open 46.00, high 52.00, low 45.50, close 51.50',
          'C: open 50.00, high 50.30, low 44.00, close 49.00',
        ],
        correct: 2,
        explain:
          'C has a small body (1.00) and a lower wick of 5.00, five times the body, with almost no wick above. A has its long wick above, the shooting-star shape, not the hammer. B has a big body and short wicks, so there is no tail to measure.',
      },
    },
    {
      title: 'Math: is the tail long enough?',
      chart: BTC_MAR_2023,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let us measure a real one: Bitcoin on 10 March 2023. A red candle’s body runs from the open down to the close, so its lower wick runs from the close down to the low.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Body = open − close', sum: '20,365.80 − 20,150.39 = 215.41' },
          { label: 'Lower wick', sum: '20,150.39 − 19,555.00 = 595.39' },
          { label: 'Wick divided by body', sum: '595.39 ÷ 215.41 ≈ 2.76' },
        ],
        answer:
          'The wick is about **2.8 times** the body, over the 2-times rule of thumb, so the shape fits.',
      },
    },
    {
      title: 'The story in one candle',
      chart: BTC_MAR_2023,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Read it as a story, as Lesson 30 did: on 10 March 2023 price went down to 19,555.00, then came back up to close at 20,150.39. The candle is red, and for a hammer the colour matters less than the shape. It tells what that day did. It does not say what the next day will do, and nothing about why.',
    },
    {
      title: 'The mirror: the shooting star',
      chart: BTC_JUL_2025,
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Flip the hammer upside down and you get the [[shooting star|shooting-star]]: a small body low in the range, an upper wick at least twice the body, little or no wick below, after a run of rises. On 14 July 2025 Bitcoin opened at 119,094.00, reached 123,260.20 and closed at 119,844.50, after a rise of 9.3% in five days.',
    },
    {
      title: 'Match: shape and place to name',
      quiz: {
        format: 'match',
        question: 'Match each description to its name.',
        presenter: { who: 'tick', mood: 'smile', pose: 'point' },
        pairs: [
          { term: 'Long lower wick after a run of falls', meaning: 'Hammer' },
          { term: 'Long upper wick after a run of rises', meaning: 'Shooting star' },
          { term: 'Tiny body, wicks both ways (Lesson 33)', meaning: 'Doji' },
          { term: 'A body that fills most of the day', meaning: 'Neither' },
        ],
        options: [],
        correct: 0,
        explain:
          'A hammer has its tail below after falls, a shooting star above after rises. A doji, from Lesson 33, has a tiny body with wicks both ways. A body that fills most of the day leaves no room for a tail, so none of the three.',
      },
    },
    {
      title: 'Same shape, another place',
      art: 'placeMatters',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A hammer shape after a rise has another name: the hanging man. We only name it here. Lesson 31 gave you the place: a run of falls or a run of rises. The shape is half of the clue, and the run before it is the other half. So look left first, then at the candle.',
    },
    {
      title: 'Wait for the next candle',
      art: 'confirmStep',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'From Lesson 32, [[confirmation|confirmation]] means waiting for a sign before you act. For a hammer, one common, strict rule is to wait for a close above its high. For a shooting star, a close below its low. It is not Lesson 8’s payment confirmation, which is a block counting your transfer. A pattern can show up and fail, so you wait.',
    },
    {
      title: 'Two hammers, two endings',
      chart: HAMMER_TWO_ENDINGS,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Left, 15 June 2022: the next close, 20,401.20, stayed under the hammer’s high, 22,804.62. Three days later Bitcoin closed at 18,980.40. Right, 10 March 2023: the next close, 20,457.85, passed the high, 20,365.81. Three days later it closed at 24,104.02. Same shape, different endings. That is hindsight (Lesson 15): on the day, nobody knew.',
    },
    {
      title: 'Was it confirmed?',
      quiz: {
        question:
          'Zoe’s hammer on 15 June 2022 had a high of 22,804.62 and a low of 20,104.50. The next day closed at 20,401.20. By the rule, was it confirmed?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: [
          'No: the close, 20,401.20, is under the high, 22,804.62',
          'Yes: the close is above the low, 20,104.50',
          'Yes: the hammer shape is enough on its own',
        ],
        correct: 0,
        explain:
          'The rule asks for a close above the hammer’s high. 20,401.20 is far under 22,804.62, so there was no sign, and a plan that waited for one would not have bought. Being above the low proves little: almost any next close is above a hammer’s low, so it is no sign.',
      },
    },
    {
      title: 'Where the stop goes',
      art: 'hammerStop',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The 2023 hammer was confirmed by a close of 20,457.85. From Lesson 32, a stop sits a little under the low the idea relies on, 19,555.00, so take 19,500.00. That is 957.85 below, 4.7% of the close, and from Lesson 17 that distance sets the size. On spot it is the Stop loss field on the buy (Lesson 21), and it can fill a little worse.',
    },
    {
      title: 'Before the count: a guess',
      quiz: {
        question:
          'We counted 19 hammers on daily candles of three coins. How many closed higher the next day?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: ['4', '8', '15', '19'],
        correct: 1,
        explain:
          'It was 8 of the 19. A hammer feels like a turn, so higher is a common guess. The next card shows how we counted and what 8 of 19 means.',
      },
    },
    {
      title: 'We counted',
      art: 'countBars',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Bitcoin, Solana and Chainlink daily candles, 21 January 2022 to 19 December 2026, after a move of 7% or more in five days, each judged by the next close. 19 hammers: 8 closed higher (42%). 18 shooting stars: 11 closed lower (61%). Any day: 49% higher, 50% lower. A small, overlapping sample, testing the next close, not the wait for a sign. So a hammer is a place to look, then wait, set a stop, size small.',
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Put the steps in order.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'See the run of falls',
          'See the hammer shape',
          'Wait for a close above its high',
          'Set the stop under its low',
          'Work out the size from the stop distance',
        ],
        options: [],
        correct: 0,
        explain:
          'The run comes first because the place is half the clue. The shape follows, then the wait for a sign. Only then do you choose where you are wrong (the stop), and the stop distance gives the size, as in Lesson 17. The size comes last because it needs the stop.',
      },
    },
  ],
  // Your call, after the count (card 15): a hammer on a coin you hold at a loss
  momentAfter: 14,
  moment: {
    context:
      'You hold SunCoin (made up), bought at 60.00. It fell for five days to 52.00. Today’s candle has a long lower wick: a hammer. You badly want it to turn.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Wait for a close above the hammer’s high, with a stop in mind',
      'Buy more at once, to bring your average price down',
      'Sell everything if the next candle is red',
    ],
    correct: 0,
    explain:
      'A hammer is a clue, not a sign. Your plan (Lesson 28) says to decide the exit before the click, so wait for the close beyond the high and know where the stop sits. Buying more now adds to a loss with no sign. Selling on a colour trades a feeling, not a rule.',
  },
  checks: [],
  notePrompt:
    'Open any daily chart. Find a candle with a long tail. What came before it, and what would you wait for?',
  canDo: [],
  recap: {
    title: 'A clue at a turn, not a promise',
    points: [
      { text: 'A hammer has a long lower wick after a fall.' },
      { text: 'A shooting star has a long upper wick after a rise.' },
      { text: 'Wait for the next close beyond the pattern.' },
      { text: 'The stop sits beyond it and sets the size.' },
    ],
    highlight: {
      text: 'You can now spot a hammer and a shooting star, wait for a sign and place a stop. Next up: Lesson 35, two candles, one story.',
    },
  },
  access: FREE,
};

// ─── Lesson 35 — Two candles, one story (chapter 10, 2026-12-21) ──────────────
// Fact-checked text note 138 (outline notes 123, section 6). Owns `engulfing`. Real figures, Bybit public v5
// kline, spot, daily, UTC, fetched again and recomputed 2026-12-21. BTCUSDT: 26 Jul 2022 open 21,312.66, high
// 21,342.32, low 20,710.36, close 21,248.22; 27 Jul open 21,248.22, high 23,100.00, low 21,042.46, close
// 22,950.43 (bodies 64.44 and 1,702.21, 26.4 times; 8.2% under the 21 Jul close 23,147.78); 28 Jul close
// 23,845.75 passes the high (the confirming close); stop 20,700.00 just under the pair's low 20,710.36 is
// 3,145.75 = 0.1319 of the entry, so 20 ÷ 0.1319 = about 152. 25 Aug 2024 open 64,153.50, close 64,218.10; 26 Aug
// open 64,218.10, high 64,479.22, low 62,796.41, close 62,834.75 (after +8.8% in five days from 59,007.92). E3: 28
// Aug 2022 open 20,043.30, close 19,555.66; 29 Aug open 19,555.66, high 20,427.41, low 19,553.08, close 20,293.48
// (1.51 times); 30 Aug close 19,811.52 stays under the high. E4: 22 May 2025 open 109,640.00, close 111,698.40; 23
// May open 111,698.40, low 106,796.70, close 107,312.70 (2.13 times); 24 May close 107,763.10 stays above the low.
// The count (our own rule, 21 Jan 2022 to 19 Dec 2026 (each judged by the next close), BTC, SOL and LINK, closed days only, a move of 7% or more in
// five days, a second body at least 1.5 times the first): 101 bullish engulfings, 52 closed higher the next day
// (51.5%); 106 bearish, 44 closed lower (41.5%); any day 2,654 of 5,382 higher (49.3%), 2,715 lower (50.4%).
// Made-up SunCoin elsewhere. No practice (no tour is built): "practice tour pending".

const BTC_JUL_2022: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2022-07-31',
  bars: 14,
  markers: [
    { date: '2022-07-26', text: '21,248', position: 'below' },
    { date: '2022-07-27', text: '22,950', position: 'above' },
  ],
  label:
    'Bitcoin daily candles on the spot market from 18 to 31 July 2022: a small red candle on 26 July, then a big green one on 27 July.',
  fallback: 'bullEngulf',
};

/** Card 2: the chart stops at the green candle of 27 July, with nothing marked yet */
const BTC_JUL_2022_FROZEN: ChartScene = {
  ...BTC_JUL_2022,
  markers: [],
  freezeAt: '2022-07-27',
  label:
    'Bitcoin daily candles on the spot market from 18 to 27 July 2022, after a slide: a small red candle, then a big green one.',
};

/** Card 10: the same days, the confirming close of 28 July marked, and the stop line */
const BTC_JUL_2022_STOP: ChartScene = {
  ...BTC_JUL_2022,
  // No 27 Jul label here: it ran into the 28 Jul one on a phone
  markers: [BTC_JUL_2022.markers[0], { date: '2022-07-28', text: '23,846', position: 'above' }],
  planLine: { price: 20_700, label: 'Stop' },
  label:
    'Bitcoin daily candles on the spot market from 18 to 31 July 2022: the small red candle of 26 July, the big green one of 27 July, the confirming close of 28 July at 23,846, and a stop line at 20,700, just under the pair’s low.',
  fallback: 'engulfStop',
};

const BTC_AUG_2024: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2024-08-30',
  bars: 14,
  markers: [
    { date: '2024-08-25', text: '64.2k', position: 'above' },
    { date: '2024-08-26', text: '62.8k', position: 'below' },
  ],
  label:
    'Bitcoin daily candles on the spot market from 17 to 30 August 2024: a small green candle on 25 August, then a big red one on 26 August.',
  fallback: 'bearEngulf',
};

const BTC_AUG_2022: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2022-09-02',
  bars: 12,
  markers: [
    { date: '2022-08-29', text: '20,293', position: 'above' },
    { date: '2022-08-30', text: '19,812', position: 'below' },
  ],
  label:
    'Bitcoin daily candles on the spot market from 22 August to 2 September 2022: a green candle on 29 August covers a red one, and the next close, on 30 August, is 19,812.',
  fallback: 'bullEngulf',
};

const BTC_MAY_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-05-27',
  bars: 12,
  markers: [
    { date: '2025-05-23', text: '107,313', position: 'below' },
    { date: '2025-05-24', text: '107,763', position: 'above' },
  ],
  label:
    'Bitcoin daily candles on the spot market from 16 to 27 May 2025: a red candle on 23 May covers a green one, and the next close, on 24 May, is 107,763.',
  fallback: 'bearEngulf',
};

/** Card 12: the two pairs that did not follow through, the 2022 one left and the 2025 one right */
const ENGULF_TWO_FAILED: ChartScene = {
  ...BTC_AUG_2022,
  beside: BTC_MAY_2025,
  label:
    'Two Bitcoin spot daily charts side by side: the bullish pair of 29 August 2022, whose next close, 19,811.52, stayed under its high, 20,427.41, and the bearish pair of 23 May 2025, whose next close, 107,763.10, stayed above its low, 106,796.70.',
};

const lessonEngulfing: Lesson = {
  id: 'lesson-engulfing',
  number: 35,
  title: 'Two candles, one story',
  stage: 'Candle patterns',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekEngulf',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What an engulfing pair is',
        'How the second body covers the first',
        'How to confirm it and place the stop',
        'Why it is a clue, not a promise',
      ],
    },
    {
      title: 'A small red day, then a big green one',
      chart: BTC_JUL_2022_FROZEN,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Zoe, from Lesson 17, studies Bitcoin on 27 July 2022. Prices had been sliding. Yesterday’s candle was small and red. Today’s is big and green, and it seems to cover yesterday’s whole.',
      lines: [
        {
          speaker: 'tick',
          text: 'The green one is so much bigger. Did it just swallow the red one?',
        },
        { speaker: 'tock', text: 'It looks that way. But how would you measure “swallow”?' },
      ],
    },
    {
      title: 'The bullish engulfing',
      art: 'bullEngulf',
      presenter: { who: 'tock', mood: 'smile', pose: 'stand' },
      text: 'After a fall, a small red candle is followed by a green one whose body covers the red body. That pair is a bullish [[engulfing|engulfing]], bullish meaning leaning up. On Bybit a candle opens where the last one closed (Lesson 30), so it covers when its close passes the red open.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a big wave washing over a small one. Where it stops matching: a wave says nothing about the next one, and neither does this pair.',
      },
    },
    {
      title: 'Does it cover?',
      quiz: {
        question:
          'After a fall, a red candle goes from 100 down to 96. On each of two made-up days the next candle opens at 96, as on Bybit. Pair A’s green candle closes at 101. Pair B’s closes at 99. Which pair is an engulfing?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: ['Both, because both are green', 'Pair A only', 'Pair B only', 'Neither'],
        correct: 1,
        explain:
          'To cover, the green close must pass the red open, 100. Pair A closes at 101, so its body covers the whole red one. Pair B stops at 99, one short of the red open, so the red body still shows. A green colour alone is not enough: the body has to cover.',
      },
    },
    {
      title: 'The real one',
      chart: BTC_JUL_2022,
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Here is Zoe’s chart. On 26 July 2022 Bitcoin opened at 21,312.66 and closed at 21,248.22: a small red body. On 27 July a green candle opened at that close and ended at 22,950.43, well above the red open. It covers. It came after a fall: the 26 July close was 8.2% under the close of 21 July.',
    },
    {
      title: 'Math: how much bigger',
      chart: BTC_JUL_2022,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. How much bigger was the green body than the red one?',
      math: {
        who: 'tock',
        steps: [
          { label: 'Old body', sum: '21,312.66 − 21,248.22 = 64.44' },
          { label: 'New body', sum: '22,950.43 − 21,248.22 = 1,702.21' },
          { label: 'New divided by old', sum: '1,702.21 ÷ 64.44 ≈ 26.4' },
        ],
        answer: 'The green body was about **26 times** the red one.',
      },
    },
    {
      title: 'The bearish engulfing',
      chart: BTC_AUG_2024,
      presenter: { who: 'tick', mood: 'smile', pose: 'stand' },
      text: 'The mirror image comes after a rise: a small green candle, then a red one whose body covers it. That is a bearish engulfing, bearish meaning leaning down. Bitcoin made one on 26 August 2024. The green candle of 25 August closed at 64,218.10. The red one opened there and closed at 62,834.75, under the green open of 64,153.50, after a rise of 8.8% in five days.',
    },
    {
      title: 'Pick 3: what deserves attention',
      quiz: {
        format: 'pick',
        question:
          'An engulfing pair is only a clue. Pick the three things that make one more worth your attention before you act.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'A clear run of falls or rises before it', icon: 'road', right: true },
          { label: 'Lots of people are posting about it', icon: 'people', right: false },
          { label: 'The second body is much bigger than the first', icon: 'pie', right: true },
          { label: 'It appeared on a Monday', icon: 'calendar', right: false },
          { label: 'The next close goes beyond it', icon: 'certificate', right: true },
          { label: 'The first candle had long thin lines', icon: 'eye', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A run before it gives the pair a place (Lesson 31; the count below used a move of 7% or more in five days). A much bigger second body means the cover was not close. The next close beyond it is the wait from Lesson 34. The day, the chatter and thin lines on the first candle do not change what the pair showed. Even with all three, it stays a clue.',
      },
    },
    {
      title: 'Confirm, then place the stop',
      art: 'engulfStop',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'From Lesson 32, [[confirmation|confirmation]] means waiting for a sign. For a bullish engulfing, one strict rule (Lesson 34) is a next close above the pair’s high. The [[stop|stop-loss]] goes just under the pair’s lowest low, which can be far away, so the size is small (Lesson 17). On Spot, use the Stop loss field (Lesson 21). A bearish pair mirrors it: a next close below its low, the stop just above its high.',
    },
    {
      title: 'Math: a wide stop, a small size',
      chart: BTC_JUL_2022_STOP,
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'A made-up account. Zoe has $2,000 and accepts a $20 loss, 1% as in Lesson 17. She buys at the 28 July close, 23,845.75, with the stop at 20,700.00, just under the pair’s low of 20,710.36. Fees and a worse fill left out.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Distance', sum: '23,845.75 − 20,700.00 = 3,145.75' },
          { label: 'Share of entry', sum: '3,145.75 ÷ 23,845.75 ≈ 0.1319' },
          { label: 'Money to put in', sum: '20 ÷ 0.1319 ≈ 152' },
        ],
        answer:
          'About **$152** of coin, not $2,000. The farther the stop, the smaller the size, as in Lesson 17.',
      },
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Zoe sees a possible engulfing. Drag her steps into the order she takes them.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        steps: [
          'See the small candle and the covering candle after a clear run',
          'Check that the new close passes the old open',
          'Wait for the next close beyond the engulfing candle’s high',
          'Put the stop just under the pair’s low',
          'Size the trade from the stop distance',
        ],
        options: [],
        correct: 0,
        explain:
          'The shape comes first. Then you wait for a sign, because the pair alone is a clue. The stop goes where the idea has failed (Lesson 28), and the size comes last, because it needs the stop (Lesson 17).',
      },
    },
    {
      title: 'Two that did not follow through',
      chart: ENGULF_TWO_FAILED,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Two real pairs that did not hold. On 29 August 2022 a green candle covered a red one after a fall, but only about 1.5 times as big. The next close, 19,811.52, was under its high of 20,427.41. On 23 May 2025 a red candle covered a green one after a rise. The next close, 107,763.10, was above its low of 106,796.70. By the rule, neither was confirmed.',
    },
    {
      title: 'What does the plan say on 30 August?',
      quiz: {
        question:
          'Zoe’s plan: after a bullish engulfing, buy only if the next day closes above the engulfing candle’s high. On 29 August 2022 a bullish engulfing had a high of 20,427.41 and a close of 20,293.48. The next day, 30 August, closed at 19,811.52. What does her plan say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Buy at once: the pattern was real',
          'Buy a small amount, to be safe',
          'Do not buy: the close is under 20,427.41',
        ],
        correct: 2,
        explain:
          'The plan asked for a close above 20,427.41. The day closed at 19,811.52, so the sign never came and the plan says no entry. The pair was real, but a pair alone is a clue. A rule decided beforehand beats a feeling.',
      },
    },
    {
      title: 'We counted, with a bigger sample',
      art: 'countBarsEngulf',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Same test as Lesson 34, 21 January 2022 to 19 December 2026. 101 bullish engulfings: 52 closed higher the next day (51%). 106 bearish ones: 44 closed lower (42%). Any day: 49% higher, 50% lower. No better than a normal day, and it tested only the next close. So the pair is a place to look, then wait for a sign, set a stop, size small.',
    },
  ],
  // Your call, after the count (the last card): a clean pair with a far stop
  momentAfter: 13,
  moment: {
    context:
      'Zoe’s plan: risk $20 on a $2,000 account and size from the stop. A bullish engulfing has been confirmed by the next close. It is a big pair, so the stop under its low is about 13% away.',
    question: 'What does she do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Size the trade from the stop distance, which gives a smaller position',
      'Use her usual size and accept a bigger loss if the stop is hit',
      'Skip it only because a far stop feels risky',
    ],
    correct: 0,
    explain:
      'Her plan fixes the loss at $20, so a stop 13% away allows about $150, not her usual amount (Lesson 17). The usual size would break the plan the moment the stop fires. A smaller position also means a smaller gain, and the plan can say before the click whether that is worth taking (Lesson 28). Skipping only because it feels risky is a feeling, not a rule.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart. Find two candles where the second body covers the first. Where would your stop go, and how big would your size be?',
  canDo: [],
  recap: {
    title: 'Two candles, one story',
    points: [
      { text: 'An engulfing is a second body that covers the first.' },
      { text: 'The new close must pass the old open.' },
      { text: 'Confirm it, put the stop beyond it, and size from that distance.' },
      { text: 'It is a clue, not a promise.' },
    ],
    highlight: {
      text: 'You can now spot an engulfing pair and plan its stop and size. Next up: Lesson 36, whether a crowd traded behind a candle.',
    },
  },
  access: FREE,
};

// ─── Lesson 36 — Did the crowd show up? (chapter 10, 2026-12-21) ──────────────
// Fact-checked text note 139 (outline notes 123, section 7). Owns `volume` and `relative-volume`.
// Real figures, Bybit public v5 kline, spot, daily, UTC, re-fetched and recomputed 2026-12-21 (the newest,
// still-open day dropped). Volume is in the coin (turnover over volume lies in each day's high-low range).
// "Usual" is the mean of the same coin's five closed days before. BTCUSDT 10 Mar 2023 volume 11,758.19, the
// five days 5 to 9 Mar 1,523.83 + 2,122.95 + 3,734.62 + 3,945.60 + 7,793.09 = 19,120.09, usual 3,824.02,
// 3.07x; 4 Mar 2023 1,330.93 BTC, 0.36x, body -0.02%; 13 Mar 2023 open 21,994.24, close 24,104.02 (+9.59%),
// 14,317.31 BTC, 1.76x; 5 Feb 2026 open 73,158.60, close 62,899.00 (-14.02%), 33,557.22 BTC, 2.29x, 6 Feb
// close 70,561.80 (+12.18%); LINKUSDT 28 Feb 2025 open 15.11, high 15.19, low 13.46, close 14.82, 681,186.44
// LINK, 0.77x. The top tenth of days by candle size (180 of 1,795 each): 1.76x BTC, 1.64x SOL and LINK
// against 0.99 to 1.02x. The count, 21 Jan 2022 to 19 Dec 2026 (each judged by the next day's close): 101 bullish engulfings, 17 at 1.5x or more
// (10 higher, 58.8%), 60 under 1x (31, 51.7%); 106 bearish, 15 (5 lower, 33.3%), 54 (23, 42.6%); all days
// 2,654 of 5,382 higher (49.3%). Card 'Whose volume is it?': the wash-trading claim rests on Cong, Li, Tang and Yang,
// 'Crypto Wash Trading', Management Science 2023 (not re-read; fact check 210). No practice (no candle tour is built: practice tour pending), so no Try it.

const BTC_MAR_2023_VOLUME: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2023-03-14',
  bars: 14,
  markers: [
    { date: '2023-03-04', text: '0.36x usual', position: 'below' },
    { date: '2023-03-13', text: '1.76x usual', position: 'above' },
  ],
  label:
    'Bitcoin daily candles from 1 to 14 March 2023, a still day on 4 March and a 9.6% rise on 13 March.',
  fallback: 'volumeBars',
};

const HAMMER_TWO_CROWDS: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2023-03-14',
  bars: 14,
  markers: [{ date: '2023-03-10', text: '3.07x usual', position: 'below' }],
  beside: {
    symbol: 'LINKUSDT',
    category: 'spot',
    end: '2025-03-04',
    bars: 12,
    markers: [{ date: '2025-02-28', text: '0.77x usual', position: 'below' }],
    label: 'LINK daily candles from 21 February to 4 March 2025.',
    fallback: 'volumeVsAverage',
  },
  label:
    'Two daily charts: Bitcoin around 10 March 2023 and LINK around 28 February 2025, each with a hammer-shaped candle marked with its volume against its usual.',
  fallback: 'volumeVsAverage',
};

const BTC_FEB_2026_VOLUME: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-02-09',
  bars: 12,
  markers: [
    { date: '2026-02-05', text: '2.3x usual', position: 'above' },
    { date: '2026-02-06', text: 'Next day', position: 'below' },
  ],
  label:
    'Bitcoin daily candles from 29 January to 9 February 2026: a 14.0% fall on 5 February on a big crowd, then a 12.2% rise.',
  fallback: 'volumeBars',
};

const lessonVolumeCheck: Lesson = {
  id: 'lesson-volume-check',
  number: 36,
  title: 'Did the crowd show up?',
  stage: 'Candle patterns',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'What you will learn',
      art: 'peekVolume',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What volume is',
        'How to tell high from low',
        'How it goes with the size of a move',
        'Why it is one exchange’s number',
      ],
    },
    {
      title: 'Same shape, a different crowd',
      art: 'volumeBars',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      lines: [
        {
          speaker: 'tick',
          text: 'Zoe found a hammer shape on Bitcoin and another on LINK. They look alike. Is one of them stronger?',
        },
        {
          speaker: 'tock',
          text: 'The shape shows where the price went. It does not show how many people were behind it.',
        },
        { speaker: 'tick', text: 'Can I see that?' },
        {
          speaker: 'tock',
          text: 'Yes. Every candle also records how much traded. Here it is for Bitcoin, one bar a day.',
        },
      ],
    },
    {
      title: 'Volume: how much traded',
      art: 'volumeBars',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A candle holds prices: the open, high, low and close from Lesson 3. It also holds one amount: how much of the coin traded while the candle was open. That amount is its [[volume|volume]]. Here it is counted in the coin: the bar for 10 March 2023 is 11,758 BTC, on Bybit’s spot market. Lesson 19 showed volume by the hour. A daily candle adds up all 24 hours.',
    },
    {
      title: 'The bar’s colour follows the candle',
      art: 'volumeColour',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Charts that draw volume bars usually colour them like the candle: green if it closed at or above its open, red if below. The colour says nothing about who traded more. Every deal has a buyer and a seller (Lessons 12 and 13), so a red bar had as many coins bought as sold. The colour tells the candle’s direction. The height tells how much traded.',
    },
    {
      title: 'What does a tall green bar say?',
      quiz: {
        question: 'A volume bar is tall and green. What does that tell you?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'More coins were bought than sold that day',
          'A lot traded, and the candle closed at or above its open',
          'The price will keep rising tomorrow',
          'Sellers stayed away that day',
        ],
        correct: 1,
        explain:
          'Green copies the candle: it closed at or above its open. The height is how much traded. Every deal has a buyer and a seller, so as many coins were bought as sold, and no bar says what comes next.',
      },
    },
    {
      title: 'High compared with what?',
      art: 'volumeVsAverage',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Is 800 a lot? For a small coin, maybe; for Bitcoin, no. Judge a candle against the same coin’s five days before. Its [[relative volume|relative-volume]] is its volume divided by their average: 1 is usual, 2 is twice usual.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a corner shop’s busy day: 200 customers is a crowd for a corner shop, a quiet hour for a mall. Where it stops matching: a shop’s usual stays steady; a coin’s can shift.',
      },
    },
    {
      title: 'Math: how many times its usual',
      art: 'volumeUsual',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Back to the hammer of 10 March 2023 (Lesson 34). It traded 11,758.19 BTC. Was that a crowd? Divide it by the five days before it, 5 to 9 March. Five days is our simple choice; traders also use longer spans.',
      math: {
        who: 'tock',
        steps: [
          {
            label: 'Five days, rounded',
            sum: '1,524 + 2,123 + 3,735 + 3,946 + 7,793 ≈ 19,120',
          },
          { label: 'Divide by five', sum: '19,120 ÷ 5 = 3,824' },
          { label: 'Day divided by usual', sum: '11,758 ÷ 3,824 ≈ 3.07' },
        ],
        answer: 'About **3 times** its recent usual: a crowd (here, 1.5 times or more).',
      },
    },
    {
      title: 'Which candle had a crowd behind it?',
      quiz: {
        question:
          'Two days of the made-up coin SunCoin both had a body of 1%. Day A traded 2.1 times its usual volume. Day B traded 0.4 times its usual. Which had a crowd behind it?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Day B, because 0.4 means more people',
          'Neither: volume cannot be compared between days',
          'Day A: 2.1 times its usual is a crowd',
          'Both, because any day with a body has a crowd',
        ],
        correct: 2,
        explain:
          'Relative volume is a day against the coin’s own usual. Day A traded more than twice its usual, a real crowd. Day B traded less than half, a thin one. The bodies were the same size, so only the volume tells them apart.',
      },
    },
    {
      title: 'Big moves bring a crowd',
      chart: BTC_MAR_2023_VOLUME,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'On 4 March 2023 Bitcoin’s candle barely moved, and about 1,331 BTC traded: 0.36 times its usual. On 13 March it rose 9.6%, on about 14,317 BTC: 1.76 times its usual. We checked Bitcoin, Solana and LINK since January 2022: on the days with the biggest moves, the top tenth, volume averaged about 1.6 to 1.8 times its usual. On the other nine in ten, about 1.0.',
    },
    {
      title: 'Two hammers, two crowds',
      chart: HAMMER_TWO_CROWDS,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Two hammer shapes. Bitcoin’s, from Lesson 34, was on 10 March 2023 and traded about 3.1 times its usual volume. LINK’s, on 28 February 2025, traded about 0.8 times. Compare only that figure: the two coins’ amounts cannot be compared. Hindsight, as in Lesson 15: three days later Bitcoin’s close was 19.6% higher and LINK’s 2.5% lower. Two cases cannot show whether volume matters. The count comes soon.',
    },
    {
      title: 'Match: reading to meaning',
      quiz: {
        format: 'match',
        question: 'Match each reading to what it means.',
        presenter: { who: 'tick', mood: 'smile', pose: 'point' },
        pairs: [
          {
            term: 'A tall bar on a candle that moved a lot',
            meaning: 'A crowd, as big moves usually bring',
          },
          {
            term: 'A tiny bar on a day that barely moved',
            meaning: 'A quiet day for a still market',
          },
          { term: 'A green bar', meaning: 'The candle closed at or above its open' },
          { term: 'A candle at 0.4 times its usual', meaning: 'Less than half its normal crowd' },
        ],
        options: [],
        correct: 0,
        explain:
          'A big move usually comes with a crowd, and a still day with a thin one. Green only copies the candle. 0.4 times its usual means a crowd under half its normal size.',
      },
    },
    {
      title: 'A busy day is not a verdict',
      chart: BTC_FEB_2026_VOLUME,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 5 February 2026 Bitcoin fell 14.0%, from 73,158.60 to 62,899.00, on about 33,557 BTC: 2.3 times its usual. A big crowd, then a big drop. The next day it closed 12.2% higher, at 70,561.80. We name no cause. A big crowd says many traded. It does not say which way the price goes next.',
    },
    {
      title: 'We counted',
      art: 'countBarsVolume',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'In Lesson 35 we found 101 bullish (leaning up) engulfings. With a crowd (1.5 times usual or more), 10 of 17 closed higher the next day (59%); under 1 times, 31 of 60 (52%); 24 sat between. Bearish: 5 of 15 lower (33%) with a crowd, 23 of 54 (43%) without. Luck gives gaps this size; volume did not sort good signals from bad. A pattern still marks a place to look, then wait, set a stop, size small.',
    },
    {
      title: 'Before you trust a shape',
      quiz: {
        format: 'pick',
        question:
          'Zoe sees a candle shape she likes. Which three things are fair to look at before leaning on it? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'How many people tweeted about it', icon: 'people', right: false },
          {
            label: 'Where it sits: after a run or in the middle of nowhere',
            icon: 'road',
            right: true,
          },
          { label: 'The colour of the volume bar', icon: 'eye', right: false },
          { label: 'Did the candle close yet?', icon: 'calendar', right: true },
          { label: 'Its volume against the coin’s usual', icon: 'pie', right: true },
          { label: 'Whether the coin has a logo', icon: 'image', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'Where a shape sits, whether it has closed and how its volume compares are real facts about the candle. The bar’s colour only copies the candle, a logo is decoration, and a tweet count is noise. Even the three right ones are inputs, not a verdict: our count found that volume did not sort the results.',
      },
    },
    {
      title: 'Whose volume is it?',
      art: 'venueBars',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Volume is counted on one exchange. Bybit’s candles show trades made on Bybit, not on every exchange where the coin trades, so the same coin has a different volume on each. Volume figures can also be unreliable, so a number from an unknown place deserves doubt. Compare a coin’s volume with its own usual, on the same exchange.',
    },
    {
      title: 'Where to look here',
      art: 'symbolBarStat',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'This chart draws no volume bars, so volume is a number to read, not a picture. On a wide screen, the bar above the chart shows Volume (base): the total traded in the candles loaded, counted in the coin. It changes with the time frame (Lesson 26). It is one sum for many candles, not one candle’s volume. On a phone the bar is hidden, so keep the idea: compare a day with its own usual.',
    },
  ],
  // Your call, after the last card: a hammer on a quiet day
  momentAfter: 15,
  moment: {
    context:
      'Zoe sees a hammer shape on LINK after a fall. Its volume is only 0.8 times its usual. The hammers with a big crowd felt safer to her.',
    question: 'What does she do?',
    presenter: { who: 'tick', mood: 'thinking' },
    options: [
      'Wait for a close above the hammer’s high and size from the stop, as with any hammer',
      'Act as if it had a big crowd and buy now',
      'Ignore volume from now on, whatever it shows',
    ],
    correct: 0,
    explain:
      'A hammer still needs a close above its high and a stop, with a crowd or without (Lesson 34). Thin volume is one more fact, not a verdict. Our count of engulfings did not show that crowded ones win, so she does not buy early and she does not throw the fact away.',
  },
  checks: [],
  notePrompt: 'In your own words: why is a busy candle not a promise?',
  canDo: [],
  recap: {
    title: 'Did the crowd show up?',
    points: [
      { text: 'Volume is how much traded in a candle.' },
      { text: 'Judge it against the coin’s own usual.' },
      { text: 'Big moves bring a crowd, up or down.' },
      { text: 'It is one exchange’s number, and one input.' },
    ],
    highlight: {
      text: 'You can now read a candle’s volume against its usual and say what it does and does not tell you. Next up: the Candle patterns checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 37 — Where price keeps turning back (chapter 11, 2026-12-21) ──────
// Fact-checked text note 156 (outline notes 146). Owns `support` and `resistance`. No practice (the mark-levels
// tour is pending), so no Try it. Real figures, Bybit public v5 kline, spot, daily, UTC, re-fetched and
// recomputed 2026-12-21 (swing points by Lesson 31's two-each-side rule): swing highs 14 Jul 123,260.20 (close
// 119,844.50), 17 Jul 120,957.70, 22 Jul 120,236.80, 28 Jul 119,800.00 (spread of the last three
// 1,157.70 / 119,800.00 = 0.97%); swing lows 15 Jul 115,735.50, 22 Jul 116,100.10, 25 Jul 114,711.90 (spread
// 1,388.20 / 114,711.90 = 1.21%); no July close at or above 120,000 (highest 119,950.50, 22 Jul); the room
// 120,957.70 - 114,711.90 = 6,245.80, / 114,711.90 = 0.0544 (5.44%); 1 Aug close 113,296.40, 1,415.50 under
// 114,711.90 = 1.23%. The 20 Jul candle (high 118,862.10, low 116,473.00) is neither a swing high nor a low.
// The scene's own `levels` drawing is not needed: markers carry the cards (Lesson 38 adds `levels`).

const BTC_RANGE_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-07-31',
  bars: 24,
  markers: [],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025: price turns back near 120,000 and near 115,500 again and again.',
  fallback: 'floorCeiling',
};

const BTC_CEILING_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-17', text: '120,957.70', position: 'above' },
    { date: '2025-07-22', text: '', position: 'above' },
    { date: '2025-07-28', text: '119,800.00', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025: swing highs on 17, 22 and 28 July at 120,957.70, 120,236.80 and 119,800.00, all near 120,000.',
};

const BTC_FLOOR_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-15', text: '115,735.50', position: 'below' },
    { date: '2025-07-22', text: '', position: 'below' },
    { date: '2025-07-25', text: '114,711.90', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025: swing lows on 15, 22 and 25 July at 115,735.50, 116,100.10 and 114,711.90, all near 115,500.',
};

const BTC_WHICH_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-15', text: 'A', position: 'below' },
    { date: '2025-07-17', text: 'B', position: 'above' },
    { date: '2025-07-20', text: 'C', position: 'above' },
    { date: '2025-07-25', text: 'D', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with four marked candles: A on 15 July, B on 17 July, C on 20 July and D on 25 July.',
};

const BTC_FINDING_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-15', text: 'Low', position: 'below' },
    { date: '2025-07-17', text: 'High', position: 'above' },
    { date: '2025-07-22', text: 'High', position: 'above' },
    { date: '2025-07-22', text: '', position: 'below' },
    { date: '2025-07-25', text: 'Low', position: 'below' },
    { date: '2025-07-28', text: 'High', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with the swing highs of 17, 22 and 28 July and the swing lows of 15, 22 and 25 July marked.',
};

const BTC_ROOM_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-17', text: 'Ceiling top', position: 'above' },
    { date: '2025-07-25', text: 'Floor bottom', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025: the ceiling’s top, the high of 17 July at 120,957.70, and the floor’s bottom, the low of 25 July at 114,711.90.',
};

const BTC_FLIP_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-08-01',
  bars: 25,
  markers: [
    { date: '2025-07-25', text: '', position: 'below' },
    { date: '2025-08-01', text: '113,296.40', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 8 July to 1 August 2025: the day of 1 August closes under the floor.',
  fallback: 'floorCeiling',
};

const lessonFloorsCeilings: Lesson = {
  id: 'lesson-floors-ceilings',
  number: 37,
  title: 'Where price keeps turning back',
  stage: 'Floors and ceilings',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Three weeks, two prices',
      chart: BTC_RANGE_2025,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Zoe opens Bitcoin’s daily candles for July 2025. She marks nothing. She only looks. Again and again, price climbs to nearly the same height, turns, and sinks to nearly the same depth. Nobody told it where to stop. Why would a price keep turning back at the same two places? And could Zoe count on it?',
    },
    {
      title: 'What you will learn',
      art: 'peekFloors',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What a floor and a ceiling are on a chart',
        'Why price turns at the same place',
        'How to find one from swing points',
        'Why a level can still give way',
      ],
    },
    {
      title: 'A ceiling',
      chart: BTC_CEILING_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Price keeps turning down at about the same height. The swing highs (from Lesson 31) of 17, 22 and 28 July were 120,957.70, 120,236.80 and 119,800.00, all within 1% of each other. A price where it has turned down before is [[resistance|resistance]]: a ceiling. Each time price reaches it and turns away counts as a touch. The 14 July high, 123,260.20, was a lone peak 1.9% above the top one, so we leave it out; that day closed at 119,844.50.',
    },
    {
      title: 'A floor',
      chart: BTC_FLOOR_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'The lows tell the same story from below. The swing lows of 15, 22 and 25 July were 115,735.50, 116,100.10 and 114,711.90, within about 1.2% of each other. A price where it has turned up before is [[support|support]]: a floor. Floors and ceilings are both called levels. It is not a help desk, as in Lesson 7’s fake wallet-support messages: here it means a price where price has turned up before. Held before, not promised.',
    },
    {
      title: 'Which candle is it?',
      quiz: {
        question: 'One marked candle is a swing high at the ceiling. Which one?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        chart: BTC_WHICH_2025,
        options: ['A (15 July)', 'B (17 July)', 'C (20 July)', 'D (25 July)'],
        correct: 1,
        explain:
          'B is the 17 July candle. Its high, 120,957.70, is above the highs of the two days on each side, and it sits at the ceiling. A and D are swing lows at the floor. C is neither: a higher high (18 July) and a lower low (22 July) sit within two days of it.',
      },
    },
    {
      title: 'Think of it as a room',
      art: 'floorCeiling',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A floor and a ceiling together make a room for price to move in. From Lesson 31, when swing highs and swing lows each stay at about the same level, price is moving sideways.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a ball bouncing in a room. The floor sends it up, the ceiling sends it down. Where it stops matching: a room’s walls never move, but a price level can give way.',
      },
    },
    {
      title: 'Why does price turn in the same place?',
      art: 'memoryOrders',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Many traders look at the same charts and remember the same prices. Some leave [[limit orders|limit-order]] (from Lesson 13) waiting there, in the [[order book|order-book]] (from Lesson 12). Others put stops just beyond it (from Lesson 21): under a floor, over a ceiling. Studies of currency and stock markets found orders bunch up at round numbers and near such levels. That is a tendency, not a law, and those studies are not about crypto.',
    },
    {
      title: 'Match: word to meaning',
      quiz: {
        format: 'match',
        question: 'Match each word to its meaning.',
        presenter: { who: 'tick', mood: 'smile', pose: 'point' },
        pairs: [
          { term: 'Resistance', meaning: 'A price where it has turned down before' },
          { term: 'Support', meaning: 'A price where it has turned up before' },
          { term: 'Sideways', meaning: 'Price bouncing between a floor and a ceiling' },
          { term: 'One touch', meaning: 'Too early to call it a level' },
        ],
        options: [],
        correct: 0,
        explain:
          'Resistance is a ceiling, support is a floor. Sideways (Lesson 31) is what price does between them. One touch is only one turn: it could be luck, so it is too early to call it a level.',
      },
    },
    {
      title: 'Finding one',
      chart: BTC_FINDING_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Start from Lesson 31’s swing highs. When two or more sit at about the same price, you have a candidate level. Each later turn is one more touch. The highs of 17 and 22 July were two touches, and 28 July made three; each was only sure two days later. On a computer, the Horizontal Line tool in the left toolbar’s Trend Lines group draws a flat line at that price, so you can see it.',
    },
    {
      title: 'Math: how much room',
      chart: BTC_ROOM_2025,
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'How much space did that room have? Take the ceiling’s top (the 17 July high, the highest of the three) and the floor’s bottom (the 25 July low). Both are candles you have seen.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Top minus bottom', sum: '120,957.70 − 114,711.90 = 6,245.80' },
          { label: 'Divide by the bottom', sum: '6,245.80 ÷ 114,711.90 ≈ 0.0544' },
          { label: 'As a percent', sum: '0.0544 × 100 = 5.44' },
        ],
        answer:
          'The room between that floor and that ceiling was about **5.4%** of the floor’s price: the most a bounce from the floor could earn before fees. Lesson 40 plans with it.',
      },
    },
    {
      title: 'What is worth marking?',
      quiz: {
        format: 'pick',
        question: 'Which three signs make a price worth marking as a level? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'Price turned there at least twice', icon: 'repeat', right: true },
          { label: 'The turns sit at about the same price', icon: 'pin', right: true },
          { label: 'The turns were swing points', icon: 'eye', right: true },
          { label: 'One candle there, long ago', icon: 'calendar', right: false },
          { label: 'It is a number you like', icon: 'vote', right: false },
          { label: 'A friend says it is a level', icon: 'people', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A level is earned by turns: at least two, at about the same price, each a real swing point. One old candle is one touch, a number you like says nothing about the chart, and a friend’s word is not on the chart.',
      },
    },
    {
      title: 'A floor can give way',
      chart: BTC_FLIP_2025,
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Then came 1 August 2025. Bitcoin closed at 113,296.40. The floor’s lowest low was 114,711.90, so the close was 1,415.50 under it, 1.23%. From Lesson 31, a close under the last swing low is a break. This floor gave way. The chart cannot say why, and it was one day, not a rule for the next.',
    },
    {
      title: 'What did that close tell you?',
      quiz: {
        question: 'Bitcoin closed under the floor on 1 August. What does that tell you?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Price will keep falling now',
          'Floors never work',
          'This floor failed this time, and nothing more',
          'The chart must be wrong',
        ],
        correct: 2,
        explain:
          'One close under the floor says this floor failed this time. It does not say price will keep falling, and one failure does not mean floors never hold. The chart is not wrong: it recorded what happened. A level is a tendency, and a tendency can fail.',
      },
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Put the steps for finding a level in order.',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        steps: [
          'Find the swing highs (or lows) on the chart',
          'Look for two that sit at about the same price',
          'Draw a flat line at that price',
          'Watch whether price turns there again',
          'Count the new touches after your line is drawn',
        ],
        options: [],
        correct: 0,
        explain:
          'You cannot compare swing points before you find them. Only two at the same price give you a line worth drawing. The line has to exist before you can watch it, and you can only count the turns after you have watched.',
      },
    },
  ],
  // Your call, after the last card: a friend says the floor always holds
  momentAfter: 13,
  moment: {
    context:
      'Zoe’s friend Max says the floor has held three times, so it will hold a fourth. Zoe wants to buy near it.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buy a big amount and skip the stop, because it always holds',
      'Buy a small amount and set a stop just under the floor first',
      'Skip it: floors never hold',
    ],
    correct: 1,
    explain:
      'Three turns are a hint, not a law, so the floor can break. From Lesson 32, a stop just beyond a swing point lets her try the idea and survive being wrong. A big amount with no stop treats a tendency as a promise, and “never” throws away what the chart does show.',
  },
  checks: [],
  notePrompt:
    'Open any chart you know. Find two swing lows at about the same price. Write down what you would do if price closed under them.',
  canDo: [],
  recap: {
    title: 'Where price keeps turning back',
    points: [
      {
        text: 'A ceiling is a price where it has turned down before. A floor is where it has turned up.',
      },
      { text: 'Many people remember the price, and orders often wait near it.' },
      { text: 'Two or more swing points at about the same price make a level.' },
      { text: 'A level is a tendency: it can give way, so plan for that.' },
    ],
    highlight: {
      text: 'You can now say what a floor and a ceiling are, find one, and treat it as a tendency. Next up: Lesson 38.',
    },
  },
  access: FREE,
};

// ─── Lesson 38 — A level is a band, not a line (chapter 11, 2026-12-21) ──────
// Fact-checked text note 157 (outline notes 146). Owns `price-zone`, `role-flip` and `round-number`. No Try it:
// the practice tour `mark-a-zone` is pending. Real figures, Bybit public v5 kline, spot, daily, UTC, re-fetched
// 2026-12-21: highs 17, 22, 28 Jul 2025 120,957.70, 120,236.80, 119,800.00 (band 1,157.70 / 119,800.00 =
// 0.0097 = 0.97%); 14 Jul 2025 high 123,260.20 (123,260.20 - 120,957.70 = 2,302.50 = 1.90% of 120,957.70),
// close 119,844.50; 6 Feb 2026 low exactly 60,000.00; closes 25 Jun to 1 Jul 2026 59,796.00, 60,103.90,
// 60,023.70, 59,575.10, 60,259.60, 58,631.00, 60,027.70 (five of seven within 0.5% of 60,000); the floor zone
// 114,711.90 to 116,100.10, 1 Aug close 113,296.40, highs 4, 5, 6 Aug 115,715.10, 115,125.30, 115,708.70, 7 Aug
// close 117,456.70. The counts (525 swing points; 92 tests) come from the fact check's scripts, same day.

const BTC_HAIR_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [
    { date: '2025-07-17', text: '120,957.70', position: 'above' },
    { date: '2025-07-22', text: '', position: 'above' },
    { date: '2025-07-28', text: '119,800.00', position: 'above' },
  ],
  planLine: { price: 120_000, label: 'Zoe’s line' },
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with a dashed line at 120,000: the highs of 17, 22 and 28 July are 120,957.70, 120,236.80 and 119,800.00, two over the line and one under it.',
  fallback: 'levelBand',
};

const BTC_BAND_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: BTC_HAIR_2025.markers,
  levels: [
    { price: 120_957.7, label: 'Zone top' },
    { price: 119_800, label: 'Zone bottom' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with two dashed lines at 120,957.70 and 119,800.00, the band that holds the highs of 17, 22 and 28 July.',
  fallback: 'levelBand',
};

const BTC_WICK_2025: ChartScene = {
  ...BTC_BAND_2025,
  markers: [{ date: '2025-07-14', text: 'Wick 123,260.20', position: 'above' }],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with the band from 119,800.00 to 120,957.70: the wick of 14 July reached 123,260.20 and the day closed at 119,844.50, inside the band.',
};

const BTC_60K_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-07-02',
  bars: 36,
  markers: [
    { date: '2026-06-25', text: 'Near 60,000', position: 'below' },
    { date: '2026-06-26', text: '', position: 'below' },
    { date: '2026-06-27', text: '', position: 'below' },
    { date: '2026-06-29', text: '', position: 'below' },
    { date: '2026-07-01', text: '', position: 'below' },
  ],
  planLine: { price: 60_000, label: 'Round number' },
  label:
    'Bitcoin spot daily candles from 28 May to 2 July 2026 with a dashed line at 60,000: price fell toward it and closed near it on 25, 26, 27 and 29 June and 1 July.',
  fallback: 'roundNumber',
};

const BTC_FLIP_FULL_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-08-08',
  bars: 32,
  markers: [
    { date: '2025-08-01', text: '', position: 'below' },
    { date: '2025-08-04', text: '', position: 'above' },
    { date: '2025-08-05', text: '', position: 'above' },
    { date: '2025-08-06', text: '', position: 'above' },
    { date: '2025-08-07', text: 'Close 117,456.70', position: 'above' },
  ],
  levels: [
    { price: 116_100.1, label: 'Zone top' },
    { price: 114_711.9, label: 'Zone bottom' },
  ],
  label:
    'Bitcoin spot daily candles from 8 July to 8 August 2025 with the old floor zone from 114,711.90 to 116,100.10: price closes under it on 1 August, climbs back to it without passing 116,100.10 on 4, 5 and 6 August, then closes above it on 7 August.',
  fallback: 'flipZone',
};

const lessonLevelBands: Lesson = {
  id: 'lesson-level-bands',
  number: 38,
  title: 'A level is a band, not a line',
  stage: 'Floors and ceilings',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Exactly 120,000?',
      chart: BTC_HAIR_2025,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Zoe studies July 2025’s Bitcoin candles from Lesson 37. She draws a thin line at 120,000 for the ceiling. Then she reads the three highs: 120,957.70 on 17 July, 120,236.80 on 22 July and 119,800.00 on 28 July. Two went over her line and one fell short. So which price is the ceiling? Is it any of them, or none?',
    },
    {
      title: 'What you will learn',
      art: 'peekZones',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Why a level is a band, not a line',
        'How much round numbers matter',
        'How a floor becomes a ceiling',
        'How often a level held in our count',
      ],
    },
    {
      title: 'A band, not a line',
      chart: BTC_BAND_2025,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Three touches, three prices. So draw the ceiling as a [[zone|price-zone]]: a band from the lowest touch to the highest, here 119,800.00 to 120,957.70. Zoe’s thin line sits inside it. A touch is price reaching the level and turning away, as in Lesson 37, and each one reaches a slightly different price. This is our rule, one of several. Other traders draw zones other ways.',
    },
    {
      title: 'Math: how wide is the band',
      chart: BTC_BAND_2025,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Real candles again. The highest touch was 120,957.70 and the lowest 119,800.00. How wide is the band, as a share of the price?',
      math: {
        who: 'tock',
        steps: [
          { label: 'Width of the band', sum: '120,957.70 − 119,800.00 = 1,157.70' },
          { label: 'As a share', sum: '1,157.70 ÷ 119,800.00 ≈ 0.0097' },
          { label: 'As a percent', sum: '0.0097 × 100 = 0.97' },
        ],
        answer:
          'The band is about **1%** of the price wide. That is why a stop (Lesson 32) sits just beyond the band, not on the line: for a buy at a floor, just under its band.',
      },
    },
    {
      title: 'Which zone holds all three?',
      quiz: {
        question:
          'SunCoin (made up) has three highs: 49.60, then 50.40, then 50.10. Which zone holds all three?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'A line at 49.60',
          'A line at 50.40',
          'A band from 49.60 to 50.40',
          'No zone can hold all three',
        ],
        correct: 2,
        explain:
          'The lowest high is 49.60 and the highest is 50.40, so the band between them holds all three. It is 0.80 wide. A line at either end leaves two of the highs on the same side of it, and a zone can always be drawn around touches that differ a little.',
      },
    },
    {
      title: 'Wicks cross, closes decide',
      chart: BTC_WICK_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 30, a wick shows where price went and came back. Look back at 14 July 2025, the peak from Lesson 37: Bitcoin reached 123,260.20, 1.9% over the band’s top. But the day closed at 119,844.50, inside it. In Lesson 32 a wick under a line was no break; a close was. So our rule: a level breaks only when a day closes beyond its zone. A wick can cross it without breaking it.',
    },
    {
      title: 'Round numbers: one striking case',
      chart: BTC_60K_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Traders watch round prices, so a [[round number|round-number]] like 60,000 may draw orders to it. Research on currency markets found orders do bunch at round prices; crypto is untested here. Here is a striking case. From 25 June to 1 July 2026, five of seven daily closes sat within 0.5% of it. We picked this case because it looked striking. The next card checks it.',
    },
    {
      title: 'We counted: round numbers',
      art: 'countBarsRound',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'One case can mislead, so we counted. Bitcoin had 525 swing points at prices above 20,000 between July 2021 and 20 December 2026. 12.2% sat within 50 of a multiple of 1,000. Luck alone gives about 10%: grids moved off the round numbers gave 7% to 12%. 9.9% sat within 250 of a multiple of 5,000. Gaps that small are weak evidence, and 12.2% is just above the luck range. A reason to look, not a rule.',
    },
    {
      title: 'What does the count say?',
      quiz: {
        question: 'In our count, how often did swing points land near round numbers?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Always, so round numbers always hold',
          'About as often as luck gives',
          'Far less often than luck gives',
        ],
        correct: 1,
        explain:
          '12.2% against the 10.0% luck gives, and 9.9% against 10.0%, are close enough that luck explains them. Grids moved off the round numbers gave between 7% and 12%. So watching round prices is fine, but the count shows no rule. The 60,000 case was one case we picked because it looked striking.',
      },
    },
    {
      title: 'A floor becomes a ceiling',
      chart: BTC_FLIP_FULL_2025,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'When a level breaks, it may switch jobs: a [[flip|role-flip]]. Bitcoin’s floor zone, 114,711.90 to 116,100.10, closed under on 1 August 2025. On 4, 5 and 6 August price climbed back into it, but no high passed 116,100.10: a ceiling for three days. On 7 August a close of 117,456.70 ended it. One case, seen in hindsight (Lesson 15).',
      analogy: {
        who: 'tick',
        text: 'Think of it as one slab: the floor above is the ceiling below. Unlike a slab, a level can fade.',
      },
    },
    {
      title: 'Match: description to name',
      quiz: {
        format: 'match',
        question: 'Match each description to its name.',
        presenter: { who: 'tock', mood: 'calm', pose: 'point' },
        pairs: [
          { term: 'Zone', meaning: 'A band around three highs' },
          { term: 'Round number', meaning: 'A price like 60,000.00' },
          { term: 'Flip', meaning: 'A broken floor that now acts as a ceiling' },
          { term: 'Too early to call', meaning: 'A single touch' },
        ],
        options: [],
        correct: 0,
        explain:
          'A zone is a band around the touches. A round number is a price people like to name. A flip is a broken level switching jobs. One touch is only one turn, so from Lesson 37 it is too early to call it a level.',
      },
    },
    {
      title: 'Draw a zone, in order',
      quiz: {
        format: 'order',
        question: 'Put the steps for drawing a zone in order.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'List the prices of every touch',
          'Find the lowest and the highest of them',
          'Draw the band between those two',
          'Watch where each day closes',
          'Call it broken only after a close beyond the band',
        ],
        options: [],
        correct: 0,
        explain:
          'You need the touches before you can find the lowest and highest. The band comes from those two prices. Only a drawn band can be watched, and by our rule a close, not a wick, decides whether it broke (Lesson 32: a wick is no break).',
      },
    },
    {
      title: 'We counted: did the level hold?',
      art: 'countBarsHold',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'We counted 92 times price came back to a level with three or more touches (Bitcoin, Solana, Chainlink, 2021 to 2026). Three days on, 53% had no close beyond it; five days on, 37%. At ordinary prices 3% above and below each level, with no turn marked: 52% and 44%. So levels held about as often as ordinary prices. Small sample. A level is a place to look and plan from, not a promise (Lessons 39 and 40).',
    },
  ],
  // Your call, after the last card: "it must bounce at exactly 60.00"
  momentAfter: 12,
  moment: {
    context:
      'SunCoin (made up) has fallen toward 60.00, and its zone runs from 59.50 to 60.50. Zoe’s friend Max says: “It is a round number, so it must bounce at exactly 60.00.” Zoe could buy at 60.00 with a stop at 59.90.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Treat 60.00 as a place to watch, with a small size and a stop beyond the zone',
      'Buy at 60.00 with the stop at 59.90, because round numbers must hold',
      'Skip it, because round numbers never matter',
    ],
    correct: 0,
    explain:
      'Our counts found swing points near round numbers about as often as luck gives, and levels holding about as often as spots 3% away, so 60.00 is a place to watch, not a promise. A stop at 59.90 sits inside that zone, only 0.17% from 60.00, and Bitcoin’s 14 July peak went 1.9% over the band’s top. “Never matter” throws away that people do watch round prices.',
  },
  checks: [],
  notePrompt: 'In your own words: why is a level a band and not a line?',
  canDo: [],
  recap: {
    title: 'A level is a band, not a line',
    points: [
      { text: 'Draw a level as a band, from its lowest touch to its highest.' },
      { text: 'A wick can cross a band. A close decides.' },
      {
        text: 'Round numbers get watched, but turns near them showed up about as often as luck gives.',
      },
      { text: 'A broken floor can become a ceiling for a while.' },
      { text: 'In our count, levels held about as often as ordinary prices: a place to look.' },
    ],
    highlight: {
      text: 'You can now draw a level as a band and say what a break needs. Next up: Lesson 39.',
    },
  },
  access: FREE,
};

// ─── Lesson 39 — Through the level, or back again? (chapter 11, 2026-12-21) ──────
// Fact-checked text note 158 (outline notes 146). Owns `breakout`, `false-breakout` and `retest`. No practice
// (a "mark the break" tour is not built: practice tour pending), so no Try it. Real figures, Bybit public v5
// kline, spot, daily, UTC, re-fetched 2026-12-21: the zone 119,800.00 to 120,957.70 (Lesson 38); closes 12 Aug
// 2025 120,146.40 (0.122% over 120,000, the first close at or above 120,000 in our data, which starts 5 Jul
// 2021), 13 Aug 123,319.00 (2,361.30 over the top, / 120,957.70 = 0.019522 = 1.95%), 14 Aug 118,292.80
// (-2,664.90 against the top; against the 13 Aug close -5,026.20, / 123,319.00 = -4.08%), 19 Aug 112,871.80
// (-8.47% against 13 Aug). Solana spot: highs 3, 6, 11 Sep 2026 105.92, 107.37, 105.78; 18 Sep close 112.74
// (5.37 over, 5.00%), 20 Sep low 107.42 (0.05 over the top) close 111.17, 21 Sep close 118.92. Volumes over the
// mean of the five days before: SOL 18 Sep 1,208,858 / 464,450.8 = 2.60x; BTC 13 Aug 9,927.5 / 6,993.9 = 1.42x.
// The counts (95 breakouts, 45 false; 25 of 40 under 1% beyond, 20 of 55 the rest; volume 19 of 53, 17 of 27,
// 9 of 15) come from the fact check's script (`cnt.py`, same day); the p-values stay in the notes. The SOL scene
// starts 31 Aug (its highs then are under the ceiling's top), so Lesson 40 can share it.

const BTC_FAKE_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-08-12',
  bars: 16,
  markers: [{ date: '2025-08-12', text: 'Close 120,146.40', position: 'above' }],
  planLine: { price: 120_000, label: 'Zoe’s line' },
  label:
    'Bitcoin spot daily candles from 28 July to 12 August 2025, the last one closing just above a line at 120,000.',
  fallback: 'closeAbove',
};

const BTC_ZONE_TOP_2025: ChartScene = {
  ...BTC_FAKE_2025,
  planLine: { price: 120_957.7, label: 'Top of the zone' },
  label:
    'Bitcoin spot daily candles from 28 July to 12 August 2025, the last one closing just above 120,000 and still under 120,957.70, the top of the zone.',
};

const BTC_FALSE_2025: ChartScene = {
  ...BTC_ZONE_TOP_2025,
  end: '2025-08-14',
  bars: 18,
  markers: [
    { date: '2025-08-13', text: 'Close 123,319.00', position: 'above' },
    { date: '2025-08-14', text: 'Close 118,292.80', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 28 July to 14 August 2025: a close above the ceiling on 13 August, then a close back under it on 14 August.',
  fallback: 'breakBack',
};

const BTC_BUY_2025: ChartScene = {
  ...BTC_ZONE_TOP_2025,
  end: '2025-08-22',
  bars: 26,
  markers: [],
  freezeAt: '2025-08-13',
  label:
    'Bitcoin spot daily candles from 28 July to 13 August 2025 under a dashed line at 120,957.70, the top of the zone, the last day closing above it; once answered, on to 22 August.',
  fallback: 'breakBack',
};

const BTC_SELL_2025: ChartScene = { ...BTC_BUY_2025, freezeAt: '2025-08-14' };

const SOL_RETEST_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-09-21',
  bars: 22,
  markers: [
    { date: '2026-09-18', text: 'Close 112.74', position: 'above' },
    { date: '2026-09-20', text: 'Retest', position: 'below' },
    { date: '2026-09-21', text: '', position: 'above' },
  ],
  planLine: { price: 107.37, label: 'Top of the zone' },
  label:
    'Solana spot daily candles from 31 August to 21 September 2026: a close above a ceiling on 18 September, a return to it on 20 September, then a higher close.',
  fallback: 'breakRetest',
};

const lessonBreakouts: Lesson = {
  id: 'lesson-breakouts',
  number: 39,
  title: 'Through the level, or back again?',
  stage: 'Floors and ceilings',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'A close above the line',
      chart: BTC_FAKE_2025,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'On 12 August 2025, Bitcoin’s daily candle closed at 120,146.40 on Bybit’s spot market. Zoe’s line from Lesson 38 sat at 120,000. It was the first daily close above 120,000 in our data, which starts in 2021. Her phone fills with messages saying “It’s through!” Is it? And how could she tell a real break from a fake one before she puts money in?',
    },
    {
      title: 'What you will learn',
      art: 'peekBreakouts',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What counts as a break through a level',
        'What a false break is',
        'How often breaks failed in our count',
        'What a retest shows',
      ],
    },
    {
      title: 'What counts as a break',
      chart: BTC_ZONE_TOP_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 38, the ceiling is a zone: 119,800.00 to 120,957.70. A [[breakout|breakout]] is a close beyond the zone, not a wick poking out of it. The 12 August close was only 0.12% over Zoe’s line and still inside the zone, so it is not a break yet. Through the bottom of a floor zone, the same idea is called a breakdown.',
    },
    {
      title: 'Why a break can run',
      art: 'stopsBeyond',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Why can a price run once through? Many traders park a stop just beyond a level (Lesson 21: a stop is a trigger). Above a ceiling, the stops waiting are buys: a short seller’s way out. When price reaches them, they trigger and buy at market. That pushes price further up, which can trigger the next ones: a loop like Lesson 20’s. A study of currency orders found stops bunched beyond round numbers. Not crypto, and a tendency.',
    },
    {
      title: 'Which day is a break?',
      quiz: {
        context:
          'SunCoin is made up. Its ceiling line sits at 40.00 and its zone runs from 39.60 to 40.40.',
        question: 'Which of these days is a break?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A wick to 41.20 that closes at 39.90',
          'A close at 40.30',
          'A close at 40.90',
          'A high of 41.00 that closes at 40.10',
        ],
        correct: 2,
        explain:
          'A break needs a close beyond the zone’s top, 40.40. Only 40.90 is over it. The wick to 41.20 and the high of 41.00 went out and closed back inside. The close at 40.30 passed the 40.00 line but is still inside the zone.',
      },
    },
    {
      title: 'Through the door, and back',
      chart: BTC_FALSE_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 13 August the close was 123,319.00, a break. On 14 August it was 118,292.80, back under the whole zone. A break that closes back under the top (for a floor, back over the bottom) within three days is a [[false breakout|false-breakout]], in our rule.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a swing door: you push through, and it can swing back before you are clear. It stops matching here: a door has a spring, and a price has none.',
      },
    },
    {
      title: 'Math: how far, and back',
      chart: BTC_FALSE_2025,
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Let’s do the math: how far over the top was the 13 August close, and how far back was the next one?',
      math: {
        who: 'tick',
        steps: [
          { label: 'Beyond the top', sum: '123,319.00 − 120,957.70 = 2,361.30' },
          { label: 'As a share', sum: '2,361.30 ÷ 120,957.70 ≈ 0.0195' },
          { label: 'As a percent', sum: '0.0195 × 100 ≈ 1.95' },
          { label: 'Next close vs the top', sum: '118,292.80 − 120,957.70 = −2,664.90' },
        ],
        answer:
          'The 13 August close was about **1.95%** over the top. The next close was 2,664.90 back under it.',
      },
    },
    {
      title: 'Buy or sell: 13 August',
      quiz: {
        format: 'buy-sell',
        plan: 'Your plan: buy on the first close above 120,957.70, the top of the zone. Today, 13 August, closed at 123,319.00.',
        question: 'What does your plan say to do?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['Buy', 'Sell'],
        correct: 0,
        explain:
          'The plan said buy on a close above 120,957.70, and today closed 2,361.30 above it. You do not have to guess what happens next: the rule was written before today, and it says buy. Nothing here says the break will hold.',
        chart: BTC_BUY_2025,
      },
    },
    {
      title: 'Buy or sell: 14 August',
      quiz: {
        format: 'buy-sell',
        plan: 'You bought at about 123,319.00 by that plan. Your plan: sell if a later close is back under 120,957.70, a rule on the close, not a stop that fires on a touch. Today, 14 August, closed at 118,292.80.',
        question: 'What does your plan say to do?',
        presenter: { who: 'tick', mood: 'frank', pose: 'point' },
        options: ['Buy', 'Sell'],
        correct: 1,
        explain:
          'Today closed 2,664.90 under 120,957.70, so the plan says sell. That is a loss of about 5,026.20 a coin, 4.1%, before fees. A rule can be wrong and still do its job: it sets how far a loss may run. On 19 August the close was 112,871.80, 8.5% under 13 August’s. That is hindsight (Lesson 15): on the day, nobody knew.',
        chart: BTC_SELL_2025,
      },
    },
    {
      title: 'We counted: breakouts',
      art: 'countBarsBreak',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'We counted breakouts on Bitcoin, Solana and Chainlink daily candles since 2021. A level here is three or more turns at about the same price. False: a close back under the top within three days. Of 95 breakouts, 45 were false (47%). Of the 40 that closed under 1% beyond the level, 25 were (63%). Of the other 55, 20 were (36%). We tried several cuts, so a gap this size can be luck. Our recipe, overlapping days.',
    },
    {
      title: 'The retest',
      chart: SOL_RETEST_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'After a spike in late August, Solana’s highs on 3, 6 and 11 September 2026 made a ceiling zone, 105.78 to 107.37. On 18 September it closed at 112.74, 5.00% over the top. On 20 September it came back down to the old level: low 107.42, only 0.05 over the top, close 111.17. A [[retest|retest]] is a return to the old level to see if it holds. This one held, and 21 September closed at 118.92. Another can fail.',
    },
    {
      title: 'A loud candle: one input',
      art: 'volumeBreaks',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'From Lesson 36, [[relative volume|relative-volume]] sets a day against the five days before. Solana’s break traded 2.60 times its usual, Bitcoin’s false break 1.42 times. In our count, breaks at 1.5 times or more were false 19 of 53 times (36%); all the rest, 26 of 42 (62%). Louder breaks failed less often, but the sample is small and a gap this size can be luck. Like the size of the close, volume is a clue, one input.',
    },
    {
      title: 'Which signs make a break more believable?',
      quiz: {
        format: 'pick',
        question: 'Which three signs make a break more believable? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'A close well beyond the zone', icon: 'pin', right: true },
          { label: 'Later closes stayed beyond', icon: 'repeat', right: true },
          { label: 'A retest held the old level', icon: 'link', right: true },
          { label: 'A wick went through', icon: 'lightning', right: false },
          { label: 'A friend is sure', icon: 'people', right: false },
          { label: 'The volume bar is green', icon: 'pie', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A close well beyond the zone, later closes that stay beyond and a retest that holds can all be read on the chart. In our count, closes under 1% beyond failed more often (25 of 40 against 20 of 55): a clue, not proof. A wick is not a close. A friend’s certainty is not evidence. A bar’s colour copies its candle (Lesson 36), so green says nothing about the next day.',
      },
    },
    {
      title: 'Handle a break, in order',
      quiz: {
        format: 'order',
        question: 'Put the steps in order for handling a break.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        steps: [
          'Write your rule before the break',
          'Wait for a close beyond the zone',
          'Put the stop just back inside the zone',
          'Size the trade from that stop distance',
          'Place the order, only if your rule says go',
        ],
        options: [],
        correct: 0,
        explain:
          'The rule comes first (Lesson 32: choose it before). The close is the trigger. The stop and the size need an entry price, which exists only after the close. The stop comes first of the two, because its distance sets the size (Lesson 17); just under the zone’s top is the plan’s rule. A stop fires when the price touches it, a close rule only at the day’s end, so a retest wick can trigger a stop: that is its cost. The order is last, and only if the rule says go.',
      },
    },
  ],
  // Your call, after the last card: a thin Sunday break and a friend who says buy everything
  momentAfter: 13,
  moment: {
    context:
      'SunCoin is made up. The top of its ceiling zone is 52.00. On a quiet Sunday it closes at 52.16, 0.3% over the top. A friend texts: “It broke out! Buy everything now.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buy with all her money at once, before it runs away',
      'Wait for later closes beyond the zone, put the stop back inside it, and size small from that distance',
      'Sell short, because a Sunday break always fails',
    ],
    correct: 1,
    explain:
      'A close 0.3% over is a thin break, on a day when fewer people trade (Lesson 19). It is a clue, not proof. Waiting costs part of the move, and it buys a clearer sign (Lesson 32). Buying all at once with no stop treats a clue as a promise. “Always fails” turns a tendency into a law: in our count small breaks failed more often, not always.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart and find a ceiling that price closed above. Did it close back under the top within three days? Write the rule you would have used.',
  canDo: [],
  recap: {
    title: 'A break is a clue, not a promise',
    points: [
      { text: 'A break is a close beyond the zone, not a wick poking out.' },
      { text: 'A false breakout closes back under the top, within three days in our rule.' },
      { text: 'In our count, many breaks closed back under the top, so a break is a clue.' },
      { text: 'A retest is a return to the old level: it holds or it does not.' },
    ],
    highlight: {
      text: 'You can now say what counts as a break, and why the plan comes before it. Next up: a plan built on a level (Lesson 40).',
    },
  },
  access: FREE,
};

// ─── Lesson 40 — A plan built on a level (chapter 11, 2026-12-21) ──────
// Fact-checked text note 159 (outline notes 146). Adds no new term. No practice (a "plan on a level" tour is not
// built: practice tour pending), so no Try it. Real figures, Bybit public v5 kline, spot, daily, UTC, re-fetched
// 2026-12-21: floor zone 114,711.90 to 116,100.10 and ceiling zone 119,800.00 to 120,957.70 (Lesson 37's swing
// points); 21 Jul close 117,373.80; the plan 116,000.00 / 114,500.00 / 119,500.00 filled 15, 25 and 30 Jul (+3,500.00,
// +3,500.00, -1,500.00 a coin, stop hit 1 Aug); Solana ceiling top 107.37, 18 Sep close 112.74, 20 Sep low 107.42 and
// close 111.17, 21 Sep close 118.92; Bitcoin 13 Dec 2022 close 17,778.49 (2.08% over 17,415.91, 2.40x the five days
// before, back inside 15 Dec) and 8 Jan 2023 close 17,126.05 (0.42% over 17,054.50, 0.68x, 14 Jan 20,949.31, +22.3%).
// The Solana scene starts 31 Aug (28 and 30 Aug had highs over 107.37), as in Lesson 39.

const BTC_TWO_ZONES_2025: ChartScene = {
  ...BTC_RANGE_2025,
  markers: [{ date: '2025-07-21', text: 'Close 117,373.80', position: 'below' }],
  levels: [
    { price: 120_957.7, label: 'Ceiling' },
    { price: 119_800, label: '' },
    { price: 116_100.1, label: 'Floor' },
    { price: 114_711.9, label: '' },
  ],
  label:
    'Bitcoin spot daily candles from 8 to 31 July 2025 with a floor zone from 114,711.90 to 116,100.10 and a ceiling zone from 119,800.00 to 120,957.70, the last July days closing in the open space between them.',
  fallback: 'levelTrade',
};

const BTC_PLAN_2025: ChartScene = {
  ...BTC_TWO_ZONES_2025,
  end: '2025-08-02',
  bars: 26,
  markers: [
    { date: '2025-07-15', text: '1st', position: 'below' },
    { date: '2025-07-25', text: '2nd', position: 'below' },
    { date: '2025-07-30', text: '3rd', position: 'below' },
    { date: '2025-08-01', text: 'Stop', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 8 July to 2 August 2025 with the floor zone and the ceiling zone, three fills of a limit buy near 116,000 on 15, 25 and 30 July, and the stop hit on 1 August as price fell under the floor.',
};

const SOL_BREAK_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-09-27',
  bars: 28,
  markers: [{ date: '2026-09-18', text: 'Close 112.74', position: 'above' }],
  freezeAt: '2026-09-18',
  planLine: { price: 107.37, label: 'Old ceiling top' },
  label:
    'Solana spot daily candles from 31 August to 18 September 2026 under a dashed line at 107.37, the last day closing above it; once answered, on to 27 September.',
  fallback: 'breakRetest',
};

const SOL_RETEST_PLAN_2026: ChartScene = {
  ...SOL_BREAK_2026,
  markers: [
    { date: '2026-09-18', text: 'Close 112.74', position: 'above' },
    { date: '2026-09-20', text: 'Low 107.42', position: 'below' },
  ],
  freezeAt: '2026-09-20',
  label:
    'Solana spot daily candles from 31 August to 20 September 2026 over a dashed line at 107.37: a close above it on 18 September, then a low of 107.42 on 20 September; once answered, on to 27 September.',
};

const BTC_DEC_2022: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2022-12-17',
  bars: 17,
  markers: [{ date: '2022-12-13', text: '', position: 'above' }],
  planLine: { price: 17_415.91, label: 'Ceiling top' },
  label:
    'Bitcoin daily candles, 1 to 17 December 2022: a close over a ceiling at 17,415.91, back under it two days later.',
  fallback: 'breakBack',
  beside: {
    symbol: 'BTCUSDT',
    category: 'spot',
    end: '2023-01-14',
    bars: 28,
    markers: [{ date: '2023-01-08', text: '', position: 'above' }],
    planLine: { price: 17_054.5, label: 'Ceiling top' },
    label:
      'Bitcoin daily candles, 18 December 2022 to 14 January 2023: a close just over a ceiling at 17,054.50, then a climb.',
    fallback: 'closeAbove',
  },
};

const lessonLevelPlan: Lesson = {
  id: 'lesson-level-plan',
  number: 40,
  title: 'A plan built on a level',
  stage: 'Floors and ceilings',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Between the two zones',
      chart: BTC_TWO_ZONES_2025,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Three weeks of Bitcoin, with two zones drawn on them: a floor near 115,000 and a ceiling near 120,000. On 21 July 2025 the price closed at 117,373.80, in the open space between them. A friend texts Zoe: “Buy now, it looks cheap!” She is tempted. Before she clicks, the zones can answer one question: is this a good place to buy, or only a crowded one?',
    },
    {
      title: 'What you will learn',
      art: 'peekLevelPlan',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Two plans for one level',
        'Where the stop goes',
        'Where the target goes',
        'Why the middle of the room is a poor place',
      ],
    },
    {
      title: 'Two plans for one level',
      art: 'levelTrade',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A level is a place to look; a plan says what you do there, chosen before, as in Lesson 28. A bounce plan: buy near the floor and aim for the ceiling. A break plan, from Lesson 39: wait for a close beyond the ceiling and buy then, with the stop back inside the zone. Use one plan for each sum you set aside, never both on the same coins. Start with the bounce plan: its stop is close.',
    },
    {
      title: 'Build the bounce plan',
      art: 'levelTrade',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Three prices, all read off the zones. Entry: a limit order (Lesson 13) just under the floor zone’s top, 116,000.00. Stop: just under the zone’s bottom, 114,500.00; from Lesson 32, a stop sits just beyond the level, and on Spot it goes in the Exits section (Lesson 21). Target: just under the ceiling zone’s bottom, 119,500.00 (Lesson 22). A turn can come a little early, so the target sits just short.',
    },
    {
      title: 'Match: job to place',
      quiz: {
        format: 'match',
        question: 'Match each part of the bounce plan to its place.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        pairs: [
          { term: 'Entry', meaning: 'A limit buy near the floor' },
          { term: 'Stop', meaning: 'Just beyond the zone’s far edge' },
          { term: 'Target', meaning: 'Just short of the next ceiling' },
          { term: 'Price in the middle of the room', meaning: 'Wait for a better price, or skip' },
        ],
        options: [],
        correct: 0,
        explain:
          'The entry waits near the floor, where the stop can sit close. The stop goes just beyond the zone’s far edge, so a dip into the zone does not fire it and a real break does. The target sits just short of the ceiling zone, because a turn can come a little early. In the middle, the stop is far and the target near: the next card puts numbers on that.',
      },
    },
    {
      title: 'Math: floor against middle',
      art: 'rewardRisk',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      text: 'Same chart, same stop, same target. Only the entry changes: 116,000.00 at the floor, 117,500.00 about where 21 July closed. Stop 114,500.00, target 119,500.00. Fees (0.1% each way on Spot) and a worse fill are left out.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Risk at the floor', sum: '116,000.00 − 114,500.00 = 1,500.00' },
          { label: 'Reward at the floor', sum: '119,500.00 − 116,000.00 = 3,500.00' },
          { label: 'Reward ÷ risk, floor', sum: '3,500.00 ÷ 1,500.00 ≈ 2.33' },
          { label: 'Risk in the middle', sum: '117,500.00 − 114,500.00 = 3,000.00' },
          { label: 'Reward in the middle', sum: '119,500.00 − 117,500.00 = 2,000.00' },
          { label: 'Reward ÷ risk, middle', sum: '2,000.00 ÷ 3,000.00 ≈ 0.67' },
        ],
        answer:
          '**2.33 to 1** at the floor, **0.67 to 1** in the middle: same chart, same stop, same target.',
      },
    },
    {
      title: 'Where would you rather buy?',
      quiz: {
        context:
          'Made-up SunCoin has a floor zone of 39.00 to 40.00 and a ceiling zone of 49.00 to 50.00. Your plan: stop 38.50, target 48.50.',
        question: 'Where do you want to enter?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          '44.50, in the middle of the room',
          '48.00, near the ceiling',
          '40.00, with a limit order at the top of the floor zone',
          'It makes no difference, because the stop and target are the same',
        ],
        correct: 2,
        explain:
          'At 40.00 the risk is 1.50 and the reward 8.50, about 5.7 to 1. At 44.50 the risk is 6.00 and the reward 4.00, 0.67 to 1. At 48.00 the risk is 9.50 for a reward of 0.50. The stop and target stay put, but the entry sets how far each one is. A good ratio is not a promise that the floor holds.',
      },
    },
    {
      title: 'The same plan on three real days',
      chart: BTC_PLAN_2025,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'With [[hindsight|hindsight]], from Lesson 15. The plan: limit buy 116,000.00, stop 114,500.00, target 119,500.00, for one whole Bitcoin. Three fills: not a test. 15 July: filled, target reached by 16 July, +3,500.00. 25 July: filled, target reached 27 July, +3,500.00. 30 July: filled, stop hit 1 August, −1,500.00. Per coin, before fees. The first two fills came before both zones could be drawn. The third came on the day the second zone was confirmed, and it lost.',
    },
    {
      title: 'A level that slopes',
      art: 'slopingFloor',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 32, a [[trend line|trend-line]] joins swing lows; the Trend Line tool in the left toolbar draws one. A rising line works like a floor that climbs, with the same cautions: a tendency, a zone and not a thin line, and a close under it is a warning. More on trends later.',
      analogy: {
        who: 'tock',
        text: 'Think of it as the floor of a rising elevator. It stops matching here: that floor is solid, and a price can fall straight through.',
      },
    },
    {
      title: 'What is 107.37 now?',
      quiz: {
        question:
          'Solana’s ceiling zone reached its top at 107.37. On 18 September 2026 the day closed at 112.74, above it. What can 107.37 be now?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: [
          'A floor, for a while',
          'Still only a ceiling',
          'A floor that cannot fail',
          'Nothing: a broken level is gone',
        ],
        correct: 0,
        explain:
          'From Lesson 38, a ceiling that price has closed above can act as a floor, for a while: that is a flip. It can also fail. “Still only a ceiling” ignores the close above it, “cannot fail” turns a tendency into a law, and “gone” ignores that traders still look at the old price.',
        chart: SOL_BREAK_2026,
      },
    },
    {
      title: 'Buy or sell: the retest',
      quiz: {
        format: 'buy-sell',
        plan: 'Your plan: buy when a day’s low comes within 1% of the old ceiling’s top and it still closes above 107.37. Sell (close your coins) if a close is back under it. Today, 20 September, the low was 107.42 and the close 111.17.',
        question: 'What does the plan say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: ['Buy', 'Sell'],
        correct: 0,
        explain:
          'The low of 107.42 came back to within 0.05 of the old top, 107.37: a retest, from Lesson 39. The day then closed above it, at 111.17, so the plan says buy and keeps the sell rule for a close back under 107.37. What happened next: 21 September closed at 118.92, 7.0% above that day’s close. The plan does not depend on it, and another retest can fail. No plan promises this.',
        chart: SOL_RETEST_PLAN_2026,
      },
    },
    {
      title: 'Two breaks, two endings',
      chart: BTC_DEC_2022,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'One pair, picked after the fact: not a test. Left, 13 December 2022: a close 2.08% over the top, on 2.40 times its usual volume, back under the top two days later. Right, 8 January 2023: a close only 0.42% over, on 0.68 times, then 22.3% higher in six days. Lesson 39’s count found small margins failed more often; this pair went the other way. Neither ending could be read in advance: a stop and a small size protect you.',
    },
    {
      title: 'Put the plan together',
      quiz: {
        format: 'order',
        question: 'Drag the five steps of a level plan into the order you do them.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'Find the level',
          'Draw it as a zone',
          'Pick bounce or break',
          'Write entry, stop, target and size',
          'Check reward against risk',
        ],
        options: [],
        correct: 0,
        explain:
          'The zone comes first, because every price of the plan is read off its edges. The choice of bounce or break comes before the prices, since each plan has its own entry. Size comes from the stop distance (Lesson 17), so it follows the stop. The reward against risk check needs all three prices, so it is last, and the order button comes only after it (Lesson 28).',
      },
    },
  ],
  // Your call, after the last card: a level with a ceiling just above it
  momentAfter: 12,
  moment: {
    context:
      'Made-up SunCoin sits at its floor zone, 39.00 to 40.00. Zoe would buy at 40.00 with a stop at 38.50. But an old ceiling sits at 41.50, just above, so her target can only be 41.50. The risk is 1.50 and the reward is 1.50. A friend says: “It always bounces here, buy.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buy anyway, because the floor is right there',
      'Wait for a better price, or skip this one',
      'Widen the stop to 36.00 so it feels safer',
    ],
    correct: 1,
    explain:
      'At 1 to 1 she has to win half the time just to break even, before fees, and more than half once fees count. Waiting for a price closer to the floor, or skipping, keeps the plan honest; skipping is a choice, not a failure. Widening the stop to 36.00 makes the risk 4.00 against a reward of 1.50, worse than before, and “always” is a feeling, not a count.',
  },
  checks: [],
  notePrompt:
    'Open any chart. Mark a floor and a ceiling as zones, then write an entry, a stop and a target for a bounce. What is the reward against risk?',
  canDo: [],
  recap: {
    title: 'A plan built on a level',
    points: [
      { text: 'A bounce plan reads its entry, stop and target off the zones.' },
      { text: 'Check reward against risk before the click.' },
      { text: 'The middle of the room is a poor place to buy.' },
      { text: 'A break is a clue, not a sure sign.' },
    ],
    highlight: {
      text: 'You can now build a plan from a floor and a ceiling and say where not to buy. Next up: the checkpoint on floors and ceilings.',
    },
  },
  access: FREE,
};

// ─── Lesson 41 — Dips in a climb, bounces in a fall (chapter 12, 2026-12-21) ─────────────────────────
// Fact-checked text note 160 (outline notes 147). Owns `pullback` and `relief-rally`. Real scenes: Bybit spot
// daily candles (UTC), every figure recomputed 2026-12-21. The Wyckoff-style cycle belongs to Lesson 42 and is
// not touched here. No practice offer: no trade action is taught.

const BTC_DIP_2024: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2024-12-10',
  bars: 37,
  markers: [
    { date: '2024-11-04', text: 'Low 66,830.44', position: 'below' },
    { date: '2024-11-22', text: '99,593.20', position: 'above' },
    { date: '2024-11-26', text: 'Dip low 90,777.61', position: 'below' },
    { date: '2024-12-05', text: '104,285.37', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 4 November to 10 December 2024: a climb to 99,593.20, a dip to 90,777.61, then a new high at 104,285.37.',
  fallback: 'dipOrTurn',
};

const BTC_BOUNCE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-12-05',
  bars: 39,
  markers: [
    { date: '2026-11-04', text: 'High 81,195.70', position: 'above' },
    { date: '2026-11-21', text: 'Low 55,120.00', position: 'below' },
    { date: '2026-11-23', text: 'High 64,593.00', position: 'above' },
  ],
  freezeAt: '2026-11-25',
  label:
    'Bitcoin spot daily candles from 28 October to 25 November 2026: lower highs at 81,977.30, 81,195.70 and 64,593.00, a low at 55,120.00.',
  fallback: 'dipOrTurn',
};

const BTC_BOUNCE_HIGHS_2026: ChartScene = {
  ...BTC_BOUNCE_2026,
  markers: [
    { date: '2026-10-29', text: 'High 81,977.30', position: 'below' },
    ...BTC_BOUNCE_2026.markers,
  ],
};

const BTC_BOUNCE_NEXT_2026: ChartScene = {
  ...BTC_BOUNCE_2026,
  markers: [
    { date: '2026-11-21', text: 'Low 55,120.00', position: 'below' },
    { date: '2026-12-03', text: 'Close 52,851.10', position: 'above' },
  ],
  // The last lower high is a line here: its label sat on the close's
  planLine: { price: 64_593, label: 'Last lower high' },
  freezeAt: undefined,
  label:
    'Bitcoin spot daily candles from 28 October to 5 December 2026: no close above 64,593.00, then a close at 52,851.10 under the 55,120.00 low.',
};

const lessonDipBounce: Lesson = {
  id: 'lesson-dip-bounce',
  number: 41,
  title: 'Dips in a climb, bounces in a fall',
  stage: 'Dips, bounces and cycles',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'The long line, then a bounce',
      chart: BTC_BOUNCE_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe opens a Bitcoin chart. Bitcoin fell 32.1%, from 81,195.70 on 4 November 2026 to 55,120.00 on 21 November (the long wick of Lesson 30). On 23 November its high was 64,593.00, 17.2% above that low. Zoe says: “Up 17% in two days. Is the fall over?” The chart stops on 25 November. What would you say?',
    },
    {
      title: 'What you will learn',
      art: 'peekDips',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How to tell a dip in a climb from a turn',
        'What a bounce inside a fall looks like',
        'Why the last swing point decides, not the size',
        'Why a big bounce is no all clear',
      ],
    },
    {
      title: 'A dip inside a climb',
      chart: BTC_DIP_2024,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 31, a climb is a staircase. A dip in it that stays above the last swing low is a [[pullback|pullback]]. Many traders call a dip under 10% a pullback and a deeper one a correction; that line is habit, not law. Bitcoin rose 49.0%, from 66,830.44 on 4 November 2024 to 99,593.20 on 22 November. It dipped to 90,777.61 on 26 November, then made a new high on 5 December. On the day, nobody knew that.',
    },
    {
      title: 'Math: how much it gave back',
      chart: BTC_DIP_2024,
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. How much of the climb did the dip give back? Real Bybit spot figures.',
      math: {
        who: 'tick',
        steps: [
          { label: 'The climb', sum: '99,593.20 − 66,830.44 = 32,762.76' },
          { label: 'The dip', sum: '99,593.20 − 90,777.61 = 8,815.59' },
          { label: 'Share given back', sum: '8,815.59 ÷ 32,762.76 ≈ 0.269' },
          { label: 'As a percent', sum: '0.269 × 100 = 26.9' },
        ],
        answer:
          'The dip gave back about **27%** of the climb. Its low stayed far above the last swing low, 66,830.44.',
      },
    },
    {
      title: 'Dip or turn?',
      quiz: {
        question:
          'A made-up coin, SunCoin, has been climbing. Its last swing low is 62.00. On two different days it falls. Day A closes at 65.00. Day B closes at 61.00. Which one is still a dip inside the climb?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'Both: any fall in a climb is a dip',
          'Neither: a dip never closes lower',
          'Day A, closing at 65.00',
          'Day B, closing at 61.00',
        ],
        correct: 2,
        explain:
          'Day A closed above the last swing low, 62.00, so the staircase is whole: a pullback. Day B closed under it, a first sign of a turn (Lessons 31 and 32). That is a warning, not proof. The size of a dip does not decide it: the last swing low does.',
      },
    },
    {
      title: 'A bounce inside a fall',
      chart: BTC_BOUNCE_HIGHS_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Turn it upside down. In a fall, any rise inside it is a bounce. A bounce that stops under the last lower high is a [[relief rally|relief-rally]]. Bitcoin’s swing highs fell: 81,977.30 on 29 October, 81,195.70 on 4 November, 64,593.00 on 23 November. Its lows fell too. The 17.2% rise stopped 20.4% under the 4 November high.',
    },
    {
      title: 'The fence',
      art: 'dipOrTurn',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'One test covers both: the last swing point, never the size. In a climb it is the last swing low; in a fall, the last lower high.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a fence at that price. Inside it, a move is a dip or a bounce. A close beyond is a first sign of a change, not proof. Where it stops matching: a price can step over a fence and back, so wait for a close (Lesson 32).',
      },
    },
    {
      title: 'Which one is the bounce?',
      quiz: {
        question:
          'Two weeks of SunCoin (made up). Week P: swing highs 70, 66, 62; swing lows 58, 54, 50; now a rise to 58. Week Q: swing highs 50, 54, 58; swing lows 44, 48, 52; now a fall to 54. Which move is a bounce inside a fall?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: ['The rise in Week P', 'The fall in Week Q', 'Both of them', 'Neither of them'],
        correct: 0,
        explain:
          'Week P has lower highs and lower lows (a downtrend, Lesson 31), and its rise to 58 stops under the last lower high, 62: a relief rally. Week Q has higher highs and higher lows, and its fall to 54 stays above the last swing low, 52: a pullback, not a bounce.',
      },
    },
    {
      title: 'Math: how much of the fall came back',
      chart: BTC_BOUNCE_2026,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. Bitcoin fell from 81,195.70 (4 November 2026) to 55,120.00 (21 November), then bounced to 64,593.00 (23 November). The 17% of the first card is the rise measured from the low. This sum asks how much of the fall’s size came back. Real Bybit spot figures.',
      math: {
        who: 'tock',
        steps: [
          { label: 'The fall', sum: '81,195.70 − 55,120.00 = 26,075.70' },
          { label: 'The bounce', sum: '64,593.00 − 55,120.00 = 9,473.00' },
          { label: 'Share that came back', sum: '9,473.00 ÷ 26,075.70 ≈ 0.363' },
          { label: 'As a percent', sum: '0.363 × 100 = 36.3' },
        ],
        answer: 'About **36%** of the fall came back. Most of it had not.',
      },
    },
    {
      title: 'What happened next',
      chart: BTC_BOUNCE_NEXT_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Now [[hindsight|hindsight]], from Lesson 15. From 24 November to 20 December, Bitcoin never closed above 64,593.00. On 3 December it closed at 52,851.10, the first close under the 55,120.00 low. By 20 December it closed at 46,444.30. This is one chart, not a rule, and the chart does not say why. On 25 November, nobody could know any of it.',
    },
    {
      title: 'Match: name to scene',
      quiz: {
        format: 'match',
        question: 'Match each name to what it describes.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'Pullback', meaning: 'A dip in a climb that stays above the last swing low' },
          { term: 'Relief rally', meaning: 'A rise in a fall that stops under a lower high' },
          {
            term: 'A close under the last swing low, in a climb',
            meaning: 'A first sign the climb may be turning',
          },
          {
            term: 'A close above the last lower high, in a fall',
            meaning: 'A first sign the fall may be tiring',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'A pullback and a relief rally stay inside the fence, in a climb and in a fall. A close beyond the fence is a first sign of a change in either direction: a warning to look again, not proof (Lesson 32).',
      },
    },
    {
      title: 'Which signs say “bounce”?',
      quiz: {
        format: 'pick',
        question:
          'A price rises after a long fall. Which three signs say it is a bounce inside the fall? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'It rose fast', icon: 'lightning', right: false },
          { label: 'The highs before it were each lower', icon: 'road', right: true },
          { label: 'A friend is sure it is over', icon: 'people', right: false },
          { label: 'It stops under the last lower high', icon: 'pin', right: true },
          { label: 'The candles were green', icon: 'eye', right: false },
          {
            label: 'It stays under a line over the swing highs, from Lesson 32',
            icon: 'link',
            right: true,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'A bounce is judged by the swings before it, the last lower high, and a line over the highs from Lesson 32. How fast it rose, the colour of the candles and a friend’s certainty say nothing about whether the swing points have changed.',
      },
    },
    {
      title: 'Before the count: a guess',
      quiz: {
        question:
          'We looked for big bounces after big falls in Bitcoin, Solana and Chainlink daily closes: 40 of them. Take a guess: how many closed under the low close of the fall again within 60 days of the bounce’s top?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['About 1 in 8', 'About 1 in 2', 'About 4 in 5', 'All of them'],
        correct: 1,
        explain:
          'In our count, 19 of 40 did: about half. Not nearly all, and not nearly none, so a big bounce is no all clear and no sure failure either. The next card shows the count and how we made it.',
      },
    },
    {
      title: 'We counted',
      art: 'countBarsBounce',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Our rule, our sample. A big fall: a low close at least 30% under the highest close of the 90 days before. A bounce: a close at least 15% over that low within 30 days. We found 40 on three coins we chose, mostly Solana and Chainlink. Within 60 days of the bounce’s top, 19 closed under the low close again, 9 passed the old peak and 12 did neither. Small and overlapping: a clue, not a rule.',
    },
  ],
  // Your call, after the last card: the bounce of card 1, with no plan yet
  momentAfter: 13,
  moment: {
    context:
      'It is 25 November 2026, the chart of the first card. Zoe has no plan yet. The last swing low is 55,120.00 and the bounce’s top, now the last lower high, is 64,593.00. Paper money only.',
    question: 'What does Zoe do?',
    chart: BTC_BOUNCE_2026,
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buys now: it is up 17%, so the worst must be over',
      'Buys a little with no stop, so no plan is needed',
      'Waits for a close above 64,593.00, and writes the stop under 55,120.00 first',
      'Sells a coin she holds at a loss at once, because bounces fail',
    ],
    correct: 2,
    explain:
      'A close above the last lower high is the sign Lesson 32 asked for, and a stop under the last swing low says where the idea has failed (Lesson 28). Waiting can cost the first part of a real turn: that is the price of a rule. The count says a big bounce is no all clear, not that all fail. The plan decides, not the bounce.',
  },
  checks: [],
  notePrompt:
    'Open a daily chart of a coin you know on the Dashboard. Find its last swing low or last lower high. Is the latest move inside that price or beyond it?',
  canDo: [],
  recap: {
    title: 'Dip or turn?',
    points: [
      {
        text: 'A dip that stays above the last swing low is a pullback. A rise under a lower high is a relief rally.',
      },
      { text: 'The last swing point decides, not the size of the move.' },
      { text: 'A close beyond it is a first sign of a change, not proof.' },
      { text: 'In our count, a big bounce was no all clear.' },
    ],
    highlight: {
      text: 'You can now tell a dip from a turn by one price, not by how big it looks. Next up: Lesson 42, “Four seasons of a market”.',
    },
  },
  access: FREE,
};

// ─── Lesson 42 — Four seasons of a market (chapter 12, 2026-12-21) ─────────────────────────────────
// Fact-checked text note 161 (outline notes 147). Owns `market-cycle`, `accumulation`, `markup`,
// `distribution` and `markdown`: a four-part map (base, climb, stall, fall) that describes what price did and
// cannot promise what comes next. The Wyckoff-style names are hedged: two of them guess at who buys or sells,
// which a chart cannot show. One scene, Bitcoin spot daily candles (Bybit v5 kline, BTCUSDT, UTC days, fetched
// 2026-12-21; the open 21 Dec candle left out), cut with `end` and `bars`: base 5 Jul to 18 Aug 2026 (45 bars,
// 61,308.80 to 66,968.50), climb 19 Aug to 21 Sep (34 bars; 64,726.00 to 86,616.30: 21,890.30, 0.3382, 33.8%),
// stall 22 Sep to 28 Oct (37 bars, floor 79,217.90), fall 29 Oct to 20 Dec (53 bars so far, 77,984.20 to
// 46,444.30, −40.4%). Median daily volume 6,938 / 7,236 / 7,308 / 14,490 BTC; in money 445 / 574 / 620 / 893 M.
// No practice offer: no trade action is taught.

const BTC_CYCLE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-12-20',
  bars: 169,
  markers: [],
  label:
    'Bitcoin spot daily candles from 5 July to 20 December 2026, no marks: a quiet stretch, a climb, a flat stretch near the top, then a fall.',
  fallback: 'cycleLoop',
};

const BTC_CYCLE_CLIMB_2026: ChartScene = {
  ...BTC_CYCLE_2026,
  end: '2026-09-21',
  bars: 79,
  markers: [
    { date: '2026-07-21', text: '66,968.50', position: 'above' },
    { date: '2026-08-19', text: '69,338.40', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 21 September 2026: a sideways base, then a climb.',
};

const BTC_CYCLE_SUMS_2026: ChartScene = {
  ...BTC_CYCLE_CLIMB_2026,
  markers: [
    { date: '2026-08-18', text: '64,726.00', position: 'below' },
    { date: '2026-09-21', text: '86,616.30', position: 'above' },
  ],
};

const BTC_CYCLE_STALL_2026: ChartScene = {
  ...BTC_CYCLE_2026,
  end: '2026-10-28',
  bars: 116,
  markers: [
    { date: '2026-09-21', text: '87,401.90', position: 'above' },
    { date: '2026-10-24', text: '79,217.90', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 28 October 2026: after the climb, a sideways stall.',
};

const BTC_CYCLE_FALL_2026: ChartScene = {
  ...BTC_CYCLE_2026,
  markers: [
    { date: '2026-10-24', text: '79,217.90', position: 'above' },
    { date: '2026-10-29', text: '77,984.20', position: 'below' },
    { date: '2026-12-20', text: '46,444.30', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 20 December 2026: the stall’s floor breaks, then a fall that is still under way.',
};

const lessonMarketCycle: Lesson = {
  id: 'lesson-market-cycle',
  number: 42,
  title: 'Four seasons of a market',
  stage: 'Dips, bounces and cycles',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'One chart, four moods',
      chart: BTC_CYCLE_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'This is Bitcoin, day by day, from July to December 2026, with no marks on it. First it is quiet. Then it climbs. Then it goes flat near the top. Then it drops, and keeps dropping. One chart, four moods. If you had to give each part a name, what would you call it?',
    },
    {
      title: 'What you will learn',
      art: 'peekCycle',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'The four parts a market often moves through',
        'How a base turns into a climb',
        'How a stall turns into a fall, and why a pause can look the same',
        'Why the names come late, and no part has a fixed length',
      ],
    },
    {
      title: 'A map in four parts',
      art: 'cycleLoop',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'After a fall, price often goes sideways (Lesson 31). Bitcoin did, from 5 July to 18 August 2026: 45 days between 61,308.80 and 66,968.50, after a fall of about 29% (the 10 May close to the 30 June close). Call this a base. A base, a climb, a stall and a fall make one [[market cycle|market-cycle]]. Charts call a base [[accumulation|accumulation]]. That name guesses that buyers are quietly collecting, which a chart cannot show.',
    },
    {
      title: 'Think of it as seasons',
      art: 'seasons',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A map is easier to keep with a picture.',
      analogy: {
        who: 'tick',
        text: 'Think of it as the four seasons. A quiet winter is the base. Spring is the climb. A long summer is the stall. Autumn is the price fall. It stops matching here: seasons follow a calendar, and a market follows no clock. A part can run long, be skipped, or stop halfway.',
      },
    },
    {
      title: 'What comes after a base?',
      quiz: {
        question: 'In the four-part map, which part comes right after a base?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['A fall', 'A stall', 'A climb', 'Another base'],
        correct: 2,
        explain:
          'The map runs base, climb, stall, fall. A stall comes after a climb, and a fall after a stall. Real markets can skip a part, so this is the usual order, not a promise.',
      },
    },
    {
      title: 'Leaving the base upward',
      chart: BTC_CYCLE_CLIMB_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A climb starts when price closes above the top of the base. From Lesson 39, that is a [[breakout|breakout]]. The base’s top was 66,968.50. The first close above it came on 19 August: 69,338.40. The highs mostly stepped up (Lesson 31). Dips came on the way, like 6.4% from 28 August to 2 September, whose closes held above the 23 August swing low (a pullback, Lesson 41). Charts call a climb [[markup|markup]].',
    },
    {
      title: 'Math: how far it climbed',
      chart: BTC_CYCLE_SUMS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Here is the climb in numbers. Bitcoin closed at 64,726.00 on 18 August, the last day of the base. Its highest close of the climb came on 21 September: 86,616.30.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Rise', sum: '86,616.30 − 64,726.00 = 21,890.30' },
          { label: 'Divide by the start', sum: '21,890.30 ÷ 64,726.00 ≈ 0.3382' },
          { label: 'As a percent', sum: '0.3382 × 100 ≈ 33.8' },
        ],
        answer: 'From the 18 August close to the 21 September close, Bitcoin rose about **34%**.',
      },
    },
    {
      title: 'A stall after a climb',
      chart: BTC_CYCLE_STALL_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'After a climb, price can drift sideways: a stall. Bitcoin’s began on 22 September and lasted 37 days. No day went higher than 21 September’s 87,401.90. The highs sagged, from 87,285.70 on 23 September to 84,906.10 on 21 October. Lows on 8, 15 and 24 October, down to 79,217.90, made the floor (Lesson 37). A stall that breaks upward was only a pause. Charts call a stall [[distribution|distribution]]: a guess that sellers are quietly unloading, which a chart cannot show.',
    },
    {
      title: 'A stall, or only a pause?',
      quiz: {
        question:
          'SunCoin (made up) climbed from 40.00 to 60.00 over six weeks. It has moved sideways for five weeks, between 56.00 and 60.00, with no close beyond either edge. What is the honest label today?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A stall or a pause: only the break will tell',
          'A stall, so a fall is coming',
          'A pause, so the climb will resume',
          'A base, because it is sideways',
        ],
        correct: 0,
        explain:
          'A stall and a pause look the same inside the sideways stretch. A close above 60.00 would be a breakout, and a close under 56.00 a breakdown (both from Lesson 39). Until one comes, a label is a guess. A base follows a fall, and this stretch follows a climb.',
      },
    },
    {
      title: 'Leaving the stall downward',
      chart: BTC_CYCLE_FALL_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'A fall starts when price closes under the stall’s floor. From Lesson 39, that is a breakdown. The floor was 79,217.90, and the close on 29 October was 77,984.20. The swing highs then stepped down, each under the one before (Lesson 31). On 20 December the close was 46,444.30, about 40% under the 29 October close, and the fall may not be over. Charts call a fall [[markdown|markdown]]. Seeing it clearly now is [[hindsight|hindsight]], from Lesson 15.',
    },
    {
      title: 'Match: look to part',
      quiz: {
        format: 'match',
        question: 'Match each part to what it looks like.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'Base', meaning: 'Sideways after a fall' },
          {
            term: 'Climb',
            meaning: 'Highs mostly stepping up after leaving a base',
          },
          { term: 'Stall', meaning: 'Sideways after a climb' },
          { term: 'Fall', meaning: 'Highs stepping down after leaving a stall' },
        ],
        options: [],
        correct: 0,
        explain:
          'Two parts are sideways, and what came before tells them apart: a fall before a base, a climb before a stall. The other two are the stepping parts: mostly up after a base, down after a stall.',
      },
    },
    {
      title: 'How busy was each part?',
      art: 'phaseBars',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'From Lesson 36: volume is how much traded in a candle. Take each part’s middle day, with as many busier days as quieter ones. On Bybit it traded 6,938 Bitcoin in the base, 7,236 in the climb, 7,308 in the stall and 14,490 in the fall: about twice the stall. A lower price buys more coins for the same money, so in money the gap is smaller, about 1.4 times. One chart, one exchange: no rule.',
    },
    {
      title: 'Not on a calendar',
      art: 'cycleLengths',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A cycle has no clock. These four parts lasted 45, 34, 37 and 53 days so far. Real markets skip parts, repeat them or stop halfway. Even inside the climb, a close of 75,645.00 on 15 September fell under the 11 September low, 76,000.00, a sign of a broken staircase (Lesson 31). Six days later came the climb’s top. The labels are drawn afterwards: a map describes what price did, it cannot promise what comes next (Lesson 29).',
    },
    {
      title: 'What can you check to name a part?',
      quiz: {
        format: 'pick',
        question:
          'You want to name the part a chart is in. Which three things can you check on the chart? Pick three.',
        presenter: { who: 'tock', mood: 'calm', pose: 'point' },
        tiles: [
          { label: 'Where price came from', icon: 'road', right: true },
          { label: 'Sideways, or stepping up or down', icon: 'calendar', right: true },
          { label: 'Where the last swing low sits', icon: 'pin', right: true },
          { label: 'What big players are doing', icon: 'eye', right: false },
          { label: 'Today’s news', icon: 'note', right: false },
          { label: 'The colour of the last candle', icon: 'vote', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A name rests on what the chart shows: the move before, the shape of its highs and lows, and the last swing low. What big players are doing cannot be seen on a chart, today’s news is not a shape, and one candle’s colour says one day.',
      },
    },
  ],
  // Your call, after the last card: a quiet stretch at the top
  momentAfter: 13,
  moment: {
    context:
      'Zoe holds some coins that climbed for weeks. For a month price has gone sideways. A friend says, “This is the top. Sell everything now.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Sells everything now, because a quiet top always ends in a fall',
      'Keeps her plan: a stop-loss under the floor (Lesson 28), and decides when price closes beyond the edge',
      'Buys more, because it is quiet',
    ],
    correct: 1,
    explain:
      'A sideways stretch after a climb can be a stall or a pause, so the friend is guessing. A stop under the floor limits the damage if a fall starts, and waiting for a close beyond the edge lets the chart answer. Quiet is not a signal to buy.',
  },
  checks: [],
  notePrompt:
    'Open a chart you know. Which part does it look like it is in, and what would change your mind?',
  canDo: [],
  recap: {
    title: 'A map of four parts',
    points: [
      { text: 'A market often moves from a base, to a climb, to a stall, to a fall.' },
      {
        text: 'A climb starts at the first close above the base; a fall at the first close under the stall’s floor.',
      },
      { text: 'A sideways stretch after a climb is a stall or a pause until it breaks.' },
      { text: 'The names come after the fact, and each part lasts as long as it lasts.' },
    ],
    highlight: {
      text: 'You can now name the four parts of a cycle and say what starts a climb and a fall. Next up: Lesson 43, which way you lean when the chart is not sure.',
    },
  },
  access: FREE,
};

// ─── Lesson 43 — Which way do you lean? (chapter 12, 2026-12-21) ──────────────────────────────────────
// Fact-checked text note 162 (outline notes 147). Owns `bias`. The neutral-first rule is ours, and said so:
// "traders use other rules". Real scenes: Bybit spot daily candles (BTCUSDT, UTC days, fetched 2026-12-21; the open
// 21 Dec candle left out). 1 Oct 2024: close 60,812.41 under the 26 Sep swing low 62,676.36 (1,863.95, 0.0297,
// 2.97%), volume 1.69 times its five days before; the first close back over the low 6 Oct, a lower low 3 Oct and
// a lower high 7 Oct (a down pair by 9 Oct), then a close at 67,071.48 on 15 Oct over the old high 66,586.26.
// 16 Nov 2021: close 60,104.47 under 62,304.06 (2,199.59, 0.0353, 3.53%), volume 2.80 times; a lower high on
// 15 Nov 66,293.41, a lower low on 19 Nov 55,637.60; no close over 62,304.06 until 28 Feb 2024 (62,424.12). Our
// count (BTC, SOL, LINK daily, to 20 Dec 2026): 32 first closes under the last of three rising swing highs and
// lows; 14 closed 5% higher first and 18 lower within 30 days; with the last two, 37 and 35 of 73. The falling
// line: highs 5 Oct 86,996.90 and 21 Oct 84,906.10, 130.68 a day; 2 Oct 0.15% and 12 Oct 2.0% under it; no
// high on or over it from 22 Oct to 20 Dec. The draw card's two points are highs, so it is `straight`. The practice
// tour `draw-trend-line` does not exist yet: no Try it card (practice tour pending).

const BTC_FALSE_2024: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2024-10-25',
  bars: 51,
  markers: [
    { date: '2024-10-01', text: 'Close 60,812.41', position: 'below' },
    { date: '2024-10-15', text: 'Close 67,071.48', position: 'above' },
  ],
  planLine: { price: 62_676.36, label: 'Last swing low, 26 Sep' },
  label:
    'Bitcoin spot daily candles from 5 September to 25 October 2024: a climb to 27 September, a close under the last swing low on 1 October, a dip to early October, then a new high in mid-October.',
  fallback: 'swings',
};

const BTC_FALSE_FROZEN_2024: ChartScene = {
  ...BTC_FALSE_2024,
  markers: [],
  freezeAt: '2024-10-01',
  label:
    'Bitcoin spot daily candles from 5 September to 1 October 2024, with a line at the last swing low, 62,676.36: swing highs and lows rising through September, then a close at 60,812.41 under the line.',
};

const BTC_REAL_2021: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2021-12-31',
  bars: 61,
  markers: [
    { date: '2021-11-16', text: 'Close 60,104.47', position: 'above' },
    { date: '2021-11-19', text: 'Low 55,637.60', position: 'below' },
  ],
  planLine: { price: 62_304.06, label: 'Last swing low, 12 Nov' },
  label:
    'Bitcoin spot daily candles from 1 November to 31 December 2021: a climb to 10 November, a close under the last swing low on 16 November, then lower highs and lower lows.',
  fallback: 'swings',
};

const BTC_DOWNLINE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-11-04',
  bars: 38,
  markers: [],
  label:
    'Bitcoin spot daily candles from 28 September to 4 November 2026, a slow fall with lower tops.',
  fallback: 'downLine',
};

const lessonLean: Lesson = {
  id: 'lesson-lean',
  number: 43,
  title: 'Which way do you lean?',
  stage: 'Dips, bounces and cycles',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Same chart, two answers',
      chart: BTC_FALSE_FROZEN_2024,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Bitcoin, daily candles, 1 October 2024. In September the last three swing highs and the last three swing lows each stepped up. Today closed at 60,812.41, under the last swing low (Lesson 31), 62,676.36. Lena looks at the month and says “up”. Zoe looks at today’s close and says “down”. Same chart, two answers. Who is right?',
    },
    {
      title: 'What you will learn',
      art: 'peekLean',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'What a lean is, and why it is not a forecast',
        'How swing points set it: up, down or neutral',
        'The flip price: where you change your mind',
        'What a line over the highs can and cannot do',
      ],
    },
    {
      title: 'A lean, not a forecast',
      art: 'leanBend',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 31, the swing points draw a staircase. Your lean (traders call it [[bias|bias]]) is the way you look at a chart while that staircase holds: up, down or neutral, which means no lean. It is a way of looking, not a forecast. It comes with one price, your flip price: the price that proves you wrong (Lesson 28). Close beyond it, and you change your mind.',
    },
    {
      title: 'A bend in the road',
      art: 'leanBend',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'You keep a lean while the staircase holds, and let it go when it does not.',
      analogy: {
        who: 'tock',
        text: 'Think of it as leaning into a bend in the road. You lean while the road curves and sit up when it straightens. Where it stops matching: a rider feels the road ahead, but a trader sees only candles already drawn. So the price that makes you sit up is chosen in advance.',
      },
    },
    {
      title: 'Name the lean',
      quiz: {
        question:
          'SunCoin (a made-up coin) has swing highs of 50, 52 and 54, and swing lows of 44, 46 and 48. Which lean fits?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: ['Down', 'Up', 'Neutral', 'The chart cannot say'],
        correct: 1,
        explain:
          'Each swing high and each swing low is above the one before: that is the uptrend of Lesson 31, so the lean is up. Down would need lower highs and lower lows, such as highs of 54, 52 and 50 with lows of 48, 46 and 44. Neutral is for mixed or level swing points.',
      },
    },
    {
      title: 'Three leans, and the step between',
      art: 'flipSteps',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Three leans, from Lesson 31. Up: higher highs and lows. Down: lower highs and lows. Neutral: mixed or level swing points, like a base or stall (Lesson 42). Neutral is not a sell: a held coin keeps its plan and stop. Our rule: in a climb, a first close under the last swing low turns the lean neutral, not down; down needs a lower high and a lower low too. In a fall, the mirror. Traders use other rules.',
    },
    {
      title: 'A false alarm',
      chart: BTC_FALSE_2024,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Back to 1 October 2024. The close was 2.97% under the last swing low, on loud volume (Lesson 36). Like Lesson 39’s false breakout, only slower: the first close back over the low came on 6 October. By 9 October a lower low and a lower high made Lesson 31’s down pair. Yet on 15 October a close, 67,071.48, topped the old high. Neutral stayed open to both. A rule can be wrong.',
    },
    {
      title: 'Name the lean after a close',
      quiz: {
        question:
          'SunCoin (made up) has swing highs of 50, 52 and 54, and swing lows of 44, 46 and 48. Today closes at 47.50. Which lean fits now?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['Up', 'Down', 'Neutral', 'The chart cannot say'],
        correct: 2,
        explain:
          'A first close under the last swing low, 48, turns a climb neutral. It is not down yet: down needs a lower high and a lower low as well. Up is no longer safe, because the staircase just stepped down. The rule does give an answer: neutral.',
      },
    },
    {
      title: 'A real one',
      chart: BTC_REAL_2021,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Now 16 November 2021, the same set-up: swing highs and lows stepping up, then a close, 60,104.47, under the last swing low, 62,304.06. Volume was loud too, so volume did not settle it. By 21 November a lower high (15 November) and a lower low (19 November) stood. No day closed above 62,304.06 until 28 February 2024. On the day, nobody knew: that is [[hindsight|hindsight]] (Lesson 15).',
    },
    {
      title: 'Math: how far under',
      chart: BTC_REAL_2021,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. The same sum on both closes. How far under its last swing low did each one fall?',
      math: {
        who: 'tock',
        steps: [
          { label: '2021 gap', sum: '62,304.06 − 60,104.47 = 2,199.59' },
          { label: '2021 share', sum: '2,199.59 ÷ 62,304.06 ≈ 0.0353' },
          { label: '2021 percent', sum: '0.0353 × 100 ≈ 3.53' },
          { label: '2024 gap', sum: '62,676.36 − 60,812.41 = 1,863.95' },
          { label: '2024 share', sum: '1,863.95 ÷ 62,676.36 ≈ 0.0297' },
          { label: '2024 percent', sum: '0.0297 × 100 ≈ 2.97' },
        ],
        answer:
          'The 2021 break was **3.53%** under its low, the 2024 false alarm **2.97%**. Size alone did not tell them apart.',
      },
    },
    {
      title: 'Same rule, two endings',
      quiz: {
        question: 'What did our rule ask for on 1 October 2024, and on 16 November 2021?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'Neutral both times',
          'Down both times',
          'Up in 2024, down in 2021',
          'Nothing, because both closes were too small to count',
        ],
        correct: 0,
        explain:
          'Both days were a first close under the last swing low in a climb, so the rule said neutral both times. In 2024 price made a new top within two weeks. In 2021 it went on to a lower high and a lower low. The rule did not pick the winner. It kept you from guessing, and the flip price covers the rest.',
      },
    },
    {
      title: 'We counted',
      art: 'countBarsLean',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'We counted, in daily candles of BTC, SOL and LINK since 2021. 32 times the last three swing highs and swing lows were each rising, then a first close under the last swing low. Within 30 days, 14 closed 5% above that close first, and 18 closed 5% below it first. Counting only the last two highs and lows, it was 37 and 35 of 73, and one stayed undecided. Close to half and half. Too few to say more.',
    },
    {
      title: 'A downtrend line',
      art: 'downLine',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'A line over the highs is one more clue for a fall, never the lean itself. From Lesson 32: join two swing highs with a straight line and push it forward. Bitcoin’s swing highs of 5 October (86,996.90) and 21 October (84,906.10) give a line that slopes down, a ceiling (Lessons 37 and 40). A close above it would be a first sign the fall is tiring, not proof. The Trend Line tool in the left toolbar draws one.',
    },
    {
      title: 'Draw it',
      quiz: {
        format: 'draw',
        chart: BTC_DOWNLINE_2026,
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        draw: {
          buy: { date: '2026-10-05', price: 86_996.9, label: 'First high' },
          sell: { date: '2026-10-21', price: 84_906.1, label: 'Second high' },
          hint: 'Start at the top of the 5 October candle and end at the top of the 21 October candle. Then keep going in the same direction.',
          straight: 'high',
        },
        question:
          'Here is Bitcoin for five weeks. A swing high is a turning point where price stops rising. Draw one straight line from the high of 5 October 2026 through the high of 21 October.',
        options: [],
        correct: 0,
        explain:
          'The line falls about 130.68 a day (86,996.90 − 84,906.10 = 2,090.80 over 16 days). A third high backs it up: on 2 October the high was only 0.15% under the line, as the line runs back. The 12 October high sat 2.0% under it, so a line over highs need not touch every top. Hindsight (Lesson 15): from 22 October to 20 December no day’s high reached the line. A line is a guide, never a forecast.',
      },
    },
    {
      title: 'What changes a lean?',
      quiz: {
        format: 'pick',
        question: 'Which three things can change your lean? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'One loud candle on its own', icon: 'lightning', right: false },
          { label: 'A close under the last swing low', icon: 'pin', right: true },
          { label: 'A friend’s post', icon: 'people', right: false },
          { label: 'A lower high and a lower low', icon: 'road', right: true },
          { label: 'A green day', icon: 'eye', right: false },
          { label: 'A close above the last lower high in a fall', icon: 'calendar', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'The three right tiles are the rule’s own steps: a close under the last swing low turns a climb neutral, a lower high and a lower low turn neutral into down, and a close above the last lower high turns a fall neutral. A loud candle, a post and a colour are not swing points, so they leave the lean where it was.',
      },
    },
  ],
  // Your call, after the last card: one close under the flip price
  momentAfter: 14,
  moment: {
    context:
      'You hold a coin you bought in a climb. Your plan: the flip price is the last swing low, 48.00 (SunCoin, made up), and your stop sits lower, at 46.00. Today closes at 47.50. A friend texts: “It is turning down. Sell it all and short it!”',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Sell everything and short it at once',
      'Go neutral: 47.50 closed under your flip price, 48.00, so hold on the plan, stop at 46.00, add nothing, and look again as the next candles close',
      'Ignore it: one close under a low means nothing',
      'Buy more, because the price is lower now',
    ],
    correct: 1,
    explain:
      'A first close under the last swing low is the step from up to neutral, not to down: down needs a lower high and a lower low as well. Our count says a first break is close to half and half, so selling and shorting treats it as proof. Ignoring it wastes the sign. Buying more doubles a bet the chart has just questioned. The plan (Lesson 28) already says where the loss ends, 46.00; you look again.',
  },
  checks: [],
  notePrompt:
    'Open any daily chart on the Dashboard. Write its last swing high and swing low, your lean (up, down or neutral) and the flip price that would change it.',
  canDo: [],
  recap: {
    title: 'A lean with a flip price',
    points: [
      { text: 'A lean is a way of looking, not a forecast.' },
      {
        text: 'Swing points set it: a first close under the last swing low in a climb means neutral. Down needs a lower high and a lower low.',
      },
      { text: 'Set the flip price first. A rule can be wrong, so the plan is for that.' },
      { text: 'A line over the highs helps a little and decides nothing.' },
    ],
    highlight: {
      text: 'You can now name your lean from the swing points, and say what would change it. Next up: Lesson 44.',
    },
  },
  access: FREE,
};

// ─── Lesson 44 — Three charts, one read (chapter 12, 2026-12-21) ──────────────────────────────────────
// Fact-checked text note 163 (outline notes 147). A practice lesson: no new term, no new rule. Three real cases
// from Bybit spot daily candles (UTC days, fetched 2026-12-21; the open 21 Dec candle left out), each a frozen
// chart, one question and a hindsight reveal. Every figure recomputed 2026-12-21.
// Case 1, LINKUSDT 21 Sep to 5 Dec 2026 (76 bars), frozen 19 Nov: swing highs 15.77 (29 Sep), 13.51, 12.81, 12.01,
// 11.80, 9.41 (17 Nov); lows 13.20 (2 Oct) down to 8.58 (14 Nov) with one higher low, 10.50 (5 Nov, over 10.27).
// After: 21 Nov low 7.97, 15.77 − 7.97 = 7.80, 0.4946, about 49%; 5 Dec low 6.87.
// Case 2, SOLUSDT 1 Sep to 21 Nov 2025 (82 bars), frozen 2 Oct: swing low 230.15 (15 Sep), top 253.49 (18 Sep),
// 22 Sep close 220.38, low 190.83 (26 Sep), 2 Oct high 235.00 and close 234.74 (18.75 under the top); 235.00 −
// 190.83 = 44.17, 0.2315, 23%. After: 6 Oct high 237.81 and close 232.39 (Lesson 18), 10 Oct low 157.00 (close
// 187.87; 80.81, 0.3398, 34%), 21 Nov low 121.63; no close over 253.49 from 3 Oct to 20 Dec 2026 (highest 232.82).
// Case 3, LINKUSDT 1 Jul to 31 Aug 2026 (62 bars), frozen 31 Jul: lows 7.795, 8.007, 8.265, highs 8.630, 8.758,
// 8.914; 31 Jul close 8.173, 0.092 (1.11%) under 8.265, relative volume 0.97 (0.969). After: lower high 30 Jul
// 8.531, lower low 1 Aug 7.89 (a down pair by 3 Aug), 22 Aug high 12.61: 12.61 − 8.17 = 4.44, 0.5435, 54%.
// No cause is named for any move. The draft's "phase" is the built lessons' "part" (Lesson 42).

const LINK_FALL_2026: ChartScene = {
  symbol: 'LINKUSDT',
  category: 'spot',
  end: '2026-12-05',
  bars: 76,
  markers: [
    { date: '2026-09-29', text: 'High 15.77', position: 'above' },
    { date: '2026-11-21', text: '7.97', position: 'below' },
    { date: '2026-12-05', text: '6.87', position: 'below' },
  ],
  label:
    'Chainlink spot daily candles from 21 September to 5 December 2026: highs and lows step down from 15.77 on 29 September to 9.41 on 17 November, then a low of 7.97 on 21 November and 6.87 on 5 December.',
  fallback: 'downLine',
};

const LINK_FALL_FROZEN_2026: ChartScene = {
  ...LINK_FALL_2026,
  markers: [
    { date: '2026-09-29', text: 'High 15.77', position: 'above' },
    { date: '2026-11-05', text: 'Higher low 10.50', position: 'below' },
    { date: '2026-11-17', text: 'High 9.41', position: 'above' },
  ],
  freezeAt: '2026-11-19',
  label:
    'Chainlink spot daily candles from 21 September to 19 November 2026: highs and lows step down from 15.77 on 29 September to 9.41 on 17 November, with one higher low, 10.50, on 5 November.',
};

const SOL_BOUNCE_2025: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2025-11-21',
  bars: 82,
  markers: [
    { date: '2025-10-06', text: 'High 237.81', position: 'above' },
    { date: '2025-10-10', text: 'Low 157.00', position: 'below' },
    { date: '2025-11-21', text: 'Low 121.63', position: 'below' },
  ],
  planLine: { price: 253.49, label: 'Top of the climb' },
  label:
    'Solana spot daily candles from 1 September to 21 November 2025: a climb to 253.49 on 18 September, a close under the last swing low on 22 September, a bounce from 190.83 to 235.00 by 2 October, then a fall to 157.00 on 10 October and 121.63 on 21 November.',
  fallback: 'dipOrTurn',
};

const SOL_BOUNCE_FROZEN_2025: ChartScene = {
  ...SOL_BOUNCE_2025,
  markers: [
    { date: '2025-09-15', text: '230.15', position: 'below' },
    { date: '2025-09-26', text: 'Low 190.83', position: 'below' },
    { date: '2025-10-02', text: 'Close 234.74', position: 'above' },
  ],
  freezeAt: '2025-10-02',
  label:
    'Solana spot daily candles from 1 September to 2 October 2025, with a line at the top of the climb, 253.49: a close at 220.38 under the last swing low on 22 September, a low of 190.83, then a bounce to a close of 234.74.',
};

const LINK_FALSE_2026: ChartScene = {
  symbol: 'LINKUSDT',
  category: 'spot',
  end: '2026-08-31',
  bars: 62,
  markers: [
    { date: '2026-07-31', text: 'Close 8.173', position: 'above' },
    { date: '2026-08-01', text: 'Low 7.89', position: 'below' },
    { date: '2026-08-22', text: 'High 12.61', position: 'above' },
  ],
  planLine: { price: 8.265, label: 'Swing low, 25 Jul' },
  label:
    'Chainlink spot daily candles from 1 July to 31 August 2026: highs and lows stepping up to 31 July, a close just under the last swing low that day, a lower low on 1 August, then a high of 12.61 on 22 August.',
  fallback: 'zigzag',
};

const LINK_FALSE_FROZEN_2026: ChartScene = {
  ...LINK_FALSE_2026,
  markers: LINK_FALSE_2026.markers.slice(0, 1),
  freezeAt: '2026-07-31',
  label:
    'Chainlink spot daily candles from 1 July to 31 July 2026, with a line at the last swing low, 8.265: highs and lows stepping up, then a close at 8.173 just under the line.',
};

const lessonThreeCharts: Lesson = {
  id: 'lesson-three-charts',
  number: 44,
  title: 'Three charts, one read',
  stage: 'Dips, bounces and cycles',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Three charts, no labels',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe lays three real daily charts on the table. No hints, no news, no advice, only candles. She has a way to read each one, in the same order, before she decides anything. Today you read three, one at a time. Look first, then decide. What do you see?',
    },
    {
      title: 'What you will learn',
      art: 'peekFullRead',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'How to read three real charts with one routine',
        'How to name the part from where price came from',
        'How to tell a dip or a bounce from a turn',
        'How to state your lean, and plan for being wrong',
      ],
    },
    {
      title: 'The read, three questions longer',
      art: 'addedThree',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 32’s five steps stay: the clock, the last swing points, the direction and its line, the price that proves you wrong, a sign first. After step 3, add three questions. Which part is it in (Lesson 42)? Is the latest move a dip or a turn (Lesson 41)? What is my lean (Lesson 43), changing only when swing points do? Step 4’s price is your flip price. A rule can fail, so the plan comes first.',
    },
    {
      title: 'Case 1: which part?',
      chart: LINK_FALL_FROZEN_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Case 1. LINK, daily candles, up to 19 November 2026. The swing highs (Lesson 31) stepped down from 15.77 on 29 September: 13.51, 12.81, 12.01, 11.80, then 9.41. The swing lows stepped down too, from 13.20 to 8.58, with one higher low on 5 November, 10.50. Look at where price came from, and at the highs and lows.',
    },
    {
      title: 'Name the part',
      quiz: {
        question:
          'Lesson 42 named four parts: a base, a climb, a stall and a fall. Which one is LINK in on 19 November?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['A base', 'A climb', 'A stall', 'A fall'],
        correct: 3,
        explain:
          'A fall. Every swing high since 29 September was lower than the one before, from 15.77 down to 9.41, and the lows stepped down from 13.20 to 8.58. The one higher low, on 5 November, does not make a base: a base is a sideways stretch after a fall, and here the highs kept stepping down. A climb needs rising highs, and a stall is a sideways stretch after a climb.',
      },
    },
    {
      title: 'Case 1: what came next',
      chart: LINK_FALL_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Nobody saw this on 19 November: that is [[hindsight|hindsight]], from Lesson 15. On 21 November LINK’s low was 7.97, about 49% under the 15.77 high of 29 September. On 5 December its low was 6.87. The chart named the part on the day; it did not say where the fall would end. We name no cause.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Drop in price', sum: '15.77 − 7.97 = 7.80' },
          { label: 'Share of the high', sum: '7.80 ÷ 15.77 ≈ 0.4946' },
          { label: 'As a percent', sum: '0.4946 × 100 ≈ 49.46' },
        ],
        answer: 'The low of 21 November was about **49%** under the high of 29 September.',
      },
    },
    {
      title: 'Case 2: a 23% bounce',
      chart: SOL_BOUNCE_FROZEN_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Case 2. SOL, daily candles, up to 2 October 2025. Highs and lows rose to a top of 253.49 on 18 September. On 22 September it closed at 220.38, under the last swing low, 230.15. It sank to a low of 190.83, a lower low, then rose to a high of 235.00. On 2 October it closed at 234.74, back over 230.15 and 18.75 under the top. The lower low made 190.83 the last swing low.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Rise from the low', sum: '235.00 − 190.83 = 44.17' },
          { label: 'Share of the low', sum: '44.17 ÷ 190.83 ≈ 0.2315' },
          { label: 'As a percent', sum: '0.2315 × 100 ≈ 23.15' },
        ],
        answer: 'The bounce from the low to the high of 2 October was about **23%**.',
      },
    },
    {
      title: 'Bounce or turn?',
      quiz: {
        question:
          'It is the evening of 2 October 2025. SOL has bounced about 23% from its low. What does the chart say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'A turn up: it is already 23% off the low',
          'A bounce, not yet a turn: the highs have not risen again',
          'A turn up: it closed back over 230.15',
        ],
        correct: 1,
        explain:
          'The last swing high is still 253.49 (Lesson 31), and the last swing low is now 190.83, lower than before. Lesson 32’s sign is a close above the last top that held price down, and none has come. 23% is a size, and the last swing point decides, not the size (Lesson 41). 230.15 stopped being the line to watch when the lower low formed. Nothing here says the bounce will fail; it says a turn is not confirmed.',
      },
    },
    {
      title: 'Case 2: what came next',
      chart: SOL_BOUNCE_2025,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'What came next. On 6 October SOL’s high was 237.81, lower than the top of 253.49, and it closed at 232.39. On 10 October a wick took the low to 157.00; the day closed at 187.87. On 21 November the low was 121.63. From 3 October 2025 to 20 December 2026 SOL did not close above 253.49. We name no cause.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Drop in price', sum: '237.81 − 157.00 = 80.81' },
          { label: 'Share of the high', sum: '80.81 ÷ 237.81 ≈ 0.3398' },
          { label: 'As a percent', sum: '0.3398 × 100 ≈ 33.98' },
        ],
        answer: 'From the 6 October high to the 10 October wick low, SOL fell about **34%**.',
      },
    },
    {
      title: 'Case 3: a thin break',
      chart: LINK_FALSE_FROZEN_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Case 3. LINK, daily candles, up to 31 July 2026. For weeks the highs and lows had stepped up: lows 7.795, 8.007, 8.265, highs 8.630, 8.758, 8.914. Today closed at 8.173, 0.092 (about 1.1%) under the last swing low, 8.265. Its [[relative volume|relative-volume]] (Lesson 36) was 0.97: about usual, no crowd. A close under a low is a warning. This one is thin.',
    },
    {
      title: 'What does your lean say?',
      quiz: {
        question: 'Lesson 43’s rule, on the evening of 31 July 2026. What is your lean on LINK?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'Neutral: the climb is on hold, look again',
          'Up: a thin break is nothing',
          'Down: it closed under the swing low',
        ],
        correct: 0,
        explain:
          'A first close under the last swing low in a climb turns an up lean neutral (Lesson 43). Down needs Lesson 31’s pair, a lower high and a lower low, and on 31 July neither was known yet: a swing point is known only after later candles, and the highs and lows had stepped up until today. Up does not fit either, since the staircase broke once, even by a little. Neutral commits you to nothing: look again tomorrow, and keep your plan.',
      },
    },
    {
      title: 'Case 3: what came next',
      chart: LINK_FALSE_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'What came next. By 3 August Lesson 31’s down pair was known, since a swing point shows only after later candles: a lower high (30 July, 8.531 under 8.914) and a lower low (1 August, 7.89). A rule that said down then would have been wrong: on 22 August LINK’s high was 12.61, about 54% over the 31 July close. We name no cause. A rule can be wrong, and a plan is for that.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Rise in price', sum: '12.61 − 8.17 = 4.44' },
          { label: 'Share of the close', sum: '4.44 ÷ 8.17 ≈ 0.5435' },
          { label: 'As a percent', sum: '0.5435 × 100 ≈ 54.35' },
        ],
        answer: 'The 22 August high was about **54%** over the 31 July close.',
      },
    },
    {
      title: 'The questions this chapter added',
      quiz: {
        format: 'pick',
        question: 'Which three questions did this chapter add to the read? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'How many people posted?', icon: 'people', right: false },
          { label: 'Which part is it in?', icon: 'road', right: true },
          { label: 'What does a big player hold?', icon: 'coins', right: false },
          { label: 'Is it a dip or a turn?', icon: 'eye', right: true },
          { label: 'What colour is the last candle?', icon: 'image', right: false },
          { label: 'What is my lean?', icon: 'pin', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'The right three can be answered from the chart: where price came from (which part), where the last swing point sits (dip or turn), and which way the swing points lean. How many people posted and what a big player holds are not on the chart, and one candle’s colour names no part.',
      },
    },
  ],
  // Your call, after case 2's quiz and before its reveal: the evening of 2 October 2025
  momentAfter: 7,
  moment: {
    context:
      'It is the evening of 2 October 2025. Zoe holds no SOL, and sees only the chart up to that day. A friend texts: “The low is in. Load up!” Another says: “It broke once. Short it now!”',
    question: 'What does Zoe do?',
    chart: SOL_BOUNCE_FROZEN_2025,
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Buys now with no stop: it is only a bounce',
      'Shorts now: it broke once, so it must fall',
      'Stays neutral, writes the plan first, and acts only on a sign',
      'Buys half now and half lower, and decides the stop later',
    ],
    correct: 2,
    explain:
      'Her lean on 2 October is neutral (Lesson 43). A lower low has come (190.83 under 230.15) but no lower high yet, so Lesson 31’s down pair is incomplete, and no higher high has come either. A friend’s certainty, in either direction, is a feeling, not a price (Lesson 32). A sign can be written in advance: a higher low and a close above 253.49 lean her up again; a lower high would lean her down. The next card shows what came next; one case does not make it a rule.',
  },
  checks: [],
  notePrompt:
    'Open any daily chart. Write its part, whether the last move is a dip or a turn, your lean, and the price that would change it.',
  canDo: [],
  recap: {
    title: 'One read, three questions longer',
    points: [
      { text: 'Name the part from where price came from.' },
      { text: 'A bounce under the top of the climb is not a turn yet.' },
      { text: 'A first close under a low means neutral, not down.' },
      { text: 'A rule can be wrong: plan for it.' },
    ],
    highlight: {
      text: 'You can now read a chart in one routine: the part, dip or turn, and your lean. Next up: the chapter checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 45 — Tops, bottoms and shoulders (chapter 13, 2026-12-21) ──────────────────────────────────
// Fact-checked text note 180 (outline notes 168). Owns `double-top`, `double-bottom`, `neckline`,
// `head-and-shoulders` and `measured-move`. The signal is a close beyond the neckline (a wick is no break,
// Lesson 39); the measured target is a rule of thumb, counted honestly (85 breaks on three coins). Real scenes:
// Bybit spot daily candles (UTC; v5 kline, re-fetched 2026-12-21, the open 21 Dec candle left out), every figure
// recomputed. SOLUSDT 1 Feb to 20 Apr 2024 (80 bars): tops 210.25 (18 Mar) and 204.51 (1 Apr), 2.73% apart; neckline
// 162.39 (20 Mar low); 10 Apr low 162.35 and close 173.34 (a wick); 12 Apr close 153.19, 5.67% under; height
// 210.25 − 162.39 = 47.86, target 114.53; 13 Apr low 113.00. BTCUSDT 1 Mar to 15 May 2025 (76 bars): lows 76,589.78
// (11 Mar) and 74,500.00 (7 Apr), 2.73% apart; neckline 88,773.50 (24 Mar high); 21 Apr close 87,514.40; 22 Apr
// close 93,444.20, 5.26% over; height 14,273.50, target 103,047.00, first reached 8 May (high 104,222.00).
// SOLUSDT 1 Apr to 10 Jun 2026 (71 bars): shoulders 88.10 (27 Apr) and 88.00 (21 May), head 98.39 (11 May, 11.7%
// higher), troughs 81.40 (29 Apr) and 83.40, neckline flat at 81.40, first close under 81.27 (1 Jun, 0.16%),
// target 81.40 − 16.99 = 64.41, low 61.47 on 5 Jun. Our count (three coins, our recipe, overlapping days, not a
// test): 85 closes beyond a neckline; target reached within 40 days 47 (55%) against 56% on random days; back
// across within 5 days 35 (41%); 20 days later the way the shape pointed 41 (48%) against 50%. The Try it card
// (draw a neckline) is left out until its practice tour exists: practice tour pending. No cause is named for any move.

const SOL_DTOP_2024: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2024-04-20',
  bars: 80,
  markers: [],
  label:
    'Solana spot daily candles from 1 February to 20 April 2024: two peaks near the same height, a dip between them, then a fall.',
  fallback: 'measuredMove',
};

const SOL_DTOP_TOPS_2024: ChartScene = {
  ...SOL_DTOP_2024,
  end: '2024-04-03',
  bars: 63,
  markers: [
    { date: '2024-03-18', text: '210.25', position: 'above' },
    { date: '2024-04-01', text: '204.51', position: 'above' },
  ],
  label:
    'Solana spot daily candles up to 3 April 2024: two peaks, 210.25 on 18 March and 204.51 on 1 April, at nearly the same height.',
};

const SOL_DTOP_NECKLINE_2024: ChartScene = {
  ...SOL_DTOP_TOPS_2024,
  markers: [
    { date: '2024-03-18', text: '210.25', position: 'above' },
    { date: '2024-04-01', text: '204.51', position: 'above' },
    { date: '2024-03-20', text: 'Low 162.39', position: 'below' },
  ],
  planLine: { price: 162.39, label: 'Neckline' },
  label:
    'Solana spot daily candles up to 3 April 2024 with the two tops and a line across the dip between them at 162.39.',
};

const SOL_DTOP_CLOSE_2024: ChartScene = {
  ...SOL_DTOP_2024,
  end: '2024-04-12',
  bars: 72,
  markers: [
    { date: '2024-04-10', text: 'Low 162.35', position: 'above' },
    { date: '2024-04-12', text: 'Close 153.19', position: 'below' },
  ],
  planLine: { price: 162.39, label: 'Neckline' },
  label:
    'Solana spot daily candles up to 12 April 2024: on 10 April the low dipped to the neckline but closed above it; on 12 April the close was under it.',
};

const SOL_DTOP_TARGET_2024: ChartScene = {
  ...SOL_DTOP_2024,
  end: '2024-04-14',
  bars: 74,
  markers: [
    { date: '2024-04-12', text: 'Close 153.19', position: 'above' },
    { date: '2024-04-13', text: 'Low 113.00', position: 'below' },
  ],
  planLine: { price: 162.39, label: 'Neckline' },
  label:
    'Solana spot daily candles up to 14 April 2024: the close under the neckline on 12 April, then a low of 113.00 on 13 April.',
};

const BTC_DBOT_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-05-15',
  bars: 76,
  markers: [
    { date: '2025-03-11', text: '76,589.78', position: 'below' },
    { date: '2025-04-07', text: '74,500.00', position: 'below' },
    { date: '2025-04-22', text: 'Close 93,444.20', position: 'above' },
  ],
  planLine: { price: 88_773.5, label: 'Neckline' },
  label:
    'Bitcoin spot daily candles from 1 March to 15 May 2025: two lows at nearly the same height, a rally between them, then a close over the neckline at 88,773.50 on 22 April.',
  fallback: 'measuredMoveUp',
};

const BTC_DBOT_STOP_2025: ChartScene = {
  ...BTC_DBOT_2025,
  end: '2025-05-08',
  bars: 69,
  markers: [
    { date: '2025-04-07', text: 'Low 74,500.00', position: 'below' },
    { date: '2025-04-22', text: 'Close 93,444', position: 'above' },
    { date: '2025-05-08', text: 'High 104,222', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 1 March to 8 May 2025: the 74,500.00 low, the neckline at 88,773.50, the close at 93,444.20 on 22 April and the high of 104,222.00 on 8 May.',
};

const BTC_DBOT_PLAN_2025: ChartScene = {
  ...BTC_DBOT_2025,
  markers: [],
  freezeAt: '2025-04-22',
  label:
    'Bitcoin spot daily candles from 1 March to 22 April 2025, with a line at the neckline, 88,773.50: 21 April closed under it and 22 April closed over it.',
};

const SOL_HS_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-06-10',
  bars: 71,
  markers: [
    { date: '2026-04-27', text: '88.10', position: 'above' },
    { date: '2026-05-11', text: '98.39', position: 'above' },
    { date: '2026-05-21', text: '88.00', position: 'above' },
    { date: '2026-06-01', text: 'Close 81.27', position: 'below' },
  ],
  planLine: { price: 81.4, label: 'Neckline' },
  label:
    'Solana spot daily candles from 1 April to 10 June 2026: three peaks with the middle one highest, a flat neckline at 81.40, and a close under it on 1 June.',
  fallback: 'headShoulders',
};

const lessonTurnShapes: Lesson = {
  id: 'lesson-turn-shapes',
  number: 45,
  title: 'Tops, bottoms and shoulders',
  stage: 'Chart patterns',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Twice at the same height',
      chart: SOL_DTOP_TOPS_2024,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'It is 3 April 2024. Zoe’s friend points at Solana’s daily chart. SOL touched 210.25 on 18 March and 204.51 on 1 April: two peaks, nearly the same height. “The same height twice,” he says. “It is going down. Sell.” Zoe holds some SOL. Is he right? Today you learn the shapes traders look for at turning points, and how far to trust them.',
    },
    {
      title: 'What you will learn',
      art: 'peekTurnShapes',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How double tops and double bottoms look on a chart',
        'How a head and shoulders is built, and what its neckline is',
        'What a close beyond the neckline tells you, and what it does not',
        'How a measured target works, and how often it was reached',
      ],
    },
    {
      title: 'Two tops and a dip',
      chart: SOL_DTOP_NECKLINE_2024,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Both peaks are swing highs (Lesson 31) at about the same height: ours is within 3%. Together they make a [[double top|double-top]]. Between them price dipped to 162.39 on 20 March. A line across that low is the [[neckline|neckline]]. The Horizontal Line tool, in the left toolbar, draws it. Three peaks at one height make a triple top, same idea. Our rule: until a day closes under the neckline, this is only two peaks.',
    },
    {
      title: 'The close that matters',
      chart: SOL_DTOP_CLOSE_2024,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 10 April SOL’s low was 162.35, just under the neckline, but it closed at 173.34: a wick, not a break (Lesson 39). On 12 April it closed at 153.19, 5.67% under. That is the signal our rule waits for.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a shelf the price stands on. While it stands, you only have two peaks. A close under it means the shelf is gone. It stops matching here: a price can stand back up through the shelf.',
      },
    },
    {
      title: 'Which close counts?',
      quiz: {
        context:
          'SunCoin is made up. Its tops are 60.00 and 59.00, and the dip between them has a low of 52.00, so the neckline is 52.00.',
        question: 'Which of these days is a close under the neckline?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A close at 53.00',
          'A close at 51.50',
          'A wick to 51.00 that closed at 52.50',
          'A high of 61.00',
        ],
        correct: 1,
        explain:
          'The neckline is 52.00, so only a close under 52.00 counts: 51.50. A close at 53.00 is still above it. The wick to 51.00 poked under and came back, closing at 52.50. A high of 61.00 is on the wrong side, over the tops.',
      },
    },
    {
      title: 'How far might it go?',
      art: 'measuredMove',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'How far might a move run? A rule of thumb: measure the shape’s height, from its top to the neckline. Then measure the same distance again from the neckline, the way price broke. The result is the [[measured move|measured-move]], a target. It is a rule of thumb, not a law: price can stop short or run past it. Later we count how it did.',
    },
    {
      title: 'Math: the SOL target',
      chart: SOL_DTOP_TARGET_2024,
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math with SOL’s top, 210.25, and its neckline, 162.39.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Top minus neckline', sum: '210.25 − 162.39 = 47.86' },
          { label: 'Neckline minus height', sum: '162.39 − 47.86 = 114.53' },
        ],
        answer:
          'The rule’s target was **114.53**. On 13 April, the day after the break, SOL’s low was 113.00. That is hindsight (Lesson 15), and one case, not proof.',
      },
    },
    {
      title: 'What a close under the neckline tells you',
      quiz: {
        format: 'pick',
        question: 'SOL closes under its neckline. Which three things are true now? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'Price must keep falling', icon: 'repeat', right: false },
          { label: 'The shape’s target now comes into play', icon: 'pin', right: true },
          { label: 'Volume must be high', icon: 'eye', right: false },
          {
            label: 'The price that proves it wrong can be written down',
            icon: 'note',
            right: true,
          },
          { label: 'The target will be reached', icon: 'vote', right: false },
          { label: 'Our rule now treats the shape as confirmed', icon: 'certificate', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'From Lesson 32, the close under the neckline is the second sign our rule waits for (first the lean, then the close). It is when the rule starts to use the shape’s target, and you can write down the price that proves the plan wrong (Lesson 28). It promises nothing: price can stop or turn back, targets can be missed, and volume is one input (Lessons 36 and 39).',
      },
    },
    {
      title: 'Turned upside down',
      chart: BTC_DBOT_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Turn the shape upside down and you get a [[double bottom|double-bottom]]: two lows at about the same height, a rally between. Bitcoin’s lows were 76,589.78 on 11 March 2025 and 74,500.00 on 7 April, the second 2.73% lower. The neckline is the rally’s high, 88,773.50 on 24 March. On 22 April it closed at 93,444.20, 5.26% over. The target, 88,773.50 + (88,773.50 − 74,500.00) = 103,047.00, was first reached on 8 May.',
    },
    {
      title: 'Where the stop goes',
      chart: BTC_DBOT_STOP_2025,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Where does the stop go? Lesson 32 puts it just beyond the last swing point: here the 74,500.00 low, far from the 22 April close of 93,444.20. Lesson 28 asks for the price that proves the plan wrong: a close back under the neckline, 88,773.50. Same shape, same target, two stops. Let’s do the math, before fees (0.1% each way on spot).',
      math: {
        who: 'tock',
        steps: [
          { label: 'Risk, far stop', sum: '93,444.20 − 74,500.00 = 18,944.20' },
          { label: 'Reward to the target', sum: '103,047.00 − 93,444.20 = 9,602.80' },
          { label: 'Reward ÷ far risk', sum: '9,602.80 ÷ 18,944.20 ≈ 0.51' },
          { label: 'Risk, near stop', sum: '93,444.20 − 88,773.50 = 4,670.70' },
          { label: 'Reward ÷ near risk', sum: '9,602.80 ÷ 4,670.70 ≈ 2.06' },
        ],
        answer:
          'With the far stop the shape paid about **0.5** for each 1 risked (Lesson 22’s 1 to 2). With the near stop it paid about **2** for each 1. The stop’s place sets what a shape pays. A far stop means a small size (Lesson 35); a near stop is easier for a false break to hit (Lesson 39).',
      },
    },
    {
      title: 'Three peaks',
      art: 'headShoulders',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Three peaks in a row, the middle one highest: a left shoulder, a head and a right shoulder. This [[head and shoulders|head-and-shoulders]] has a neckline too, drawn through the two lows between the peaks. It may slope; ours is flat at the lower low. A close under it is the signal. Upside down, with three lows and the middle one lowest, it is an inverse head and shoulders. This one is made-up SunCoin.',
    },
    {
      title: 'Match: shape to words',
      quiz: {
        format: 'match',
        question: 'Match each shape to its description.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        pairs: [
          {
            term: 'Double top',
            meaning: 'Two peaks at about the same height, a dip between',
          },
          {
            term: 'Double bottom',
            meaning: 'Two lows at about the same height, a rally between',
          },
          { term: 'Head and shoulders', meaning: 'Three peaks, the middle one highest' },
          {
            term: 'Inverse head and shoulders',
            meaning: 'Three lows, the middle one lowest',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Two turns at one height are a double top (peaks) or a double bottom (lows). Three turns with the middle one furthest out are a head and shoulders (peaks) or an inverse one (lows). The neckline sits at the dip or rally between.',
      },
    },
    {
      title: 'A real one, and a catch',
      chart: SOL_HS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Solana, 2026. Shoulders: 88.10 on 27 April and 88.00 on 21 May. Head: 98.39 on 11 May, 11.7% higher. Neckline: 81.40, flat at the lower dip. SOL first closed under it on 1 June, only 0.16% under. The target, 64.41, was reached on 5 June (low 61.47). A catch: SOL had not climbed first, so by our rule it was not a turning point (Lesson 31). It fell to the target anyway. A hit does not prove a rule.',
    },
    {
      title: 'We counted: necklines',
      art: 'countBarsNecklines',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'We counted these shapes on Bitcoin, Solana and LINK since 2021, only after a clear climb or fall: 85 closes beyond a neckline. Price reached the measured target within 40 days 47 times (55%). The same distance from a random day, a control with no shape: 56%. It came back across the neckline within five days 35 times (41%). Our own recipe: not a rule. In our count, a close beyond a neckline did not beat a random day.',
    },
    {
      title: 'What does the count say?',
      quiz: {
        question: 'In our count, how did these shapes do against a random day?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'They always reached the target',
          'They never worked',
          'About as well as a random day, so a break is no sure sign',
          'Chance cannot be measured',
        ],
        correct: 2,
        explain:
          'Our shapes reached the target 55% of the time, a random day 56%, and 20 days later they were 48% against 50%. So a close beyond a neckline was no better than a random day, and no promise. “Always” and “never” are not what the count shows, and chance can be measured: that is what the random-day comparison does.',
      },
    },
    {
      title: 'Buy or sell: 22 April',
      quiz: {
        format: 'buy-sell',
        plan: 'Your plan: buy on the first close above the neckline, 88,773.50. Sell if a later close is back under it, the price that proves the plan wrong (Lesson 28). 21 April closed at 87,514.40. 22 April closed at 93,444.20.',
        question: 'What does your plan say to do?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['Buy', 'Sell'],
        correct: 0,
        explain:
          'The plan said buy on a close above 88,773.50, and 22 April closed 5.26% over it, a clear margin. The risk to the plan’s line is 4,670.70 (5.0%) against 9,602.80 to the target: about 2 to 1 before fees. On spot you buy, you never short. That the target was first reached on 8 May is hindsight (Lesson 15): the rule was written before the day.',
        chart: BTC_DBOT_PLAN_2025,
      },
    },
  ],
  // Your call, after the last card: a friend says sell on the second top
  momentAfter: 15,
  moment: {
    context:
      'SunCoin is made up. Zoe holds it, and her plan says what a close under its neckline means. Today a second top has formed at nearly the first one’s height. A friend says: “Two tops. Sell it all now.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking' },
    options: [
      'Sell it all now, before it turns',
      'Wait for a close under the neckline, and keep the plan she wrote',
      'Buy more, it will bounce',
      'Ignore the chart and the plan, and ask the friend again tomorrow',
    ],
    correct: 1,
    explain:
      'On the second top nothing is confirmed: a shape is two peaks until a day closes under the neckline. Selling now acts on a guess, and so does buying more. Her plan already says what a close under the neckline means, and it was written before the friend spoke (Lesson 28). Ignoring both leaves her with neither the chart nor the plan.',
  },
  checks: [],
  notePrompt:
    'On the Charts page, open a daily chart of a coin you know. Find two peaks near the same height. Where would the neckline be, and what would a close under it mean for your plan?',
  canDo: [],
  recap: {
    title: 'Tops, bottoms and shoulders',
    points: [
      {
        text: 'A double top or bottom is two turns at about the same height, with the neckline at the dip between.',
      },
      { text: 'A head and shoulders is three peaks with the middle one highest.' },
      {
        text: 'The signal is a close beyond the neckline. The target is the shape’s height measured again from there.',
      },
      {
        text: 'In our count that did no better than a random day, and where the stop goes sets what a shape pays.',
      },
    ],
    highlight: {
      text: 'A shape is a story told after the fact, not a promise. Your plan decides. Next up: Lesson 46.',
    },
  },
  access: FREE,
};

// ─── Lesson 46 — Boxes and wedges: a pause in the move (chapter 13, 2026-12-21) ──────────────────────────
// Fact-checked text note 181 (outline notes 168). Owns `rectangle`, `rising-wedge` and `falling-wedge`; the channel
// and the flag are one plain clause (no term). Real scenes: Bybit spot daily candles (UTC; v5 kline, re-fetched
// 2026-12-21, the open 21 Dec candle left out), every marker date and price checked against them. BTCUSDT 5 Jul to
// 18 Aug 2026 (45 bars, to 21 Aug 48): ceiling 66,968.50 (21 Jul high), floor 61,308.80 (6 Jul low), height
// 5,659.70; 19 Aug close 69,338.40, 2,369.90 (3.54%) over the top; target 72,628.20; 20 Aug high 73,406.50.
// BTCUSDT 25 Aug to 10 Oct 2024 (47 bars): highs 60,628.71 (13 Sep), 64,144.41 (20 Sep), 66,586.26 (27 Sep), lows
// 57,471.20 (16 Sep) and 62,676.36 (26 Sep); 30 Sep close 63,309.05, 2.24% under the lower line (64,758.42).
// BTCUSDT 1 Mar to 20 Apr 2026 (51 bars): highs 76,030.00 (17 Mar), 72,033.07 (25 Mar), 69,335.10 (1 Apr), lows
// 67,350.00 (22 Mar), 64,978.50 (29 Mar, a poke 1.995% under the lower line), 65,702.10 (2 Apr); 5 Apr close
// 69,035.30, 2.20% over the upper line (67,549.79). Our counts (three coins, our recipe, overlapping days, not a
// test): 42 pauses after a move of 10% or more, 22 (52%) broke the same way, against 1,802 of 3,390 (53%) for any
// day; wedges: rising broke down 17 of 22 (77%) against 65%, falling broke up 12 of 18 (67%) against 60%, target
// reached 23 of 40 (57.5%) against 63%, 20 days on the textbook way 15 of 40 (37.5%) against 50%; rectangles: 4
// breaks, too few to say. The Try it card (draw a box or a wedge) is left out until its practice tour exists:
// practice tour pending. No cause is named for any move.

const BTC_BOX_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-18',
  bars: 45,
  markers: [],
  label:
    'Bitcoin spot daily candles from 5 July to 18 August 2026: a stretch between 61,308.80 and 66,968.50, ending near where it began.',
  fallback: 'pauseShapes',
};

const BTC_BOX_LINES_2026: ChartScene = {
  ...BTC_BOX_2026,
  markers: [
    { date: '2026-07-21', text: '66,968.50', position: 'above' },
    { date: '2026-07-06', text: '61,308.80', position: 'below' },
  ],
  levels: [
    { price: 66_968.5, label: 'Ceiling' },
    { price: 61_308.8, label: 'Floor' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 18 August 2026 with two flat lines: a ceiling at 66,968.50, the high of 21 July, and a floor at 61,308.80, the low of 6 July.',
};

const BTC_BOX_BREAK_2026: ChartScene = {
  ...BTC_BOX_2026,
  end: '2026-08-21',
  bars: 48,
  markers: [
    { date: '2026-08-19', text: 'Close 69,338.40', position: 'below' },
    { date: '2026-08-20', text: 'High 73,406.50', position: 'above' },
  ],
  planLine: { price: 66_968.5, label: 'Ceiling' },
  label:
    'Bitcoin spot daily candles from 5 July to 21 August 2026 with a line at the ceiling, 66,968.50: 19 August closed at 69,338.40 over it, and 20 August reached a high of 73,406.50.',
};

const BTC_RWEDGE_2024: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2024-10-10',
  bars: 47,
  markers: [
    { date: '2024-09-13', text: '60,628.71', position: 'above' },
    { date: '2024-09-27', text: '66,586.26', position: 'above' },
    { date: '2024-09-16', text: '57,471.20', position: 'below' },
    { date: '2024-09-30', text: 'Close 63,309', position: 'below' },
  ],
  // The upper line joins the 13 and 27 September highs, the lower the 16 and 26 September lows; both run on to 30 September
  trendLines: [
    {
      from: { date: '2024-09-13', price: 60_628.71 },
      to: { date: '2024-09-30', price: 67_862.88 },
    },
    {
      from: { date: '2024-09-16', price: 57_471.2 },
      to: { date: '2024-09-30', price: 64_758.42 },
    },
  ],
  label:
    'Bitcoin spot daily candles from 25 August to 10 October 2024: highs and lows rising on two lines that close in, then a close under the lower line on 30 September.',
  fallback: 'pauseShapes',
};

const BTC_FWEDGE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-04-20',
  bars: 51,
  markers: [
    { date: '2026-03-17', text: '76,030.00', position: 'above' },
    { date: '2026-03-29', text: '64,978.50', position: 'below' },
    { date: '2026-04-05', text: 'Close 69,035', position: 'above' },
  ],
  // The upper line joins the 17 March and 1 April highs, the lower the 22 March and 2 April lows; both run on to 5 April
  trendLines: [
    {
      from: { date: '2026-03-17', price: 76_030 },
      to: { date: '2026-04-05', price: 67_549.79 },
    },
    {
      from: { date: '2026-03-22', price: 67_350 },
      to: { date: '2026-04-05', price: 65_252.67 },
    },
  ],
  label:
    'Bitcoin spot daily candles from 1 March to 20 April 2026: highs and lows sinking on two lines that close in, then a close over the upper line on 5 April.',
  fallback: 'pauseShapes',
};

const lessonPauseShapes: Lesson = {
  id: 'lesson-pause-shapes',
  number: 46,
  title: 'Boxes and wedges: a pause in the move',
  stage: 'Chart patterns',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Six weeks going nowhere',
      chart: BTC_BOX_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'Zoe looks at Bitcoin from 5 July to 18 August 2026. Six weeks, and the price ended near where it began: 63,642.50 on 5 July, 64,726.00 on 18 August. You have met this stretch twice: sideways in Lesson 31, and a base after a fall in Lesson 42. Today two lines and a number go on it.',
    },
    {
      title: 'What you will learn',
      art: 'peekPauseShapes',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'How a sideways box is drawn, and what its break can measure',
        'How a rising wedge and a falling wedge squeeze price',
        'Whether a pause tended to carry on the move before it',
        'How to name a pause without promising where it goes',
      ],
    },
    {
      title: 'Draw the box',
      chart: BTC_BOX_LINES_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 31, a price drifting sideways, a pause in the move. From Lessons 37 and 38, a floor and a ceiling. Draw both as flat lines and the stretch has a name: a [[rectangle|rectangle]], or box. Here the ceiling is the highest high, 66,968.50 on 21 July. The floor is the lowest low, 61,308.80 on 6 July. In the left toolbar, the Horizontal Line tool and the Rectangle tool can both draw it.',
    },
    {
      title: 'The way out, and a measure',
      chart: BTC_BOX_BREAK_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'On 19 August Bitcoin closed at 69,338.40, over the ceiling: a close, not a wick (Lesson 39). It broke up, though the box came after a fall of about 29% (Lesson 42). The [[measured move|measured-move]] rule from Lesson 45 measures the box’s height again, from the broken line. The next day’s high passed the target, but that is [[hindsight|hindsight]], from Lesson 15: one box, and a name carries no direction.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Height of the box', sum: '66,968.50 − 61,308.80 = 5,659.70' },
          { label: 'Top plus height', sum: '66,968.50 + 5,659.70 = 72,628.20' },
          { label: 'Close over the top', sum: '69,338.40 − 66,968.50 = 2,369.90' },
          { label: 'As a share of the top', sum: '2,369.90 ÷ 66,968.50 ≈ 0.0354' },
          { label: 'As a percent', sum: '0.0354 × 100 ≈ 3.54' },
        ],
        answer:
          'The rule’s target was **72,628.20**. The close was about **3.54%** over the top, not a sliver. The 20 August high was 73,406.50. Before fees (0.1% each way on spot) and any worse fill.',
      },
    },
    {
      title: 'Where is the target?',
      quiz: {
        context:
          'SunCoin is made up. Its box has a ceiling at 40.00 and a floor at 34.00. A day closes at 41.20.',
        question: 'Using the measured-move rule from Lesson 45, where is the target?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: ['35.20', '41.20', '46.00', '47.20'],
        correct: 2,
        explain:
          'The box is 6.00 tall (40.00 − 34.00). The rule adds that height to the broken line, 40.00, which gives 46.00. 47.20 adds it to the close instead. 35.20 takes it away, which is the wrong way for a break upward. 41.20 is only today’s close, not a target.',
      },
    },
    {
      title: 'Both lines rise: a rising wedge',
      chart: BTC_RWEDGE_2024,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Both lines rise, the lower line faster, so the gap closes: a [[rising wedge|rising-wedge]]. Bitcoin’s highs from 13 to 27 September 2024 climbed from 60,628.71 to 66,586.26, its lows from 57,471.20 to 62,676.36. On 30 September it closed at 63,309.05, under the lower line. Textbooks read this as a warning of a fall.',
      analogy: {
        who: 'tick',
        text: 'Think of it as climbing steps that get shorter: still up, with less room each time. It stops matching here: a price does not get tired.',
      },
    },
    {
      title: 'Both lines fall: a falling wedge',
      chart: BTC_FWEDGE_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Both lines fall, the upper line faster: a [[falling wedge|falling-wedge]]. Bitcoin’s highs on 17 March, 25 March and 1 April 2026 sank from 76,030.00 to 69,335.10. Real wedges are rough: the 29 March low, 64,978.50, poked under the lower line, and three closes sat just under it (by less than half a percent). On 5 April a close at 69,035.30 went over the upper line. Textbooks read this as a hint of a rise.',
    },
    {
      title: 'Two lines side by side',
      art: 'channelFlag',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Two parallel trend lines can also hold price between them: traders call that a channel, and a pullback (Lesson 41) can sit in one. A short one that slopes against a sharp move is often called a flag. Two points make a trend line (Lesson 32). We did not count channels or flags. The Parallel Channel tool in the left toolbar draws a channel.',
    },
    {
      title: 'Match: shape to words',
      quiz: {
        format: 'match',
        question: 'Match each shape to its meaning.',
        presenter: { who: 'tock', mood: 'calm', pose: 'point' },
        pairs: [
          { term: 'Rectangle', meaning: 'A floor and a ceiling, both flat' },
          { term: 'Rising wedge', meaning: 'Both lines rise and squeeze together' },
          { term: 'Falling wedge', meaning: 'Both lines fall and squeeze together' },
          { term: 'Measured move', meaning: 'The shape’s height added past the broken line' },
        ],
        options: [],
        correct: 0,
        explain:
          'A rectangle is flat on both sides. A wedge slopes, and the gap between its two lines closes: up for a rising wedge, down for a falling one. The measured move is the target rule from Lesson 45, the same one the box used.',
      },
    },
    {
      title: 'We counted: do pauses carry on?',
      art: 'countBarsPause',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'We counted pauses on Bitcoin, Solana and LINK daily candles since 2021: boxes, wedges and the triangles you meet next. 42 followed a move of 10% or more. 22 of them (52%) broke the same way as that move. After any such move, the next big break out of a pause went the same way about half the time too. Other cut-offs gave 45% to 63%. A pause did not carry the move on more than chance.',
    },
    {
      title: 'We counted: wedges',
      art: 'countBarsWedges',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'We counted wedges, 12 to 80 days long, on the same coins. As a control we put a same-size band on random days. Rising wedges broke down 17 times in 22; the band left downward first 65% of the time. Falling wedges broke up 12 in 18, against 60%. The target was reached within 40 days 23 times in 40, against 63%. Twenty days on, 15 of 40 had gone the textbook way, against 50%. All inside luck.',
    },
    {
      title: 'What does the count say?',
      quiz: {
        context: 'A friend says, “A rising wedge always breaks down.”',
        question: 'What does our count say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: [
          'It proves it: every rising wedge broke down',
          'It never happens: rising wedges break up',
          '17 in 22 is far more than luck gives',
          'It leaned that way, 17 in 22, but not always, and not by more than luck',
        ],
        correct: 3,
        explain:
          '17 of 22 is a lean, not “always”: 5 broke up. A band of the same size gets left downward first 65% of the time, so a lean of 77% is within what luck gives in 22 tries. “Never” is wrong, since most broke down. A count shows a tendency, never a promise.',
      },
    },
    {
      title: 'What a pause can tell you',
      quiz: {
        format: 'pick',
        question: 'A pause is drawn on a chart. Which three things can it tell you? Pick three.',
        presenter: { who: 'tock', mood: 'calm', pose: 'point' },
        tiles: [
          { label: 'Which way it will break', icon: 'eye', right: false },
          { label: 'The two lines it sits between', icon: 'pin', right: true },
          { label: 'That it will carry on the move', icon: 'vote', right: false },
          { label: 'Where a close beyond them would be news', icon: 'calendar', right: true },
          { label: 'That its target will be reached', icon: 'note', right: false },
          { label: 'How tall it is, to measure a target', icon: 'road', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'A pause gives you two lines, the place where a close beyond them would be news, and a size to measure from. It cannot tell which way it will break: in our count pauses did not carry the move on more than chance. And in our count a wedge’s target was reached 23 of 40 times (58%), no more than from a random day. It is a rule of thumb, not a promise.',
      },
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Put the steps in order for reading a pause.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        steps: [
          'Find the swing highs and swing lows',
          'Join each side with a line',
          'Check the lines squeeze together or run level',
          'Note the price that would prove your reading wrong',
          'Wait for a close outside the lines',
        ],
        options: [],
        correct: 0,
        explain:
          'The swing points come first (Lesson 31). The lines join them (Lesson 32). Then you check the shape: level is a box, squeezing is a wedge. The price that would prove your reading wrong goes down before the break (Lesson 28), so a close does not tempt you to move it; the stop and its size come after the close, when there is an entry (Lesson 39). The close comes last, because a wick is not a break (Lesson 39).',
      },
    },
  ],
  // Your call, after the last card: a rising wedge on a coin Zoe holds, and a friend who says sell it all
  momentAfter: 13,
  moment: {
    context:
      'SunCoin is made up. Zoe holds some, bought after it climbed for weeks. Now a rising wedge shows. Her plan, written in Lesson 28 terms, says what a close under the lower line means. A friend texts: “Sell it all now, wedges always fall.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Sell everything now, because a rising wedge always ends in a fall',
      'Follow the plan she wrote, which says what a close under the lower line means',
      'Buy more, because wedges are bullish',
    ],
    correct: 1,
    explain:
      'A rising wedge leaned down in our count, not always. The plan was written when she was calm, so it says what to do on a close under the line, and a wick does not count (Lesson 39). Selling everything now treats a lean as a law. Buying more because wedges are bullish treats a name as a promise.',
  },
  checks: [],
  notePrompt:
    'On the Charts page, open a daily chart of a coin you know. Look for a flat box or two lines that squeeze. Write the price, over or under the lines, that would prove your reading wrong.',
  canDo: [],
  recap: {
    title: 'A pause is a name, not a forecast',
    points: [
      { text: 'A rectangle is a sideways stretch with its floor and ceiling drawn.' },
      {
        text: 'A rising wedge has both lines going up and squeezing, a falling wedge both going down.',
      },
      { text: 'The same measured-move rule gives a target from the shape’s height.' },
      {
        text: 'A pause did not tend to carry the move on, so wait for a close and write the price that proves you wrong.',
      },
    ],
    highlight: {
      text: 'You can now name a box and the two wedges, and say what each does and does not promise. Next up: Lesson 47.',
    },
  },
  access: FREE,
};

// ─── Lesson 47 — Squeezed between two lines (chapter 13, 2026-12-21) ──────────────────────────────────────
// Fact-checked text note 182 (outline notes 168). Owns `ascending-triangle`, `descending-triangle` and
// `symmetrical-triangle`. Real scenes: Bybit spot daily candles (UTC; v5 kline, re-fetched 2026-12-21, the open
// 21 Dec candle left out), every marker date and price checked against them. BTCUSDT 20 Oct to 30 Nov 2023 (42 bars;
// 46 to 4 Dec): swing highs 37,960.09 (15 Nov), 38,413.00 (24 Nov), touch 38,470.71 (29 Nov, not a swing high: 1 Dec
// went higher), within 1.33%; swing lows 34,601.00 (14 Nov), 35,617.00 (22 Nov), 36,704.02 (27 Nov); the line through
// the lows of 14 and 27 Nov climbs 2,103.02 over 13 days = 161.77 a day, 37,189.33 on 30 Nov, the 22 Nov low 278.17
// under it; 1 Dec close 38,685.00, 214.29 (0.56%) over the ceiling; height 38,470.71 − 34,601.00 = 3,869.71, target
// 42,340.42, first passed 4 Dec (high 42,418.42). SOLUSDT 1 Apr to 15 May 2026 (45 bars): floor 81.29 (12 Apr) and 81.40
// (29 Apr), swing highs 90.74 (17 Apr), 89.32 (22 Apr), 88.10 (27 Apr), the falling line −0.264 a day, 85.99 on 5 May;
// 5 May close 86.31, 10 May high 96.89. Our count (three coins, our recipe, overlapping days, not a test): 36 triangle
// breaks; ascending went up 8 of 19 (42%) against 46% for a random day, descending went down 4 of 10 (40%) against 49%,
// symmetrical up 5 of 7, the measured target reached 23 of 36 (64%) against 56% (two-sided p = 0.40); both lesson
// triangles are among the 36. The Try it card (draw the lines of a triangle) is left out until its practice tour
// exists: practice tour pending. No cause is named for any move.

const BTC_TRI_HOOK_2023: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2023-11-30',
  bars: 42,
  markers: [],
  label:
    'Bitcoin spot daily candles from 20 October to 30 November 2023: the highs stop near one price while the lows climb.',
  fallback: 'triangleTrio',
};

const BTC_TRI_LINES_2023 = {
  planLine: { price: 38_470.71, label: 'Ceiling 38,470.71' },
  // The rising line joins the lows of 14 and 27 November, pushed on to 30 November: 34,601.00 + 16 × 161.77
  trendLine: {
    from: { date: '2023-11-14', price: 34_601 },
    to: { date: '2023-11-30', price: 37_189.33 },
  },
};

const BTC_TRI_2023: ChartScene = {
  ...BTC_TRI_HOOK_2023,
  markers: [
    { date: '2023-11-15', text: '37,960.09', position: 'above' },
    { date: '2023-11-29', text: '38,470.71', position: 'above' },
    { date: '2023-11-14', text: '34,601.00', position: 'below' },
    { date: '2023-11-27', text: '36,704.02', position: 'below' },
  ],
  ...BTC_TRI_LINES_2023,
  label:
    'Bitcoin spot daily candles from 20 October to 30 November 2023, under a flat ceiling at 38,470.71 and over a rising line through the lows of 14 and 27 November.',
};

const BTC_TRI_BREAK_2023: ChartScene = {
  ...BTC_TRI_HOOK_2023,
  end: '2023-12-04',
  bars: 46,
  markers: [
    { date: '2023-12-01', text: 'Close 38,685.00', position: 'below' },
    { date: '2023-12-04', text: 'High 42,418.42', position: 'above' },
  ],
  ...BTC_TRI_LINES_2023,
  label:
    'The same candles to 4 December 2023: on 1 December the close, 38,685.00, was 0.56% over the ceiling; the 4 December high was 42,418.42.',
};

const BTC_TRI_DRAW_2023: ChartScene = {
  ...BTC_TRI_HOOK_2023,
  label:
    'Bitcoin spot daily candles from 20 October to 30 November 2023, with no lines drawn: two swing lows, on 14 and 27 November, to join.',
};

const SOL_DTRI_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-05-15',
  bars: 45,
  markers: [
    { date: '2026-04-17', text: '90.74', position: 'above' },
    { date: '2026-04-27', text: '88.10', position: 'above' },
    { date: '2026-04-12', text: '81.29', position: 'below' },
    { date: '2026-05-05', text: 'Close 86.31', position: 'below' },
  ],
  planLine: { price: 81.4, label: 'Floor 81.40' },
  // The falling line joins the 17 and 27 April highs (−0.264 a day), pushed on to 5 May: 90.74 − 18 × 0.264
  trendLine: {
    from: { date: '2026-04-17', price: 90.74 },
    to: { date: '2026-05-05', price: 85.99 },
  },
  label:
    'Solana spot daily candles from 1 April to 15 May 2026: a flat floor near 81.40 under falling tops; on 5 May the close, 86.31, was over the falling line, and the price reached 96.89 by 10 May.',
  fallback: 'triangleTrio',
};

const lessonTriangles: Lesson = {
  id: 'lesson-triangles',
  number: 47,
  title: 'Squeezed between two lines',
  stage: 'Chart patterns',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Two weeks of narrowing',
      chart: BTC_TRI_HOOK_2023,
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Zoe watches Bitcoin in November 2023. The highs stop near the same price, and the lows keep climbing, so the space between them shrinks. A friend says: “It is squeezing. It will go up.” Zoe does not know what to say. Is the friend right?',
    },
    {
      title: 'What you will learn',
      art: 'peekTriangles',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How ascending, descending and symmetrical triangles differ',
        'How to measure a triangle’s target from its widest part',
        'What our count found about which way triangles broke',
        'What makes a triangle usable, and what does not',
      ],
    },
    {
      title: 'A flat ceiling, rising lows',
      chart: BTC_TRI_2023,
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Price keeps stopping at one ceiling, and each dip is higher. Bitcoin touched 37,960.09 on 15 November 2023, then 38,413.00 and 38,470.71 on 24 and 29 November: within 1.33% (touches, from Lesson 37). Its swing lows rose: 34,601.00, 35,617.00, 36,704.02 (Lesson 32). A flat top with rising lows is an [[ascending triangle|ascending-triangle]], which chart books read as bullish (hoped to go up). The last touch is too new to be a swing high (Lesson 31).',
    },
    {
      title: 'The way out, and a target',
      chart: BTC_TRI_BREAK_2023,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 1 December 2023 Bitcoin closed at 38,685.00, over the ceiling: a [[breakout|breakout]] (Lesson 39). But only 0.56% over, a thin one, and Lesson 39’s count found thin breaks came back more often. For a target, use the [[measured move|measured-move]] (Lesson 45): the triangle’s height at its widest, added to the ceiling. A break down measures the same height down from the lower line.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Gap at the start', sum: '38,470.71 − 34,601.00 = 3,869.71' },
          { label: 'Ceiling plus gap', sum: '38,470.71 + 3,869.71 = 42,340.42' },
          { label: 'Close over the ceiling', sum: '38,685.00 − 38,470.71 = 214.29' },
          { label: 'Divide by the ceiling', sum: '214.29 ÷ 38,470.71 ≈ 0.0056' },
          { label: 'As a percent', sum: '0.0056 × 100 ≈ 0.56' },
        ],
        answer:
          'The rule’s target is **42,340.42**, and the close was **0.56%** over the ceiling. Bitcoin’s high passed the target on 4 December (42,418.42). That is hindsight (Lesson 15), one case, not a promise. Before fees and any worse fill.',
      },
    },
    {
      title: 'Name this triangle',
      quiz: {
        context:
          'SunCoin is made up. Its swing highs are 50.00, 50.50 and 50.10. Its swing lows are 42.00, 44.00 and 46.00.',
        question: 'What shape is it?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A descending triangle',
          'A symmetrical triangle',
          'An ascending triangle',
          'A rectangle',
        ],
        correct: 2,
        explain:
          'The highs stay near 50 (the highest and the lowest differ by about 1%): a flat top. The lows climb. A flat top with rising lows is an ascending triangle. The other choices need a flat floor or falling tops.',
      },
    },
    {
      title: 'A flat floor, falling tops',
      chart: SOL_DTRI_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Solana’s lows hit one floor, 81.29 on 12 April 2026 and 81.40 on 29 April, while its tops fell: 90.74, 89.32, 88.10. A flat floor with falling tops is a [[descending triangle|descending-triangle]]. Books read it as bearish (hoped to go down), mostly a pause in a fall; Solana had been flat. It broke up: on 5 May it closed at 86.31, over the falling line (85.99), and hit 96.89 by 10 May.',
    },
    {
      title: 'Both lines lean in',
      art: 'triangleTrio',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Let both lines lean in: tops fall and lows rise. That is a [[symmetrical triangle|symmetrical-triangle]]. Neither side is flat, so it can break up or down. A wedge (Lesson 46) has two lines sloping the same way; a triangle has a flat side or two lines leaning in.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a spring pressed from both sides. It stops matching here: a spring must let go, but a price can drift out of the tip with no big move.',
      },
    },
    {
      title: 'Match: shape to lines',
      quiz: {
        format: 'match',
        question: 'Match each name to what it means.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        pairs: [
          { term: 'Ascending triangle', meaning: 'Flat top, rising lows' },
          { term: 'Descending triangle', meaning: 'Flat floor, falling tops' },
          { term: 'Symmetrical triangle', meaning: 'Falling tops, rising lows' },
          { term: 'Rectangle', meaning: 'Two flat lines, a floor and a ceiling (Lesson 46)' },
        ],
        options: [],
        correct: 0,
        explain:
          'The names only describe the two lines: ascending has a flat top, descending a flat floor, symmetrical both leaning in. A rectangle, from Lesson 46, has both lines flat. A name is not a forecast: Solana’s descending triangle broke up. That is one case; the count on the next cards shows how often names called it.',
      },
    },
    {
      title: 'Two lines you already know',
      art: 'triangleLines',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A triangle brings no new tools. A flat side is a floor or a ceiling (Lessons 37 and 38). A sloped side is a [[trend line|trend-line]] through swing points (Lesson 32). A close beyond either is a [[breakout|breakout]] (Lesson 39). The Horizontal Line and Trend Line tools in the left toolbar draw them. Textbooks add a loud break to the list; in Lesson 39’s count louder breaks failed less often, but the sample was small.',
    },
    {
      title: 'We counted: triangles',
      art: 'countBarsTriangles',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'We found 36 triangle breaks on Bitcoin, Solana and LINK daily candles since 2021, by our own rule; both triangles here are among them. Ascending ones broke up 8 times in 19 (42%), against 46% for a random day. Descending ones broke down 4 in 10 (40%), against 49%. Symmetrical ones broke up 5 in 7. The measured target was reached 23 times in 36 (64%), against 56% from random days (Lesson 45). Small samples, our count, not a rule.',
    },
    {
      title: 'What does the count say?',
      quiz: {
        question: 'In our count, how well did a triangle’s name call the way out?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'It did not: the name was no guide to the direction',
          'Ascending triangles always broke up',
          'Descending triangles always broke down',
          'Symmetrical triangles always broke up',
        ],
        correct: 0,
        explain:
          'Ascending ones broke up 8 times in 19 and descending ones down 4 in 10, about what a random day gave (46% and 49%). The target gap, 64% against 56%, is the kind of gap luck gives about four times in ten with 36 cases. These are small samples and our own recipe: a clue to weigh, not a promise.',
      },
    },
    {
      title: 'Draw the rising line',
      quiz: {
        format: 'draw',
        chart: BTC_TRI_DRAW_2023,
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        draw: {
          buy: { date: '2023-11-14', price: 34_601, label: 'First low' },
          sell: { date: '2023-11-27', price: 36_704.02, label: 'Second low' },
          hint: 'Start at the low wick of 14 November and end at the low wick of 27 November.',
          straight: true,
        },
        question:
          'Here is Bitcoin from 20 October to 30 November 2023. Swing lows are turning points where price stops falling. Draw one straight line from the low of 14 November to the low of 27 November.',
        options: [],
        correct: 0,
        explain:
          'The line climbs 2,103.02 (36,704.02 − 34,601.00) over 13 days, about 161.77 a day. That is the rising side of the triangle. The low of 22 November, 35,617.00, dipped 278.17 under it: a line is a judgement, and a wick is not a close (Lesson 32). A line is drawn after the fact, so it can look neater than it felt (Lesson 15).',
      },
    },
    {
      title: 'Which three make a triangle usable?',
      quiz: {
        format: 'pick',
        question: 'Zoe wants to use a triangle. Which three things make it usable? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'Two lines drawn from swing points', icon: 'pin', right: true },
          { label: 'The name says the way out', icon: 'vote', right: false },
          { label: 'A close inside the lines counts as a break', icon: 'lightning', right: false },
          { label: 'A close outside a line', icon: 'eye', right: true },
          { label: 'A green volume bar', icon: 'pie', right: false },
          { label: 'A stop and a size written before', icon: 'note', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'Lines from swing points (Lesson 32), a close outside a line (Lesson 39) and a stop and a size written first (Lessons 17 and 28) are all things you can check. The name did not give the way out in our count. A close inside the lines is not a break: a close outside is (Lesson 39). A bar’s colour only copies its candle (Lesson 36).',
      },
    },
  ],
  // Your call, after the last card: an ascending triangle, a friend who says buy now
  momentAfter: 12,
  moment: {
    context:
      'Zoe follows the made-up SunCoin from the first question. Its swing highs stop at 50.00, 50.50 and 50.10, and its lows climb: 42.00, 44.00, 46.00. It closes today at 49.90, inside the triangle. A friend says: “Ascending triangles break up. Buy now, before everyone else does.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Buy now: the name says it breaks up',
      'Wait for a close above 50.50, with her stop and size written first',
      'Wait for a close above 50.50, then buy with no stop: the name says up',
    ],
    correct: 1,
    explain:
      'The name did not call the way out in our count (8 ascending breaks up in 19). A close above the ceiling’s top, 50.50, is the sign she can check (Lessons 32 and 39), and her stop and size follow from the price she would pay (Lesson 17). Waiting may cost part of the move. A common place for the stop is just under the lowest rising low, a note, not a rule. Buying now, or buying on the break with no stop, treats a name as a promise.',
  },
  checks: [],
  notePrompt:
    'On the Charts page, open a daily chart and look for two lines that squeeze price. Write which close outside them, over or under the lines, would make you act, and where your stop would go.',
  canDo: [],
  recap: {
    title: 'Squeezed between two lines',
    points: [
      {
        text: 'A triangle squeezes price between two lines: ascending has a flat top and rising lows, descending a flat floor and falling tops, symmetrical both lines leaning in.',
      },
      {
        text: 'Measure its target from its widest part, added past the broken line, as in Lesson 45.',
      },
      { text: 'In our count the name did not give the way out.' },
      {
        text: 'A usable triangle has two lines from swing points, a close outside a line, and a stop and a size written first.',
      },
    ],
    highlight: {
      text: 'You can now name the three triangles, measure a target, and say why a name is not a forecast. Next up: Lesson 48.',
    },
  },
  access: FREE,
};

// ─── Lesson 48 — When a shape does not play out (chapter 13, 2026-12-21) ───────────────────────────────
// Fact-checked text note 183 (outline notes 168). No new term (as Lesson 40): `false-breakout` (Lesson 39) and
// `hindsight` (Lesson 15) are reused. Real scenes: Bybit spot daily candles (UTC; v5 kline, re-fetched 2026-12-21,
// the open 21 Dec candle left out), every price recomputed. LINKUSDT 24 Aug to 28 Sep 2026 (36 bars): shoulders
// 12.057 (28 Aug) and 11.967 (14 Sep), head 13.679 (7 Sep), flat neckline 10.91 (2 Sep low); closes 10.886 (15 Sep,
// 0.22% under), 11.059 (16 Sep, 1.37% over), 11.388 (17 Sep), 12.230 (18 Sep), 15.446 (28 Sep); 11.967 − 10.886 =
// 1.081, ÷ 10.886 = 0.0993. SOLUSDT 15 Aug to 30 Sep 2026 (47 bars): tops 110.58 (27 Aug) and 107.37 (6 Sep), low
// 97.39 (2 Sep); closes 96.89 (15 Sep, 0.51% under), 98.65, 112.74 (18 Sep). 15 Sep moves: Bitcoin −3.26%, Ether
// −4.67%, SOL −5.53%, LINK −5.50%; 16 Sep +0.74%, +0.85%, +1.82%, +1.59%. Our count (three coins, our recipe,
// overlapping days, not a test; figures from the fact check, the multiple looks across the chapter said on the
// cards): 165 shape breaks, 65 closed back inside within five days (39%); under 1% beyond 26 of 43, otherwise
// 39 of 122; with the 90 days before 31 of 87, against 33 of 75; a plain 20-day close break came back across
// 723 of 1,304 times. Lesson 39's own count used three days and a zone, so the two do not compare. No Try it and
// no practice offer (no tour is needed). No cause is named for any move.

const LINK_HS_2026: ChartScene = {
  symbol: 'LINKUSDT',
  category: 'spot',
  end: '2026-09-28',
  bars: 36,
  markers: [],
  label:
    'Chainlink spot daily candles from 24 August to 28 September 2026: three peaks with the middle one highest.',
  fallback: 'headShoulders',
};

const LINK_HOOK_2026: ChartScene = {
  ...LINK_HS_2026,
  freezeAt: '2026-09-15',
  markers: [
    { date: '2026-08-28', text: '12.057', position: 'above' },
    { date: '2026-09-07', text: 'Head 13.679', position: 'above' },
    { date: '2026-09-14', text: '11.967', position: 'above' },
    { date: '2026-09-15', text: 'Close 10.886', position: 'below' },
  ],
  planLine: { price: 10.91, label: 'Neckline' },
  label:
    'Chainlink spot daily candles from 24 August to 15 September 2026: three peaks, the middle one highest, and a close just under a flat line at 10.91.',
};

const LINK_BACK_2026: ChartScene = {
  ...LINK_HS_2026,
  end: '2026-09-16',
  bars: 24,
  markers: [
    { date: '2026-09-15', text: '10.886', position: 'below' },
    { date: '2026-09-16', text: '11.059', position: 'above' },
  ],
  planLine: { price: 10.91, label: 'Neckline' },
  label:
    'Chainlink spot daily candles from 24 August to 16 September 2026: a close just under a line at 10.91 on 15 September, then a close back over it on 16 September.',
};

const LINK_WRONG_2026: ChartScene = {
  ...LINK_HS_2026,
  markers: [
    { date: '2026-09-18', text: 'Close 12.230', position: 'above' },
    { date: '2026-09-28', text: 'Close 15.446', position: 'above' },
  ],
  planLine: { price: 11.967, label: 'Right shoulder’s high' },
  label:
    'Chainlink spot daily candles from 24 August to 28 September 2026: a close above the right shoulder’s high on 18 September, then a climb to 15.446 by 28 September.',
};

const SOL_WIDE_2026: ChartScene = {
  symbol: 'SOLUSDT',
  category: 'spot',
  end: '2026-09-18',
  bars: 35,
  markers: [
    { date: '2026-08-27', text: '110.58', position: 'above' },
    { date: '2026-09-02', text: 'Low 97.39', position: 'below' },
    { date: '2026-09-06', text: '107.37', position: 'above' },
    { date: '2026-09-15', text: 'Close 96.89', position: 'below' },
    { date: '2026-09-18', text: 'Close 112.74', position: 'above' },
  ],
  planLine: { price: 97.39, label: 'Neckline' },
  label:
    'Solana spot daily candles from 15 August to 18 September 2026: two tops, 110.58 and 107.37, a low of 97.39 between them, a close just under it on 15 September, back over it on 16 September and a close over both tops on 18 September.',
  fallback: 'floorCeiling',
};

const LINK_SOL_SAME_DAY_2026: ChartScene = {
  ...LINK_BACK_2026,
  // the narrow half chart keeps the arrows without text (the numbers are on the card and the single chart)
  markers: [
    { date: '2026-09-15', text: '', position: 'below' },
    { date: '2026-09-16', text: '', position: 'above' },
  ],
  beside: {
    ...SOL_WIDE_2026,
    end: '2026-09-16',
    bars: 33,
    markers: [
      { date: '2026-09-15', text: '96.89', position: 'below' },
      { date: '2026-09-16', text: '98.65', position: 'above' },
    ],
    label: 'Solana spot daily candles from 15 August to 16 September 2026.',
  },
  label:
    'Chainlink and Solana spot daily candles to 16 September 2026, side by side: each closes just under its line on 15 September and back over it on 16 September.',
};

const lessonPatternFails: Lesson = {
  id: 'lesson-pattern-fails',
  number: 48,
  title: 'When a shape does not play out',
  stage: 'Chart patterns',
  minutes: 9,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Under the line, by a sliver',
      chart: LINK_HOOK_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'stand' },
      text: 'A friend sends Zoe a LINK chart. LINK had climbed from 8.299 on 10 August, and he has drawn a head and shoulders by looking, not measuring (Lesson 45): shoulders at 12.057 and 11.967, a head at 13.679, a flat neckline at 10.91. Zoe holds some LINK. On 15 September 2026 the daily close is 10.886, just under his line. “Sell!” he writes. Is a close this thin a signal?',
    },
    {
      title: 'What you will learn',
      art: 'peekPatternFails',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'How to tell a break that fails from one that holds',
        'Which price proves a shape wrong, written before you act',
        'Whether a break with the bigger move held better',
        'Why one chart can hold two shapes, and two coins one event',
      ],
    },
    {
      title: 'It came back',
      chart: LINK_BACK_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 16 September LINK closed at 11.059, back over the neckline. From Lesson 39, that is a [[false breakout|false-breakout]]: a close beyond a line, then back inside. There is a second catch. The right shoulder is the 14 September high, 11.967. Two later candles made it a swing high on 16 September (Lesson 31), the day the break failed.',
    },
    {
      title: 'The price that proves it wrong',
      chart: LINK_WRONG_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'From Lesson 28, a plan names the price that proves you wrong. A shape can have one too. Ours for a head and shoulders top: a close above the right shoulder’s high, 11.967. On 18 September LINK closed at 12.230, so the shape was wrong. For a holder on spot this is not an order: it is where she drops the reading. A short would put its stop there. In [[hindsight]] (Lesson 15), the 28 September close was 15.446.',
    },
    {
      title: 'Which close proves it wrong?',
      quiz: {
        question:
          'Our rule says a head and shoulders top is wrong on a close above the right shoulder’s high, 11.967. Which of LINK’s closes was the first to do that?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'The 15 September close, 10.886',
          'The 16 September close, 11.059',
          'The 17 September close, 11.388',
          'The 18 September close, 12.230',
        ],
        correct: 3,
        explain:
          '11.967, the right shoulder’s high, is the line, and only 12.230 on 18 September is over it. The 16 September close came back over the neckline, which made the break fail, but it was still under the shoulder. The 17 September close, 11.388, was closer and still under.',
      },
    },
    {
      title: 'Math: how far was the wrong price?',
      chart: LINK_WRONG_2026,
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'On 15 September LINK closed at 10.886. How far above that close sat the price that proves the shape wrong, 11.967?',
      math: {
        who: 'tick',
        steps: [
          { label: 'Wrong price minus close', sum: '11.967 − 10.886 = 1.081' },
          { label: 'Divide by the close', sum: '1.081 ÷ 10.886 ≈ 0.0993' },
          { label: 'As a percent', sum: '0.0993 × 100 ≈ 9.9' },
        ],
        answer:
          'The wrong price sat about **9.9%** above that close. If a plan rests on the shape, a price that far away would make a wide stop, and a wide stop means a small size (Lesson 17).',
      },
    },
    {
      title: 'We counted: did the breaks hold?',
      art: 'countBarsFailed',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'We counted shape breaks on Bitcoin, Solana and LINK daily candles since 2021: double tops and bottoms, head and shoulders, wedges, triangles and boxes. Of 165 breaks, 65 (39%) closed back inside within five days (three days in Lesson 39). As there, thin ones came back more: 26 of 43 (60%) under 1% beyond the line, 39 of 122 (32%) otherwise, partly because a barely crossed line is easy to cross back. Our own recipe: not a rule.',
    },
    {
      title: 'What does the count say?',
      quiz: {
        question:
          'About four in ten shape breaks closed back inside within five days. What is the fair reading?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A break is a clue: a fair share of them came back',
          'Shapes never fail',
          'Shapes always fail',
          'A count like this cannot be used',
        ],
        correct: 0,
        explain:
          'Four in ten came back and six in ten did not, so a break is a clue, not a promise. “Never” and “always” fit neither number. A count can still be read if its recipe and size are said. The thin breaks came back most, partly because a close that barely crossed a line is easy to cross back.',
      },
    },
    {
      title: 'With or against the bigger move?',
      art: 'countBarsShapeLean',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 43, a lean says which way the bigger move runs. As a stand-in we used the price change over the 90 days before each break. A break that went with it closed back inside 31 of 87 times (36%); one against it, 33 of 75 (44%). Three breaks came too early in a coin’s data to look back. The gap is small enough to be luck: the lean is a question, not a rule.',
    },
    {
      title: 'Signs a shape may be failing',
      quiz: {
        format: 'pick',
        question: 'Which three signs say a shape may be failing? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'The shape has a well-known name', icon: 'certificate', right: false },
          { label: 'A close back inside within days', icon: 'repeat', right: true },
          { label: 'A green volume bar', icon: 'pie', right: false },
          { label: 'A break by only a sliver', icon: 'pin', right: true },
          { label: 'A friend doubts it', icon: 'people', right: false },
          { label: 'A close beyond the shape’s wrong price', icon: 'link', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'All three right signs are on the chart: a close back inside (Lesson 39), a break by a sliver (thin ones came back more in our count) and a close beyond the wrong price. A name only describes the lines, and in Lessons 46 and 47 it gave no way out. A bar’s colour copies its candle (Lesson 36), and volume is one input. A friend’s doubt is not on the chart.',
      },
    },
    {
      title: 'Same candles, two readings',
      chart: SOL_WIDE_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Lesson 39 began this Solana chart on 31 August and saw a ceiling at 107.37, then a break on 18 September. Begin on 15 August and two tops show, 110.58 and 107.37, with a low of 97.39 between: a double top (Lesson 45). On 15 September SOL closed at 96.89, 0.51% under that neckline. On the 16th it was back over, at 98.65. On the 18th it closed at 112.74, over both tops. Same candles, two readings.',
    },
    {
      title: 'Faces in the clouds',
      art: 'cloudFaces',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Where you start the chart changes the shape. Our LINK chart began on 24 August; two days earlier it had a higher high, 12.61. Lessons 45 and 47 drew two shapes on the same April and May 2026 Solana candles.',
      analogy: {
        who: 'tock',
        text: 'Think of it as seeing faces in clouds: easy once you look for them, and the cloud never promised one. Where it stops matching: clouds ignore us, and a crowd that draws the same line can act on it.',
      },
    },
    {
      title: 'Match: shape to wrong price',
      quiz: {
        format: 'match',
        question: 'Match each shape to the close that proves it wrong, in our rule.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        pairs: [
          { term: 'Double top', meaning: 'A close above the higher top' },
          { term: 'Double bottom', meaning: 'A close under the lower bottom' },
          {
            term: 'Head and shoulders top',
            meaning: 'A close above the right shoulder’s high',
          },
          {
            term: 'Ascending triangle that broke up',
            meaning: 'A close under its rising line of lows',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Each wrong price lies past the far side of the shape: beyond the higher top, the lower bottom, the right shoulder, or under the line of rising lows. These are our rules, and others use other lines. In each case it is a close, not a wick (Lesson 32).',
      },
    },
    {
      title: 'One event, not three',
      chart: LINK_SOL_SAME_DAY_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'On 15 September 2026 SOL closed 0.51% under its line and LINK 0.22% under its own, and both were back over on the 16th. From Lesson 18: look at the market before the coin. That day Bitcoin fell 3.3%, Ether (ETH) 4.7%, SOL 5.5% and LINK 5.5%, and all four rose the next day. Two shapes failing together may be one market day, not two signals. No cause is named.',
    },
    {
      title: 'What was it?',
      quiz: {
        question:
          'Two coins break their lines by slivers on the same day, and both are back over the next day. Which first reading is fairest?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'Two strong sell signals',
          'Two strong buy signals',
          'Look at the whole market first: it may be one event',
          'A data error',
        ],
        correct: 2,
        explain:
          'When coins often move together (Lesson 18), two shapes breaking and failing on the same days may be one market day, not two signals. That does not make either shape wrong, and it does not make them right. Counting it as two sell signals or two buy signals treats one event twice. Nothing here says the data are wrong.',
      },
    },
    {
      title: 'A shape is one input',
      art: 'addedThree',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Lesson 44 made the read three questions longer. Which phase is it in? Is the last move a dip or a turn? What is your lean? A shape comes after them as one more input. From Lesson 28, it goes into the plan and does not replace it. Write the price that proves the shape wrong before you look at the next candle.',
    },
  ],
  // Your call, after the last card: a thin break on a made-up coin and a sure friend
  momentAfter: 15,
  moment: {
    context:
      'SunCoin is made up. Its box has a floor at 20.00 and a ceiling at 24.00. Today it closes at 24.07, 0.3% over the ceiling. A friend texts: “It broke out! All in!”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Put all her money in at once, before it runs away',
      'Wait for a second close beyond the ceiling, write the price that proves her wrong, and size from that distance',
      'Sell all she holds, because a thin break always fails',
      'Skip her plan: the friend is sure',
    ],
    correct: 1,
    explain:
      'A close 0.3% over is a thin break, and thin ones came back more in our count (26 of 43 against 39 of 122): a clue, not proof. A second sign is clearer (Lesson 32), the wrong price says where she is wrong (Lesson 28) and its distance sets the size (Lesson 17). All in treats a clue as a promise. “Always fails” turns a tendency into a law. The friend’s certainty is not on the chart.',
  },
  checks: [],
  notePrompt:
    'On the Charts page, open a daily chart and find one shape. Write the price that would prove it wrong before you look at the next candle.',
  canDo: [],
  recap: {
    title: 'A break is a clue, a shape is one input',
    points: [
      { text: 'A break that closes back inside has failed; in our count about four in ten did.' },
      { text: 'Every shape has a price that proves it wrong: write it before you look.' },
      { text: 'A break with the bigger move did little better in our count.' },
      { text: 'One chart can hold two shapes, and two coins can share one market day.' },
    ],
    highlight: {
      text: 'You can now tell a break that fails from one that holds, and write the price that proves a shape wrong. Next up: Checkpoint: chart patterns.',
    },
  },
  access: FREE,
};

// ─── Lesson 49 — Lines worked out from the chart (chapter 14, 2026-12-22) ──────────────────────────────
// Fact-checked text note 184 (outline notes 169). Owns `indicator`, `moving-average` and `crossover`. Real scenes:
// Bybit spot daily candles (UTC; v5 kline, re-fetched 2026-12-22, the open 21 Dec candle left out), every figure
// recomputed with the app's own `simpleMovingAverage` (the mean of the last N closes, today's included): the 20 closes
// of 17 Mar to 5 Apr 2026 add to 1,376,179.20, line 68,808.96, close 69,035.30 (226.34, 0.33% over; the first close
// above after 10 under); 40 closes above from 5 Apr to 14 May; 15 May close 79,110.40 under the line, 79,352.085;
// the picture's crosses 23 Mar up, 26 Mar down, 5 Apr up, 15 May down; 19 May the 10-day line 79,341.44 under the
// 20-day 79,416.45 (18 May 79,724.47 over 79,363.65). Our count (BTC spot since July 2021, our recipe, overlapping
// days, not a test): the 10-day line over the 20-day line 52 times, higher 10 days later 28 (53.8%); under it 52 times,
// higher 30 (57.7%); any day 1,010 of 1,966 (51.4%); 50-day over 200-day five times (7 Feb 2023, 30 Oct 2023,
// 28 Oct 2024, 22 May 2025, 8 Sep 2026), higher 90 days later in four; the newest, close 78,455.00, 47,426.60 on
// 7 Dec 2026, 39.5% lower. The Try it card (add an SMA from the Indicators menu) is left out until its practice tour
// exists: practice tour pending. No cause is named for any move.

const BTC_LINE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-20',
  bars: 60,
  markers: [],
  lines: [{ kind: 'sma', length: 20, label: '20-day line' }],
  label:
    'Bitcoin spot daily candles from 22 March to 20 May 2026 with a smooth 20-day average line drawn over them.',
  fallback: 'windowSlide',
};

const BTC_WINDOW_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-04-05',
  bars: 20,
  markers: [
    { date: '2026-03-17', text: '$73,906.30', position: 'above' },
    { date: '2026-04-05', text: '$69,035.30', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 17 March to 5 April 2026, the 20 closes behind one point of the line.',
  fallback: 'windowSlide',
};

const BTC_CROSS_2026: ChartScene = {
  ...BTC_LINE_2026,
  markers: [
    { date: '2026-04-05', text: 'Close above', position: 'below' },
    { date: '2026-05-15', text: 'Close under', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 22 March to 20 May 2026 with a 20-day line: a close above it on 5 April and a close under it on 15 May.',
};

const BTC_TWO_LINES_2026: ChartScene = {
  ...BTC_LINE_2026,
  markers: [{ date: '2026-05-19', text: '10 under 20', position: 'below' }],
  lines: [
    { kind: 'sma', length: 20, label: '20-day line' },
    { kind: 'sma', length: 10, label: '10-day line' },
  ],
  label:
    'The same candles with a 20-day line and a 10-day line that hugs the price: on 19 May the 10-day line crossed under the 20-day line.',
};

const lessonIndicators: Lesson = {
  id: 'lesson-indicators',
  number: 49,
  title: 'Lines worked out from the chart',
  stage: 'Indicators in plain words',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'A chart with a line on it',
      chart: BTC_LINE_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe’s friend sends her a Bitcoin chart. On top of the candles runs one smooth line. Zoe asks the question any of us would ask: what is that line? And who told it where to go? Nobody drew it by hand.',
    },
    {
      title: 'What you will learn',
      art: 'peekIndicators',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      preview: [
        'What an indicator is',
        'How a moving average is worked out',
        'What a crossover is, and how crosses did in our count',
        'Why no indicator can forecast',
      ],
    },
    {
      title: 'A sum, drawn as a line',
      art: 'fromCandles',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'An [[indicator|indicator]] is a sum worked out from the candles (their prices, sometimes their volume) and drawn on the chart. Give two people the same candles and the same settings, and they get the same line. From Lesson 29, a chart is a record. An indicator re-shapes that record. It adds nothing the candles did not already hold.',
    },
    {
      title: 'The simple moving average',
      art: 'windowSlide',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'From Lesson 24, you added 14 daily ranges and divided by 14. Do the same with closes: add the last 20 closes and divide by 20. That is a [[moving average|moving-average]], or SMA. Tomorrow the oldest close drops out and the newest comes in, so the number moves. Join the numbers day after day and you get the line. The Indicators menu starts at Length 20.',
    },
    {
      title: 'What does the line use?',
      quiz: {
        question: 'What numbers does a 20-day line use?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'Every close since the coin first traded',
          'The last 20 daily closes: the newest in, the oldest out',
          'The next 20 daily closes',
          'The 20 highest highs of the year',
        ],
        correct: 1,
        explain:
          'A 20-day line adds the last 20 closes and divides by 20, and each new day pushes the oldest close out. It cannot use the next 20 days: they have not happened. Every close ever would barely move, and highs are a different sum.',
      },
    },
    {
      title: 'Math: one day’s line',
      chart: BTC_WINDOW_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Real Bitcoin daily closes. The 20 closes from 17 March to 5 April 2026 add up to 1,376,179.20. An SMA with Length 20 draws that day’s figure on the chart.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Add the 20 closes', sum: '73,906.30 + … + 69,035.30 = 1,376,179.20' },
          { label: 'Divide by 20', sum: '1,376,179.20 ÷ 20 = 68,808.96' },
          { label: 'Close minus line', sum: '69,035.30 − 68,808.96 = 226.34' },
        ],
        answer:
          'The 5 April close sat **226.34** above its 20-day line. It was the first close above the line after 10 closes under it.',
      },
    },
    {
      title: 'Think of it as a season',
      art: 'seasonLine',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A moving average smooths the daily jumps into one calm line. A price above its line is higher than its own recent average.',
      analogy: {
        who: 'tock',
        text: 'Think of it as the average temperature of the last 20 days. It tells you the season, not tomorrow’s weather. Where it stops matching: weather follows physics, and a price follows people.',
      },
    },
    {
      title: 'A close across the line',
      chart: BTC_CROSS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[crossover|crossover]] is a close that ends on the other side of the line. On 5 April Bitcoin closed at 69,035.30, above its line (68,808.96), and stayed above for 40 days. The two crossings at the left edge lasted three days. On 15 May it closed at 79,110.40, under the line (about 79,352). We chose these two days afterwards, so they look neat. Choosing after the fact is [[hindsight|hindsight]] (Lesson 15). A cross says what happened, not what comes.',
    },
    {
      title: 'What does a close under the line say?',
      quiz: {
        question: 'Bitcoin closes under its 20-day line. What does that say?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: [
          'It ended the day weaker than its recent average: a warning, not a forecast',
          'It will keep falling tomorrow',
          'The coin is broken',
          'The line was drawn wrong',
        ],
        correct: 0,
        explain:
          'The close is under the average of the last 20 closes, so the price is below its recent average. That is a fact about the past days. It does not say what the next day does, and a line is a sum of past closes, so a close under it does not mean anything is broken. Treat it as a warning.',
      },
    },
    {
      title: 'Two lines',
      chart: BTC_TWO_LINES_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Add a 10-day line. It averages fewer closes, so it hugs the price. On 19 May the 10-day line (79,341.44) crossed under the 20-day line (79,416.45), four days after the price itself crossed. That is a crossover too.',
    },
    {
      title: 'We counted: lines crossing',
      art: 'countBarsCross',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We counted on Bitcoin since July 2021. After the 10-day line crossed over the 20-day line (52 times), the price was higher 10 days later 54% of the time. After it crossed under (52 times): 58%. On an ordinary day: 51%. So a cross down was no warning. A 50-day over a 200-day is a golden cross: of 5, 4 were higher 90 days on, but the newest (8 September 2026) fell 39.5%.',
    },
    {
      title: 'Four jobs',
      art: 'indicatorKinds',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Indicators do four main jobs. Trend: which way is it going? Momentum: how fast is it moving? Volume: how many traded (Lesson 36)? Volatility: how wide are the swings (Lesson 1)? This lesson’s moving averages do the trend job. The others come in later lessons. The average range of Lesson 24 is a plain cousin of the last one.',
    },
    {
      title: 'Match: job to question',
      quiz: {
        format: 'match',
        question: 'Match each job to the question it answers.',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        pairs: [
          { term: 'Trend', meaning: 'Which way is it going?' },
          { term: 'Momentum', meaning: 'How fast is it moving?' },
          { term: 'Volume', meaning: 'How many traded?' },
          { term: 'Volatility', meaning: 'How wide are the swings?' },
        ],
        options: [],
        correct: 0,
        explain:
          'Trend is about direction, momentum about speed, volume about how many traded, and volatility about how wide the swings run. Our moving average is a trend line: it smooths price to show the way it has been heading.',
      },
    },
    {
      title: 'They describe, they do not forecast',
      art: 'chartCannot',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Every indicator is a sum of past candles, so it describes the past. The newest point uses a candle that is still open (Lesson 33), so it can move until the day closes. Traders use a line to see which side of its average the price is on, as a tendency (Lesson 29), never a promise. Studies disagree: the best rules on nearly 90 years of US share prices did not carry over into the next ten years.',
    },
    {
      title: 'Which three things can a line do?',
      quiz: {
        format: 'pick',
        question: 'Which three things can a line do? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'Tell you tomorrow’s close', icon: 'eye', right: false },
          { label: 'Sum up the last closes in one line', icon: 'pie', right: true },
          { label: 'Show which coin to buy', icon: 'lightning', right: false },
          {
            label: 'Show which side of its recent average the price is on',
            icon: 'pin',
            right: true,
          },
          { label: 'Remove the risk from a trade', icon: 'safe', right: false },
          {
            label: 'Give everyone the same numbers from the same candles',
            icon: 'people',
            right: true,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'A line sums past closes, shows which side of that average the price is on, and gives everyone with the same candles and settings the same numbers. It cannot know tomorrow’s close, it cannot pick the coin, and no line takes the risk out of a trade: that comes from your size and your stop.',
      },
    },
  ],
  // Your call, after the last card: a golden cross and a friend who says it is going up for sure
  momentAfter: 14,
  moment: {
    context:
      'A friend says: “The 50-day line just crossed over the 200-day line. That is a golden cross, so it is going up for sure.” Zoe is about to buy.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Wait for one more close above the line, then buy with everything',
      'Ignore every line from now on, because lines cannot predict',
      'Treat it as one clue: keep her plan, her stop and a size she can afford',
    ],
    correct: 2,
    explain:
      'Our count found no sure result: five golden crosses, four higher 90 days on, but the newest fell 39.5%. It is a tendency and one clue among others. Her plan from Lesson 28 still sets the stop and the size. Buying with everything treats a tendency as a promise. Ignoring lines throws away a clue.',
  },
  checks: [],
  notePrompt:
    'Open a chart with a line on it. Which side of the line is the price on, and what does that tell you? What does it not tell you?',
  canDo: [],
  recap: {
    title: 'What a line can and cannot tell you',
    points: [
      { text: 'An indicator is a sum worked out from candles and drawn on the chart.' },
      { text: 'A 20-day moving average adds the last 20 closes and divides by 20.' },
      { text: 'A cross says what happened. Our count found it was no forecast.' },
      { text: 'No indicator forecasts.' },
    ],
    highlight: {
      text: 'You can now say how a line is worked out, and why it never promises. Next up: Lesson 50, “Early, late or noisy”.',
    },
  },
  access: FREE,
};

// ─── Lesson 50 — Early, late or noisy (chapter 14, 2026-12-22) ─────────────────────────────────────────
// Fact-checked text note 185 (outline notes 169). Owns `lagging-indicator`, `leading-indicator`,
// `exponential-moving-average` and `whipsaw`. Real scenes: Bybit spot daily candles (UTC; v5 kline, last complete day
// 20 Dec 2026), lines worked out with the app's own `simpleMovingAverage`. Figures recomputed 2026-12-22: 20 Apr to
// 19 May 2026 the close crossed the 5-day line 8 times, the 20-day line once (15 May), the 50-day line never; 2 Jun
// close 66,754.80 from 71,407.50 (-6.5%), SMA 20 76,362.96 to 75,734.60 (-0.8%, the close that dropped out was 13 May,
// 79,322.00: (66,754.80 - 79,322.00) / 20 = -628.36; the 19 older closes were all higher), 8,979.80 under the line
// (11.9%), EMA 20 about 75,701.33 to 74,849.28 (-1.1%, seeded with the first loaded close). Our count (BTC spot from
// the 61st candle, 3 Sep 2021 to 20 Dec 2026, 1,935 days, overlapping, not a test): major low = lowest low of 41 days
// (33), after one whose own close is under the line the first later close above it, median days 2 (28 lows), 7 (33),
// 11 (30) with 28%, 40%, 45% of the climb to the next major high gone; crossings per 100 days 27.8, 11.2, 5.6; undone
// within 3 days 323 of 537 (60%), 97 of 217 (45%), 47 of 109 (43%); EMA 20 against SMA 20 11.2 crossings per 100 days
// both, median 7 days both. 5 Jul to 16 Aug 2026 (43 bars, closes 62,290.30 to 66,556.30): 13 crosses of the 5-day line,
// 9 of the 20-day. The Try it card (two SMA lengths) is left out until its practice tour exists: practice tour pending.

const BTC_HOOK_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-19',
  bars: 30,
  markers: [],
  lines: [
    { kind: 'sma', length: 5, label: '5-day line' },
    { kind: 'sma', length: 20, label: '20-day line' },
    { kind: 'sma', length: 50, label: '50-day line' },
  ],
  label:
    'Bitcoin spot daily candles from 20 April to 19 May 2026 with a 5-day, a 20-day and a 50-day line: the close crossed the 5-day line 8 times, the 20-day line once and the 50-day line never.',
  fallback: 'earlyLate',
};

const BTC_FALL_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-06-10',
  bars: 60,
  markers: [{ date: '2026-06-02', text: 'close 66,754.80', position: 'below' }],
  lines: [{ kind: 'sma', length: 20, label: '20-day line' }],
  label:
    'Bitcoin spot daily candles from 12 April to 10 June 2026 with a 20-day line: on 2 June the close fell 6.5% to 66,754.80 and the line fell 0.8%.',
  fallback: 'earlyLate',
};

const BTC_WHIPSAW_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-16',
  bars: 43,
  markers: [],
  lines: [
    { kind: 'sma', length: 5, label: '5-day line' },
    { kind: 'sma', length: 20, label: '20-day line' },
  ],
  label:
    'Bitcoin spot daily candles from 5 July to 16 August 2026, drifting sideways between 62,290.30 and 66,556.30 (closes), with a 5-day and a 20-day line crossing the close 13 and 9 times.',
  fallback: 'earlyLate',
};

const lessonEarlyLate: Lesson = {
  id: 'lesson-early-late',
  number: 50,
  title: 'Early, late or noisy',
  stage: 'Indicators in plain words',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Eight flips against none',
      chart: BTC_HOOK_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe has three lines on her Bitcoin chart: a 5-day, a 20-day and a 50-day line. In the 30 days from 20 April to 19 May 2026, the close crossed the 5-day line 8 times, the 20-day line once and the 50-day line never. Same coin, same days. Three lines told three very different stories. Which one is right?',
    },
    {
      title: 'What you will learn',
      art: 'peekEarlyLate',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'Why every indicator line runs late',
        'How a line’s length changes how it behaves',
        'The price of waiting, and the price of false alarms',
        'How to pick a length that fits your plan',
      ],
    },
    {
      title: 'Late by design',
      art: 'earlyLate',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Every line is worked out from past prices, so it always runs behind price. A [[lagging indicator|lagging-indicator]] follows price and confirms a move after it has begun. A [[leading indicator|leading-indicator]] is the name for a line meant to turn sooner. It is still built from past prices, so sooner tends to mean more false alarms. The lines in this lesson are lagging.',
    },
    {
      title: 'Think of it as a weather vane',
      art: 'windVanes',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A line’s length decides how heavy it is. From Lesson 49: a 20-day line is the average of 20 closes, so each close is one twentieth of it.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a little weather vane and a heavy windmill. The vane swings at every puff of wind. The windmill turns late, but steadily. Where it stops matching: each one’s weight is built in, but you choose a line’s length.',
      },
    },
    {
      title: 'Which line moves most?',
      quiz: {
        question:
          'SunCoin’s newest close is 30 above the close that drops out of each line. Which line moves the most? (SunCoin is made up.)',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'The 50-day line, because it holds the most closes',
          'The 5-day line, because each close is a bigger share of it',
          'All three, by the same amount, because the jump is the same',
        ],
        correct: 1,
        explain:
          'A line moves by the jump divided by its length: 30 ÷ 5 = 6, 30 ÷ 20 = 1.5 and 30 ÷ 50 = 0.6. The fewer closes a line holds, the more each one counts. The same jump, three different pulls. The next screen works the sum.',
      },
    },
    {
      title: 'Math: one day’s pull',
      art: 'weightBars',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Made-up numbers. SunCoin’s newest close is 10 above the close that drops out of the window. Each line moves by that jump divided by its length.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Weight in a 20-day line', sum: '1 ÷ 20 = 0.05' },
          { label: 'Weight in a 5-day line', sum: '1 ÷ 5 = 0.2' },
          { label: '20-day line moves by', sum: '10 × 0.05 = 0.50' },
          { label: '5-day line moves by', sum: '10 × 0.2 = 2.00' },
        ],
        answer: 'The same jump moves the 5-day line **4 times** as far: 2.00 against 0.50.',
      },
    },
    {
      title: 'A fall, and a line that barely noticed',
      chart: BTC_FALL_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'On 2 June 2026 Bitcoin closed at 66,754.80, down 6.5% from the day before. Its 20-day line fell only 0.8%, from 76,362.96 to 75,734.60, because the new close is just one of the 20 in it and the other 19 were all higher. The close now sat 11.9% under the line. A line is a slow witness: it reports a fall after it has happened.',
    },
    {
      title: 'The price of waiting',
      art: 'lagBars',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'A swing is known late (Lesson 31). A big low is one nothing beat for 20 days either side, so you learn of it 20 days late: [[hindsight]] (Lesson 15). On about 30 such Bitcoin lows, price closed back above the 5-day line a typical 2 days later, the 20-day line 7, the 50-day line 11. By then 28% of the climb to the next big high had gone for the 5-day line, 45% for the 50-day.',
    },
    {
      title: 'Which line gave the first sign?',
      quiz: {
        question: 'On Bitcoin, after a major low, price closed back above which line first?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        options: [
          'The 50-day line, at a median of 11 days',
          'The 20-day line, at a median of 7 days',
          'The 5-day line, at a median of 2 days',
        ],
        correct: 2,
        explain:
          'The 5-day line, at 2 days against 7 and 11. It follows price most closely, so it is earliest. That also makes it the line that flips back most, as the next screen counts.',
      },
    },
    {
      title: 'The cost of being early',
      chart: BTC_WHIPSAW_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A cross undone days later is a [[whipsaw|whipsaw]]: the line says one thing, then the opposite. It is a false breakout (Lesson 39) for a line. From 5 July to 16 August 2026 Bitcoin drifted sideways (Lesson 31): its close crossed the 20-day line 9 times and the 5-day line 13. Over five years, 60% of the 5-day line’s crosses were undone within 3 days, against 45% and 43% for the 20-day and 50-day lines: those two are alike.',
    },
    {
      title: 'Heavier at the end: the EMA',
      art: 'weightBars',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'The [[exponential moving average|exponential-moving-average]], or EMA, gives the newest close more say. At Length 20 the newest close counts about 0.095 of the line (nearly a tenth), against 0.05 in the simple line from Lesson 49. The Indicators menu has both. On 2 June the EMA fell about 1.1%, the simple line 0.8%. On Bitcoin in our count they crossed equally often and both turned a median 7 days late. The length mattered more than the type.',
    },
    {
      title: 'Match: line to character',
      quiz: {
        format: 'match',
        question: 'Match each word to what it means.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        pairs: [
          { term: '5-day line', meaning: 'Turns soonest, flips most' },
          { term: 'Whipsaw', meaning: 'A cross undone days later' },
          { term: 'EMA', meaning: 'Weights the newest close more' },
          { term: 'Lagging indicator', meaning: 'Confirms a move after it began' },
        ],
        options: [],
        correct: 0,
        explain:
          'A short line follows price closely, so it turns soon and flips often. A whipsaw is the cross that flip undoes. The EMA is the one that gives the newest close more say. A lagging indicator is any line that confirms after the move has begun.',
      },
    },
    {
      title: 'A clock for your plan',
      art: 'fourWindows',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'From Lesson 26, a time-frame is a clock. Add how long you plan to hold to your plan (Lesson 28), and pick the length from it. A start, not a rule: on the 1-day chart Length 10 for days, 20 for weeks; for hours, Length 5 on the 1-hour chart. A line far shorter than your hold mostly shows noise, one far longer is late for you. Length counts candles.',
    },
    {
      title: 'Which line fits?',
      quiz: {
        question:
          'Emi holds SunCoin for weeks (made up). Its 5-day line flipped four times in a fortnight, while its 50-day line kept rising. How should she read it?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'As noise for her plan, so she watches the longer line',
          'As four signals, so she acts on every flip',
          'As proof the 50-day line is wrong, because it never flipped',
          'As a reason to drop lines, because they disagree',
        ],
        correct: 0,
        explain:
          'A line far shorter than her hold shows noise, not her trade. The 5-day line flips often because it follows price closely; the 50-day line fits a hold of weeks. The lines do not disagree about the coin: they answer different clocks.',
      },
    },
    {
      title: 'Order: use a line sensibly',
      quiz: {
        format: 'order',
        question: 'Put these steps in order.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        steps: [
          'Pick how long you plan to hold',
          'Choose a Length that fits that time',
          'Note which side of the line the close is on',
          'If you act, act on a close past the line, with the stop already written',
        ],
        options: [],
        correct: 0,
        explain:
          'The clock comes first, because it decides the length (Lesson 26). Then you read the line. If you act on it, use a close, not a touch (Lesson 32), and a stop written before the trade (Lesson 28), because a line never promises.',
      },
    },
  ],
  // Your call, after the last card: a friend whose 5-day line "called the low"
  momentAfter: 14,
  moment: {
    context:
      'A friend says her 5-day line “predicted” last month’s low, because it crossed up two days later. In the 30 days before, the same line crossed price 8 times. She wants to buy a large size at its next cross up.',
    question: 'What is the sensible move?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Trust the line and buy a large size, because it predicted the low',
      'Treat one hit as little proof: pick the length from her hold, and size from her stop',
      'Drop all lines, because they are always wrong',
    ],
    correct: 1,
    explain:
      'One hit proves little: the same line flipped 8 times in a month, and any cross can be one of the flips. Her length should come from how long she holds, and her size from the loss she accepts at her stop (Lesson 28), not from a good feeling. Dropping lines would throw away what a line does show.',
  },
  checks: [],
  notePrompt: 'Think of a line you might use. How long would you hold, and which length fits that?',
  canDo: [],
  recap: {
    title: 'Early, late or noisy',
    points: [
      { text: 'Every line is built from past prices, so every line runs late.' },
      { text: 'A shorter line turns sooner and flips often; a longer one turns later.' },
      { text: 'Choose the length from how long you plan to hold.' },
      {
        text: 'The EMA moves a little more on a big day, but the length matters more than the type.',
      },
    ],
    highlight: {
      text: 'You can now say why a line is late, and how to pick its length. Next up: Lesson 51, “Price and the crowd, together”.',
    },
  },
  access: FREE,
};

// ─── Lesson 51 — Price and the crowd, together (chapter 14, 2026-12-22) ───────────────────────────────
// Fact-checked text note 186 (outline notes 169). Owns `on-balance-volume` and `vwap`. Real figures: Bybit spot
// daily candles (UTC; v5 kline, re-fetched 2026-12-22, the open 21 Dec candle left out), every figure recomputed:
// BTC close 12 Apr 2026 70,742.70, 10 May 82,215.50 (+16.2%); mean daily volume 9 to 15 Apr 11,439.58 BTC, 4 to 10 May
// 7,379.56 (-35.5%); the tally from 0 at the 3 May close 78,570.40 over 4 to 8 May, volumes rounded to 2 decimals:
// 11,030.35, 7,011.13, 7,990.61, 8,293.15 (a down close), 7,633.98 = 25,372.92; OBV counted from 8 Apr stood at its
// window high, 119,616.84, on 10 May, 35,070.63 over 4 to 10 May. 12 Aug 2025 BTC close 120,146.40, the highest of 20,
// tally 55,515.8 under its 24 Jul level, 22 Aug 116,935.10 (-2.67%); 8 Aug 2025 LINK close 19.895, tally 2,634,286
// under its 22 Jul level, 18 Aug 25.782 (+29.59%). Our count (BTC, SOL, LINK, 1,816 closed days each from 31 Dec 2021,
// 20-day high closes from the 60th day, usual = the five days before, days overlap): BTC 5 days higher 39 of 68
// (57.4%) at 1.5 times usual or more against 32 of 81 (39.5%) under 1 times; SOL 47 of 70 (67.1%) against 38 of 64
// (59.4%); LINK 34 of 68 (50.0%) against 23 of 50 (46.0%); all 20-day highs 49.4%, 56.6%, 47.0%; 10 of 12 comparisons
// (volume or on-balance volume, 5 or 10 days) lean toward the crowd agreeing. VWAP, week of 4 to 10 May 2026, on
// 10 May: 80,592.12 (spot 1d, Source (H+L+C)/3, Anchor Period Week, as `vwap.ts` works it). The Try it card (add
// VWAP from the Indicators menu) is left out until its practice tour exists: practice tour pending. No cause is
// named for any move.

const BTC_OBV_AGREE_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-08-22',
  bars: 30,
  markers: [
    { date: '2025-08-12', text: '20-day high', position: 'above' },
    { date: '2025-08-22', text: '−2.7%', position: 'below' },
  ],
  beside: {
    symbol: 'LINKUSDT',
    category: 'spot',
    end: '2025-08-18',
    bars: 30,
    markers: [
      { date: '2025-08-08', text: '20-day high', position: 'above' },
      { date: '2025-08-18', text: '+29.6%', position: 'below' },
    ],
    label: 'Chainlink spot daily candles from 20 July to 18 August 2025.',
    fallback: 'obvPanel',
  },
  label:
    'Two daily charts, Bitcoin around 12 August 2025 and LINK around 8 August 2025, each with a close at a 20-day high marked, and the change in the price ten days later (−2.7% and +29.6%).',
  fallback: 'obvPanel',
};

const lessonPriceVolume: Lesson = {
  id: 'lesson-price-volume',
  number: 51,
  title: 'Price and the crowd, together',
  stage: 'Indicators in plain words',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Up 16%, on a thinner crowd',
      art: 'climbVolume',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'On 12 April 2026 Bitcoin closed at 70,742.70. By 10 May it closed at 82,215.50, up 16.2%. Zoe is pleased. Then she checks the crowd. An average day from 9 to 15 April traded about 11,440 BTC. An average day from 4 to 10 May traded only about 7,380, down 35.5%. Fewer coins changing hands, and still a climb. Does a thinner crowd matter?',
    },
    {
      title: 'What you will learn',
      art: 'peekPriceVolume',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How price lines differ from crowd lines, VWAP included',
        'How a running total of volume works',
        'What it says when price and the crowd disagree',
        'Why one view is never a system',
      ],
    },
    {
      title: 'Two kinds of input',
      art: 'shopDoor',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Every line in Lessons 49 and 50 used only prices: the open, high, low and close. Call that price-based. A line that also uses the amount traded, the [[volume]] from Lesson 36, is volume-based.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a shop. The price is what each shopper pays. The volume is how much leaves the shelves. Where it stops matching: a shop counts customers, but volume counts coins, so one huge trade is one big pile.',
      },
    },
    {
      title: 'A running total of the crowd',
      art: 'obvSteps',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Start a running total at zero. When a day closes above the day before, add that day’s volume. When it closes below, take the volume away. When it closes level, change nothing. That running total is [[on-balance volume|on-balance-volume]]. The number itself means little, because you can start it anywhere. Read its direction against the price. The Indicators menu has no such line and the chart draws no volume bars (Lesson 36), so we work it from a picture.',
    },
    {
      title: 'Math: five days of the running total',
      art: 'obvSteps',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Real Bitcoin days on Bybit’s spot market, volume in BTC, rounded to 2 decimals. The running total starts at 0 on 3 May 2026, when Bitcoin closed at 78,570.40. Each day is compared with the day before.',
      math: {
        who: 'tick',
        steps: [
          { label: '4 May closed up', sum: '0 + 11,030.35 = 11,030.35' },
          { label: '5 May closed up', sum: '11,030.35 + 7,011.13 = 18,041.48' },
          { label: '6 May closed up', sum: '18,041.48 + 7,990.61 = 26,032.09' },
          { label: '7 May closed down', sum: '26,032.09 − 8,293.15 = 17,738.94' },
          { label: '8 May closed up', sum: '17,738.94 + 7,633.98 = 25,372.92' },
        ],
        answer:
          'The running total ended the five days at **25,372.92 BTC**. One down day took back part of the gain.',
      },
    },
    {
      title: 'A lower close on 9,000 coins',
      quiz: {
        question:
          'A day closes lower than the day before, on 9,000 coins of volume. What happens to on-balance volume?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'It goes up by 9,000',
          'It goes down by 9,000',
          'It stays the same',
          'It goes down by the size of the price drop',
        ],
        correct: 1,
        explain:
          'A lower close takes the whole day’s volume off the running total, whatever the size of the drop. Only the direction of the close counts, never its size. A level close would change nothing.',
      },
    },
    {
      title: 'Two readings of one climb',
      art: 'climbVolume',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Back to Zoe’s climb. Average daily volume fell 35.5% from the week of 9 April to the week of 4 May, yet on-balance volume (counted from 8 April, another start than before) stood at its highest of the window on 10 May. Up days carried more volume than down days: 4 to 10 May added about 35,071 BTC. One reading asks how big the crowd is; the other, which way its days lean. They can differ.',
    },
    {
      title: 'Thinner, yet still leaning up?',
      quiz: {
        question:
          'Zoe’s week of 4 to 10 May had far less volume per day than the week of 9 to 15 April. On-balance volume still added about 35,000 BTC. What does that say?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        options: [
          'The crowd grew bigger each day',
          'The price must fall next',
          'The crowd was thinner, but its up days still outweighed its down days',
          'On-balance volume breaks whenever volume falls',
        ],
        correct: 2,
        explain:
          'The running total adds volume on up closes and takes it off on down closes, so it can rise even when every day is smaller. It describes which way the crowd leaned, not how big it was, and not what comes next.',
      },
    },
    {
      title: 'When they disagree',
      chart: BTC_OBV_AGREE_2025,
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Two alike warnings, seen in [[hindsight]], from Lesson 15. On 12 August 2025 Bitcoin closed at 120,146.40, its highest close in 20 days, yet on-balance volume sat about 55,500 BTC under where it stood on 24 July. Ten days later: down 2.7%. LINK did the same on 8 August, about 2.6 million LINK under its 22 July level. Ten days later: up 29.6%. Same warning, two outcomes: a reason to look again, not a verdict.',
    },
    {
      title: 'We counted',
      art: 'countBarsCrowd',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'We counted days that closed at a 20-day high on Bitcoin, Solana and LINK since the end of 2021: was the crowd big or small that day, and did the close rise over the next 5 days? On Bitcoin it did 57% of the time when volume was at least 1.5 times usual (39 of 68), against 40% when under 1 times (32 of 81). Of 12 comparisons, 10 leaned toward the crowd agreeing: a tilt, not a rule.',
    },
    {
      title: 'Match: reading to meaning',
      quiz: {
        format: 'match',
        question: 'Match each reading to what it suggests.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        pairs: [
          { term: 'A new high, and on-balance volume at a high too', meaning: 'The crowd agrees' },
          {
            term: 'A new high, but on-balance volume well under its high',
            meaning: 'Caution: less crowd behind it',
          },
          { term: 'A big move on tiny volume', meaning: 'A thin move: hold it loosely' },
          {
            term: 'A flat price on huge volume',
            meaning: 'A lot is trading and price is not moving: look again',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'Each reading compares price with the crowd. When both point the same way, the crowd agrees. When they split, or a move comes with too little crowd, take more care. A flat price on a huge crowd is odd enough to look at again. All four are clues. None is a forecast.',
      },
    },
    {
      title: 'Math: VWAP against a plain average',
      art: 'vwapPull',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Made-up numbers. [[VWAP|vwap]], the volume-weighted average price, lets a candle that traded more count for more. SunCoin closes three days at 10, 12 and 11, trading 1, 3 and 2 coins. A plain average of the three is 11. The picture uses other made-up days.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Day 1: price × volume', sum: '10 × 1 = 10' },
          { label: 'Day 2: price × volume', sum: '12 × 3 = 36' },
          { label: 'Day 3: price × volume', sum: '11 × 2 = 22' },
          { label: 'Add the three', sum: '10 + 36 + 22 = 68' },
          { label: 'Add the volumes', sum: '1 + 3 + 2 = 6' },
          { label: 'Divide', sum: '68 ÷ 6 ≈ 11.33' },
        ],
        answer:
          'VWAP is about **11.33**, above the plain average of 11, because the biggest crowd traded at 12.',
      },
    },
    {
      title: 'A price line weighted by the crowd',
      art: 'vwapPull',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'VWAP is in the Indicators menu. It is still an average of price: the crowd only sets how much each candle counts. A candle’s price is by default (high + low + close) ÷ 3. Anchor Period says where the count restarts. A daily chart’s Session restarts every candle, so pick Week: it restarts each Monday, UTC. On Bitcoin’s spot 1-day chart, VWAP on 10 May 2026 shows about 80,592. A price above it is above what that week’s crowd paid on average.',
    },
    {
      title: 'One view is not a system',
      art: 'oneOpinion',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'An SMA, an EMA and a longer SMA, all pointing up, are one opinion said three times. By default all use closing prices. A line adds something when it measures something else, like the crowd (on-balance volume). Mix kinds: one line from price, one on the crowd. A read runs: clock first, then swing points, one line, the crowd, and last the stop. Hold every line to your plan from Lesson 28.',
    },
    {
      title: 'Order: a read, step by step',
      quiz: {
        format: 'order',
        question: 'Put Zoe’s chart read in order.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        steps: [
          'Pick the clock you will trade on (Lesson 26)',
          'Mark the swing highs and lows (Lesson 31)',
          'Add one moving average, its length fitted to your hold (Lessons 49 and 50)',
          'Check the crowd against its usual (Lesson 36)',
          'Write your stop and plan, then act or wait for a close (Lessons 28 and 32)',
        ],
        options: [],
        correct: 0,
        explain:
          'The clock comes first, because every candle and line depends on it. Swing points show where price has paused. One line adds a trend view, and the crowd checks it. The stop comes last in the read, and you write it before the order: it is the one price that proves you wrong, and you size from it, not from the lines.',
      },
    },
    {
      title: 'A second line adds something when',
      quiz: {
        format: 'pick',
        question:
          'Zoe already has one line on her chart. When does a second line add something? Pick three.',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        tiles: [
          { label: 'It is the same line in another colour', icon: 'image', right: false },
          { label: 'It measures something else, like the crowd', icon: 'people', right: true },
          { label: 'It has a clever name', icon: 'lightning', right: false },
          { label: 'She can say what job it does in her plan', icon: 'note', right: true },
          { label: 'It agrees with the first, so she feels surer', icon: 'calm', right: false },
          { label: 'It answers a question the first cannot', icon: 'eye', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'A second line helps when it brings new information, answers a new question, or has a named job in the plan. A copy in another colour adds nothing. A line that agrees only adds a feeling of certainty. A clever name changes nothing about what the line is worked out from.',
      },
    },
  ],
  // Your call, after the last card: three lines, all pointing up
  momentAfter: 15,
  moment: {
    context: 'Zoe’s chart shows an SMA, an EMA and VWAP, all pointing up. She feels certain.',
    question: 'What does she do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Treat them as mostly one price view, and size the trade from her stop and the loss she accepts',
      'Go bigger than usual, because three lines agree',
      'Drop the stop, because the lines will warn her in time',
    ],
    correct: 0,
    explain:
      'An SMA and an EMA come from the same closes, and VWAP, though weighted by the crowd, is still an average price that tends to follow the same closes. Three lines up feel like three votes but are nearer one. From Lesson 17, the size comes from the stop and the loss she accepts. A feeling of certainty is not a size.',
  },
  checks: [],
  notePrompt: 'In your own words: why is a second line not a second proof?',
  canDo: [],
  recap: {
    title: 'Two kinds of lines, one plan',
    points: [
      {
        text: 'Price lines use prices. On-balance volume measures the crowd, and VWAP weights price by it.',
      },
      {
        text: 'On-balance volume adds a day’s volume on an up close and takes it off on a down close.',
      },
      { text: 'When price and the crowd disagree, look again. It is a clue, not a verdict.' },
      { text: 'One kind of line is one opinion. Mix kinds, and keep your plan.' },
    ],
    highlight: {
      text: 'You can now tell price lines from crowd lines, work a running volume total, and read agree or disagree as a clue. Next up: the Indicators in plain words checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 52 — How deep was the dip? (chapter 15, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 202 (outline notes 194). Owns `fibonacci-retracement`. Real figures: Bybit spot daily
// candles (UTC; v5 kline, closed days to 20 Dec 2026), every figure recomputed at the build. 3 Aug 2025 low 111,915.70,
// 14 Aug high 124,494.10 (+11.2%), 15 Aug dip low 116,795.10 (0.612 of the climb), 18 Aug close 116,229.40 under the
// 61.8% line 116,720.65; the other lines 23.6% 121,525.60, 38.2% 119,689.15, 50% 118,204.90, 78.6% 114,607.48.
// 14 Aug 2026 low 62,532.80, 28 Aug high 81,463.20 (+30.3%, the highest high of the window), 2 Sep dip low 76,257.40
// (738.23 under the 23.6% line 76,995.63, 2,025.61 above the 38.2% line 74,231.79), 3 Sep high 82,280.10. Our count
// (BTC, SOL, LINK, daily, since 2021; a climb is a swing low to the next swing high of at least 10%, the two-candles-
// each-side rule of Lesson 31): 411 climbs, 129 (31%) fell under the climb's low, 282 held; of those 194 (69%) gave back
// at least half, 153 (54%) at least 61.8%, 67 (24%) at least 78.6%; 105 (37%) ended within 3 points of one of the five
// marks, against 94, 108, 96 and 105 (33% to 38%) for a ladder moved 6 and 4 points down and up; by tenths 1, 2, 12, 32,
// 41, 35, 43, 54, 31, 31. The app's Fib Retracement tool (Fib & Gann group, two clicks: low, then high, the high on the 0
// line) was read from `lib/libraryTools.ts` and the vendored `fib.ts`; the Try it card is left out until its practice
// tour exists: practice tour pending. No cause is named for any move.

const BTC_DIP_AUG2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-08-22',
  bars: 26,
  markers: [
    { date: '2025-08-03', text: 'Low 111,915.70', position: 'below' },
    { date: '2025-08-14', text: 'High 124,494.10', position: 'above' },
  ],
  freezeAt: '2025-08-15',
  label:
    'Bitcoin spot daily candles from 28 July to 15 August 2025: a climb from 111,915.70 to 124,494.10, then a dip to 116,795.10.',
  fallback: 'ladderDip',
};

/** The five lines of the climb's ladder, each at its share of the 12,578.40 climb under the high */
const BTC_LADDER_2025 = [
  { price: 121_525.6, label: '23.6%' },
  { price: 119_689.15, label: '38.2%' },
  { price: 118_204.9, label: '50%' },
  { price: 116_720.65, label: '61.8%' },
  { price: 114_607.48, label: '78.6%' },
];

const BTC_DIP_LADDER_2025: ChartScene = {
  ...BTC_DIP_AUG2025,
  markers: [
    ...BTC_DIP_AUG2025.markers,
    { date: '2025-08-15', text: 'Dip low 116,795.10', position: 'below' },
  ],
  freezeAt: undefined,
  levels: BTC_LADDER_2025,
  label:
    'Bitcoin spot daily candles from 28 July to 22 August 2025 with five dashed lines under the 124,494.10 high at 23.6%, 38.2%, 50%, 61.8% and 78.6% of the climb: the dip low of 15 August, 116,795.10, sits just over the 61.8% line.',
};

const BTC_DIP_PICK_2025: ChartScene = {
  ...BTC_DIP_AUG2025,
  markers: [
    { date: '2025-08-03', text: 'A', position: 'below' },
    { date: '2025-08-14', text: 'B', position: 'above' },
    { date: '2025-08-15', text: 'C', position: 'below' },
    { date: '2025-08-18', text: 'D', position: 'below' },
  ],
  freezeAt: undefined,
  label:
    'Bitcoin spot daily candles from 28 July to 22 August 2025 with four marked candles: A, the 3 August low, B, the 14 August high, C, the 15 August dip low, and D, the 18 August close.',
};

const BTC_DIP_CLOSE_2025: ChartScene = {
  ...BTC_DIP_AUG2025,
  markers: [{ date: '2025-08-18', text: 'Close', position: 'below' }],
  freezeAt: undefined,
  levels: BTC_LADDER_2025,
  beside: {
    symbol: 'BTCUSDT',
    category: 'spot',
    end: '2026-09-06',
    bars: 24,
    markers: [
      { date: '2026-08-14', text: 'Low', position: 'below' },
      { date: '2026-09-02', text: 'Dip low', position: 'below' },
      { date: '2026-09-03', text: 'New high', position: 'above' },
    ],
    levels: [
      { price: 76_995.63, label: '23.6%' },
      { price: 74_231.79, label: '38.2%' },
      { price: 71_998, label: '50%' },
      { price: 69_764.21, label: '61.8%' },
    ],
    label:
      'Bitcoin spot daily candles from 14 August to 6 September 2026: a climb to 81,463.20, a dip to 76,257.40, then a new high at 82,280.10.',
    fallback: 'ladderDip',
  },
  label:
    'Two daily charts with their ladders. Left, Bitcoin from 28 July to 22 August 2025: the 18 August close, 116,229.40, under the 61.8% line. Right, Bitcoin from 14 August to 6 September 2026: a dip under the 23.6% line that stopped above the 38.2% line, then a new high.',
};

const lessonFibRetracement: Lesson = {
  id: 'lesson-fib-retracement',
  number: 52,
  title: 'How deep was the dip?',
  stage: 'Fibonacci levels',
  minutes: 12,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Where will the dip stop?',
      chart: BTC_DIP_AUG2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe watches Bitcoin. On 3 August 2025 its low was 111,915.70. On 14 August its high was 124,494.10, 11.2% above that low. The next day it traded as low as 116,795.10. Zoe wants to buy the dip. How far down is a sensible place to look? The chart stops on 15 August. As in Lesson 15, nobody knew what came next.',
    },
    {
      title: 'What you will learn',
      art: 'peekFibLevels',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      preview: [
        'Where the Fibonacci numbers come from',
        'How a dip’s depth is read as a share of the climb',
        'How to draw the ladder with two clicks',
        'What our count says about whether dips stop there',
      ],
    },
    {
      title: 'A dip is a share of the climb',
      art: 'ladderDip',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'In Lesson 41, a [[pullback|pullback]] gave back 26.9% of its climb. That share is the dip’s depth. Charting tools, ours too, mark five shares as lines under the high: 23.6%, 38.2%, 50%, 61.8% and 78.6%. The set is a [[Fibonacci retracement|fibonacci-retracement]], also called a ladder. A line’s price is the high minus that share of the climb. The climb runs from a swing low to a swing high (Lesson 31). Line, level and mark mean the same here.',
    },
    {
      title: 'Math: the ladder',
      art: 'ladderDip',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. SunCoin is made up. It climbed from a low of 40.00 to a high of 60.00. Where are two of the lines?',
      math: {
        who: 'tock',
        steps: [
          { label: 'The climb', sum: '60.00 − 40.00 = 20.00' },
          { label: '38.2% of it', sum: '20.00 × 0.382 = 7.64' },
          { label: 'The 38.2% line', sum: '60.00 − 7.64 = 52.36' },
          { label: '50% of it', sum: '20.00 × 0.5 = 10.00' },
          { label: 'The 50% line', sum: '60.00 − 10.00 = 50.00' },
        ],
        answer:
          'Counting down from the high, the 38.2% line is **52.36** and the 50% line **50.00**.',
      },
    },
    {
      title: 'Where is the 61.8% line?',
      quiz: {
        question:
          'SunCoin (made up) climbed from 100.00 to 150.00. A dip then gave back 61.8% of that climb. Where did the dip stop?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        options: ['161.80', '130.90', '119.10', '61.80'],
        correct: 2,
        explain:
          'The climb is 50.00. Of that, 61.8% is 30.90. Count down from the high: 150.00 − 30.90 = 119.10. The 130.90 slip adds 30.90 to the low; that dip would have given back only 38.2%. And a price is not the same number as a percent.',
      },
    },
    {
      title: 'Where the numbers come from',
      art: 'fibNumbers',
      presenter: { who: 'tock', mood: 'frank', pose: 'stand' },
      text: 'Whether prices respect these numbers is a question for data, not a given. Each number is the sum of the two before: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. Divide a number by the next: 34 ÷ 55 is about 0.618. The 0.382 and 0.236 marks come the same way, from numbers two and three places on. The 0.5 mark is half, and 0.786 is the square root of 0.618.',
    },
    {
      title: 'Draw it in two clicks',
      chart: BTC_DIP_LADDER_2025,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'In the Fib & Gann group, pick Fib Retracement. For a climb, click the low first, then the high: the high sits on the 0 line. Each line shows its percent and its price. The tool also draws longer lines past the low; ignore those. You need not draw yet: this is where the tool lives. A swing is known late (Lesson 31), so the ladder is drawn after the fact. In a fall, click the high, then the low.',
    },
    {
      title: 'Which two candles mark the climb?',
      quiz: {
        question:
          'You want a ladder for the climb on this chart. Which two candles do you click, in order?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        chart: BTC_DIP_PICK_2025,
        options: ['B, then C', 'C, then D', 'A, then B', 'A, then C'],
        correct: 2,
        explain:
          'The ladder measures the climb, from its low (A) to its high (B). The dip (C) is what you read against the ladder, so it is not a click. The 18 August close (D) is a later day, not a turning point of the climb.',
      },
    },
    {
      title: 'Marks, not magnets',
      art: 'ladderDip',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Many traders watch the same few prices, so orders may bunch there (Lesson 38: a level is a band). That is an idea, not a proven rule.',
      analogy: {
        who: 'tock',
        text: 'Think of it as pencil marks on a door frame, at a few chosen fractions of someone’s height. The marks show where a height falls; they do not make anyone grow. Where it stops matching: the frame’s marks stay put, but a ladder moves when you pick other points.',
      },
    },
    {
      title: 'Two real dips',
      chart: BTC_DIP_CLOSE_2025,
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'August 2025: the dip low, 116,795.10, sat 74.45 above the 61.8% line, 0.06%. On 18 August, three days on, a close fell under that line. August 2026: Bitcoin climbed 30.3%, to 81,463.20. The dip went 738.23 under the 23.6% line, stopped 2,025.61 above the 38.2% line, and the next high was a new one. Same ladder, two stories. Both are [[hindsight|hindsight]] (Lesson 15).',
    },
    {
      title: 'Which sentence is fair?',
      quiz: {
        question:
          'The 2025 dip stopped near a mark. The 2026 dip stopped between two marks. Which sentence is fair?',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        options: [
          'The 2025 dip proves 61.8% is a floor, because it stopped almost on that line',
          'Two dips are two cases: neither proves or disproves a mark',
          'The 2026 dip proves the marks never matter',
          'A touched mark always holds',
        ],
        correct: 1,
        explain:
          'One dip, near a mark or far from it, is one case. Two cases cannot show a pattern in either direction. To see whether dips favour the marks you need many dips, which is what the next two cards count.',
      },
    },
    {
      title: 'We counted climbs',
      art: 'legSplit',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'Bitcoin, Solana and Chainlink daily candles on Bybit spot since 2021: 411 climbs of at least 10%, from a swing low to the next swing high (Lesson 31). In 129 (31%), the dip fell under the climb’s low and undid it all. In the other 282 the low held. Of those, 69% gave back at least half, 54% at least 61.8%, and 24% at least 78.6%. Shallow dips are not counted.',
    },
    {
      title: 'Did dips stop at the marks?',
      art: 'dipDepths',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Of the 282 dips that held the low, 105 (37%) gave back a share within 3 percentage points of one of the five marks. Ladders moved 4 or 6 points up or down caught 33% to 38%: as many. Depths were spread out. This is a count, not a law: three coins, our own swing rule, no costs.',
    },
    {
      title: 'What the count supports',
      quiz: {
        format: 'pick',
        question: 'Which three statements does our count support? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'Dips stop at 61.8%', icon: 'pin', right: false },
          {
            label: 'Of the dips that held the low, over half gave back at least half',
            icon: 'pie',
            right: true,
          },
          {
            label: 'Depths were spread out, not bunched at the marks',
            icon: 'road',
            right: true,
          },
          { label: 'A touch of a mark means a bounce', icon: 'lightning', right: false },
          {
            label: 'Marks moved a few points caught about as many dips',
            icon: 'repeat',
            right: true,
          },
          { label: 'Fibonacci levels never work', icon: 'cloud', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'In the 282 dips that held the low, 69% gave back at least half; depths were spread out; a ladder moved a few points caught 33% to 38% against 37% for the real one. Our count found no sign that dips favour the marks, which is not the same as proof that they never matter.',
      },
    },
    {
      title: 'Math: where to put the stop',
      art: 'stopFromLow',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. SunCoin is made up, and fees are left out. The climb ran from a low of 40.00 to a high of 60.00. You buy at the 50% line, 50.00. The stop goes just under the swing low (Lesson 32): 39.00. From Lesson 17, you accept a loss of 22.00. The picture shows other prices.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Distance to the stop', sum: '50.00 − 39.00 = 11.00' },
          { label: 'Coins to buy', sum: '22.00 ÷ 11.00 = 2' },
          { label: 'Cost of the buy', sum: '2 × 50.00 = 100.00' },
          { label: 'Loss if stopped', sum: '2 × 11.00 = 22.00' },
          { label: 'Room to the old high', sum: '60.00 − 50.00 = 10.00' },
          { label: 'Gain at the old high', sum: '2 × 10.00 = 20.00' },
        ],
        answer:
          'Not a good plan. Two coins risk **22.00** in SunCoin money, plus fees, and the old high pays only **20.00**: the target is closer than the stop. As in Lesson 22, check the room before you buy.',
      },
    },
    {
      title: 'Match: term to meaning',
      quiz: {
        format: 'match',
        question: 'Match each word to what it means on a retracement ladder.',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        pairs: [
          { term: 'Depth of a dip', meaning: 'How much of the climb it gave back' },
          { term: 'First click', meaning: 'The low, where the climb began' },
          { term: 'Second click', meaning: 'The high, which sits on the 0% line' },
          { term: 'The 50% line', meaning: 'Halfway down the climb' },
        ],
        options: [],
        correct: 0,
        explain:
          'The depth is the share of the climb given back. In a climb you click the low first, then the high, and the high sits on the 0% line. The 50% line is halfway down.',
      },
    },
  ],
  // Your call, after the last card: a friend says a touch of 61.8% must bounce
  momentAfter: 15,
  moment: {
    context:
      'A friend says: “Bitcoin just dipped to the 61.8% line, so it must bounce from here.” Zoe has her finger on a big buy.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Buy half now with the stop just under the 61.8% line, because it should bounce',
      'Ignore every level from now on, because levels are nonsense',
      'Keep the size small, put the stop just under the swing low, and wait for a sign',
    ],
    correct: 2,
    explain:
      'A line is a place to look, not a promise. In our count, 54% of the dips that kept the low went as deep as 61.8% or deeper, and about three in ten climbs were undone altogether, so a stop just under the line would be hit by many dips. Under the swing low is the stop of Lesson 32, and Lesson 41’s test: the last swing low is what a dip must hold. Buying on the hope that a mark holds treats it as a sure thing; ignoring levels throws away a place to look.',
  },
  checks: [],
  notePrompt:
    'Pick a recent climb on a daily chart. How deep was its dip, as a share of the climb? Did it stop near one of the five marks, and what does that tell you? What does it not tell you?',
  canDo: [],
  recap: {
    title: 'What a retracement can and cannot tell you',
    points: [
      { text: 'A retracement level marks how much of a climb a dip gave back.' },
      { text: 'The usual marks are 23.6, 38.2, 50, 61.8 and 78.6 percent of the climb.' },
      {
        text: 'In our count, dips gave back all sorts of depths and did not favour the marks, and about three in ten undid the whole climb.',
      },
      { text: 'A level is a place to look, with a stop under the swing low.' },
    ],
    highlight: {
      text: 'You can now read how deep a dip went, and why a mark is never a promise. Next up: Lesson 53, “When a level lines up”.',
    },
  },
  access: FREE,
};

// ─── Lesson 53 — When a level lines up (chapter 15, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 203 (outline notes 194). No new term. Real figures: Bybit spot daily candles (UTC; v5
// kline, closed days to 20 Dec 2026), every figure recomputed at the build. 15 Sep 2026 low 74,961.20, 21 Sep high
// 87,401.90 (+16.6%, 12,440.70), 38.2% line 82,649.55, 28 Sep dip low 82,539.10 (110.45 under it, 0.13%); older highs
// 6 May 82,853.00, 10 May 82,478.10, 3 Sep 82,280.10; lows 29 Sep to 7 Oct all above 82,539.10, 2 Oct high 87,256.30
// (145.60 under 87,401.90), 8 Oct close 81,753.40 (785.70 under the dip low). Anchors: 28 Aug high 81,463.20, swing lows
// 1 Jul 57,802.20 and 14 Aug 62,532.80, 61.8% lines 66,840.70 and 69,764.21 (2,923.51 apart, 4.4%). Our count (BTC,
// SOL, LINK, daily, since 2021; the 282 dips of Lesson 52 at the 38.2, 50 and 61.8 lines; lined up = a swing point from
// the 150 days before the climb, known by then, within 1%; reached = the dip low came within 1% above the level or
// lower; turned = the dip low ended within 1% of it): 59 of 289 (20.4%) lined up against 53 of 360 (14.7%); by level at
// the 38.2% line 14 of 124 against 14 of 132 (no gap). Trend lines were not tested. The app's Fib Retracement tool
// exists, but the lesson asks for no practice: practice tour pending. No cause is named for any move.

const BTC_ZONE_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-10-08',
  bars: 36,
  markers: [
    { date: '2026-09-03', text: '82,280.10', position: 'above' },
    { date: '2026-09-15', text: '74,961.20', position: 'below' },
    { date: '2026-09-21', text: '87,401.90', position: 'above' },
    { date: '2026-09-28', text: '82,539.10', position: 'below' },
  ],
  freezeAt: '2026-09-28',
  levels: [{ price: 82_649.55, label: '38.2%' }],
  label:
    'Bitcoin spot daily candles from 3 September to 28 September 2026 with one dashed line at 82,649.55: a climb to 87,401.90, then a dip to 82,539.10.',
  fallback: 'lineUp',
};

const BTC_ZONE_END_2026: ChartScene = {
  ...BTC_ZONE_2026,
  markers: [
    { date: '2026-09-28', text: 'Dip low', position: 'below' },
    { date: '2026-10-02', text: '87,256.30', position: 'above' },
    { date: '2026-10-08', text: 'Close', position: 'below' },
  ],
  freezeAt: undefined,
  label:
    'Bitcoin spot daily candles from 3 September to 8 October 2026 with one dashed line at 82,649.55: a climb to 87,401.90, a dip to 82,539.10, then a fall under it.',
};

const BTC_ANCHORS_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-31',
  bars: 62,
  markers: [
    { date: '2026-07-01', text: '57,802.20', position: 'below' },
    { date: '2026-08-14', text: '62,532.80', position: 'below' },
    { date: '2026-08-28', text: '81,463.20', position: 'above' },
  ],
  levels: [
    { price: 66_840.7, label: '61.8% from 1 Jul' },
    { price: 69_764.21, label: '61.8% from 14 Aug' },
  ],
  label:
    'Bitcoin spot daily candles from 1 July to 31 August 2026 with two dashed lines, 66,840.70 and 69,764.21, the 61.8% line from two different swing lows.',
  fallback: 'ladderDip',
};

const lessonFibLineup: Lesson = {
  id: 'lesson-fib-lineup',
  number: 53,
  title: 'When a level lines up',
  stage: 'Fibonacci levels',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Three old highs, one new line',
      chart: BTC_ZONE_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Bitcoin climbed 16.6% in six days, from 74,961.20 on 15 September 2026 to 87,401.90 on 21 September. On 28 September the day’s low, 82,539.10, came just under the 38.2% line of that climb’s ladder (drawn as in Lesson 52): 82,649.55. Old highs sit in that same place: 82,853.00 on 6 May, 82,478.10 on 10 May and 82,280.10 on 3 September. Zoe wonders: does a line beside old highs mean more than a line alone?',
    },
    {
      title: 'What you will learn',
      art: 'peekLineUp',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      preview: [
        'What it means when a level lines up with an old floor or ceiling',
        'How your choice of two points moves every level',
        'Why five levels from one move are one opinion',
        'The order to work in: look, plan, then wait for your sign',
      ],
    },
    {
      title: 'A line beside an old line',
      art: 'lineUp',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 38, a floor or a ceiling is a [[price zone|price-zone]]: a band, not one exact price. A [[Fibonacci retracement|fibonacci-retracement]] line from Lesson 52 that falls inside such a band lines up with it. Two different reasons now point at one price: a place where price turned before, and a measured share of the climb. That is a reason to look closer, not a promise.',
    },
    {
      title: 'Spot the one that lines up',
      quiz: {
        question:
          'SunCoin (made up): low 40.00, high 60.00, an old floor from 49.60 to 50.40. Which level lines up with the floor?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        art: 'lineUp',
        options: [
          'The 23.6% line, 55.28',
          'The 38.2% line, 52.36',
          'The 50% line, 50.00',
          'The 61.8% line, 47.64',
        ],
        correct: 2,
        explain:
          'The floor is a band from 49.60 to 50.40, and 50.00 sits inside it. The 38.2% line (52.36) is 1.96 above the band, the 61.8% line (47.64) is 1.96 below it, and the 23.6% line is far above. A line near a band is not a line inside it.',
      },
    },
    {
      title: 'We counted lined-up levels',
      art: 'lineBars',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We counted the 282 dips of Lesson 52. Each meets up to three lines, so we count lines. A line lined up if a swing point from the 150 days before the climb sat within 1% of it; it turned if the dip low ended within 1% of it. Lined-up lines the dip reached turned 20.4% of the time (59 of 289); the others 14.7% (53 of 360). A small tilt, not proof. Most dips ended elsewhere.',
    },
    {
      title: 'Which reading is fair?',
      quiz: {
        question:
          'Lined-up levels: 20.4% ended near the level. Others: 14.7%. Which reading is fair?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        options: [
          'A lined-up level holds, so buy there',
          'A small tilt: lined-up levels turned a little more often, but most still did not turn',
          'Lined-up and other levels turned equally often',
          'Old highs cause the turns',
        ],
        correct: 1,
        explain:
          'In our count the gap is small, and it pointed the same way in every setting we tried. But four in five lined-up levels did not turn at all, the gap was uneven across the three lines (38.2%: 14 of 124 against 14 of 132; 50%: 24 of 98 against 17 of 124; 61.8%: 21 of 67 against 22 of 104), and the three lines of one dip are not separate tests. So it is a tilt: no rule, and no proof of cause. Lesson 38 counted plain levels and found no gap; this count only looks at levels beside old swing points. Both say a level is a place to look.',
      },
    },
    {
      title: 'One real case, to its end',
      chart: BTC_ZONE_END_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: '[[Hindsight|hindsight]], from Lesson 15: we know the end, and on 28 September nobody did. That low held through 7 October, and it only counted as a swing low two days after it (Lesson 31). On 2 October Bitcoin reached 87,256.30, 145.60 under the 21 September high. Then it fell: on 8 October it closed at 81,753.40, under the dip low. Lesson 42 names this stretch a stall. The line-up said where to look. It did not say what came next.',
    },
    {
      title: 'Your two points matter',
      chart: BTC_ANCHORS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Same high: 81,463.20 on 28 August 2026. Two swing lows (Lesson 31) were already known: 57,802.20 on 1 July and 62,532.80 on 14 August. Start the ladder at the first and the 61.8% line is 66,840.70. Start at the second and it is 69,764.21. That is 2,923.51 apart, 4.4% of the lower line.',
      analogy: {
        who: 'tock',
        text: 'Think of it as two people measuring one hill from two spots: both are right. Where it stops matching: a chart has no one true spot.',
      },
    },
    {
      title: 'Two traders, two ladders',
      quiz: {
        question:
          'Ana starts her ladder at the 1 July low, Ben at the 14 August low, with the same high. Their 61.8% lines are 2,923.51 apart. What is fair to say?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        options: [
          'Ana is right, because her climb is bigger and her low is further back',
          'Ben is right, because his low is newer',
          'Neither: Fibonacci levels never work',
          'Both starts are fair, so a level is a band, and you write your two points down before the trade',
        ],
        correct: 3,
        explain:
          'Both lows were swing lows known at the time, so both ladders are fair. That is why a level is a band (Lesson 38), not one price. Choosing the points after you have seen the result is hindsight (Lesson 15), so write them first. “Never work” claims more than our counts show: Lesson 52’s found no sign that dips favour the marks, and this lesson’s found a small tilt for lined-up levels.',
      },
    },
    {
      title: 'Five lines, one opinion',
      art: 'ladderDip',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 51, three moving averages pointing up are one opinion said three times. Five levels from one move are the same: all five come from two points. A different kind of reason comes from a different source: an old floor or ceiling (Lesson 37) is a place where price turned before. A trend line (Lesson 32) or a [[moving average|moving-average]] (Lesson 49) is read from the same prices, so it adds less. None promise.',
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Put the steps in the order you work.',
        presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
        steps: [
          'Find the swing points (Lesson 31)',
          'Draw the ladder between them',
          'Look for old floors or ceilings near a line',
          'Write your plan: stop, target, size and sign (Lessons 28, 17, 32)',
          'Act only if your sign shows, or wait',
        ],
        options: [],
        correct: 0,
        explain:
          'The ladder needs its two swing points, and old floors and ceilings are checked against its lines, so the lines come first. The plan comes before any order: Lesson 32 puts the stop before the act, and the sign you act on is written down with it. Then you act only if that sign shows, or you wait. A level is a place to look, not a reason to act.',
      },
    },
    {
      title: 'Math: the plan at a line-up',
      art: 'rewardRisk',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. SunCoin is made up, and fees are left out. Entry at the 50% line, 50.00, inside an old floor from 49.60 to 50.40. Lesson 52 put the stop under the swing low; with a line-up the stop goes just beyond the zone: 47.00, under the floor and the 61.8% line (47.64). Target 57.00, under the old high of 60.00 (Lesson 40). The picture shows other prices.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Risk per coin', sum: '50.00 − 47.00 = 3.00' },
          { label: 'Reward per coin', sum: '57.00 − 50.00 = 7.00' },
          { label: 'Reward to risk', sum: '7.00 ÷ 3.00 ≈ 2.33' },
          { label: 'Risk plus reward', sum: '3.00 + 7.00 = 10.00' },
          { label: 'Share of wins needed', sum: '3.00 ÷ 10.00 = 30%' },
        ],
        answer:
          'This plan comes out even if it wins **3 trades in 10**; fees (0.1% each way on spot) make it a little more. Our count says nothing about how often it would. A closer stop is hit more often than one under the swing low.',
      },
    },
    {
      title: 'Pick three: when a level lines up',
      quiz: {
        format: 'pick',
        question:
          'Zoe sees a Fibonacci line inside an old floor. Which three moves fit? Pick three.',
        presenter: { who: 'tock', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'Buy at once, because two lines agree', icon: 'lightning', right: false },
          { label: 'Look closer at the floor and the line', icon: 'eye', right: true },
          { label: 'Double the size, because it feels surer', icon: 'coins', right: false },
          { label: 'Wait for the sign she wrote down first', icon: 'calendar', right: true },
          { label: 'Skip the stop, because the level is strong', icon: 'safe', right: false },
          { label: 'Put the stop beyond both lines', icon: 'pin', right: true },
        ],
        options: [],
        correct: 0,
        explain:
          'Two lines agreeing is a reason to look closer, so she looks, waits for her sign and puts the stop beyond both lines, so a poke into the floor does not fire it and a real break does. Buying at once skips the sign, a bigger size raises the loss when the tilt does not show, and no level is strong enough to do without a stop: in our count most lined-up levels did not turn.',
      },
    },
  ],
  // Your call, after the last card: three lines meet
  momentAfter: 12,
  moment: {
    context:
      'In SunCoin (made up), the price dips to 50.00. There the 50% line, an old floor (49.60 to 50.40) and a rising trend line all meet. Zoe thinks: “Three lines meet, so it must hold.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Buy a medium size now with the stop just under the 50% line, because three lines meet',
      'Skip it for good, because lines never work',
      'Treat it as a reason to look: wait for her sign, size it by her plan, put the stop beyond all three',
    ],
    correct: 2,
    explain:
      'Three kinds of reason pointing at one price is worth a look. Our count tested only levels beside old swing points: they turned a little more often, 20.4% against 14.7%, and most still did not turn. Trend lines were not tested, and all three lines are read from past candles, so none can promise what comes next. Her plan from Lesson 28 still sets the size and the stop. Buying at once on the meeting treats a tilt as a promise, and skipping it throws a clue away.',
  },
  checks: [],
  notePrompt:
    'Open a chart and draw a ladder from two swing points. Does a line sit near an old floor or ceiling? What would you wait for, and where would the stop go?',
  canDo: [],
  recap: {
    title: 'When a level lines up',
    points: [
      {
        text: 'A level that lines up with an old floor or ceiling is a reason to look, not a promise.',
      },
      { text: 'In our count it turned a little more often, not reliably.' },
      { text: 'Your choice of two points moves every level, so a level is a band.' },
      { text: 'Five levels from one move are one opinion.' },
    ],
    highlight: {
      text: 'You can now say what a line-up is worth, and what it is not. Next up: Lesson 54, “Aiming past the old high”.',
    },
  },
  access: FREE,
};

// ─── Lesson 54 — Aiming past the old high (chapter 15, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 204 (outline notes 194). Owns `fibonacci-extension` and `scale-out`. Real figures: Bybit spot
// daily candles (UTC; v5 kline, closed days to 20 Dec 2026), every figure recomputed at the build. 16 Apr 2025 low
// 83,102.70, 2 May high 97,895.90 (+17.8%, move 14,793.20), 6 May dip low 93,389.70 (confirmed 8 May); lines 1.0
// 108,182.90, 1.272 112,206.65, 1.618 117,325.10; 7 May close 97,033.50 (862.40, 0.9%, under the old high); 21 May the
// first high over the 1.0 line, 22 May high 111,999.00 (207.65, 0.19%, under the 1.272 line, reached 10 Jul at 117,491.40);
// no close under the dip low from 7 to 30 May. 2026: 29 Apr low 74,936.60, 6 May high 82,853.00, 8 May dip low 79,179.80,
// 15 May close 79,110.40 (the first under it), 1.0 line 87,096.20 first reached 21 Sep, 129 days later. Our count (BTC,
// SOL, LINK, daily, since 2021; a climb of at least 10%, swing low to swing high by Lesson 31's rule): 411 climbs, 129 undone,
// 282 held; a target one first move above the dip low came, within 120 days, before a daily close under the dip low 135
// (48%), 116 (41%) and 89 (32%) times for 1.0, 1.272 and 1.618; with a stop on a touch 119 (42%), 102 (36%), 78 (28%); the
// next swing high within 0.05 of a line 27 of 282 (9.6%), against 6.0% to 11.7% for lines moved. The app's Trend-Based Fib
// Extension tool (Fib & Gann group, three clicks: low, high, dip low; 1.272 is off until switched on) was read from
// `lib/libraryTools.ts` and the vendored `fib.ts`; the Try it card and the scale-out practice are left out until their
// tours exist: practice tour pending. No cause is named for any move; no study of extension levels is cited.

const BTC_EXT_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-05-30',
  bars: 45,
  markers: [
    { date: '2025-04-16', text: 'Low 83,102.70', position: 'below' },
    { date: '2025-05-06', text: 'Dip low', position: 'below' },
    { date: '2025-05-07', text: 'Buy', position: 'above' },
  ],
  freezeAt: '2025-05-07',
  label:
    'Bitcoin spot daily candles from 16 April to 7 May 2025: a climb from 83,102.70 to 97,895.90, a dip to 93,389.70, and the close of 97,033.50 on 7 May.',
  fallback: 'extProject',
};

/** The first move of 14,793.20 copied up from the dip low: 1.0, 1.272 and 1.618 times the move */
const BTC_EXT_LINES_2025 = [
  { price: 108_182.9, label: '1.0' },
  { price: 112_206.65, label: '1.272' },
  { price: 117_325.1, label: '1.618' },
];

const BTC_EXT_TOOL_2025: ChartScene = {
  ...BTC_EXT_2025,
  markers: [
    { date: '2025-04-16', text: 'Click 1', position: 'below' },
    { date: '2025-05-02', text: 'Click 2', position: 'above' },
    { date: '2025-05-06', text: 'Click 3', position: 'below' },
  ],
  freezeAt: undefined,
  levels: BTC_EXT_LINES_2025,
  label:
    'Bitcoin spot daily candles from 16 April to 30 May 2025 with three dashed lines copied up from the dip low of 93,389.70: 1.0 at 108,182.90, 1.272 at 112,206.65 and 1.618 at 117,325.10, and the three click points marked.',
};

const BTC_EXT_REAL_2025: ChartScene = {
  ...BTC_EXT_2025,
  markers: [
    { date: '2025-05-21', text: '1.0 line passed', position: 'below' },
    { date: '2025-05-22', text: 'Top 111,999.00', position: 'above' },
  ],
  freezeAt: undefined,
  levels: BTC_EXT_LINES_2025,
  label:
    'Bitcoin spot daily candles from 16 April to 30 May 2025 with three dashed lines at 108,182.90, 112,206.65 and 117,325.10: price passed the first line on 21 May and topped at 111,999.00 on 22 May, just under the second.',
};

const BTC_EXT_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-18',
  bars: 25,
  markers: [
    { date: '2026-04-29', text: 'Low 74,936.60', position: 'below' },
    { date: '2026-05-06', text: 'High 82,853.00', position: 'above' },
    { date: '2026-05-08', text: 'Dip low', position: 'below' },
    { date: '2026-05-15', text: 'Close', position: 'below' },
  ],
  levels: [{ price: 87_096.2, label: '1.0' }],
  label:
    'Bitcoin spot daily candles from 24 April to 18 May 2026: a climb to 82,853.00, a dip to 79,179.80, a close under the dip low on 15 May, and one dashed line far above at 87,096.20.',
  fallback: 'extProject',
};

const lessonFibTargets: Lesson = {
  id: 'lesson-fib-targets',
  number: 54,
  title: 'Aiming past the old high',
  stage: 'Fibonacci levels',
  minutes: 13,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Sell at the old high?',
      chart: BTC_EXT_2025,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'On 7 May 2025 Zoe buys Bitcoin at 97,033.50, that day’s close (a made-up trade at a real price). Bitcoin had climbed from 83,102.70 on 16 April to 97,895.90 on 2 May, then dipped to 93,389.70 on 6 May. The old high is only 862.40 (0.9%) above her price. Where could she put a target: at the old high, or higher? This lesson gives her numbers to weigh. The chart stops on 7 May.',
    },
    {
      title: 'What you will learn',
      art: 'peekFibTargets',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      preview: [
        'How the first move is copied up from the dip low',
        'How to draw the targets with three clicks',
        'How often each target came before the stop in our count',
        'How to take profit in pieces',
      ],
    },
    {
      title: 'Copy the first move',
      art: 'extProject',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The climb from the low to the high is the first move. A [[Fibonacci extension|fibonacci-extension]] copies that move up from the dip low. One copy lands on the 1.0 line. Bigger copies, 1.272 and 1.618 times the move, land higher. The swing low and high are from Lesson 31. Like the measured move from Lesson 45, it copies a size forward. These lines sit above the old high; what a break above the old high means is in Lesson 39.',
    },
    {
      title: 'Math: three targets',
      art: 'extProject',
      presenter: { who: 'tick', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. SunCoin is made up. It climbed from 40.00 to 60.00, then dipped to 50.00. Copy the first move up from the dip low.',
      math: {
        who: 'tick',
        steps: [
          { label: 'The first move', sum: '60.00 − 40.00 = 20.00' },
          { label: 'The 1.0 target', sum: '50.00 + 20.00 = 70.00' },
          { label: '1.272 of the move', sum: '20.00 × 1.272 = 25.44' },
          { label: 'The 1.272 target', sum: '50.00 + 25.44 = 75.44' },
          { label: '1.618 of the move', sum: '20.00 × 1.618 = 32.36' },
          { label: 'The 1.618 target', sum: '50.00 + 32.36 = 82.36' },
        ],
        answer: 'The targets are **70.00, 75.44 and 82.36**, all above the old high of 60.00.',
      },
    },
    {
      title: 'Where is the 1.0 target?',
      quiz: {
        question:
          'SunCoin (made up) climbed from 100.00 to 130.00, then dipped to 118.00. Where is the 1.0 line, one copy of the first move?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        art: 'extProject',
        options: ['130.00', '160.00', '148.00', '156.16'],
        correct: 2,
        explain:
          'The first move is 130.00 − 100.00 = 30.00. One copy starts at the dip low: 118.00 + 30.00 = 148.00. The 130.00 is the old high, not a copy. The 160.00 starts the copy at the old high instead of the dip low. The 156.16 is the 1.272 line, not the 1.0 line.',
      },
    },
    {
      title: 'Three clicks in the app',
      chart: BTC_EXT_TOOL_2025,
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'Open the Fib & Gann group in the left toolbar and pick Trend-Based Fib Extension. Click the low, the high, then the dip low. Nothing to draw yet: this shows where the tool lives. Lines are labelled as shares of the first move: the 1.0 line is the one labelled 100.0, the 1.618 line 161.8, each with a percent sign. The 1.272 line is off until you switch it on in the drawing’s settings.',
    },
    {
      title: 'The same move on a real chart',
      chart: BTC_EXT_REAL_2025,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'This is [[hindsight|hindsight]], from Lesson 15. Bitcoin’s first move ran from 83,102.70 to 97,895.90 and the dip low was 93,389.70. The 1.0 line sat at 108,182.90, the 1.272 line at 112,206.65. By 30 May the highest high, 111,999.00 on 22 May, had passed the first line and stopped 207.65 (0.19%) under the second. That second line was reached later, on 10 July, a day that also passed the third.',
    },
    {
      title: 'What did price do?',
      quiz: {
        question: 'On this chart, up to 30 May, what did Bitcoin do against the two lines?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        chart: BTC_EXT_REAL_2025,
        options: [
          'It passed the 1.0 line and stopped short of the 1.272 line',
          'It never reached the 1.0 line',
          'It passed both lines',
          'It closed under the dip low first',
        ],
        correct: 0,
        explain:
          'The highest high, 111,999.00, is above the 1.0 line (108,182.90) and under the 1.272 line (112,206.65). Price first topped the 1.0 line on 21 May. No day closed under the dip low, 93,389.70, so the stop never came into it.',
      },
    },
    {
      title: 'We counted how often',
      art: 'targetBars',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'We counted Bitcoin, Solana and Chainlink climbs of at least 10% since 2021: 411. In 129, the dip undid the whole climb (Lesson 52): we left them out. In the other 282, a target one first move above the dip low came, within 120 days, before a daily close under the dip low 135 times (48%). The 1.272 line: 116 (41%). The 1.618 line: 89 (32%). A stop that sells on a touch gives 42%, 36% and 28%.',
    },
    {
      title: 'What the count leaves out',
      art: 'targetBars',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'A dip low is known two days late (Lesson 31) and no one buys the exact low. Fees (0.1% each way on spot) come off. No one knows beforehand if a climb is one of the 129. Three coins move together, so 282 is not 282 tests. Lines moved a few points did as well: the next high ended near ours 27 of 282 times (10%), against 6% to 12%. Nothing here says price will reach one.',
    },
    {
      title: 'A miss, and a target that came too late',
      chart: BTC_EXT_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'This is hindsight (Lesson 15). On 8 May 2026 Bitcoin’s dip low was 79,179.80, after a climb from 74,936.60 to 82,853.00. The 1.0 line sat at 87,096.20. On 15 May it closed at 79,110.40, under the dip low: the stop. The line was reached on 21 September, 129 days after that close. A target that comes after the stop does not count.',
    },
    {
      title: 'Pick three: what the counts support',
      quiz: {
        format: 'pick',
        question: 'Which three statements do our counts support? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        tiles: [
          { label: 'Price always stops at the 1.618 line', icon: 'lightning', right: false },
          {
            label: 'Nearer targets came first more often than far ones',
            icon: 'road',
            right: true,
          },
          { label: 'The lines tell you where the next high will be', icon: 'eye', right: false },
          {
            label: 'The count ignores a target that comes after the stop',
            icon: 'calendar',
            right: true,
          },
          { label: 'A count of 282 makes a target certain', icon: 'safe', right: false },
          {
            label: 'The count shows how often a line was reached, not a win rate',
            icon: 'pie',
            right: true,
          },
        ],
        options: [],
        correct: 0,
        explain:
          'The count found 48% for the 1.0 line against 32% for the 1.618 line, and it counts only a target that comes before the stop. It does not include fees or the exact low, so it is not a win rate (how often a trade makes money). The next high ended near the lines no more often than near moved lines, and 282 cases still say nothing for sure.',
      },
    },
    {
      title: 'Selling in pieces',
      art: 'scaleOut',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'A [[scale-out|scale-out]] sells in two pieces: half at a near target, half at a far one. From Lesson 22, a take-profit and a stop-loss together are a pair, and a pair can cover part of your coins. So set two pairs: each half has its own target and the same stop.',
      analogy: {
        who: 'tick',
        text: 'Think of it as picking half the fruit today and leaving half to ripen. Where it stops matching: fruit ripens by itself, a target may never come.',
      },
    },
    {
      title: 'Math: one exit or two',
      art: 'scaleOut',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Let’s do the math. SunCoin is made up, before fees and any worse fill. Zoe bought 6 coins at 50.00, with a stop at 47.00. Plan A sells all 6 at 70.00. Plan B sells 3 at 70.00 and 3 at 75.44. Moving a stop up is a later idea.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Half at 70.00', sum: '3 × 20.00 = 60.00' },
          { label: 'Half at 75.44', sum: '3 × 25.44 = 76.32' },
          { label: 'Both sold', sum: '60.00 + 76.32 = 136.32' },
          { label: 'Second half stopped', sum: '3 × 3.00 = 9.00' },
          { label: 'First sold, rest stopped', sum: '60.00 − 9.00 = 51.00' },
          { label: 'All six at 70.00', sum: '6 × 20.00 = 120.00' },
        ],
        answer:
          'Selling all 6 at the first target made **120.00**. Selling in pieces made more (136.32) if the second target came, and less (51.00) if the stop took the second half. If the stop came before either target, both plans lose 18.00. Neither is better in every case.',
      },
    },
    {
      title: 'Which statement is fair?',
      quiz: {
        question:
          'Zoe sells half her coins at the first target and keeps half for the second. Which statement is fair?',
        presenter: { who: 'tick', mood: 'curious', pose: 'point' },
        art: 'scaleOut',
        options: [
          'It always makes more than selling everything at the first target',
          'It keeps part of the gain if price turns, and sells half before a big run if price keeps going',
          'It takes the risk of the stop away',
          'It forces a different stop price for each half, so two stops are needed',
        ],
        correct: 1,
        explain:
          'Half is sold at the near target, so that gain is held even if price falls to the stop. The other half can reach a higher target or be stopped, so, against selling all 6 at the far target, you give up some gain when price runs on; against selling all 6 at the near one, you gain more. It never removes the stop, and both halves can use the same stop price.',
      },
    },
    {
      title: 'What the plan does at 70.00',
      quiz: {
        question:
          'Plan, written first: 3 of your 6 coins have a target at 70.00, the other 3 at 75.44, all with a stop at 47.00. Today price touched 70.00. What does the plan do?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
        art: 'scaleOut',
        options: [
          'Sells the first 3 coins at their target and keeps the other 3 waiting',
          'Sells all 6 coins, because the first target came',
          'Moves the second target down to 70.00',
        ],
        correct: 0,
        explain:
          'The plan was written first, so there is nothing to guess: the first 3 coins sell at their 70.00 target, and the other 3 keep waiting for 75.44 with the stop at 47.00. Fees (0.1% each way on spot) come off. A pair does this by itself once it is set.',
      },
    },
    {
      title: 'The mirror in a fall',
      art: 'extMirror',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'In a fall, copy the move down instead. Click the high, the low, then the high of the bounce: the lines mark places a falling price may pause. Our count covers climbs only, so it says nothing about falls. On spot a holder sells or stays out; selling a coin you do not own, with a perpetual contract (Lesson 1), has risks of its own. Nothing here tells you to.',
    },
  ],
  // Your call, after the last card: a friend says 1.618 is where it always stops
  momentAfter: 16,
  moment: {
    context:
      'A friend posts: “Every climb stops at the 1.618 line. Sell it all there.” Zoe holds 6 SunCoin (made up) with her plan from earlier: two targets and one stop.',
    question: 'What does Zoe do?',
    presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
    options: [
      'Move both targets to the 1.618 line, because every climb stops there',
      'Keep the targets but move the stop down, so price has room to reach the line',
      'Keep her plan: a line is a place to look, and in our count 32% reached it before the stop',
    ],
    correct: 2,
    explain:
      'Our count found 89 of 282 climbs (32%) reached the 1.618 line before a close under the dip low, and the next high ended near it no more often than near a moved line. A line is a place to look, not a promise. Her plan already holds a stop and two targets; moving the stop down can turn a small loss into a bigger one.',
  },
  checks: [],
  notePrompt:
    'Think of a climb you saw this week, or use SunCoin’s 100, 130 and 118. Where would the first move copied up from its dip low have put the target? What would have made you leave before it?',
  canDo: [],
  recap: {
    title: 'What a target can and cannot tell you',
    points: [
      {
        text: 'A Fibonacci extension copies the first move up from the dip low: 1.0, 1.272 and 1.618.',
      },
      {
        text: 'In our count the nearer target came before the stop about half the time, the far one less often, before fees and without the exact low.',
      },
      { text: 'A target that comes after the stop does not count.' },
      { text: 'Selling in pieces trades the biggest gain for a gain already held.' },
    ],
    highlight: {
      text: 'You can now place three targets above the old high, say how often they came before the stop, and plan an exit in two pieces. Next up: the Fibonacci levels checkpoint.',
    },
  },
  access: FREE,
};

// ─── Lesson 55 — How hard is price pushing? (chapter 16, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 205 (outline notes 195). Owns `momentum`, `rsi`, `overbought` and `oversold`. Real figures: Bybit
// spot daily candles (UTC; v5 kline, closed days to 20 Dec 2026), every figure recomputed at the build. Closes 17 Aug
// 64,533.20, 24 Aug 78,986.40, 27 Aug 80,246.60, 3 Sep 81,264.60; Momentum(10) 15,713.40 and 2,278.20 (the app's
// `v - values[i - length]`). The 14 changes from the 5 Aug close (64,655.00) to the 19 Aug close (69,338.40): ups 7,122.10,
// downs 2,438.70, share 0.7449; the full Wilder RSI that day 73.5. RSI over 70 on 19 to 29 Aug (11 days), peak 86.0 on 21 Aug,
// close +12.8%; 6 May close 81,435.00 with RSI 69.0. Our count (BTC, SOL, LINK, daily, from each coin's 100th candle): the
// close 10 days later was higher after RSI over 70 in 110 of 162 (67.9%) against 953 of 1,885 (50.6%) for Bitcoin, 70 of 121
// against 847 of 1,777 for Solana, 46 of 81 against 852 of 1,806 for LINK; 123 of 162 Bitcoin days sit in stays of 5 days or
// more; after RSI under 30: 43 of 99, 43 of 84, 34 of 58. The 27-day stay under 30 (12 Nov to 8 Dec 2026): RSI 29.6 to 11.4
// on 5 Dec, close 71,463.60 to 43,081.30 (-39.7%). RSI 82.0 on 27 Aug, 73.0 on 3 Sep; 13 Sep 76,834.40 (-5.5%), 21 Sep
// 86,616.30 (+6.6%). RSI is not in the Indicators menu (EMA, SMA, three prices, VWAP, Momentum, ROC, MACD are): the lesson
// says so and draws it from the same closes, as Wilder defined it (`calcRsi`). The Try it card (the Momentum line) is left
// out until its tour exists: practice tour pending (no tour adds an indicator). No cause is named for any move.

/** Bitcoin 31 July to 10 September 2026: the Momentum line under the candles, two closes marked (the hook and the sum) */
const BTC_PUSH_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-09-10',
  bars: 42,
  markers: [
    { date: '2026-08-27', text: 'Close 80,246.60', position: 'above' },
    { date: '2026-09-03', text: 'Close 81,264.60', position: 'below' },
  ],
  panes: [{ kind: 'momentum' }],
  label:
    'Bitcoin spot daily candles from 31 July to 10 September 2026, with the 10-day Momentum line under them: the close of 80,246.60 on 27 August and the higher close of 81,264.60 on 3 September, with the line lower on 3 September.',
  fallback: 'pushGauge',
};

/** The same days with the 14-day RSI under them: above 70 from 19 to 29 August */
const BTC_PUSH_RSI_2026: ChartScene = {
  ...BTC_PUSH_2026,
  markers: [
    { date: '2026-08-19', text: 'RSI 73.5', position: 'below' },
    { date: '2026-08-21', text: 'RSI 86.0', position: 'above' },
    { date: '2026-08-29', text: '11th day', position: 'below' },
  ],
  panes: [{ kind: 'rsi' }],
  label:
    'Bitcoin spot daily candles from 31 July to 10 September 2026, with the 14-day RSI under them, above 70 from 19 to 29 August and peaking at 86.0 on 21 August.',
  fallback: 'rsiGauge',
};

/** The hook's days again with the RSI, stopped on 3 September: the reading fell while the close rose */
const BTC_PUSH_FROZEN_2026: ChartScene = {
  ...BTC_PUSH_2026,
  end: '2026-09-22',
  bars: 54,
  freezeAt: '2026-09-03',
  markers: [
    { date: '2026-08-27', text: 'RSI 82.0', position: 'above' },
    { date: '2026-09-03', text: 'RSI 73.0', position: 'below' },
  ],
  panes: [{ kind: 'rsi' }],
  label:
    'Bitcoin spot daily candles from 31 July to 3 September 2026, with the 14-day RSI under them: 82.0 on 27 August, then 73.0 on 3 September at a higher close. Later days appear after the question is answered.',
  fallback: 'rsiGauge',
};

/** The same scene with the two days that came next, shown once the learner has answered */
const BTC_PUSH_REVEAL_2026: ChartScene = {
  ...BTC_PUSH_FROZEN_2026,
  markers: [
    ...BTC_PUSH_FROZEN_2026.markers,
    { date: '2026-09-13', text: '−5.5%', position: 'below' },
    { date: '2026-09-21', text: '+6.6%', position: 'above' },
  ],
};

/** Bitcoin 26 October to 10 December 2026: the RSI under 30 for 27 days in a row */
const BTC_STRETCH_DOWN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-12-10',
  bars: 46,
  markers: [
    { date: '2026-11-12', text: 'RSI 29.6', position: 'above' },
    { date: '2026-12-05', text: 'RSI 11.4', position: 'below' },
    { date: '2026-12-08', text: '27th day', position: 'above' },
  ],
  panes: [{ kind: 'rsi' }],
  label:
    'Bitcoin spot daily candles from 26 October to 10 December 2026 with the 14-day RSI under them, under 30 from 12 November to 8 December and lowest at 11.4 on 5 December.',
  fallback: 'rsiGauge',
};

const lessonMomentumRsi: Lesson = {
  id: 'lesson-momentum-rsi',
  number: 55,
  title: 'How hard is price pushing?',
  stage: 'How fast is price moving?',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'A higher price, a weaker push',
      chart: BTC_PUSH_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe checks Bitcoin on Bybit spot. On 3 September 2026 it closed at 81,264.60, higher than the 80,246.60 of 27 August. Yet the line under the chart sits far lower on 3 September than it did on 27 August. The price is higher, but the line says the push is weaker. How can both be true?',
    },
    {
      title: 'What you will learn',
      art: 'peekMomentumRsi',
      presenter: { who: 'tock', mood: 'smile', pose: 'point' },
      preview: [
        'What momentum shows about a move',
        'How RSI turns the last 14 days into a number from 0 to 100',
        'What 70 and 30 mean, and why a line can stay past them',
        'What a higher price with a weaker push says',
      ],
    },
    {
      title: 'How far, in how many days',
      art: 'pushGauge',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: '[[Momentum|momentum]] is how far price moved over the last N candles: today’s close minus the close N candles ago. From Lesson 49, this is the “how fast?” job. The Indicators menu has a Momentum line, Length 10 to start, and ROC (rate of change), the same gap as a percent of the old close. Like the lines of Lesson 50, both are built from past closes.',
    },
    {
      title: 'Think of it as a speedometer',
      art: 'speedometer',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Momentum answers one question: how strong is the push right now?',
      analogy: {
        who: 'tick',
        text: 'Think of it as a speedometer: it shows how fast you are going now, not where the road ends. Where it stops matching: a speedometer reads one moment, while momentum compares today with N days back.',
      },
    },
    {
      title: 'What does a smaller number say?',
      quiz: {
        question:
          'SunCoin is made up. Its Momentum (Length 10) read 12.00 ten days ago and reads 3.00 today. Both are above zero. What does the smaller number say?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        art: 'speedometer',
        options: [
          'The price fell over the last ten days',
          'The price is still higher than ten candles ago, but by less than before',
          'The climb is over for good',
          'The line is broken',
        ],
        correct: 1,
        explain:
          'Plus 3.00 means today’s close is 3.00 above the close ten candles back, so the price is still higher. The gap was 12.00 before, so the push is weaker. A fall would show as a number under zero, a smaller gap does not say the climb is over, and a line made from closes is not broken by moving.',
      },
    },
    {
      title: 'Math: two days, one coin',
      chart: BTC_PUSH_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Real Bitcoin closes on Bybit spot. On the Spot market’s 1d chart (normal candles), a Momentum line with Length 10 shows these two figures. Let’s compare 27 August with 3 September 2026.',
      math: {
        who: 'tick',
        steps: [
          { label: '27 Aug: now minus 10 ago', sum: '80,246.60 − 64,533.20 = 15,713.40' },
          { label: '3 Sep: now minus 10 ago', sum: '81,264.60 − 78,986.40 = 2,278.20' },
          { label: 'Price gain, 3 Sep', sum: '81,264.60 − 80,246.60 = 1,018.00' },
          { label: 'Push lost since 27 Aug', sum: '15,713.40 − 2,278.20 = 13,435.20' },
        ],
        answer:
          'On 3 September the price was **1,018.00** higher, yet its 10-day push was **13,435.20** smaller.',
      },
    },
    {
      title: 'Squeezed into 0 to 100',
      art: 'rsiGauge',
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Momentum, a gap in dollars, cannot compare a 70,000 coin with a 7 coin. The [[RSI|rsi]] (Relative Strength Index) is about the share of the last 14 days’ movement that went up. 100 means all of it was up, 0 all of it down, 50 an even split. Lesson 24 also looked back 14 days. RSI is not in the Indicators menu: here you work it out and see it in pictures.',
    },
    {
      title: 'The marks at 70 and 30',
      art: 'rsiMarks',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Traders mark 70 and 30. [[Overbought|overbought]] means over 70: the last days were very one-sided up. [[Oversold|oversold]] means under 30: very one-sided down. The marks are a habit set by the line’s inventor, not a law of the market. “Stretched” is the plain word for both: they say one-sided, not too high. Around 50, ups and downs are in balance.',
    },
    {
      title: 'Match: reading to meaning',
      quiz: {
        format: 'match',
        question: 'Match each RSI reading to what it says about the last 14 days.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'Near 100', meaning: 'Nearly all the movement lately was up' },
          { term: 'Near 50', meaning: 'Ups and downs about equal' },
          { term: 'Near 0', meaning: 'Nearly all the movement lately was down' },
          { term: 'Around 65', meaning: 'More up than down, but not one-sided' },
        ],
        options: [],
        correct: 0,
        explain:
          'RSI is about how much of the recent movement was up. Near 100 is nearly all up, near 50 an even mix, near 0 nearly all down. Around 65 sits between the even mix and the 70 mark: more up than down, not yet one-sided.',
      },
    },
    {
      title: 'Math: 14 days of Bitcoin',
      art: 'upDownBars',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Real Bitcoin closes on Bybit spot, from 5 to 19 August 2026: 14 daily changes. RSI compares the up moves with all the moves. We add the seven up days and the seven down days from the picture, then take the up share.',
      math: {
        who: 'tock',
        steps: [
          {
            label: 'Add the up moves',
            sum: '595.60 + 40.10 + 2.60 + 45.90 + 1,632.70 + 192.80 + 4,612.40 = 7,122.10',
          },
          {
            label: 'Add the down moves',
            sum: '334.60 + 55.10 + 929.10 + 376.70 + 112.30 + 446.30 + 184.60 = 2,438.70',
          },
          { label: 'Add both', sum: '7,122.10 + 2,438.70 = 9,560.80' },
          { label: 'Up share', sum: '7,122.10 ÷ 9,560.80 = 0.7449' },
          { label: 'Out of 100', sum: '0.7449 × 100 = 74.5' },
        ],
        answer:
          'About **74.5**: nearly three quarters of the movement was up. The full RSI line read **73.5** that day, because it weighs the newest days a little more.',
      },
    },
    {
      title: 'Stretched, and still going',
      chart: BTC_PUSH_RSI_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'From 19 to 29 August 2026, Bitcoin’s RSI read over 70 for 11 days in a row. It peaked at 86.0 on 21 August, and the close rose 12.8%, from 69,338.40 to 78,235.80. A mark is not a switch.',
    },
    {
      title: 'We counted',
      art: 'countBarsRsi',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We counted on Bybit spot daily closes. After a day with RSI over 70, the close 10 days later was higher for Bitcoin 68% of the time (110 of 162), against 51% on any day. Solana 58%, LINK 57%. Most of those days fall inside a few long stretches, so they are not 162 separate tests. After a reading under 30: mixed. Not a buy signal: a stretch can end any day. A tendency (Lesson 29), not a rule.',
    },
    {
      title: 'A sixth day at 78',
      quiz: {
        question:
          'A coin’s RSI reads 78 for a sixth day, and its price is still rising. What is the fairest reading?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        art: 'rsiMarks',
        options: [
          'Sell now: anything over 70 must fall',
          'RSI is broken, so ignore it',
          'The last 14 days were one-sided and a stretch can last: look at your plan again',
          'It will fall tomorrow',
        ],
        correct: 2,
        explain:
          'A reading of 78 says most of the recent movement was up. Our count found a stretch can last, and that 10 days after a reading over 70 the price was higher more often than on any day. So it is a reason to look at your plan, not a sell order. RSI is not broken, and no reading knows tomorrow.',
      },
    },
    {
      title: 'Oversold is no floor',
      chart: BTC_STRETCH_DOWN_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'From 12 November to 8 December, Bitcoin’s RSI read under 30 for 27 days in a row, down to 11.4 on 5 December. The close fell 39.7%, from 71,463.60 to 43,081.30, the lowest of the stretch. A very low reading can sit near a low, but the first day under 30 was no floor. Our counts after readings under 30 are mixed: the close was higher 10 days later 43% of the time for Bitcoin, 51% Solana, 59% LINK.',
    },
    {
      title: 'Higher price, lower reading',
      chart: BTC_PUSH_FROZEN_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'point' },
      text: 'Back to Zoe’s chart. On 27 August 2026 Bitcoin’s RSI read 82.0. On 3 September the close was higher, yet RSI read 73.0. Over the last 14 days a smaller share of the movement was up, so the push was weaker, even with a higher price. A later lesson gives this pattern a name.',
    },
    {
      title: 'What is the honest reading?',
      quiz: {
        question:
          'On 3 September the price closed higher, but RSI fell from 82.0 to 73.0. What is the honest reading?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        chart: BTC_PUSH_REVEAL_2026,
        options: [
          'The push is weaker: a reason to look again, and it could go either way',
          'The price must fall now',
          'RSI under 80 means it is safe',
          'The chart is wrong',
        ],
        correct: 0,
        explain:
          'Less of the recent movement was up, so the push was weaker: a reason to look again, nothing more. Ten days later, on 13 September, the close was 5.5% under 3 September, but by 21 September it was 6.6% above it. This is one case, picked afterwards (as in Lesson 15): it shows the reading could go either way, not that it predicts.',
      },
    },
    {
      title: 'Pick three: what an RSI reading can tell you',
      quiz: {
        format: 'pick',
        question: 'Which three things can an RSI reading tell you? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        tiles: [
          { label: 'How one-sided the last 14 days were', icon: 'pie', right: true },
          { label: 'How far it sits from the 30 and 70 marks', icon: 'pin', right: true },
          { label: 'Whether the push is weaker than it was', icon: 'lightning', right: true },
          { label: 'The day the price will turn', icon: 'eye', right: false },
          { label: 'That a trade is safe', icon: 'safe', right: false },
          { label: 'The right price to buy', icon: 'coins', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'RSI shows how one-sided the recent days were, where that sits against the 30 and 70 marks, and whether the push is fading. It cannot name the day a price turns, it cannot make a trade safe, and it does not give a buying price: that comes from your plan and your stop.',
      },
    },
  ],
  // Your call, after the last card: a friend says over 70 means sell it all
  momentAfter: 16,
  moment: {
    context:
      'Zoe holds a coin that has climbed all month. Its RSI reads 85. A friend says: “Over 70 means sell it all, now.”',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Sell everything, because 85 is far past 70',
      'Treat it as one clue: decide from her plan and her stop, and size from the stop',
      'Ignore RSI from now on, because it cannot predict',
    ],
    correct: 1,
    explain:
      'A reading of 85 says the last days were very one-sided up. Our count found a stretch can last, and that price was higher 10 days later more often than on any day. So it is a clue, not an order. Her plan from Lesson 28 sets the exit, and the size comes from the stop (Lesson 17), not from a number. Ignoring RSI throws away a clue.',
  },
  checks: [],
  notePrompt:
    'Open a chart you know. Is price rising faster or slower than ten days ago? What would you need besides that to act?',
  canDo: [],
  recap: {
    title: 'How hard is price pushing?',
    points: [
      { text: 'Momentum is how far price moved over the last N candles.' },
      { text: 'RSI is about the share of the last 14 days’ movement that was up, from 0 to 100.' },
      { text: '70 and 30 are marks: a line can sit past them for weeks.' },
      { text: 'A higher price with a weaker push is a reason to look again.' },
    ],
    highlight: {
      text: 'You can now read a push, and know why no reading is an order. Next up: Lesson 56, “Two averages and the gap between them”.',
    },
  },
  access: FREE,
};

// ─── Lesson 56 — Two averages and the gap between them (chapter 16, 2026-12-22) ─────────────────────────────────
// Fact-checked text note 206 (outline notes 195). Owns `macd`, `signal-line` and `macd-histogram`. Real figures: Bybit
// spot daily candles (UTC; v5 kline, closed days to 20 Dec 2026), the MACD worked out exactly as the app's `calculateMacd`
// (Fast 12, Slow 26, Signal 9, on the closes, each EMA seeded with the first candle), every figure recomputed at the build.
// 12 May 2026: close 80,496.40, EMA 12 80,131.66, EMA 26 78,269.26, MACD 1,862.40, signal 1,870.50, bar −8.10; bars 6 to 10
// May 197.59, 128.97, 74.64, 50.36, 114.67; crosses under 28 Apr (+5.1% ten days on), over 4 May (+1.5%), under 12 May (−6.2%,
// −24.1% by 5 June); zero cross 22 May. 27 Jun to 1 Jul: four crosses, closes 60,023.70, 60,259.60, 58,631.00, 60,027.70.
// 18 Aug 64,726.00 cross over, 28 Aug 77,841.30 (+20.3%); 11 Aug cross under, +23.2% ten days on. Our count (BTC, SOL, LINK,
// daily, from each coin's 151st candle, closes 10 days on): after a cross up 36 of 69 (52.2%), 30 of 56, 27 of 65; after a
// cross down 38 of 69 (55.1%), 33 of 57, 32 of 65; any day 934 of 1,835 (50.9%), 823 of 1,727, 835 of 1,756; 139 crosses and
// 138 with ten days after for Bitcoin, 30 of 139 undone within 3 days; 58 zero crosses; a cross up under zero higher 25 of 43,
// 18 of 34, 19 of 43, over zero 11 of 26, 12 of 22, 8 of 22. The MACD pane (`panes: [{ kind: 'macd' }]`) is drawn by the
// app's own function. The Try it card (add MACD from the Indicators menu) is left out until its tour exists: practice tour
// pending (no tour adds an indicator). No cause is named for any move.

/** Bitcoin 1 April to 12 May 2026: the MACD pane under the candles, stopped on the day the line slipped under its signal */
const BTC_MACD_MAY_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-12',
  bars: 42,
  markers: [{ date: '2026-05-12', text: '8.10 under', position: 'below' }],
  panes: [{ kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 1 April to 12 May 2026, with the MACD pane under them: on 12 May the MACD line slipped 8.10 under its signal line, on a close of 80,496.40.',
  fallback: 'macdParts',
};

/** The same days with four gap bars marked (the strong and pale colours) */
const BTC_MACD_BARS_2026: ChartScene = {
  ...BTC_MACD_MAY_2026,
  markers: [
    { date: '2026-05-06', text: '197.59', position: 'above' },
    { date: '2026-05-09', text: '50.36', position: 'below' },
  ],
  label:
    'Bitcoin spot daily candles from 1 April to 12 May 2026, with the MACD pane under them: the gap bars read 197.59 on 6 May and 50.36 on 9 May, and the lines crossed on 12 May.',
};

/** Bitcoin 20 April to 22 May 2026: exactly three signal crosses */
const BTC_MACD_CROSSES_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-22',
  bars: 33,
  markers: [
    { date: '2026-04-28', text: 'under', position: 'below' },
    { date: '2026-05-04', text: 'over', position: 'above' },
    { date: '2026-05-12', text: 'under', position: 'below' },
  ],
  panes: [{ kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 20 April to 22 May 2026, with the MACD pane under them: the MACD line crossed under its signal line on 28 April, over it on 4 May and under it on 12 May.',
  fallback: 'macdParts',
};

/** Bitcoin 1 April to 22 May 2026: the signal cross of 12 May, then the zero line ten days later */
const BTC_MACD_ZERO_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-05-22',
  bars: 52,
  markers: [
    { date: '2026-05-12', text: 'crossed under signal', position: 'above' },
    { date: '2026-05-22', text: 'under zero', position: 'below' },
  ],
  panes: [{ kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 1 April to 22 May 2026, with the MACD pane under them: the MACD line crossed under its signal line on 12 May and under the zero line on 22 May.',
  fallback: 'macdParts',
};

/** Bitcoin 31 July to 28 August 2026, stopped on 18 August: the cross over, then the rise that came next (shown after the answer) */
const BTC_MACD_AUG_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-28',
  bars: 29,
  freezeAt: '2026-08-18',
  markers: [
    { date: '2026-08-18', text: 'crossed over', position: 'above' },
    { date: '2026-08-28', text: '+20.3% (hindsight)', position: 'above' },
  ],
  panes: [{ kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 31 July to 18 August 2026 with the MACD pane under them: on 18 August the MACD line crossed over its signal line, on a close of 64,726.00. Later days appear after the question is answered.',
  fallback: 'macdParts',
};

/** Bitcoin 17 June to 6 July 2026: four crosses in five days */
const BTC_MACD_CHOP_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-07-06',
  bars: 20,
  markers: [
    { date: '2026-06-27', text: '1', position: 'below' },
    { date: '2026-06-29', text: '2', position: 'above' },
    { date: '2026-06-30', text: '3', position: 'below' },
    { date: '2026-07-01', text: '4', position: 'above' },
  ],
  panes: [{ kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 17 June to 6 July 2026 with the MACD pane under them: four crosses, numbered 1 to 4, between 27 June and 1 July while the close stayed between 58,631.00 and 60,259.60.',
  fallback: 'macdParts',
};

const lessonMacd: Lesson = {
  id: 'lesson-macd',
  number: 56,
  title: 'Two averages and the gap between them',
  stage: 'How fast is price moving?',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'An 8.10 gap',
      chart: BTC_MACD_MAY_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe is watching Bitcoin on 12 May 2026. It closed at 80,496.40. Under the chart, two lines have run side by side for days. Today one slipped under the other, by just 8.10. On a price that size, that is a hairline. Is a gap this thin a warning, or nothing at all?',
    },
    {
      title: 'What you will learn',
      art: 'peekMacd',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How two EMAs make the MACD line',
        'What the signal line and the gap bars show',
        'What a cross and the zero line mean',
        'What our count says about a cross',
      ],
    },
    {
      title: 'Fast average minus slow average',
      art: 'macdParts',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'From Lesson 50, the [[EMA|exponential-moving-average]] is an average that weighs the newest closes more. Take a 12-day EMA, the fast one, and a 26-day EMA, the slow one. Subtract slow from fast. Drawn day after day, that number is [[MACD|macd]]. Above zero, fast is over slow. Both are late, so their gap is late too. The name is short for moving average convergence divergence. The Indicators menu has MACD.',
    },
    {
      title: 'Think of it as two runners',
      art: 'twoRunners',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The gap is what MACD draws.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a sprinter and a jogger on one track. The gap between them grows when the sprinter pulls away and shrinks when the jogger catches up. Where it stops matching: runners have their own legs. Our two averages are made from the same closes, so the gap is only arithmetic.',
      },
    },
    {
      title: 'Which sign means fast over slow?',
      quiz: {
        question: 'SunCoin’s MACD line (12 and 26) reads +0.30. Made up. What does that say?',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        art: 'macdParts',
        options: [
          'The price will rise from here',
          'The 12-day EMA is over the 26-day EMA',
          'The price is high',
          'The 26-day EMA is over the 12-day EMA',
        ],
        correct: 1,
        explain:
          'MACD is fast minus slow, so a number above zero means the fast line sits over the slow one. It does not say what comes next, and it does not say the price is high: it compares two averages with each other, not the price with anything. A reading under zero means the opposite: slow over fast.',
      },
    },
    {
      title: 'Math: fast minus slow',
      chart: BTC_MACD_MAY_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Real Bitcoin on Bybit spot, 12 May 2026. Worked from the daily closes, the 12-day EMA is about 80,131.66 and the 26-day EMA about 78,269.26. On the Spot 1d chart, with the Candles chart type, MACD with its defaults shows their gap on that day.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Fast minus slow', sum: '80,131.66 − 78,269.26 = 1,862.40' },
          { label: 'Share of the close', sum: '1,862.40 ÷ 80,496.40 ≈ 0.0231' },
          { label: 'As a percent', sum: '0.0231 × 100 = 2.31' },
        ],
        answer:
          'The MACD line read **1,862.40** on 12 May, about 2.3% of that day’s close. It is in price units, so it grows with the coin’s price.',
      },
    },
    {
      title: 'A signal line and gap bars',
      art: 'macdParts',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      text: 'A second line makes a cross easy to see. The [[signal line|signal-line]] is a 9-day EMA of the MACD line: a slower copy of it. The bars, the [[histogram|macd-histogram]], are the MACD line minus the signal line. Where the MACD line is over its signal, the bars are above zero. Where it is under, they are below. Where the two lines cross, the bars change sign.',
    },
    {
      title: 'Math: the 12 May gap',
      chart: BTC_MACD_MAY_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. On 12 May 2026 the MACD line read 1,862.40 and its signal line 1,870.50, about, on the same chart. The bars show the gap between them.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Line minus signal', sum: '1,862.40 − 1,870.50 = −8.10' },
          { label: 'Gap as a share', sum: '−8.10 ÷ 1,862.40 ≈ −0.0043' },
          { label: 'As a percent', sum: '−0.0043 × 100 = −0.43' },
        ],
        answer:
          'The MACD line sat **8.10 under** its signal, **0.4%** of its own size: a hairline.',
      },
    },
    {
      title: 'Match: reading to meaning',
      quiz: {
        format: 'match',
        question: 'Match each reading to what it says.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'MACD line over its signal line', meaning: 'The bars are above zero' },
          { term: 'MACD line under its signal line', meaning: 'The bars are below zero' },
          {
            term: 'Bars shrinking toward zero',
            meaning: 'The MACD line and its signal line are closing in',
          },
          {
            term: 'MACD line over the zero line',
            meaning: 'The 12-day EMA is over the 26-day EMA',
          },
        ],
        options: [],
        correct: 0,
        explain:
          'The bars are the MACD line minus the signal line, so over means above zero and under means below. Shrinking bars mean the gap is closing. And a MACD line over the zero line is fast minus slow above zero: the fast EMA over the slow one. Each one describes the lines. None forecasts.',
      },
    },
    {
      title: 'Strong colour, pale colour',
      chart: BTC_MACD_BARS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'In the app, the bars change colour. Above zero, a full teal bar means the gap grew since yesterday, a pale one that it shrank. Below zero it mirrors: full red means the gap is widening, pale red closing. On 6 May the bar was 197.59. Three days later it was 50.36, and the lines crossed on 12 May. Shrinking bars show a slowing gap, not a turn.',
    },
    {
      title: 'Three crosses in two weeks',
      chart: BTC_MACD_CROSSES_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'Three crosses in two weeks. On 28 April the MACD line crossed under its signal. Ten days later the close was 5.1% higher. On 4 May it crossed over: 1.5% higher ten days on. On 12 May it crossed under again: 6.2% lower ten days on, and 24.1% lower by 5 June. Only the last was followed by a real fall. That is [[hindsight]], from Lesson 15. On 12 May nobody knew which cross this was.',
    },
    {
      title: 'What happened next?',
      quiz: {
        question:
          'On 18 August 2026 Bitcoin’s MACD line crosses over its signal line, on a close of 64,726.00. It is the third cross in 12 days (7, 11 and 18 August). What is the fairest reading?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        chart: BTC_MACD_AUG_2026,
        options: [
          'It will rise: a cross over always means that',
          'Ignore it: crosses never matter',
          'A reason to look closer: price may go either way, and your stop still sets the size',
        ],
        correct: 2,
        explain:
          'A cross says two lines changed sides, nothing more. Price did rise 20.3% by 28 August, but we picked this day knowing that (hindsight, from Lesson 15). The cross under on 11 August was followed by a rise too: 23.2% in ten days. Size comes from your stop (Lesson 17), not from a cross. Our count comes later in this lesson.',
      },
    },
    {
      title: 'Zero is slower',
      chart: BTC_MACD_ZERO_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Zero crosses come later and less often: the MACD line crosses zero when the fast EMA crosses the slow. The zero cross after the 12 May signal cross came 22 May. Bitcoin since December 2021: 58 zero crosses, 139 signal crosses. A cross up was followed by a higher close ten days on 25 of 43 times with the line under zero and 11 of 26 over it. Solana and LINK split differently. Any day: 51%. No steady tilt.',
    },
    {
      title: 'Four crosses in five days',
      chart: BTC_MACD_CHOP_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'From 27 June to 1 July 2026 the MACD line crossed its signal four times: under at 60,023.70, over at 60,259.60, under at 58,631.00, over at 60,027.70. Each cross undid the last, and the close ended within 4.00 of where it began. That is a [[whipsaw|whipsaw]], from Lesson 50. When price goes nowhere, the lines cross for nothing.',
    },
    {
      title: 'We counted',
      art: 'countBarsMacd',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Bitcoin’s daily candles on Bybit spot, from December 2021: 139 signal crosses, 138 with ten days after. Ten days after a cross up, the close was higher 36 times in 69 (52%). After a cross down: 38 of 69 (55%). On any day: 51%. Gaps this small can be chance. Solana and LINK also rose after a cross down at least as often. One cross in five was undone within 3 days. Little to lean on.',
    },
    {
      title: 'A friend says “it crossed up”',
      quiz: {
        question:
          'A friend says: “The MACD just crossed up, so it will rise.” What is the fairest reply?',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        art: 'countBarsMacd',
        options: [
          'A cross up only says two averages changed sides. It was followed by a rise no more often than a cross down',
          'You are right: after a cross up, price rises',
          'Crosses mean nothing, so MACD is useless',
        ],
        correct: 0,
        explain:
          'Bitcoin was higher ten days after a cross up 52% of the time, and after a cross down 55%. Solana and LINK did not turn it around. So a cross is a fact about two averages, not a forecast. Calling MACD useless goes too far: it describes the gap well. It just does not predict.',
      },
    },
  ],
  // Your call, after the last card: a thin cross on a made-up coin
  momentAfter: 15,
  moment: {
    context:
      'Made-up numbers (SunCoin). You hold SunCoin, bought at 40.00. Your plan from Lesson 28 puts the stop at 37.00. Today it closes at 41.50, and its MACD line dips 0.04 under its signal line.',
    question: 'What do you do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Sell everything now: a cross under means a fall',
      'Look again, and keep your plan and stop: a thin cross is not a sell order',
      'Switch MACD off for good: it is never right',
    ],
    correct: 1,
    explain:
      'A cross this thin is a fact about two averages. In our count a rise followed a cross down 55% of the time on Bitcoin, no less often than on any day (51%), so selling everything treats a hint as an order. Your plan sets the stop at 37.00 and the price is above it, so the plan still holds. Switching MACD off throws away a clue. Look again, and let the plan decide.',
  },
  checks: [],
  notePrompt:
    'Open a chart with MACD on it. Where did the line last cross its signal? What did price do in the ten days after? What would your plan have said anyway?',
  canDo: [],
  recap: {
    title: 'Two averages, one gap',
    points: [
      { text: 'MACD is a fast EMA minus a slow one, drawn with a signal line and gap bars.' },
      { text: 'Above zero means the fast line is over the slow one.' },
      { text: 'A cross and shrinking bars describe the averages. They do not forecast.' },
      { text: 'In our count, a cross up was not followed by a rise more often than a cross down.' },
    ],
    highlight: {
      text: 'You can now say how MACD is built and what a cross does and does not tell you. Next up: Lesson 57, “Speed lines in a plan”.',
    },
  },
  access: FREE,
};

// ─── Lesson 57 — Speed lines in a plan (chapter 16, 2026-12-22) ─────────────────────────────────────────────
// Fact-checked text note 207 (outline notes 195). Owns no new concept: it reuses `rsi`, `macd`, `trade-plan`, `take-profit`.
// Real figures: Bybit spot daily candles (UTC; v5 kline, closed days to 20 Dec 2026), RSI by Wilder (14), MACD exactly as the
// app's `calculateMacd`, every figure recomputed at the build. 21 Aug close 78,344.80, RSI 85.99, bar 1,369.24; 22 Aug close
// 77,067.20, RSI 80.06 (80.1), MACD 2,503.70, signal 937.58, bar 1,566.12; path to 80,246.60 on 27 Aug (+4.1%) and 77,432.10
// on 1 Sep (+0.47%, 0.5%). Sideways 5 Jul to 16 Aug 2026 (43 bars): RSI 41.95 to 61.52, three crosses (27 Jul, 7 Aug, 11 Aug),
// 63,642.50 to 62,900.50 (-1.17%). RSI over 70 on 19 to 29 Aug (11 days, 29 Aug 71.5, 30 Aug 69.0). Match of the two lines
// (RSI over 50 with the bar over zero, or both under), from each coin's 200th candle: 3,592 of 5,201 days (69.1%; unrelated
// lines about 50%). Our count (BTC, SOL, LINK, 10 days on): both up 331 of 600, 280 of 557, 254 of 572; both down 297 of 615,
// 279 of 580, 314 of 657; mixed 297 of 570, 254 of 540, 241 of 477; any day 925 of 1,785, 813 of 1,678, 809 of 1,707. The
// Try it card (Momentum and MACD on the chart) is left out until its tour exists: practice tour pending (no tour adds an
// indicator). The RSI is not in the app (the Indicators menu has Momentum, ROC and MACD). No cause is named for any move.

/** Bitcoin 11 to 22 August 2026: RSI and MACD panes under the candles, ending on the mixed message of 22 August */
const BTC_CLASH_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-22',
  bars: 12,
  markers: [{ date: '2026-08-22', text: 'RSI 80.1', position: 'above' }],
  panes: [{ kind: 'rsi' }, { kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 11 to 22 August 2026 with an RSI pane and a MACD pane under them: on 22 August RSI reads 80.1 and the MACD gap bars are still widening.',
  fallback: 'clashPanes',
};

/** The same chart to 1 September: ten days after the mixed message */
const BTC_CLASH_END_2026: ChartScene = {
  ...BTC_CLASH_2026,
  end: '2026-09-01',
  bars: 22,
  markers: [
    { date: '2026-08-22', text: 'Mixed', position: 'below' },
    { date: '2026-09-01', text: '+0.5%', position: 'above' },
  ],
  label:
    'The same chart to 1 September: ten days after the mixed message, Bitcoin closes 0.5% higher.',
};

/** Bitcoin 5 July to 16 August 2026 (Lesson 31’s sideways stretch): RSI between 42 and 62, three MACD crosses */
const BTC_SIDE_PANES_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-16',
  bars: 43,
  markers: [
    { date: '2026-07-27', text: '1', position: 'below' },
    { date: '2026-08-07', text: '2', position: 'below' },
    { date: '2026-08-11', text: '3', position: 'above' },
  ],
  panes: [{ kind: 'rsi' }, { kind: 'macd' }],
  label:
    'Bitcoin spot daily candles from 5 July to 16 August 2026, moving sideways, with an RSI pane that stays between 42 and 62 and a MACD pane that crosses three times, numbered 1 to 3.',
  fallback: 'clashPanes',
};

const lessonSpeedTogether: Lesson = {
  id: 'lesson-speed-together',
  number: 57,
  title: 'Speed lines in a plan',
  stage: 'How fast is price moving?',
  minutes: 10,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Two lines, two readings',
      chart: BTC_CLASH_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'It is 22 August 2026. Bitcoin closes at 77,067.20. Under the chart Zoe has two speed lines, which show how fast price is moving. RSI (from Lesson 55) reads 80.1: stretched. The MACD gap bars (from Lesson 56) are still widening: 1,566.12 today, 1,369.24 yesterday. One line says the rise is stretched. The other says the averages are still pulling apart. Which one should Zoe trust?',
    },
    {
      title: 'What you will learn',
      art: 'peekSpeedPlan',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      preview: [
        'What it means when RSI and MACD agree or clash',
        'Why two lines from the same closes are largely one opinion',
        'Which market each line suits',
        'Why your plan sets the size, not the lines',
      ],
    },
    {
      title: 'One set of closes',
      art: 'oneOpinion',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: '[[RSI|rsi]] (from Lesson 55) is a level: how one-sided the last 14 days were. [[MACD|macd]] (from Lesson 56) is a gap: how far the fast average sits from the slow. Different shapes, one source: the same closes. We call RSI over 50 with MACD over its signal line "both lean up", both under "both lean down". They matched on 69% of days on three coins. Unrelated lines match about half. From Lesson 51, lines of one kind overlap.',
    },
    {
      title: 'Think of it as two thermometers',
      art: 'twoThermometers',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Two lines under one chart feel like two votes. They are less than that. Both are worked out from the same closing prices, only weighed differently.',
      analogy: {
        who: 'tick',
        text: 'Think of it as two thermometers in one room. If both read warm, you have learned little more than the first one told you. Where it stops matching: two thermometers read the same air, but our two lines weigh the same closes differently, so they can still disagree.',
      },
    },
    {
      title: 'Match: reading to name',
      quiz: {
        format: 'match',
        question:
          'Match each made-up SunCoin reading to what it says. From Lesson 51, a line can agree or disagree with what another shows; here, one leaning up while the other leans down is called a clash.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'RSI 62, MACD over its signal line', meaning: 'Both lean up' },
          { term: 'RSI 38, MACD under its signal line', meaning: 'Both lean down' },
          { term: 'RSI 74', meaning: 'Stretched: over the 70 mark' },
          { term: 'RSI 45, MACD over its signal line', meaning: 'A clash: they disagree' },
        ],
        options: [],
        correct: 0,
        explain:
          'Over 50 and over the signal line both lean up. Under 50 and under the signal line both lean down. A reading of 74 is over the 70 mark: stretched. Under 50 with MACD over its signal line is a clash: RSI leans down while MACD leans up. A clash names the disagreement, it does not pick a winner.',
      },
    },
    {
      title: 'We counted',
      art: 'countBarsAgree',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We looked 10 days ahead from every day, on Bitcoin since January 2022, Solana since May 2022 and LINK since April 2022. After "both lean up", the next close was higher 55% of the time on Bitcoin (331 of 600). After "both lean down": 48%. Any day: 52%. Solana and LINK are in the picture: almost no lean in Solana, the other way in LINK. Neighbouring days overlap, so these are not separate tests.',
    },
    {
      title: 'What do the counts say?',
      quiz: {
        question: 'What did two lines that agree tell us about the next ten days?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        art: 'countBarsAgree',
        options: [
          'When both lean up, the price rises',
          'It barely separated them: a clue, not a promise',
          'When they clash, a crash follows',
          'RSI and MACD are useless',
        ],
        correct: 1,
        explain:
          'Bitcoin leaned a little, Solana barely, and LINK leaned the other way, so agreeing separated the next ten days only a little and unevenly. Days with a clash closed higher ten days later about as often as any day on Bitcoin, Solana and LINK (52%, 47%, 51% against 52%, 48%, 47%), and we did not measure crashes at all. "Useless" goes too far: both lines describe the last days well. They are a clue, not a promise.',
      },
    },
    {
      title: 'A flat stretch, a quiet line',
      chart: BTC_SIDE_PANES_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Back to Lesson 31’s sideways Bitcoin, 5 July to 16 August 2026. RSI stayed between 42 and 62, never near 70 or 30. MACD crossed its signal 3 times in 43 days, and the price ended 1.2% under where it began. In a flat stretch the 70 and 30 marks stay quiet and the crosses flip back and forth. In a trend (Lesson 55) a line can sit at one end for days or weeks.',
    },
    {
      title: 'A mixed message, then nothing',
      chart: BTC_CLASH_END_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Zoe’s mixed message on 22 August closed at 77,067.20. It climbed to 80,246.60 on 27 August. On 1 September, ten days on, it closed at 77,432.10, 0.5% higher. One day proves nothing, and we picked it afterwards ([[hindsight]], Lesson 15). A stretched line with a pull still going is a mixed message, not a clash. Either is a reason to look at your plan, or to wait for a sign (Lesson 32), not to pick a side.',
    },
    {
      title: 'Math: the size does not change',
      art: 'planThree',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Made-up SunCoin at 80.00, with a stop at 76.00, before fees. The most you accept losing is 20.00. Both lines agree and look strong. Does that change the sum? Here is the sum (Lesson 17).',
      math: {
        who: 'tick',
        steps: [
          { label: 'Distance to the stop', sum: '80.00 − 76.00 = 4.00' },
          { label: 'Coins to buy', sum: '20.00 ÷ 4.00 = 5' },
          { label: 'Cost of the buy', sum: '5 × 80.00 = 400.00' },
          { label: 'Loss if stopped out', sum: '5 × 4.00 = 20.00' },
        ],
        answer:
          '**5 coins**, and a loss of 20.00 at the stop, whether the two lines agree or clash. The lines never entered the sum.',
      },
    },
    {
      title: 'Both lines agree. How many coins?',
      quiz: {
        question:
          'SunCoin at 80.00, stop at 76.00, you accept losing 20.00, and both lines lean up. How many coins does the sum give?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          '10 coins, because two lines agree',
          '8 coins, a little more than usual',
          '5 coins, the same as when they clash',
        ],
        correct: 2,
        explain:
          'The size is the loss you accept divided by the distance to the stop: 20.00 ÷ 4.00 = 5. Neither line is in that sum, so a clash or an agreement changes nothing about it. Buying more because lines agree treats a feeling as a number, and from Lesson 17 the stop sets the size.',
      },
    },
    {
      title: 'A winner you hold',
      art: 'planThree',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Before you enter, write in your [[trade plan|trade-plan]] (Lesson 28) what you will do if the trade works and RSI reads stretched: hold to the [[take-profit|take-profit]] (Lesson 22), take part and let the rest run (Lesson 54), or keep the stop where it is. A stretched RSI is a prompt to read your plan, not a plan. From Lesson 55, a stretch can last.',
    },
    {
      title: 'Order: a read, step by step',
      quiz: {
        format: 'order',
        question: 'Put a chart read in order, from the first step to the size.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        steps: [
          'Pick the clock you will trade on (Lesson 26)',
          'Mark the swing highs and lows (Lesson 31)',
          'Read the speed lines as one clue',
          'Write your entry, stop and target (Lesson 28)',
          'Size from the stop (Lesson 17)',
        ],
        options: [],
        correct: 0,
        explain:
          'The clock comes first, because every candle and line depends on it. Swing points show where price has paused. The speed lines come next, as one clue about the push. The plan writes the stop, the one price that proves you wrong. The size comes last and comes from that stop, never from the lines.',
      },
    },
    {
      title: 'Pick three: a speed line helps when',
      quiz: {
        format: 'pick',
        question: 'When does a speed line help? Pick three.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        tiles: [
          { label: 'It describes what the last days did', icon: 'eye', right: true },
          { label: 'It makes me look at my plan', icon: 'note', right: true },
          { label: 'I read it with the swing points', icon: 'pin', right: true },
          { label: 'It replaces my stop', icon: 'safe', right: false },
          { label: 'It lets me size up', icon: 'coins', right: false },
          { label: 'It calls the turn', icon: 'lightning', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A speed line describes what the last days did, it prompts a look at the plan, and it is read with the swing points. It cannot replace a stop, because the stop is the exit you wrote. It cannot raise the size, because the stop sets that. And no line calls the turn: our counts found small leans, never certainty.',
      },
    },
  ],
  // Your call, after the last card: a friend says two lines agree, so buy big
  momentAfter: 13,
  moment: {
    context:
      'A friend says: “RSI reads 74 and the MACD line is over its signal. Two lines agree, so buy big.” Zoe has a plan with a stop.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Treat it as one clue: both lines come from the same closes, so she keeps her plan and sizes from her stop',
      'Buy big, because two lines agree',
      'Sell, because RSI over 70 always means a fall',
    ],
    correct: 0,
    explain:
      'RSI and MACD often say the same thing, since both come from the same closes, and in our count agreeing lines separated the next ten days only a little. From Lesson 55 a stretch can last: RSI stayed at 70 or over for 11 days in a row, 19 to 29 August 2026. From Lesson 17, the stop and the loss she accepts set the size. Going big treats a feeling as a number, and "always a fall" is as certain as "always works".',
  },
  checks: [],
  notePrompt:
    'Think of a trade you might plan. Which speed line would you glance at, and which part of your plan would it not change?',
  canDo: [],
  recap: {
    title: 'Two lines, one plan',
    points: [
      { text: 'RSI and MACD are two shapes of the same closes, so agreeing adds little.' },
      { text: 'A clash or a mixed message is a reason to look at your plan, not to pick a side.' },
      {
        text: 'A flat stretch keeps the 70 and 30 marks quiet, and a trend can keep a line at one end.',
      },
      { text: 'Your stop and the loss you accept set the size, never the lines.' },
    ],
    highlight: {
      text: 'You can now read a clash between RSI and MACD as a prompt to check your plan, and say why no speed line sets your size. Next up: the checkpoint, “Checkpoint: how fast is price moving?”.',
    },
  },
  access: FREE,
};

// ─── Lesson 58 — Two lines round the average (chapter 17, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 223 (outline notes 214). Owns `standard-deviation`, `bollinger-bands`, `bandwidth` and
// `band-walk`. Real figures: Bybit spot daily candles (UTC; v5 kline, closed days to 20 Dec 2026), the lines worked out
// by `calcBollinger` (the app's SMA of the last 20 closes, plus and minus two POPULATION standard deviations: the sum of
// squares divided by 20, as TradingView's `ta.bb` does; 19 would give 689.08 on 15 Aug), every figure recomputed at the
// build. 15 Aug 2026: the 20 closes 27 Jul to 15 Aug add up to 1,277,764.50, middle 63,888.225, usual gap 671.63, upper
// 65,231.48, lower 62,544.97, bandwidth 4.21% (the lowest of 125 days, 12 Aug 4.22%); 15 Dec 2026 bandwidth 49.17%.
// Closes inside the lines (from each coin's 20th candle): BTC 1,739 of 1,976, SOL 1,620 of 1,868, LINK 1,658 of 1,897,
// 5,017 of 5,741 = 87.4%. After a first close beyond a line (none in the 5 days before), 3 coins: above 132 events,
// back at or under the middle within 10 days 59 (44.7%), next close also above 82 (62.1%), 10 days later higher 63
// (47.7%) against 2,757 of 5,687 (48.5%) on any day; below 121 events, back in 10 days 41 (33.9%), next also below 65
// (53.7%). 18 Aug close 64,726.00 (bandwidth 4.66%); 19 to 23 Aug five closes over the top line (19 Aug 69,338.40 over
// 66,923.77, bandwidth 8.68%; 23 Aug 77,733.20, +12.1% from the 19th), 29 Aug bandwidth 39.85%; 165 of 412 closes over
// the top line also had an RSI over 70. Bollinger Bands are NOT in the Indicators menu (EMA, SMA, three prices, VWAP,
// Momentum, ROC, MACD are): the lesson says so, and the middle line is the menu's SMA at its defaults (Length 20, Source
// Close). The Try it card (add the SMA) is left out until its tour exists: practice tour pending (no tour adds an
// indicator). Every real scene was picked afterwards (hindsight, Lesson 15). No cause is named for any move.

/** Bitcoin 5 July to 15 August 2026: the three lines hug the candles, 4.2% apart on the last day */
const BTC_QUIET_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-15',
  bars: 42,
  bands: { length: 20, mult: 2 },
  markers: [{ date: '2026-08-15', text: '4.2%', position: 'above' }],
  label:
    'Bitcoin spot daily candles from 5 July to 15 August 2026 with three lines round the price, close together: the top and bottom lines are 4.2% apart on 15 August.',
  fallback: 'bandLines',
};

/** Bitcoin 24 November to 15 December 2026: the same three lines far apart, 49.2% on the last day */
const BTC_WILD_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-12-15',
  bars: 22,
  bands: { length: 20, mult: 2 },
  markers: [{ date: '2026-12-15', text: '49.2%', position: 'above' }],
  label:
    'Bitcoin spot daily candles from 24 November to 15 December 2026, the three lines far apart: 49.2% on 15 December.',
  fallback: 'bandLines',
};

/** The two months side by side (the hook and the width card) */
const BTC_QUIET_WILD_2026: ChartScene = {
  ...BTC_QUIET_2026,
  label:
    'Two charts of Bitcoin spot daily candles with three lines round the price. To 15 August 2026 the lines are close together, 4.2% apart. To 15 December 2026 they are far apart, 49.2%.',
  beside: BTC_WILD_2026,
};

/** Bitcoin 12 July to 30 August 2026: five closes in a row over the top line, 19 to 23 August, while the lines open up */
const BTC_WALK_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-30',
  bars: 50,
  bands: { length: 20, mult: 2 },
  markers: [
    { date: '2026-08-19', text: '1st', position: 'above' },
    { date: '2026-08-23', text: '5th', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 12 July to 30 August 2026: five closes in a row, 19 to 23 August, finish over the top line while the lines open up.',
  fallback: 'bandLines',
};

const lessonBollingerBands: Lesson = {
  id: 'lesson-bollinger-bands',
  number: 58,
  title: 'Two lines round the average',
  stage: 'How wide are the swings?',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'Same coin, two months',
      chart: BTC_QUIET_WILD_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe draws three lines round Bitcoin’s price. On 15 August 2026 they hug the candles: the gap between the top and bottom lines is only 4.2% of the middle line. On 15 December the same lines sit far apart: 49.2%. Nobody typed in “calm” or “wild”. How can lines show how wild a month was, with no ruler? (We picked both months afterwards: hindsight, Lesson 15.)',
    },
    {
      title: 'What you will learn',
      art: 'peekBands',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      preview: [
        'How a standard deviation measures a usual gap from the average',
        'How the three lines are drawn and what their width says',
        'How often closes stay inside, and what a touch did in our count',
        'Why a close beyond a line is not a sell or a buy',
      ],
    },
    {
      title: 'A usual gap from the average',
      art: 'distanceBars',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'In Lesson 24 you averaged daily ranges. Now measure something else: how far closes sit from their own average. The [[standard deviation|standard-deviation]] is a usual gap from the average. Closes that stay near it give a small gap. A few far-out closes make it bigger. It is a usual gap, never a limit: a close can sit farther out.',
    },
    {
      title: 'Which coin has the larger usual gap?',
      quiz: {
        question:
          'Two made-up SunCoin coins both average 100 over four days. Coin A closed at 99, 101, 99, 101. Coin B closed at 90, 110, 90, 110. Which has the larger usual gap?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        options: [
          'Coin A',
          'Coin B',
          'Both the same, because both average 100',
          'It cannot be told without the direction',
        ],
        correct: 1,
        explain:
          'Every A close sits 1 from the average, every B close 10. B has the larger usual gap. The same average does not mean the same gap, and the gap says nothing about direction.',
      },
    },
    {
      title: 'Math: one usual gap',
      art: 'distanceBars',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Four made-up SunCoin closes: 96, 104, 96, 104. They add up to 400. All four sit 4 away, so the usual gap is 4; the squares are how gaps that differ are handled. The chart does this sum for you.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Divide by 4', sum: '400 ÷ 4 = 100' },
          { label: 'Gap of one close', sum: '104 − 100 = 4' },
          { label: 'Square the gap', sum: '4 × 4 = 16' },
          { label: 'Add the four squares', sum: '16 + 16 + 16 + 16 = 64' },
          { label: 'Divide by 4', sum: '64 ÷ 4 = 16' },
          { label: 'Square root of 16', sum: '4 × 4 = 16, so 4' },
        ],
        answer:
          'The usual gap is **4**. A close under 100 is 4 away too, and squaring makes every gap a positive number. The square root is the number that times itself makes 16. Two usual gaps are 8, how far each outer line sits from the average. When the gaps differ, the answer is above their plain average, never below.',
      },
    },
    {
      title: 'Three lines round the average',
      chart: BTC_QUIET_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: '[[Bollinger Bands|bollinger-bands]] are three lines. The middle one is the 20-day average of closes (from Lesson 49). The upper line sits two usual gaps above it, the lower one two below. They are not in the app; its SMA at Length 20 is the middle line.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a dog on a long lead. The walker is the average, the lead is how far it usually roams. Where it stops matching: this lead changes length with the swings.',
      },
    },
    {
      title: 'Where is the upper line?',
      quiz: {
        question:
          'A made-up SunCoin has a 20-day average of 80 and a usual gap of 3. Where is the upper line?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: ['83', '74', '86', '89'],
        correct: 2,
        explain:
          'The upper line is the average plus two usual gaps: 80 + 2 × 3 = 86. 83 adds only one gap. 89 adds three. 74 is the lower line.',
      },
    },
    {
      title: 'Math: the lines on 15 August',
      chart: BTC_QUIET_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Let’s do the math. Real Bitcoin on Bybit spot. The 20 closes from 27 July to 15 August 2026 add up to 1,277,764.50. Worked from them, the usual gap is 671.63. We round to whole numbers so every line matches the chart.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Divide by 20', sum: '1,277,764.50 ÷ 20 ≈ 63,888' },
          { label: 'Two usual gaps', sum: '2 × 671.63 ≈ 1,343' },
          { label: 'Upper line', sum: '63,888 + 1,343 = 65,231' },
          { label: 'Lower line', sum: '63,888 − 1,343 = 62,545' },
          { label: 'Width', sum: '65,231 − 62,545 = 2,686' },
          { label: 'Width as a share', sum: '2,686 ÷ 63,888 ≈ 0.042' },
        ],
        answer:
          'The lines were **4.2%** apart, the narrowest of the last 125 days (Lesson 59 puts a name on that).',
      },
    },
    {
      title: 'Wide or narrow',
      chart: BTC_QUIET_WILD_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Divide the width by the middle line and you get the [[bandwidth|bandwidth]]: 4.2% on 15 August, 49.2% on 15 December. Wide lines say closes were spread out lately: big swings (volatility, from Lesson 1), or a steady climb or fall. Narrow lines say they stayed close to their average. A close beyond a line means today’s move was big next to the last 20 closes. Like Lesson 24’s average range, it follows what already happened (Lesson 50).',
    },
    {
      title: 'What do narrow lines say?',
      quiz: {
        question: 'A coin’s lines have drawn closer over three weeks. What does that say?',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        options: [
          'Price has swung less lately',
          'A fall is coming',
          'A rise is coming',
          'Price cannot move now',
        ],
        correct: 0,
        explain:
          'The width follows the last 20 closes, so narrower lines mean the closes stayed closer to their average: smaller swings lately. They say nothing about the direction, and a calm can end any day.',
      },
    },
    {
      title: 'Not a fence',
      art: 'bandsInside',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'We counted every day of Bybit spot history for Bitcoin, Solana and LINK, from the 20th candle of each. The close sat between the lines on 5,017 of 5,741 days: 87.4% (Bitcoin 88.0, Solana 86.7, LINK 87.4). A bell curve would put about 95% there, but prices trend and jump more than a bell curve allows. About one close in eight sat outside. The lines are a usual range, not a fence.',
    },
    {
      title: 'A touch is not a bounce',
      art: 'countBarsBands',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We counted the first close beyond a line, with none on that side in the five days before: 132 above, 121 below, on three coins. After a close above, the price was back at the middle line within 10 days 44.7% (33.9% after a close below), and the next close was also over the top line 62.1%. Ten days later it was higher 47.7%, against 48.5% on any day. A touch pulled back less than half the time.',
    },
    {
      title: 'Riding the band',
      chart: BTC_WALK_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'A [[band walk|band-walk]] is a run of closes along one line. Bitcoin closed over the top line five days in a row, 19 to 23 August 2026, while the close rose 12.1% from the first of them to the fifth (69,338.40 to 77,733.20). In Lesson 55 the RSI also read over 70 for 11 days: one push, seen two ways. A strong move can sit on a line. Both views were picked afterwards (hindsight, Lesson 15).',
    },
    {
      title: 'Pick three: what a close beyond a line can show',
      quiz: {
        format: 'pick',
        question: 'A close lands beyond a Bollinger line. What can that show? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        tiles: [
          { label: 'Price is far from its recent average', icon: 'pin', right: true },
          { label: 'Today’s move is big next to recent swings', icon: 'lightning', right: true },
          { label: 'A strong push may be under way', icon: 'road', right: true },
          { label: 'It will turn back now', icon: 'repeat', right: false },
          { label: 'It is a sell signal', icon: 'certificate', right: false },
          { label: 'It is a buy signal', icon: 'vote', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A close beyond a line says price is far from its 20-day average, that today’s move is big next to recent swings, and that a push may be strong. It does not say the price will turn (our walk rode the line for five days) and it is neither a sell nor a buy on its own: in our count the next close was also beyond the line more often than not.',
      },
    },
    {
      title: 'Match: line to meaning',
      quiz: {
        format: 'match',
        question: 'Match each part of the Bollinger lines to what it says.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        pairs: [
          { term: 'The middle line', meaning: 'The average of the last 20 closes' },
          { term: 'The upper line', meaning: 'Two usual gaps above the average' },
          { term: 'Lines close together', meaning: 'Swings were small lately' },
          { term: 'Lines far apart', meaning: 'Swings were wide lately' },
        ],
        options: [],
        correct: 0,
        explain:
          'The middle line is the SMA of Lesson 49. The outer lines sit two usual gaps from it. Close lines mean a small usual gap, so small swings lately; far-apart lines mean the reverse. None of them says which way price goes next.',
      },
    },
    {
      title: 'The lines open with the move',
      chart: BTC_WALK_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'The lines are built from closes (Lesson 50: every line runs late). On 18 August the bandwidth was 4.66%. On the 19 August jump it read 8.68%; on 29 August, 39.85%. It did not open before the move, only with it. The top line and RSI over 70 come from the same closes: of 412 closes over the top line (every one, not only the first of a run), 165 (40%) also had RSI over 70. They overlap (Lesson 51).',
    },
  ],
  // Your call, after the last card: a friend sells at the touch of the top line
  moment: {
    context:
      'A friend says: “The price just closed over the top Bollinger line. It always comes back to the middle, so I am selling.” Zoe has a plan with a stop.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Sell at once, because a touch means a drop and the price always comes back',
      'Treat it as one clue: keep her plan and stop, and size from the stop',
      'Buy at once, because a close beyond a line means a strong push has begun',
    ],
    correct: 1,
    explain:
      'In our count, after a first close above the top line the price was back at the middle within 10 days under half the time (44.7%), and the next close was also above 62.1% of the time. A close beyond a line can mean a pull back, a ride (19 to 23 August), or nothing. A plan and a stop (Lessons 17 and 28) decide what Zoe does, and the stop sets her size, not the lines. “Always” is as certain as “never”.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you might watch. Would its lines be close or far apart this week, and what would that say, and not say, about its next move?',
  canDo: [],
  recap: {
    title: 'Two lines round the average',
    points: [
      { text: 'A standard deviation is a usual gap from the average.' },
      {
        text: 'The three lines are the 20-day average with two usual gaps above and below; wide lines mean wide swings lately.',
      },
      { text: 'About 87 closes in 100 sat inside, not 95, and a touch is no signal.' },
      { text: 'A strong move can ride a line, and the lines open with the move.' },
    ],
    highlight: {
      text: 'You can now read how wide the lines are as how wild the swings were, and say why a touch is not a sell or a buy. Next up: Lesson 59, “After the calm”.',
    },
  },
  access: FREE,
};

// ─── Lesson 59 — After the calm (chapter 17, 2026-12-22) ────────────────────────────────────────────────────
// Fact-checked text note 224 (outline notes 214). Owns `band-squeeze`. Real figures: Bybit spot daily candles (UTC; v5
// kline, closed days to 20 Dec 2026), the lines worked out by `calcBollinger` (the app's SMA 20 plus and minus two
// POPULATION standard deviations), every figure recomputed at the build (scratchpad l59: calc.py, counts.py, ep.py).
// 5 Jul to 18 Aug 2026: 45 closes between 62,290.30 and 66,556.30 (6.85%); bandwidth 12.60% on 5 Jul, 4.21% on 15 Aug
// (the lowest of 125 days); 19 Aug range 70,059.30 − 64,164.00 = 5,895.30 against the 14 ranges of 5 to 18 Aug (sum
// 14,534.10, mean 1,038.15): 5.68 times; 29 Aug close 78,235.80 = +12.8% from 19 Aug's 69,338.40. 2025: 23 Feb bandwidth
// 3.07%, 24 Feb close 91,514.37 under the lower line 93,759.32, 2 Mar +9.56%, 3 Mar −8.57%, 6 Mar 89,931.67 = −1.7%.
// 2023: 27 May 5.25%, 28 May close 28,064.09 over 27,815.44, 29 May 27,737.11 under 27,838.18, 7 Jun 26,343.37 = −6.1%.
// Counts (125-day line, one squeeze a stretch, up to 30 days before the end; BTC 17, SOL 15, LINK 15): 47 squeezes, the
// next 10 days' mean daily range wider than the 10 before in 35 (74.5%); any day 2,615 of 5,390 (48.5%); the control,
// any very calm stretch (the quietest 8%), 341 of 424 (80.4%); first close beyond a band within 20 days: 26 above, 19
// below, 2 none; 10 days after the squeeze day higher 23 of 47 (48.9%); after the first close beyond a band the next
// close back inside 16 of 45 (35.6%) and 10 days later further the same way 30 of 45 (66.7%) against 127 of 253 (50.2%)
// for any first close beyond a band; mean daily range next 10 days 5.13% against 5.94% for all days. Windows of 60 and
// 180 days give the same picture. Every real scene was picked afterwards (hindsight, Lesson 15). No cause is named
// for any move. No practice is possible (the lines are not in the app).

/** Bitcoin 5 July to 30 August 2026, no lines, stopped on 18 August: 45 closes in a narrow band */
const BTC_SQUEEZE_PLAIN_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-08-30',
  bars: 57,
  markers: [{ date: '2026-08-18', text: 'Close 64,726.00', position: 'above' }],
  freezeAt: '2026-08-18',
  label:
    'Bitcoin spot daily candles from 5 July to 18 August 2026, all closing in a narrow band between about 62,300 and 66,600.',
  fallback: 'chartRecord',
};

/** The same days with the three lines, stopped on 18 August: close together on 15 August */
const BTC_SQUEEZE_BANDS_2026: ChartScene = {
  ...BTC_SQUEEZE_PLAIN_2026,
  bands: { length: 20, mult: 2 },
  markers: [
    { date: '2026-07-05', text: '12.6%', position: 'above' },
    { date: '2026-08-15', text: '4.21%', position: 'below' },
  ],
  label:
    'The same chart with the three Bollinger lines drawn: wide apart on 5 July, close together on 15 August.',
  fallback: 'bandLines',
};

/** The same days played on to 30 August, no lines: the range of the 19 August jump against the 14 days before it */
const BTC_SQUEEZE_RANGE_2026: ChartScene = {
  ...BTC_SQUEEZE_PLAIN_2026,
  markers: [{ date: '2026-08-19', text: 'Range 5,895.30', position: 'above' }],
  freezeAt: '2026-08-19',
  label:
    'Bitcoin spot daily candles from 5 July to 30 August 2026. The 14 daily ranges from 5 to 18 August were 1,152.70, 831.90, 1,253.50, 369.70, 771.90, 1,582.80, 1,268.90, 1,191.70, 1,170.10, 1,086.80, 270.10, 673.50, 1,882.90 and 1,027.60. On 19 August, the jump, the range was 5,895.30.',
  fallback: 'chartRecord',
};

/** The same days with the lines, played on to 30 August: the first close over the top line was 19 August */
const BTC_SQUEEZE_UP_2026: ChartScene = {
  ...BTC_SQUEEZE_BANDS_2026,
  markers: [
    { date: '2026-08-19', text: 'Close 69,338.40', position: 'above' },
    { date: '2026-08-29', text: '+12.8%', position: 'above' },
  ],
  freezeAt: undefined,
  label: 'Bitcoin in August 2026, closing above the top line on 19 August.',
  fallback: 'squeezeExits',
};

/** Bitcoin 8 February to 6 March 2025: a squeeze on 23 February, then a close under the bottom line on 24 February */
const BTC_SQUEEZE_DOWN_2025: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2025-03-06',
  bars: 27,
  bands: { length: 20, mult: 2 },
  markers: [
    { date: '2025-02-23', text: '3.07%', position: 'above' },
    { date: '2025-02-24', text: 'Close 91,514.37', position: 'below' },
    { date: '2025-03-02', text: '+9.6% day', position: 'above' },
    { date: '2025-03-03', text: '−8.6% day', position: 'below' },
    { date: '2025-03-06', text: '−1.7%', position: 'below' },
  ],
  label: 'Bitcoin in February 2025, closing under the bottom line on 24 February.',
  fallback: 'squeezeExits',
};

/** The two squeezes side by side: out through the top line in 2026, through the bottom line in 2025 */
const BTC_TWO_EXITS: ChartScene = {
  ...BTC_SQUEEZE_UP_2026,
  // Arrows only: each chart is half as wide as the card, so a price label overlaps its neighbour (the numbers are in the card)
  markers: [{ date: '2026-08-19', text: '', position: 'above' }],
  label:
    'Left, Bitcoin in August 2026, closing above the top line on 19 August. Right, Bitcoin in February 2025, closing under the bottom line on 24 February.',
  beside: {
    ...BTC_SQUEEZE_DOWN_2025,
    markers: [{ date: '2025-02-24', text: '', position: 'below' }],
  },
};

/** Bitcoin 12 July to 30 August 2026 again, with its width at five days: narrow on 18 August, wide on 29 August */
const BTC_OPEN_2026: ChartScene = {
  ...BTC_WALK_2026,
  markers: [
    { date: '2026-08-18', text: '4.66%', position: 'below' },
    { date: '2026-08-19', text: '8.68%', position: 'above' },
    { date: '2026-08-29', text: '39.85%', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles, 12 July to 30 August 2026, with the bands narrow until 18 August, then opening wide with the jump.',
};

/** Bitcoin 8 May to 10 June 2023, stopped on 29 May: a close over the top line, then back inside */
const BTC_FALSE_ALARM_2023: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2023-06-10',
  bars: 34,
  bands: { length: 20, mult: 2 },
  markers: [
    { date: '2023-05-27', text: 'Narrowest 5.25%', position: 'below' },
    { date: '2023-05-28', text: 'Close 28,064.09', position: 'above' },
    { date: '2023-05-29', text: 'Close 27,737.11', position: 'above' },
  ],
  freezeAt: '2023-05-29',
  label:
    'Bitcoin spot daily candles from 8 May to 29 May 2023 with the three lines: the narrowest on 27 May, a close over the top line on 28 May, then back inside on 29 May; once answered, on to 10 June.',
  fallback: 'bandLines',
};

const lessonSqueeze: Lesson = {
  id: 'lesson-squeeze',
  number: 59,
  title: 'After the calm',
  stage: 'How wide are the swings?',
  minutes: 11,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'More than six weeks of nothing',
      chart: BTC_SQUEEZE_PLAIN_2026,
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'It is 18 August 2026. Zoe has watched Bitcoin drift sideways since 5 July (Lesson 31): 45 daily closes, all between 62,290.30 and 66,556.30, a range of 6.8%. Nothing has happened for more than six weeks. Will the next move be up, down, or more of the same? We chose this day afterwards (hindsight, Lesson 15).',
    },
    {
      title: 'What you will learn',
      art: 'peekSqueeze',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      preview: [
        'What a band squeeze is, and how long the calm lasted',
        'How often wider swings followed a calm, and that any calm did the same',
        'Why the bands do not say which way the price goes',
        'Why a close beyond a band counts and a brief touch does not',
      ],
    },
    {
      title: 'The narrowest bands in 125 days',
      chart: BTC_SQUEEZE_BANDS_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: '[[Bandwidth|bandwidth]] (from Lesson 58) fell from 12.6% on 5 July to 4.21% on 15 August, the lowest of the last 125 days. That is a [[band squeeze|band-squeeze]]. The 125 is our line, not a law. The app has no Bollinger Bands; this chart draws them.',
      analogy: {
        who: 'tock',
        text: 'Think of it as a long quiet in a classroom. Someone may speak, but the quiet cannot say who. Where it stops matching: a class ends when the bell rings. A market never rings one.',
      },
    },
    {
      title: 'Math: how wide was the first wide day?',
      chart: BTC_SQUEEZE_RANGE_2026,
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'From Lesson 24, the [[average range|average-range]] is how far a coin usually travels in a day. On 19 August Bitcoin left its quiet. Compare that day with the 14 days before it, 5 to 18 August.',
      math: {
        who: 'tick',
        steps: [
          { label: 'Range of 19 August', sum: '70,059.30 − 64,164.00 = 5,895.30' },
          { label: 'Add the 14 ranges', sum: '1,152.70 + 831.90 + … + 1,027.60 = 14,534.10' },
          { label: 'Divide by 14', sum: '14,534.10 ÷ 14 = 1,038.15' },
          { label: 'How many times bigger', sum: '5,895.30 ÷ 1,038.15 = 5.68' },
        ],
        answer:
          'The first wide day was about **5.7 times** the usual swing of the 14 days before it.',
      },
    },
    {
      title: 'What does a squeeze tell you?',
      quiz: {
        question: 'The bands are at their narrowest in 125 days. What does that tell you?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'A rise is coming',
          'Swings have been small for a long time, and which way price goes next is not known',
          'A fall is coming',
          'Nothing can move until the bands open',
        ],
        correct: 1,
        explain:
          'The bands are made from the last 20 closes, so a squeeze describes the past: swings have been small for a while. It has no direction in it, so “rise” and “fall” are guesses. And price can move on any day. On 19 August Bitcoin jumped, and the day before the bands were still close to their narrowest (4.66%, against 4.21% on 15 August).',
      },
    },
    {
      title: 'We counted: calm, then wider',
      art: 'countBarsSqueeze',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We found 47 band squeezes on Bitcoin, Solana and LINK. In 35 (74.5%) the next 10 days had a wider average daily range, as a share of the price, than the 10 days before. Any day: 48.5%. But any very calm stretch, squeeze or not, saw wider swings next in 341 of 424 (80.4%). So a squeeze is a way to spot a calm, not a special one. Coins often squeezed together, so these are not 47 separate tests.',
    },
    {
      title: 'Which way? Two squeezes, two exits',
      chart: BTC_TWO_EXITS,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'August 2026: the first close beyond a band was above (19 August, 69,338.40); ten days later, 12.8% higher. February 2025: the first close was below (24 February, 91,514.37); ten days later, 1.7% lower, after a 9.6% jump day and an 8.6% drop the day after. We picked both afterwards. Of 47 squeezes, 45 had a close beyond a band within 20 days: 26 times above first, 19 below.',
    },
    {
      title: 'Up or down?',
      quiz: {
        question: 'The bands are at their narrowest in 125 days. Which way out is more likely?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        options: [
          'Up, because a quiet market is saving its strength',
          'Down, because calm comes before a fall',
          'Either: in our count it was close to a coin toss',
        ],
        correct: 2,
        explain:
          'Of the 45 squeezes (of 47) with a close beyond a band within 20 days, 26 went above first and 19 below: close to a coin toss on a small sample. Ten days after the squeeze day the price was higher in 23 of 47 (48.9%), about the same as on any day (48.5%). Nothing in the bands points up or down; they only measure how wide the swings were.',
      },
    },
    {
      title: 'The bands open with the move',
      chart: BTC_OPEN_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'Bandwidth was 4.66% on 18 August and 8.68% on 19 August, the day of the jump, then 33.88% on 24 August. The bands are built from closes, so they do not open before the move, only with it: like every line, they run late (Lesson 50). A band moves with price; a floor or ceiling (Lesson 37) stays put.',
    },
    {
      title: 'A close, not a poke',
      art: 'countBarsPoke',
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'The bands are made from closes, so count a close beyond one, not a wick poking out (Lesson 32). After a squeeze, ten days on from the first close beyond a band, the close was further the same way in 30 of 45 (66.7%). Any first close beyond a band: 127 of 253 (50.2%). A small lean, not a rule: 16 of 45 (36%) had closed back inside. Coins often squeezed together, so these events overlap.',
    },
    {
      title: 'Real move or false alarm?',
      quiz: {
        context:
          'It is 29 May 2023. The bands hit a 125-day narrowest on 27 May (5.25%). On 28 May Bitcoin closed at 28,064.09, over the top line (27,815.44). Today it closed at 27,737.11, back inside (top line 27,838.18). Your plan, written before: “Count a break only if the next close is also beyond the band.”',
        question: 'What does your plan say about 28 May?',
        presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
        options: [
          'It was not a break: the next close came back inside',
          'It was a break: it closed beyond the top line once',
          'A fall is now certain, because the move failed',
        ],
        correct: 0,
        chart: BTC_FALSE_ALARM_2023,
        explain:
          'The plan said a break needs two closes beyond the band in a row. 28 May closed beyond it; 29 May did not, so by your own rule it was not a break. It echoes Lesson 39’s false breakout, only against a band, not a floor or ceiling. The price did drop 6.1% by 7 June, which closed at 26,343.37 (hindsight: we picked this one because it failed, Lesson 15). In 30 of our 45 squeezes the move did carry on, so a rule like this can miss part of a real one. The plan is for the day you cannot know which.',
      },
    },
    {
      title: 'Put the reading in order',
      quiz: {
        format: 'order',
        question:
          'The bandwidth has just hit a 125-day low. Put what comes next in order, from first to last.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        steps: [
          'Mark the nearest floor and ceiling (Lesson 37)',
          'Write your plan, with the stop at the floor or ceiling you marked: what counts as a break, your size (Lessons 28 and 17)',
          'Wait for a close beyond a band, not a poke (Lessons 32 and 39)',
          'Act only if the close fits your plan',
        ],
        options: [],
        correct: 0,
        explain:
          'Floors and ceilings first, because they are where a stop could go. The plan comes next, while nothing is moving: what counts as a break (a close, Lesson 32), your stop, and the size that stop gives (Lesson 17). Then you wait for the close, and only act if it fits the plan. A squeeze has no direction in it, so the plan has to carry it.',
      },
    },
    {
      title: 'Pick three: what a squeeze can tell you',
      quiz: {
        format: 'pick',
        question: 'What can a band squeeze tell you? Pick three.',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        tiles: [
          { label: 'Swings have been small for a long time', icon: 'calm', right: true },
          {
            label: 'A calm like this usually gave way to wider swings',
            icon: 'repeat',
            right: true,
          },
          { label: 'Which way it goes next is not known', icon: 'eye', right: true },
          { label: 'The way out is up', icon: 'lightning', right: false },
          { label: 'It is time to buy before it moves', icon: 'coins', right: false },
          { label: 'The quiet will last', icon: 'moon', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'A squeeze shows how small the swings were, and in our count a calm like it usually gave way to wider swings, though any very calm stretch did the same. The direction is not in it. “Up” and “buy before it moves” treat a guess as a signal, and “the quiet will last” is the opposite of what we counted.',
      },
    },
  ],
  // Your call, after the last card: a friend says the bands are squeezed, so go all in
  moment: {
    context:
      'A friend says: “Bitcoin’s bands are at their narrowest in four months, so a big move is coming. Go all in on a long today.” Zoe has a plan with a stop.',
    question: 'What does Zoe do?',
    presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
    options: [
      'Not on a squeeze alone: it has no direction. She writes a plan with a stop and sizes from it (Lessons 28 and 17)',
      'Go big on a long, because a squeeze means a rise is coming and the quiet is over',
      'Short it at once, because calm always ends in a fall',
    ],
    correct: 0,
    explain:
      'In our count the swings usually got wider (35 of 47), but not always, and within 20 days the first close beyond a band was above 26 times and below 19: no direction. “All in” has no stop, and the stop sets the size (Lesson 17). A squeeze is a reason to watch and to write your plan, not to guess.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you watch. If its bands squeezed tomorrow, what would you write in your plan before you did anything?',
  canDo: [
    { text: 'say what a band squeeze is, and what it does not tell you' },
    { text: 'say how often wider swings followed a calm, and that any calm did the same' },
    { text: 'say why the bands open with the move, not before' },
    { text: 'tell a close beyond a band from a poke' },
    { text: 'put the steps after a squeeze in order' },
  ],
  recap: {
    title: 'After the calm',
    points: [
      {
        text: 'A band squeeze is the narrowest bands in 125 days: the swings have been small for a while.',
      },
      {
        text: 'A calm like it usually gave way to wider swings, but any very calm stretch did the same, and the direction did not show.',
      },
      { text: 'The bands do not open before the move, only with it.' },
      {
        text: 'Bands are made from closes: count a close beyond one, not a poke, and write your plan first.',
      },
    ],
    highlight: {
      text: 'You can now say what a band squeeze does and does not tell you, and why you write your plan before the close. Next up: Lesson 60, “How far a day usually travels”.',
    },
  },
  access: FREE,
};

// ─── Lesson 60 — How far a day usually travels (chapter 17, 2026-12-22) ───────────────────────────────────────
// Fact-checked text note 225 (outline notes 214). Owns `true-range` and `atr`. Real figures: Bybit spot daily candles
// (UTC; v5 kline, closed days to 20 Dec 2026, BTCUSDT, SOLUSDT, LINKUSDT), the ATR worked out by `calcAtr` (Wilder 14:
// the mean of the first 14 true ranges, then (yesterday's ATR × 13 + today's true range) ÷ 14, warmed up over 400
// candles: 2 Dec 2026 is 2,765.5927 either way), every figure recomputed at the build (scratchpad l60: calc.py, fifth.py).
// True range differs from high − low on 0 of 5,798 days (BTC 1,995, SOL 1,887, LINK 1,916) and no candle opens off the
// last close. A flat 3% stop below the close, reached within 5 days: BTC 1,033 of 1,930 (53.5%), SOL 1,360 of 1,822
// (74.6%), LINK 1,379 of 1,851 (74.5003%). A stop k × ATR below, 5 days (5,603 days, from each coin's 61st candle): 1 ×
// 2,486 (44.4%; 44.0, 43.6, 45.5), 2 × 878 (15.7%; 16.3, 15.2, 15.5), 3 × 334 (6.0%; 6.5, 5.7, 5.7); a target the same
// distance above: 2,434 (43.4%), 928 (16.6%), 386 (6.9%). BTC 2 Dec 2026: close 58,934.20, ATR 2,765.59 (4.69%); 3 Dec
// true range 8,800.40, ATR 3,196.65 (15.6% up), low 50,848.00; 4 Dec true range 11,798.70, ATR 3,811.08, low 41,858.00;
// 6 Dec ATR 3,939.60 (42% over 2 Dec). Stops from the 2 Dec close: 1 × 56,168.61, 2 × 53,403.01, 3 × 50,637.42. ATR share
// of the close, 15 Aug and 2 Dec: BTC 2.00 and 4.69, SOL 2.81 and 5.81, LINK 3.49 and 6.21. Fifths by ATR share, then the
// next 10 days' mean daily range: BTC 2.50 to 2.87 (bottom), 5.89 to 5.04 (top), all days 3.94 (from the 61st candle, as every other count); SOL 8.69 and 5.37;
// LINK 8.71 and 5.42. Every real scene was picked afterwards (hindsight, Lesson 15). No cause is named for any move.
// ATR is NOT in the Indicators menu: no practice is possible (the scenes draw it from the same candles).

/** Bitcoin 1 November to 3 December 2026: the ATR pane under the candles, a tall candle on 3 December lifts the line */
const BTC_ATR_BUILD_2026: ChartScene = {
  symbol: 'BTCUSDT',
  category: 'spot',
  end: '2026-12-03',
  bars: 33,
  panes: [{ kind: 'atr' }],
  markers: [
    { date: '2026-12-02', text: 'ATR 2,766', position: 'below' },
    { date: '2026-12-03', text: 'ATR 3,197', position: 'above' },
  ],
  label:
    'Bitcoin spot daily candles from 1 November to 3 December 2026 with an ATR pane under them: on 3 December a tall candle lifts the ATR from 2,766 to 3,197.',
  fallback: 'atrBars',
};

/** The same chart played to 6 December, frozen at 2 December: the ATR reads 2,766 on a close of 58,934, 4.7% of the price */
const BTC_ATR_SHARE_2026: ChartScene = {
  ...BTC_ATR_BUILD_2026,
  end: '2026-12-06',
  bars: 36,
  freezeAt: '2026-12-02',
  markers: [{ date: '2026-12-02', text: 'ATR 2,766 = 4.7%', position: 'above' }],
  label:
    'The same chart frozen at 2 December: the ATR reads 2,766 on a close of 58,934, 4.7% of the price.',
};

/** Bitcoin to 6 December 2026 with a line at 53,403, two ATRs under the 2 December close: 3 and 4 December both reached under it */
const BTC_ATR_STOP_2026: ChartScene = {
  ...BTC_ATR_BUILD_2026,
  end: '2026-12-06',
  bars: 36,
  planLine: { price: 53403, label: '2 × ATR stop' },
  markers: [
    { date: '2026-12-02', text: 'Close 58,934', position: 'above' },
    { date: '2026-12-03', text: '', position: 'below' },
    { date: '2026-12-04', text: 'Low 41,858', position: 'below' },
  ],
  label:
    'Bitcoin from 1 November to 6 December 2026: a line at about 53,403 marks a stop two ATRs under the 2 December close; 3 December’s low of 50,848 is under it and 4 December’s low of 41,858 is far under it.',
};

/** The same chart to 6 December: after the fall the ATR keeps climbing, 3,940 on 6 December */
const BTC_ATR_AFTER_2026: ChartScene = {
  ...BTC_ATR_BUILD_2026,
  end: '2026-12-06',
  bars: 36,
  markers: [{ date: '2026-12-06', text: 'ATR 3,940', position: 'above' }],
  label:
    'After the fall, the ATR pane keeps climbing to 3,940 on 6 December, 42% above its 2 December level.',
};

const lessonAtr: Lesson = {
  id: 'lesson-atr',
  number: 60,
  title: 'How far a day usually travels',
  stage: 'How wide are the swings?',
  minutes: 12,
  stepBase: 60, // the SDK's LESSON_FIRST_STEPS − 1 (see the note above Lesson 1)
  cards: [
    {
      title: 'One stop, three coins',
      art: 'fixedStops',
      presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
      text: 'Zoe puts a stop 3% under the close on three coins, one after another, on every day in our history. Then she asks one thing: did a low reach that stop within five days? On Bitcoin it did on 54% of days. On Solana and LINK, about 75%. The same 3%, yet the coins treat it very differently. Is 3% really the same distance on each one?',
    },
    {
      title: 'What you will learn',
      art: 'peekAtr',
      presenter: { who: 'tick', mood: 'smile', pose: 'point' },
      preview: [
        'How one day’s true range is found',
        'How ATR smooths 14 days, in coins and in percent',
        'How stops set in ATRs behaved in our count',
        'Why the size of swings carries on, but not the direction',
      ],
    },
    {
      title: 'Three distances, one day',
      art: 'trueRange',
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'The plain range (Lesson 19) is high minus low. [[True range|true-range]] takes the biggest of three distances: today’s high minus low, today’s high minus yesterday’s close, yesterday’s close minus today’s low. A distance below zero cannot win. On a market that shuts at night the open can jump past yesterday’s close, and this counts the jump. On Bybit’s daily candles each one opens at the last close (Lesson 30), so we found 0 differences in 5,798 days.',
    },
    {
      title: 'Which distance is biggest?',
      quiz: {
        question:
          'A made-up SunCoin trades on a market that shuts overnight. Yesterday it closed at 40.00. Today it opened at 45.00, with a high of 47.00 and a low of 43.00. What is today’s true range?',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        options: [
          '4.00, high minus low',
          '7.00, today’s high minus yesterday’s close',
          '3.00, yesterday’s close against today’s low',
        ],
        correct: 1,
        explain:
          'The three distances are 4.00 (47.00 − 43.00), 7.00 (47.00 − 40.00) and −3.00 (40.00 − 43.00, below zero, so it cannot win). The biggest is 7.00: the jump up at the open is part of the day’s travel, and the plain range of 4.00 would miss it.',
      },
    },
    {
      title: 'Fourteen days, smoothed',
      art: 'atrSmooth',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: '[[ATR|atr]], the average true range, is Lesson 24’s average range of true range, smoothed. It starts as the plain average of 14 true ranges. After that a new day moves it a little: yesterday’s ATR × 13, plus today’s true range, divided by 14. 13 parts old, 1 new.',
      analogy: {
        who: 'tick',
        text: 'Think of it as a river’s usual width. A stop a little wider than its usual width survives an ordinary day. Where it stops matching: floods come on any day.',
      },
    },
    {
      title: 'Math: one day moves the line',
      chart: BTC_ATR_BUILD_2026,
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Real Bitcoin, picked afterwards (Lesson 15). The ATR on 2 December 2026 was 2,765.59. On 3 December the high was 59,648.40 and the low 50,848.00, a true range of 8,800.40.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Old ATR times 13', sum: '2,765.59 × 13 = 35,952.67' },
          { label: 'Add today’s range', sum: '35,952.67 + 8,800.40 = 44,753.07' },
          { label: 'Divide by 14', sum: '44,753.07 ÷ 14 = 3,196.65' },
        ],
        answer:
          'One wild day lifted the ATR from 2,765.59 to **3,196.65**, about 16%. The next day, 4 December, lifts it again to 3,811.08.',
      },
    },
    {
      title: 'In coins and in percent',
      chart: BTC_ATR_SHARE_2026,
      presenter: { who: 'tock', mood: 'calm', pose: 'point' },
      text: 'ATR comes out in price units: 2,765.59 for Bitcoin on 2 December, which is 4.69% of that day’s close (58,934.20). Price units suit a stop. Percent suits comparing coins. On 15 August it was only 2.00% of the close. Solana and LINK also read higher on 2 December than on 15 August. ATR is not in the app: these are worked sums. On the app’s chart, hover a candle to read its high and low.',
    },
    {
      title: 'What does a high ATR say?',
      quiz: {
        question: 'A coin’s 14-day ATR is high. What does that say?',
        presenter: { who: 'tock', mood: 'thinking', pose: 'stand' },
        options: [
          'The price is about to rise',
          'The coin is overpriced',
          'The days have been travelling far lately, and it says nothing about direction',
          'The price is about to fall',
        ],
        correct: 2,
        explain:
          'ATR adds up distances, never directions. A coin that rose for 14 days and one that fell for 14 days can have the same ATR. “Overpriced” is a view about value, which a distance cannot measure.',
      },
    },
    {
      title: 'A stop in ATRs',
      art: 'atrStops',
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'On three coins we put a stop under every close: did a low reach it within five days? A stop 1 × ATR below: reached on 44.4% of days. 2 ×: 15.7%. 3 ×: 6.0%. The three coins ended within two points of each other, where a flat 3% split 54% from 75%. A multiple of ATR is the same usual travel on every coin. A wider stop is hit less often, and costs a smaller size (Lesson 24).',
    },
    {
      title: 'Math: stop, distance, size',
      art: 'atrStopSum',
      presenter: { who: 'tock', mood: 'thinking', pose: 'point' },
      text: 'Made-up SunCoin at 100.00. Its ATR is 4.36 (from an old ATR of 4.00 and a true range of 9.00 today: (4.00 × 13 + 9.00) ÷ 14). You accept losing 20.00 and put the stop 2 × ATR below the entry.',
      math: {
        who: 'tock',
        steps: [
          { label: 'Stop distance', sum: '2 × 4.36 = 8.72' },
          { label: 'Stop price', sum: '100.00 − 8.72 = 91.28' },
          { label: 'Coins to buy', sum: '20.00 ÷ 8.72 ≈ 2.29' },
          { label: 'Cost of the buy', sum: '2.29 × 100.00 = 229.00' },
          { label: 'Check the loss', sum: '2.29 × 8.72 ≈ 20' },
        ],
        answer:
          'Buy about **2.29 coins**, for about 229.00. If the stop is hit the loss is about 20 plus fees, and a late fill can make it larger (Lesson 21).',
      },
    },
    {
      title: 'Which stop costs what?',
      quiz: {
        question:
          'Same SunCoin, ATR 4.36, same 20.00 you accept losing. You compare a stop 1 × ATR away with one 3 × ATR away. Which is true?',
        presenter: { who: 'tick', mood: 'curious', pose: 'stand' },
        options: [
          'The 3 × stop is hit less often and buys a third as many coins',
          'The 3 × stop is safer, so the same size is fine',
          'The 1 × stop loses more than 20.00 when it is hit',
          'The multiple does not change the size',
        ],
        correct: 0,
        explain:
          'The 1 × stop is 4.36 away: 20.00 ÷ 4.36 ≈ 4.59 coins. The 3 × stop is 13.08 away: 20.00 ÷ 13.08 ≈ 1.53 coins, a third as many. In our count the 3 × stop was reached on 6.0% of days against 44.4%. Keep the old size on the wider stop and a hit would cost three times 20.00 (Lesson 17: the stop sets the size).',
      },
    },
    {
      title: 'A day that beat the stop',
      chart: BTC_ATR_STOP_2026,
      presenter: { who: 'tock', mood: 'frank', pose: 'point' },
      text: 'Picked afterwards (Lesson 15). Bitcoin closed at 58,934.20 on 2 December 2026, ATR 2,765.59. A stop 2 × ATR below sits at about 53,403. On 3 December the low was 50,848.00: reached. A stop 3 × ATR below, about 50,637, survived that day, but not 4 December (low 41,858.00). No distance is safe on every day. Size keeps the loss small, and a fill can land below the stop (Lesson 21). No cause is given for the fall.',
    },
    {
      title: 'A target the same distance up',
      art: 'countBarsTarget',
      presenter: { who: 'tick', mood: 'calm', pose: 'point' },
      text: 'Does a distance alone give an edge? From each close we set a target 2 × ATR above and a stop 2 × ATR below, and watched five days. The target was touched on 16.6% of days, the stop on 15.7%. At 1 ×: 43.4% against 44.4%. Up and down were about equally likely in our count. A distance is a measure, not an edge: reward against risk (Lesson 22) still decides whether a plan is worth taking.',
    },
    {
      title: 'Put the steps in order',
      quiz: {
        format: 'order',
        question: 'Put the steps of an ATR stop in order.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        steps: [
          'Write the trade’s idea down as a plan (Lesson 28)',
          'Read the ATR',
          'Pick a multiple and find the stop price',
          'Compare the target’s distance with the stop’s (Lesson 22); if it is too small, stop here',
          'For a trade you keep, divide the loss you accept by the stop distance (Lesson 17)',
        ],
        options: [],
        correct: 0,
        explain:
          'The plan comes first, because the stop serves it. The ATR gives the usual swing, and the multiple turns it into a stop price. Next you check the trade is worth taking: the target against the stop (Lesson 22); a trade that fails the check ends here. The size comes last, from the loss you accept and the stop distance (Lesson 17), and only for a trade you keep.',
      },
    },
    {
      title: 'The size of swings carries on',
      chart: BTC_ATR_AFTER_2026,
      presenter: { who: 'tick', mood: 'frank', pose: 'point' },
      text: 'We sorted days by ATR as a share of the close and looked 10 days on. Bitcoin’s top fifth (the highest 20%): ATR 5.89%, then a daily range of 5.04%. Its bottom fifth: 2.50%, then 2.87%. All days: a range of 3.94%. Solana: 8.69% after its top fifth, 5.37% after its bottom. LINK: 8.71% and 5.42%. Width tends to last, then drifts back toward usual (Lesson 59). Direction is not in it, so re-measure (Lesson 24).',
    },
    {
      title: 'Pick three: what ATR can do',
      quiz: {
        format: 'pick',
        question: 'What can ATR do for you? Pick three.',
        presenter: { who: 'tock', mood: 'curious', pose: 'stand' },
        tiles: [
          { label: 'Show how far a day usually travels', icon: 'eye', right: true },
          { label: 'Help set a stop past the usual noise', icon: 'pin', right: true },
          { label: 'Compare coins by share of price', icon: 'pie', right: true },
          { label: 'Say which way price will go', icon: 'lightning', right: false },
          { label: 'Make sure a stop is never hit', icon: 'safe', right: false },
          { label: 'Decide when to buy', icon: 'calendar', right: false },
        ],
        options: [],
        correct: 0,
        explain:
          'ATR measures how far a day usually travels, so it can place a stop past the usual noise and compare coins by share of price. It says nothing about direction. No stop distance is safe on every day (3 and 4 December), and when to buy is a plan question (Lesson 28), not a distance.',
      },
    },
  ],
  // Your call, after the last card: the ATR climbed after a wild week
  moment: {
    context:
      'Zoe plans to buy SunCoin at 100.00 with a stop 2 × ATR below, and to lose at most 20.00 (Lesson 17). A week ago the ATR was 4.00: stop at 92.00, size 20.00 ÷ 8.00 = 2.5 coins. After a wild week the ATR reads 6.00, so 2 × ATR is 12.00. She wants to keep 2.5 coins and just move the stop to 88.00.',
    question: 'What does Zoe do?',
    presenter: { who: 'tick', mood: 'thinking', pose: 'stand' },
    options: [
      'Keep the old stop at 92.00 and the old size',
      'Move the stop to 88.00 and cut the size to about 1.67 coins, or wait for swings to calm down',
      'Keep 2.5 coins and move the stop to 88.00, because the plan is the same',
    ],
    correct: 1,
    explain:
      'A wider stop on the same size risks more: 2.5 coins × 12.00 = 30.00, not 20.00. The old stop at 92.00 now sits inside the new usual swing (Lesson 24). So the stop widens and the size shrinks: 20.00 ÷ 12.00 ≈ 1.67 coins. Waiting is also a plan. Neither choice promises the trade works: they only keep the loss you accepted.',
  },
  checks: [],
  notePrompt:
    'Think of a coin you follow. Is a stop of 3% the same distance on it as on a calmer coin? What would you use to compare them?',
  canDo: [
    { text: 'find the true range of a day from its three distances' },
    { text: 'say what ATR is, in price units and as a share of the price' },
    { text: 'turn an ATR and a loss you accept into a stop price and a size' },
    { text: 'say why a stop two ATRs away can still be reached' },
    { text: 'say why ATR never tells you which way price will go' },
  ],
  recap: {
    title: 'How far a day usually travels',
    points: [
      {
        text: 'True range is the biggest of three distances, and on Bybit’s daily candles it equals the plain range.',
      },
      {
        text: 'ATR is the 14-day smoothed average of true range, in price units or as a share of the price.',
      },
      {
        text: 'A stop set in ATRs was hit about as often on three coins, where a flat 3% was not, and a wider stop means a smaller size.',
      },
      { text: 'ATR says how far, never which way.' },
    ],
    highlight: {
      text: 'You can now read an ATR as the usual size of a day, turn it into a stop and a size, and say why it never tells you the direction. Next up: the checkpoint, “Checkpoint: how wide are the swings?”.',
    },
  },
  access: FREE,
};

export const LESSONS: readonly Lesson[] = [
  lesson01,
  lessonOwnership,
  lesson02,
  lesson04,
  lessonCoins,
  lessonStablecoins,
  lessonWallets,
  lessonFees,
  lessonDapps,
  lessonFirstBuy,
  lessonPairs,
  lessonOrderBook,
  lessonOrders,
  lessonSlippage,
  lessonHypeTrap,
  lessonTooManyCoins,
  lessonPositionSize,
  lessonBiggerPicture,
  lessonQuietHours,
  lessonChainReaction,
  lessonStopOrders,
  lessonOrderPlan,
  lessonTotalExposure,
  lessonVolatilitySizing,
  lessonSpreadRisk,
  lessonTradingSpeeds,
  lessonStyleFit,
  lessonTradePlan,
  lessonChartIdeas,
  lessonReadCandle,
  lessonSwingsTrends,
  lessonReadChart,
  lessonDojiPause,
  lessonHammerStar,
  lessonEngulfing,
  lessonVolumeCheck,
  lessonFloorsCeilings,
  lessonLevelBands,
  lessonBreakouts,
  lessonLevelPlan,
  lessonDipBounce,
  lessonMarketCycle,
  lessonLean,
  lessonThreeCharts,
  lessonTurnShapes,
  lessonPauseShapes,
  lessonTriangles,
  lessonPatternFails,
  lessonIndicators,
  lessonEarlyLate,
  lessonPriceVolume,
  lessonFibRetracement,
  lessonFibLineup,
  lessonFibTargets,
  lessonMomentumRsi,
  lessonMacd,
  lessonSpeedTogether,
  lessonBollingerBands,
  lessonSqueeze,
  lessonAtr,
];

export function getLesson(id: LessonId): Lesson {
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) throw new Error(`Unknown lesson ${id}`);
  return lesson;
}

/**
 * A fixed shuffle for Drag and drop and Match boxes: the same order on every visit (seeded by the
 * question's words), and never the right order itself, so nothing is answered before a move.
 */
export function shuffledOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Still in the right order (it happens for small n): turn it by one
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift()!);
  return order;
}

/**
 * Who stands beside a question: the guide who asks it, from the question through the answer. The
 * right answer gets their grin; "Not quite" gets them calm, never sad or worried (red is never the
 * villain).
 */
export function questionGuide(q: LessonQuestion, answer: number | undefined): Presenter {
  const asker = q.presenter ?? { who: 'tock', mood: 'thinking' };
  if (answer === undefined) return asker;
  // Owner 2026-11-08: the guide who asks stays through the answer: a grin when right, calm when not
  return { who: asker.who, mood: answer === q.correct ? 'grin' : 'calm' };
}

// ─── Screens ─────────────────────────────────────────────────────────────────

export type LessonScreen =
  | { kind: 'card'; index: number }
  | { kind: 'moment' }
  | { kind: 'try' }
  | { kind: 'check'; index: number }
  | { kind: 'summary' }
  | { kind: 'close' };

/**
 * The tour a screen hands over: the Try screen's tour, or a card's practice trade (owner
 * 2026-11-16). The one place that says which tours are a lesson's own
 */
export function screenTour(lesson: Lesson, screen: LessonScreen | undefined): TourId | undefined {
  if (screen?.kind === 'try') return lesson.tour;
  if (screen?.kind === 'card') return lesson.cards[screen.index].practice?.tour;
  return undefined;
}

/** The question a screen asks: the moment, a check, or a quiz card (null for any other screen) */
export function screenQuestion(
  lesson: Lesson,
  screen: LessonScreen | undefined
): LessonQuestion | null {
  if (screen?.kind === 'moment') return lesson.moment;
  if (screen?.kind === 'check') return lesson.checks[screen.index] ?? null;
  if (screen?.kind === 'card') return lesson.cards[screen.index].quiz ?? null;
  return null;
}

/** A tour one of the lesson's screens hands over */
export function lessonOwnsTour(lesson: Lesson, tour: TourId): boolean {
  return lessonScreens(lesson).some((screen) => screenTour(lesson, screen) === tour);
}

/**
 * The lesson as a run of screens, in order — what the sheet walks through and what the funnel
 * numbers (`lesson-02.<n>`, 1-based): cards, the moment, "try it", each question, the summary, the end.
 */
export function lessonScreens(lesson: Lesson): LessonScreen[] {
  const cards = lesson.cards.map((_, index) => ({ kind: 'card' as const, index }));
  const split = Math.min(lesson.momentAfter ?? cards.length - 1, cards.length - 1) + 1;
  return [
    ...cards.slice(0, split),
    { kind: 'moment' as const },
    ...cards.slice(split),
    // A lesson with no practice (Lesson 4, owner 2026-11-18) has no Try it screen
    ...(lesson.tour || lesson.tryWidget ? [{ kind: 'try' as const }] : []),
    ...lesson.checks.map((_, index) => ({ kind: 'check' as const, index })),
    // Owner 2026-11-08: the summary, then the end with the journal line, the rating and the way on
    { kind: 'summary' as const },
    { kind: 'close' as const },
  ];
}

/** The funnel's step id for a screen (0-based): `lesson-ownership.3`, or `lesson-01.23` past a `stepBase` */
export function lessonStepId(lesson: Lesson, screen: number): string {
  return `${lesson.id}.${lessonStepNumber(lesson, screen)}`;
}

/** A screen's funnel step number: the server's progress `step`, which tells the versions apart */
export function lessonStepNumber(lesson: Lesson, screen: number): number {
  return (lesson.stepBase ?? 0) + screen + 1;
}

/** A finish's step: the lesson's last screen, the one rule every finish sends */
export function lessonFinishStep(lesson: Lesson): number {
  return lessonStepNumber(lesson, lessonScreens(lesson).length - 1);
}

/** The screen (0-based) a step number stands for today, or null for an earlier version's step */
export function lessonScreenOfStep(lesson: Lesson, step: number): number | null {
  const screen = step - (lesson.stepBase ?? 0) - 1;
  return screen >= 0 && screen < lessonScreens(lesson).length ? screen : null;
}

/**
 * The terms a card marks, in its text, its guides' lines and its analogy (all open the peek since
 * 2026-11-17):
 * the two-terms rule, and where a concept is taught (`learn/graph.ts`)
 */
export function cardTermIds(card: LessonCard): string[] {
  return [
    card.text ?? '',
    ...(card.lines ?? []).map((l) => l.text),
    card.analogy?.text ?? '',
  ].flatMap(termIds);
}

/** Every word in a card, for the 80-word rule (a term counts as the words of its label) */
export function cardWords(card: LessonCard): number {
  const text = [
    plainText(card.text ?? ''),
    ...(card.lines ?? []).map((l) => plainText(l.text)),
    // An analogy is prose, so it counts; a math breakdown's numbered sums don't (a worked figure)
    plainText(card.analogy?.text ?? ''),
    ...(card.meet ? [card.meet.tick, card.meet.tock, card.meet.lead, ...card.meet.list] : []),
    ...(card.points ?? []).flatMap((p) => [p.label, p.text]),
    ...(card.preview ?? []),
    ...(card.beats ?? []).map((b) => b.text),
  ].join(' ');
  return text.split(/\s+/).filter((w) => /\w/.test(w)).length;
}
