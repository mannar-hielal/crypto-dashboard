import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Guide, GuideFigure } from '@/guide/art/Guide';
import { WORLD_DOTS, WORLD_DOTS_HEIGHT, WORLD_DOTS_WIDTH } from '@/guide/art/worldDots';
import { GuideAvatar, LessonArt } from '@/guide/LessonArt';
import { ART_LABELS, MOODS, type LessonArtId } from '@/guide/lessons';

const ARTS: LessonArtId[] = [
  'ledger',
  'bitcoin',
  'etf',
  'flashCrash',
  'staircase',
  'deepThin',
  'candleAnatomy',
  'swings',
  'checkCoin',
  'liquidityParts',
  'practiceFill',
  'partFill',
  'makerTaker',
  'shortQueue',
  'limitCap',
  'tightLoose',
  'twoQuestions',
  'practiceSwap',
  'twoStudies',
  'spreadCoins',
  'twoFees',
  'threePaths',
  'buySell',
  'closeToKeep',
  'shortGame',
  'alwaysOpen',
  'hashChain',
  'sealBroken',
  'friends',
  'lena',
  'zoe',
  'twoRoads',
  'coinRoad',
  'tollBooth',
  'tickerBadges',
  'shopRoad',
  'arcadeCredits',
  'shareCertificate',
  'ballotBox',
  'calmStormy',
  'stopCoin',
  'wobbleSteady',
  'steadyPeg',
  'cloakroom',
  'vaultDollar',
  'vaultCrypto',
  'vaultRule',
  'vaultCheck',
  'usdtPair',
  'parkProfit',
  'pegDip',
  'tooSweet',
  'mailboxWall',
  'keyRing',
  'slotAndKey',
  'walletJobs',
  'samGlass',
  'phoneSea',
  'bankHolds',
  'lockedCounter',
  'ownKeys',
  'noReset',
  'phraseCard',
  'phraseNever',
  'hotPhone',
  'coldDevice',
  'purseSafe',
  'sendFee',
  'busBlock',
  'waitingLine',
  'feeBids',
  'feeSpike',
  'chainsCompare',
  'simpleComplex',
  'feeCheck',
  'cexMiddle',
  'handOver',
  'vending',
  'dappParts',
  'webTwoThree',
  'swapSteps',
  'twoJars',
  'jarPrice',
  'jarFillers',
  'swapCosts',
  'otherChains',
  'siteCheck',
  'approveAsk',
  'peekOwnership',
  'peekSwings',
  'peekStyle',
  'peekCoins',
  'peekStable',
  'peekWallets',
  'peekFees',
  'peekDapps',
  'buyRoute',
  'idCheck',
  'payIn',
  'lastScreen',
  'cashOut',
  'hurryTrap',
  'peekFirstBuy',
  'pairParts',
  'pairArrows',
  'quoteCoins',
  'steadyPair',
  'twoHops',
  'quoteTabs',
  'peekPairs',
  'bookSides',
  'bidAsk',
  'spreadGap',
  'matchMeet',
  'lastDeal',
  'bookWalk',
  'twoBooks',
  'peekBook',
  'marketNow',
  'limitLine',
  'waitingOrder',
  'roundTrip',
  'chartOrders',
  'peekOrders',
  'twoJarsAgain',
  'quoteVsGot',
  'twoCauses',
  'bookLink',
  'quoteThenSwap',
  'toleranceBar',
  'jarsMoved',
  'peekSlippage',
  'hypeSurge',
  'crowdLast',
  'pumpPlot',
  'fallClimb',
  'checkTile1',
  'checkTile2',
  'checkTile3',
  'checkTile5',
  'checkTile6',
  'chartStudy',
  'planFour',
  'rewardRiskZone',
  'rewardRiskLineUp',
  'stopUnderClimb',
  'macdSignal',
  'holdersBar',
  'peekHype',
  'watchlist',
  'feesStack',
  'eggsBasket',
  'planCardThree',
  'peekFocus',
  'sameDrop',
  'badRun',
  'exitLine',
  'peekSize',
  'twoCharts',
  'fakeHeadline',
  'peekPicture',
  'hoursBars',
  'weekBars',
  'quietCandle',
  'rangeBox',
  'twoRanges',
  'peekQuiet',
  'marginBar',
  'forcedSell',
  'cascadeLoop',
  'twoLeverageSizes',
  'peekChain',
  'stopNight',
  'stopTrigger',
  'stopToMarket',
  'stopLossLine',
  'stopWhere',
  'limitVsStop',
  'stopGap',
  'gapCandle',
  'stopLimitFork',
  'peekStops',
  'planThree',
  'takeProfitLine',
  'sizeFromRisk',
  'rewardRisk',
  'exitPair',
  'staleOrder',
  'peekOrderPlan',
  'threeTrades',
  'liqBeyondStop',
  'peekExposure',
  'rangeBand',
  'stopNoise',
  'twoCoinSizes',
  'quietThenWild',
  'peekWildCoins',
  'sameWeek',
  'togetherApart',
  'mixBars',
  'driftPie',
  'peekSpreadRisk',
  'fourWindows',
  'fares',
  'peekSpeeds',
  'weekGrids',
  'pot',
  'twoAccounts',
  'desk',
  'fourQuestions',
  'peekFit',
  'twoReceipts',
  'tradePlanCard',
  'checklist',
  'journalTab',
  'journalPattern',
  'peekTradePlan',
  'chartRecord',
  'peekChartIdeas',
  'footprints',
  'knownNews',
  'crowdSame',
  'chartCannot',
  'peekReadCandle',
  'twoCandles',
  'bodyWick',
  'candleShapes',
  'hoursToDay',
  'candleChain',
  'peekSwingPoints',
  'zigzag',
  'swingLate',
  'stairs',
  'peekReadChart',
  'trendRamp',
  'stopFromLow',
  'fiveSteps',
  'peekDoji',
  'tugOfWar',
  'dojiFamily',
  'forming',
  'peekHammer',
  'hammerShape',
  'starShape',
  'threeCandles',
  'placeMatters',
  'confirmStep',
  'hammerStop',
  'countBars',
  'peekEngulf',
  'bullEngulf',
  'bearEngulf',
  'engulfStop',
  'countBarsEngulf',
  'peekVolume',
  'volumeBars',
  'volumeUsual',
  'volumeColour',
  'volumeVsAverage',
  'countBarsVolume',
  'venueBars',
  'symbolBarStat',
  'peekFloors',
  'floorCeiling',
  'memoryOrders',
  'peekZones',
  'levelBand',
  'roundNumber',
  'flipZone',
  'countBarsRound',
  'countBarsHold',
  'peekBreakouts',
  'closeAbove',
  'breakBack',
  'breakRetest',
  'stopsBeyond',
  'countBarsBreak',
  'volumeBreaks',
  'peekLevelPlan',
  'levelTrade',
  'slopingFloor',
  'peekDips',
  'dipOrTurn',
  'countBarsBounce',
  'peekCycle',
  'cycleLoop',
  'seasons',
  'cycleLengths',
  'peekLean',
  'leanBend',
  'flipSteps',
  'downLine',
  'countBarsLean',
  'peekFullRead',
  'addedThree',
  'peekTurnShapes',
  'measuredMove',
  'measuredMoveUp',
  'headShoulders',
  'countBarsNecklines',
  'peekPauseShapes',
  'pauseShapes',
  'channelFlag',
  'countBarsPause',
  'countBarsWedges',
  'peekTriangles',
  'triangleTrio',
  'triangleLines',
  'countBarsTriangles',
  'peekPatternFails',
  'countBarsFailed',
  'countBarsShapeLean',
  'cloudFaces',
  'peekIndicators',
  'fromCandles',
  'windowSlide',
  'seasonLine',
  'indicatorKinds',
  'countBarsCross',
  'peekEarlyLate',
  'earlyLate',
  'windVanes',
  'weightBars',
  'lagBars',
  'peekPriceVolume',
  'climbVolume',
  'shopDoor',
  'obvSteps',
  'obvPanel',
  'vwapPull',
  'oneOpinion',
  'countBarsCrowd',
  'peekFibLevels',
  'ladderDip',
  'fibNumbers',
  'legSplit',
  'dipDepths',
  'peekLineUp',
  'lineUp',
  'lineBars',
  'peekFibTargets',
  'extProject',
  'targetBars',
  'scaleOut',
  'peekMomentumRsi',
  'pushGauge',
  'speedometer',
  'rsiGauge',
  'rsiMarks',
  'upDownBars',
  'countBarsRsi',
  'peekMacd',
  'macdParts',
  'twoRunners',
  'countBarsMacd',
  'peekSpeedPlan',
  'twoThermometers',
  'clashPanes',
  'countBarsAgree',
  'peekBands',
  'distanceBars',
  'bandLines',
  'bandsInside',
  'countBarsBands',
  'peekSqueeze',
  'countBarsSqueeze',
  'countBarsPoke',
  'squeezeExits',
  'peekAtr',
  'fixedStops',
  'trueRange',
  'atrSmooth',
  'atrStops',
  'atrStopSum',
  'countBarsTarget',
  'atrBars',
  'peekEntryStyles',
  'entryTrigger',
  'countBarsReturn',
  'peekEarlyProof',
  'earlyOrProof',
  'countBarsEarly',
  'splitEntry',
  'peekStyleOrder',
  'orderMap',
  'limitMiss',
  'cancelRule',
  'peekEntryTraps',
  'countBarsJumps',
  'clockFlips',
  'topDownMap',
  'countBarsMap',
  'peekStopRoom',
  'stopRoom',
  'countBarsRoom',
  'peekExitPlan',
  'exitFour',
  'exitPairPlain',
  'countBarsExits',
  'peekTrailStop',
  'ratchetStop',
  'countBarsTrail',
  'countBarsRuns',
  'countBarsEntry',
  'entryStop',
  'moveStop',
  'peekDivergence',
  'divergenceOne',
  'divergenceKinds',
  'countBarsDivergence',
  'peekDivergencePlaces',
  'placeNotOdds',
  'countBarsPlace',
  'peekConfluence',
  'clueSources',
  'clueCount',
  'countBarsStack',
  'peekReadSetup',
  'readOrder',
  'peekSupply',
  'priceTags',
  'threeCounts',
  'supplyRules',
  'newCoinsFlow',
  'supplyCurve',
  'burnRule',
  'oldNumbers',
  'capSizes',
  'halfOut',
  'peekUnlocks',
  'unlockCalendar',
  'vestingGrid',
  'splitBar',
  'arbSplit',
  'unlockSize',
  'unlockDay',
  'unlockAfter',
  'peekRealUse',
  'usersBanner',
  'usageBars',
  'sixBlocks',
  'addressVsPerson',
  'storyOrCount',
  'factSheet',
  'peekPublicLedger',
  'flowPost',
  'explorerPage',
  'flowBars',
  'exchangeShare',
  'countBarsFlow',
  'peekHolderCosts',
  'stickerBooks',
  'realizedCap',
  'mvrvLine',
  'nuplLine',
  'twoGroups',
  'stretchBars',
  'peekCoinProfit',
  'threeCoins',
  'soprTill',
  'soprLine',
  'ownRatio',
  'thinReading',
  'chainRead',
  'tvlBars',
  'peekBehindPrice',
  'priceAndThing',
  'chartVsFacts',
  'behindQuestions',
  'sourceLadder',
  'canCannot',
  'factNote',
  'peekWhyJournal',
  'twelveTrades',
  'memoryScale',
  'lineAtTheTime',
  'journalMap',
  'loopFour',
  'peekWhatToWrite',
  'entryCard',
  'appVsYou',
  'planCheck',
  'tagStrip',
  'halfJournal',
  'markedChart',
  'peekYourNumbers',
  'threeInFour',
  'twentyTrades',
  'winRateTrap',
  'rLadder',
  'expectancyBars',
  'peekPatternLuck',
  'luckBars',
  'trueRates',
  'lossRunBars',
  'peakAndLow',
  'tagTable',
  'peekRuleSheet',
  'ruleOrFeel',
  'ruleSheet',
  'tradeTally',
  'julyTrade',
  'peekBacktest',
  'twoTrades',
  'tradeLog',
  'levelGap',
  'btTally',
  'coinTally',
  'windowRange',
  'logCurve',
  'peekHoldUp',
  'bestOfMany',
  'stopSweep',
  'splitHistory',
  'yearBars',
  'fallBars',
  'ruinBars',
  'peekForward',
  'oneInEight',
  'batchBars',
  'peekAfterLoss',
  'lossTwoRooms',
  'lossScale',
  'doubleBars',
  'peekTooSure',
  'streakBars',
  'fomoDoor',
  'peekStories',
  'leaderboard',
  'sunkTag',
  'peekSteady',
  'redCandle',
  'ifThenCard',
  'peekPracticeLive',
  'twoRooms',
  'btcFallBars',
  'peekReadyCheck',
  'monthBars',
  'sampleDots',
  'winLossBlocks',
  'twoStretchBars',
  'halfFallBars',
  'peekMoneyRules',
  'twoSizes',
  'riskEnvelope',
  'flatCostBars',
  'reviewCalendar',
  'sizeSteps',
  'moneyOut',
  'peekPlatformCheck',
  'loginLocked',
  'placeChecklist',
  'lockCodes',
  'microTest',
  'testFeeBars',
  'wayIn',
  'recordsSheet',
  'neverGoLive',
  'peekPlanPage',
  'scatteredNotes',
  'planPage',
  'zoePage',
  'readInOut',
  'clueList',
  'peekBadDay',
  'fourHardDays',
  'peekFirstRun',
  'runStrip',
  'runSheet',
  'fourRuns',
  'lossRun',
];

/** The pictures drawn to tell most of their card (owner 2026-11-17): each says what it shows */
const TELLING: LessonArtId[] = [
  'liquidityParts',
  'practiceFill',
  'partFill',
  'makerTaker',
  'shortQueue',
  'limitCap',
  'tightLoose',
  'twoQuestions',
  'practiceSwap',
  'twoStudies',
  'twoFees',
  'staircase',
  'deepThin',
  'threePaths',
  'buySell',
  'closeToKeep',
  'shortGame',
  'alwaysOpen',
  'hashChain',
  'sealBroken',
  'friends',
  'lena',
  'zoe',
  'twoRoads',
  'coinRoad',
  'tollBooth',
  'tickerBadges',
  'shopRoad',
  'calmStormy',
  'wobbleSteady',
  'steadyPeg',
  'cloakroom',
  'vaultDollar',
  'vaultCrypto',
  'vaultRule',
  'vaultCheck',
  'usdtPair',
  'parkProfit',
  'pegDip',
  'keyRing',
  'slotAndKey',
  'walletJobs',
  'samGlass',
  'phoneSea',
  'lockedCounter',
  'phraseCard',
  'phraseNever',
  'hotPhone',
  'coldDevice',
  'purseSafe',
  'sendFee',
  'busBlock',
  'waitingLine',
  'feeBids',
  'feeSpike',
  'chainsCompare',
  'simpleComplex',
  'feeCheck',
  'cexMiddle',
  'handOver',
  'vending',
  'dappParts',
  'webTwoThree',
  'swapSteps',
  'twoJars',
  'jarPrice',
  'jarFillers',
  'swapCosts',
  'otherChains',
  'siteCheck',
  'approveAsk',
  'peekOwnership',
  'peekSwings',
  'peekStyle',
  'peekCoins',
  'peekStable',
  'peekWallets',
  'peekFees',
  'peekDapps',
  'buyRoute',
  'idCheck',
  'payIn',
  'lastScreen',
  'cashOut',
  'hurryTrap',
  'peekFirstBuy',
  'pairParts',
  'pairArrows',
  'quoteCoins',
  'steadyPair',
  'twoHops',
  'quoteTabs',
  'peekPairs',
  'bookSides',
  'bidAsk',
  'spreadGap',
  'matchMeet',
  'lastDeal',
  'bookWalk',
  'twoBooks',
  'peekBook',
  'marketNow',
  'limitLine',
  'waitingOrder',
  'roundTrip',
  'chartOrders',
  'peekOrders',
  'twoJarsAgain',
  'quoteVsGot',
  'twoCauses',
  'bookLink',
  'quoteThenSwap',
  'toleranceBar',
  'jarsMoved',
  'peekSlippage',
  'hypeSurge',
  'crowdLast',
  'pumpPlot',
  'fallClimb',
  'checkTile1',
  'checkTile2',
  'checkTile3',
  'checkTile5',
  'checkTile6',
  'chartStudy',
  'planFour',
  'rewardRiskZone',
  'rewardRiskLineUp',
  'stopUnderClimb',
  'macdSignal',
  'holdersBar',
  'peekHype',
  'watchlist',
  'feesStack',
  'eggsBasket',
  'planCardThree',
  'peekFocus',
  'sameDrop',
  'badRun',
  'exitLine',
  'peekSize',
  'twoCharts',
  'fakeHeadline',
  'peekPicture',
  'hoursBars',
  'weekBars',
  'quietCandle',
  'rangeBox',
  'twoRanges',
  'peekQuiet',
  'marginBar',
  'forcedSell',
  'cascadeLoop',
  'twoLeverageSizes',
  'peekChain',
  'stopNight',
  'stopTrigger',
  'stopToMarket',
  'stopLossLine',
  'stopWhere',
  'limitVsStop',
  'stopGap',
  'gapCandle',
  'stopLimitFork',
  'peekStops',
  'planThree',
  'takeProfitLine',
  'sizeFromRisk',
  'rewardRisk',
  'exitPair',
  'staleOrder',
  'peekOrderPlan',
  'threeTrades',
  'liqBeyondStop',
  'peekExposure',
  'rangeBand',
  'stopNoise',
  'twoCoinSizes',
  'quietThenWild',
  'peekWildCoins',
  'sameWeek',
  'togetherApart',
  'mixBars',
  'driftPie',
  'peekSpreadRisk',
  'fourWindows',
  'fares',
  'peekSpeeds',
  'weekGrids',
  'pot',
  'twoAccounts',
  'desk',
  'fourQuestions',
  'peekFit',
  'twoReceipts',
  'tradePlanCard',
  'checklist',
  'journalTab',
  'journalPattern',
  'peekTradePlan',
  'chartRecord',
  'peekChartIdeas',
  'footprints',
  'knownNews',
  'crowdSame',
  'chartCannot',
  'peekReadCandle',
  'twoCandles',
  'bodyWick',
  'candleShapes',
  'hoursToDay',
  'candleChain',
  'peekSwingPoints',
  'zigzag',
  'swingLate',
  'stairs',
  'peekReadChart',
  'trendRamp',
  'stopFromLow',
  'fiveSteps',
  'peekDoji',
  'tugOfWar',
  'dojiFamily',
  'forming',
  'peekHammer',
  'hammerShape',
  'starShape',
  'threeCandles',
  'placeMatters',
  'confirmStep',
  'hammerStop',
  'countBars',
  'peekEngulf',
  'bullEngulf',
  'bearEngulf',
  'engulfStop',
  'countBarsEngulf',
  'peekVolume',
  'volumeBars',
  'volumeUsual',
  'volumeColour',
  'volumeVsAverage',
  'countBarsVolume',
  'venueBars',
  'symbolBarStat',
  'peekFloors',
  'floorCeiling',
  'memoryOrders',
  'peekZones',
  'levelBand',
  'roundNumber',
  'flipZone',
  'countBarsRound',
  'countBarsHold',
  'peekBreakouts',
  'closeAbove',
  'breakBack',
  'breakRetest',
  'stopsBeyond',
  'countBarsBreak',
  'volumeBreaks',
  'peekLevelPlan',
  'levelTrade',
  'slopingFloor',
  'peekDips',
  'dipOrTurn',
  'countBarsBounce',
  'peekCycle',
  'cycleLoop',
  'seasons',
  'cycleLengths',
  'peekLean',
  'leanBend',
  'flipSteps',
  'downLine',
  'countBarsLean',
  'peekFullRead',
  'addedThree',
  'peekTurnShapes',
  'measuredMove',
  'measuredMoveUp',
  'headShoulders',
  'countBarsNecklines',
  'peekPauseShapes',
  'pauseShapes',
  'channelFlag',
  'countBarsPause',
  'countBarsWedges',
  'peekTriangles',
  'triangleTrio',
  'triangleLines',
  'countBarsTriangles',
  'peekPatternFails',
  'countBarsFailed',
  'countBarsShapeLean',
  'cloudFaces',
  'peekIndicators',
  'fromCandles',
  'windowSlide',
  'seasonLine',
  'indicatorKinds',
  'countBarsCross',
  'peekEarlyLate',
  'earlyLate',
  'windVanes',
  'weightBars',
  'lagBars',
  'peekPriceVolume',
  'climbVolume',
  'shopDoor',
  'obvSteps',
  'obvPanel',
  'vwapPull',
  'oneOpinion',
  'countBarsCrowd',
  'peekFibLevels',
  'ladderDip',
  'fibNumbers',
  'legSplit',
  'dipDepths',
  'peekLineUp',
  'lineUp',
  'lineBars',
  'peekFibTargets',
  'extProject',
  'targetBars',
  'scaleOut',
  'peekMomentumRsi',
  'pushGauge',
  'speedometer',
  'rsiGauge',
  'rsiMarks',
  'upDownBars',
  'countBarsRsi',
  'peekMacd',
  'macdParts',
  'twoRunners',
  'countBarsMacd',
  'peekSpeedPlan',
  'twoThermometers',
  'clashPanes',
  'countBarsAgree',
  'peekBands',
  'distanceBars',
  'bandLines',
  'bandsInside',
  'countBarsBands',
  'peekSqueeze',
  'countBarsSqueeze',
  'countBarsPoke',
  'squeezeExits',
  'peekAtr',
  'fixedStops',
  'trueRange',
  'atrSmooth',
  'atrStops',
  'atrStopSum',
  'countBarsTarget',
  'atrBars',
  'peekEntryStyles',
  'entryTrigger',
  'countBarsReturn',
  'peekEarlyProof',
  'earlyOrProof',
  'countBarsEarly',
  'splitEntry',
  'peekStyleOrder',
  'orderMap',
  'limitMiss',
  'cancelRule',
  'peekEntryTraps',
  'countBarsJumps',
  'clockFlips',
  'topDownMap',
  'countBarsMap',
  'peekStopRoom',
  'stopRoom',
  'countBarsRoom',
  'peekExitPlan',
  'exitFour',
  'exitPairPlain',
  'countBarsExits',
  'peekTrailStop',
  'ratchetStop',
  'countBarsTrail',
  'countBarsRuns',
  'countBarsEntry',
  'entryStop',
  'moveStop',
  'peekDivergence',
  'divergenceOne',
  'divergenceKinds',
  'countBarsDivergence',
  'peekDivergencePlaces',
  'placeNotOdds',
  'countBarsPlace',
  'peekConfluence',
  'clueSources',
  'clueCount',
  'countBarsStack',
  'peekReadSetup',
  'readOrder',
  'peekSupply',
  'priceTags',
  'threeCounts',
  'supplyRules',
  'newCoinsFlow',
  'supplyCurve',
  'burnRule',
  'oldNumbers',
  'capSizes',
  'halfOut',
  'peekUnlocks',
  'unlockCalendar',
  'vestingGrid',
  'splitBar',
  'arbSplit',
  'unlockSize',
  'unlockDay',
  'unlockAfter',
  'peekRealUse',
  'usersBanner',
  'usageBars',
  'sixBlocks',
  'addressVsPerson',
  'storyOrCount',
  'factSheet',
  'peekPublicLedger',
  'flowPost',
  'explorerPage',
  'flowBars',
  'exchangeShare',
  'countBarsFlow',
  'peekHolderCosts',
  'stickerBooks',
  'realizedCap',
  'mvrvLine',
  'nuplLine',
  'twoGroups',
  'stretchBars',
  'peekCoinProfit',
  'threeCoins',
  'soprTill',
  'soprLine',
  'ownRatio',
  'thinReading',
  'chainRead',
  'tvlBars',
  'peekBehindPrice',
  'priceAndThing',
  'chartVsFacts',
  'behindQuestions',
  'sourceLadder',
  'canCannot',
  'factNote',
  'peekWhyJournal',
  'twelveTrades',
  'memoryScale',
  'lineAtTheTime',
  'journalMap',
  'loopFour',
  'peekWhatToWrite',
  'entryCard',
  'appVsYou',
  'planCheck',
  'tagStrip',
  'halfJournal',
  'markedChart',
  'peekYourNumbers',
  'threeInFour',
  'twentyTrades',
  'winRateTrap',
  'rLadder',
  'expectancyBars',
  'peekPatternLuck',
  'luckBars',
  'trueRates',
  'lossRunBars',
  'peakAndLow',
  'tagTable',
  'peekRuleSheet',
  'ruleOrFeel',
  'ruleSheet',
  'tradeTally',
  'julyTrade',
  'peekBacktest',
  'twoTrades',
  'tradeLog',
  'levelGap',
  'btTally',
  'coinTally',
  'windowRange',
  'logCurve',
  'peekHoldUp',
  'bestOfMany',
  'stopSweep',
  'splitHistory',
  'yearBars',
  'fallBars',
  'ruinBars',
  'peekForward',
  'oneInEight',
  'batchBars',
  'peekAfterLoss',
  'lossTwoRooms',
  'lossScale',
  'doubleBars',
  'peekTooSure',
  'streakBars',
  'peekStories',
  'leaderboard',
  'sunkTag',
  'peekSteady',
  'redCandle',
  'ifThenCard',
  'peekPracticeLive',
  'twoRooms',
  'btcFallBars',
  'peekReadyCheck',
  'monthBars',
  'sampleDots',
  'winLossBlocks',
  'twoStretchBars',
  'halfFallBars',
  'peekMoneyRules',
  'twoSizes',
  'riskEnvelope',
  'flatCostBars',
  'reviewCalendar',
  'sizeSteps',
  'moneyOut',
  'peekPlatformCheck',
  'loginLocked',
  'placeChecklist',
  'lockCodes',
  'microTest',
  'testFeeBars',
  'wayIn',
  'recordsSheet',
  'neverGoLive',
  'peekPlanPage',
  'scatteredNotes',
  'planPage',
  'zoePage',
  'readInOut',
  'clueList',
  'peekBadDay',
  'fourHardDays',
  'peekFirstRun',
  'runStrip',
  'runSheet',
  'fourRuns',
  'lossRun',
];

describe('the guides', () => {
  afterEach(() => cleanup());

  it('should put round glasses on either guide only when asked, in every mood (owner 2026-11-17)', () => {
    for (const who of ['tick', 'tock'] as const) {
      for (const mood of MOODS) {
        const { container, unmount } = render(<GuideFigure who={who} mood={mood} glasses />);
        const glasses = container.querySelector('[data-glasses]')!;
        // Two round frames, a bridge and two arms
        expect(glasses.querySelectorAll('circle')).toHaveLength(2);
        expect(glasses.querySelectorAll('path')).toHaveLength(3);
        unmount();
      }
      const { container } = render(<GuideFigure who={who} mood="smile" />);
      expect(container.querySelector('[data-glasses]')).toBeNull();
      cleanup();
    }
  });

  it('should draw every mood for both guides, each with its wick cue', () => {
    for (const who of ['tick', 'tock'] as const) {
      for (const mood of MOODS) {
        const { container, unmount } = render(
          <svg>
            <Guide who={who} mood={mood} />
          </svg>
        );
        const g = container.querySelector(`[data-mood="${mood}"]`)!;
        expect(g.getAttribute('data-guide-who'), `${who} ${mood}`).toBe(who);
        // A face: at least one eye or closed-eye arc, and a mouth
        expect(
          g.querySelectorAll('circle, path, ellipse').length,
          `${who} ${mood}`
        ).toBeGreaterThan(3);
        unmount();
      }
    }
  });

  it('should raise an arm to point or wave, and keep both down when standing', () => {
    const arms = (pose: 'stand' | 'point' | 'wave') => {
      const { container, unmount } = render(<GuideFigure who="tick" mood="smile" pose={pose} />);
      const g = container.querySelector(`[data-pose="${pose}"]`)!;
      const hands = g.querySelectorAll(':scope > circle').length;
      unmount();
      return hands;
    };
    expect(arms('stand')).toBe(0);
    expect(arms('point')).toBe(1);
    expect(arms('wave')).toBe(1);
  });

  it('should give dialogue lines a friendly face: Pulin smiling, Berwyn calm', () => {
    const { container } = render(
      <>
        <GuideAvatar who="tick" />
        <GuideAvatar who="tock" />
      </>
    );
    const moods = [...container.querySelectorAll('[data-mood]')].map((g) =>
      g.getAttribute('data-mood')
    );
    expect(moods).toEqual(['smile', 'calm']);
  });
});

describe('LessonArt', () => {
  afterEach(() => cleanup());

  it('should draw every picture, with its presenter standing in it', () => {
    for (const id of ARTS) {
      const { container, unmount } = render(
        <LessonArt id={id} presenter={{ who: 'tock', mood: 'wink' }} />
      );
      const svg = container.querySelector(`[data-lesson-art="${id}"]`)!;
      if (TELLING.includes(id)) {
        expect(svg.getAttribute('role'), id).toBe('img');
        expect(svg.getAttribute('aria-label'), id).toBe(ART_LABELS[id]);
        expect(svg.getAttribute('aria-hidden'), id).toBeNull();
      } else {
        expect(svg.getAttribute('aria-hidden'), id).toBe('true');
        expect(svg.getAttribute('aria-label'), id).toBeNull();
      }
      // The presenter points by default
      expect(svg.querySelector('[data-mood="wink"]')?.getAttribute('data-pose'), id).toBe('point');
      unmount();
    }
  });

  it('should give every telling picture a label that says what it shows (owner 2026-11-17)', () => {
    expect(Object.keys(ART_LABELS).sort()).toEqual([...ARTS].sort());
    for (const id of TELLING) expect(ART_LABELS[id]?.length ?? 0, id).toBeGreaterThan(40);
    // The pictures' own words, so the drawing alone carries the card
    const words = (id: LessonArtId) => render(<LessonArt id={id} />).container.textContent ?? '';
    expect(words('threePaths')).toMatch(/climbs.*up wins.*slides.*down wins.*sideways/);
    expect(words('buySell')).toMatch(/Buy: pay \$, get coin.*Sell: hand coin, get \$/);
    expect(words('closeToKeep')).toMatch(/on paper.*\+\$120\?.*Close.*\+\$120.*yours to keep/);
    expect(words('shortGame')).toMatch(/\$60.*\$40.*keep \$20/);
    expect(words('alwaysOpen')).toMatch(/Shop.*Crypto.*open 24\/7/);
    // Chapter 2, Lesson 5: the road scenes say who has their own road, and LINK is set apart
    expect(words('twoRoads')).toMatch(/Its own road.*Someone else’s road/);
    expect(words('coinRoad')).toMatch(/Its blockchain/);
    expect(words('tollBooth')).toMatch(/Fee.*paid in the coin/);
    expect(words('shopRoad')).toMatch(/Token.*house.*rules/);
    expect(words('calmStormy')).toMatch(/steady.*swings/);
    // Chapter 2, Lesson 6: the cloakroom scenes say what stands behind each ticket
    expect(words('cloakroom')).toMatch(/\$1 in.*ticket out.*cloakroom/);
    expect(words('vaultDollar')).toMatch(/counter.*real money/);
    expect(words('vaultCrypto')).toMatch(/counter.*extra crypto/);
    expect(words('vaultRule')).toMatch(/counter.*just a rule/);
    expect(words('usdtPair')).toMatch(/BTC.*USDT.*priced in.*1 BTC costs/);
    expect(words('pegDip')).toMatch(/\$1\.00 peg.*about \$0\.87.*drawn example/);
    // Chapter 2, Lesson 7: the wallet scenes carry their cards, and hot and cold have text tags
    expect(words('keyRing')).toMatch(/wallet = key ring.*the coins stay on the blockchain/);
    expect(words('slotAndKey')).toMatch(/address.*safe to share.*private key.*keep it secret/);
    expect(words('walletJobs')).toMatch(/see.*receive.*sign/);
    expect(words('samGlass')).toMatch(/Sam.*2 BTC.*he can look, not spend/);
    expect(words('phoneSea')).toMatch(/2 BTC still here.*no key to spend them/);
    expect(words('lockedCounter')).toMatch(/withdrawals frozen/);
    expect(words('phraseCard')).toMatch(/12 words, in order/);
    expect(words('phraseNever')).toMatch(/photo.*cloud.*email.*paper, offline, and no one else/);
    expect(words('hotPhone')).toMatch(/online/);
    expect(words('coldDevice')).toMatch(/offline.*the key never leaves/);
    expect(words('purseSafe')).toMatch(/hot.*a little, for today.*cold.*the rest, for later/);
    // The recovery phrase picture never shows real words: twelve numbers, no letters
    const phrase = render(<LessonArt id="phraseCard" />).container.textContent ?? '';
    expect(phrase.replace('12 words, in order', '')).toMatch(/^123456789101112$/);
    // Chapter 2, Lesson 8: the fee scenes carry their cards
    expect(words('sendFee')).toMatch(/\+ fee.*a small fee rides along/);
    expect(words('busBlock')).toMatch(/a block.*1 seat left.*limited seats/);
    expect(words('waitingLine')).toMatch(/high.*mid.*low.*low.*higher fees board first/);
    expect(words('feeBids')).toMatch(/quiet.*busy.*the fee people offer/);
    expect(words('feeSpike')).toMatch(
      /20 Apr ≈ \$128.*early April ≈ \$4.*21 Apr ≈ \$35.*drawn from reported averages/
    );
    expect(words('chainsCompare')).toMatch(
      /a cheap chain.*often cents.*a pricier chain.*dollars when busy/
    );
    expect(words('simpleComplex')).toMatch(/a plain send.*lower fee.*a swap.*higher fee/);
    expect(words('feeCheck')).toMatch(/\$40.*\$12.*look at the fee before you confirm/);
    // Chapter 2, Lesson 9: the DApp scenes carry their cards
    expect(words('cexMiddle')).toMatch(/you buy.*they sell.*a company matches you/);
    expect(words('handOver')).toMatch(/you give.*ID and control.*you get.*easy use, help.*trust/);
    expect(words('vending')).toMatch(/coins in.*result out.*no clerk/);
    expect(words('dappParts')).toMatch(/wallet.*website.*contract.*on the blockchain/);
    expect(words('webTwoThree')).toMatch(/Web2.*a company keeps.*Web3.*your wallet.*login/);
    expect(words('swapSteps')).toMatch(/connect.*check.*sign.*the contract swaps/);
    expect(words('twoJars')).toMatch(/put in.*take out.*two jars.*the mix sets the price/);
    // The pool's figures, as the math card works them
    expect(words('jarPrice')).toMatch(/before.*10.*20,000.*after.*9.*22,222/);
    expect(words('jarFillers')).toMatch(/providers.*fill.*fees.*less than holding/);
    expect(words('swapCosts')).toMatch(/pool fee.*mostly to providers.*network fee.*price impact/);
    expect(words('otherChains')).toMatch(/same app.*bridge.*chain A.*chain B.*check your network/);
    // Made-up addresses on the reserved .example ending, one letter apart, never colour alone
    expect(words('siteCheck')).toMatch(/swapdesk\.example.*✓.*swapdesc\.example.*✕/);
    expect(words('approveAsk')).toMatch(/Approve USDC\?.*no limit.*Reject.*Sign/);
    // Chapter 3, Lesson 10: the route from cash to coin and back
    expect(words('buyRoute')).toMatch(/1.*key.*2.*place.*3.*ID.*4.*money.*5.*order/);
    expect(words('idCheck')).toMatch(
      /ID document.*selfie.*birth date.*only in the real app or site/
    );
    expect(words('payIn')).toMatch(/bank.*card.*Buy.*check price.*fees first/);
    // The math card's own figures
    expect(words('lastScreen')).toMatch(
      /BTC at \$60,000.*\$200.*Card fee.*\$6.*≈ \$0\.19.*≈ 0\.00323 BTC/
    );
    expect(words('cashOut')).toMatch(/exchange.*sell.*bank.*sell there, then withdraw/);
    // No advice drawn: Your call shows the same picture
    expect(words('hurryTrap')).toBe('Only 10 minutes left!Tap here now');
    expect(words('peekFirstBuy')).toMatch(
      /1.*Cash to.*coin.*2.*Check.*first.*3.*The way.*back.*4.*No.*hurry/
    );
    // The sneak peek graphics: a numbered path, one stop per line of the card below it
    expect(words('peekCoins')).toMatch(
      /in this lesson.*1.*Coin or.*token.*2.*Token.*kinds.*3.*Altcoin.*swings.*4.*Check fast.*gains/
    );
    expect(words('peekStyle')).toMatch(/1.*Trading or.*2.*Spreading.*3.*Your time/);
    for (const id of [
      'peekOwnership',
      'peekSwings',
      'peekStable',
      'peekWallets',
      'peekFees',
      'peekDapps',
      'peekFirstBuy',
      'peekPairs',
      'peekBook',
      'peekOrders',
      'peekSlippage',
      'peekHype',
      'peekFocus',
      'peekSize',
      'peekPicture',
      'peekQuiet',
      'peekChain',
      'peekStops',
      'peekOrderPlan',
      'peekExposure',
      'peekWildCoins',
      'peekSpreadRisk',
      'peekSpeeds',
      'peekFit',
      'peekTradePlan',
      'peekChartIdeas',
      'peekReadCandle',
      'peekSwingPoints',
      'peekReadChart',
      'peekDoji',
      'peekHammer',
      'peekEngulf',
      'peekVolume',
      'peekFloors',
      'peekZones',
      'peekBreakouts',
      'peekDips',
      'peekCycle',
      'peekLean',
      'peekFullRead',
      'peekTurnShapes',
      'peekPauseShapes',
      'peekTriangles',
      'peekPatternFails',
      'peekIndicators',
      'peekEarlyLate',
      'peekPriceVolume',
      'peekFibLevels',
      'peekFibTargets',
      'peekMomentumRsi',
      'peekMacd',
      'peekBands',
      'peekSqueeze',
      'peekAtr',
      'peekEntryStyles',
      'peekEarlyProof',
      'peekStyleOrder',
      'peekEntryTraps',
      'peekStopRoom',
      'peekExitPlan',
      'peekTrailStop',
      'peekDivergence',
      'peekDivergencePlaces',
      'peekConfluence',
      'peekReadSetup',
      'peekBehindPrice',
      'peekSupply',
      'peekUnlocks',
      'peekRealUse',
      'peekPublicLedger',
      'peekHolderCosts',
      'peekCoinProfit',
      'peekWhyJournal',
      'peekWhatToWrite',
      'peekYourNumbers',
      'peekPatternLuck',
    ] as const) {
      expect(words(id), id).toMatch(/in this lesson.*1.*2.*3.*4/);
    }
    // Lesson 11: the pair, what moves, the quotes, the steady pair, two hops, the tabs
    expect(words('pairParts')).toMatch(/BTC.*USDT.*base.*quote.*what you trade.*what pays/);
    expect(words('pairArrows')).toMatch(/Buy.*you give.*you get.*Sell.*you give.*you get/);
    expect(words('quoteCoins')).toMatch(/BTC.*USDT.*BTC.*USDC.*ETH.*BTC.*BTC.*EUR.*the quote/);
    expect(words('steadyPair')).toMatch(/USDC\/USDT.*close to 1.*a goal, not a promise/);
    expect(words('twoHops')).toMatch(/ADA.*USDT.*LINK.*fee.*sell.*fee.*buy.*two trades, two fees/);
    expect(words('quoteTabs')).toMatch(/USDT.*USDC.*BTC.*ETH\/BTC.*SOL\/BTC.*LINK\/BTC/);
    // Lesson 12: the book, its best prices, the spread, the match, the last deal, the walk
    expect(words('bookSides')).toMatch(/Bids.*Asks.*14\.98.*15\.00/);
    expect(words('bidAsk')).toMatch(/Bids.*Asks.*best bid.*best ask/);
    expect(words('spreadGap')).toMatch(/14\.98.*15\.00.*0\.02.*best bid.*best ask.*spread/);
    expect(words('matchMeet')).toMatch(/Buy.*ask 15\.00.*a deal at 15\.00/);
    expect(words('lastDeal')).toMatch(/15\.00.*15\.02.*15\.01.*last deal.*price on the chart/);
    expect(words('bookWalk')).toMatch(/Bids.*Asks.*buy 12.*three prices used/);
    expect(words('twoBooks')).toMatch(/Exchange A.*Exchange B.*different book/);
    // Lesson 13: a market order, a waiting limit order, the round trip, the screen
    expect(words('marketNow')).toMatch(/Buy now.*ask 15\.00.*market order.*best price on offer/);
    expect(words('limitLine')).toMatch(/now 15\.00.*Limit buy.*14\.90.*waits below the price/);
    expect(words('waitingOrder')).toMatch(/Limit buy.*14\.90.*moves away: no trade/);
    expect(words('roundTrip')).toMatch(/buy 15\.00.*sell 14\.98.*0\.27.*0\.40.*0\.67 USDT/);
    expect(words('chartOrders')).toMatch(/Limit 14\.90.*Market.*Limit.*Buy.*line on the chart/);
    // Lesson 14: the gap, its two causes, the book sum, the quote's moments, the floor, the moved pool
    expect(words('twoJarsAgain')).toMatch(/every swap moves the coins.*snapshot/);
    expect(words('quoteVsGot')).toMatch(/15\.00.*15\.02.*price you saw.*price you got.*slippage/);
    expect(words('twoCauses')).toMatch(/Time.*while you wait.*Size.*big order.*different price/);
    expect(words('bookLink')).toMatch(/Bids.*Asks.*buy 12.*180\.22.*180\.00/);
    expect(words('quoteThenSwap')).toMatch(/quote.*others.*yours.*one moment/);
    expect(words('toleranceBar')).toMatch(
      /floor.*0\.09802.*quote.*0\.09901.*refused.*goes through/
    );
    expect(words('jarsMoved')).toMatch(/before.*10.*20,000.*500 USDC.*9\.76.*20,500.*refused/);
    // Lesson 15: the surge, the crowd, the plot, the fall and the climb, the six checks, the holders
    expect(words('hypeSurge')).toMatch(/SunCoin.*made-up example.*ten times/);
    expect(words('crowdLast')).toMatch(/early buyers.*the crowd.*arrives last/);
    expect(words('pumpPlot')).toMatch(/quiet buying.*buzz.*group sells.*crash/);
    expect(words('fallClimb')).toMatch(/8\.00.*1\.00.*87\.5%.*700%/);
    for (const n of [1, 2, 3, 5, 6] as const) {
      expect(words(`checkTile${n}`)).toMatch(
        new RegExp(`six checks, one at a time.*now: check ${n}`)
      );
    }
    // The pictures that carry their card's own numbers (2026-12-23)
    expect(words('rewardRiskZone')).toMatch(/119,500.*116,000.*114,500.*3,500.*1,500.*2\.33 to 1/);
    expect(words('rewardRiskLineUp')).toMatch(/57\.00.*50\.00.*47\.00.*7\.00.*3\.00.*2\.33 to 1/);
    expect(words('stopUnderClimb')).toMatch(/60\.00.*50\.00.*40\.00.*39\.00/);
    expect(words('planFour')).toMatch(/Entry.*Stop.*Target.*Size/);
    expect(words('chartStudy')).toMatch(/past prices.*what price did/);
    expect(words('macdSignal')).toMatch(
      /MACD line.*signal line.*a cross.*bars = MACD line minus signal/
    );
    expect(words('holdersBar')).toMatch(/30%.*30%.*20%.*3 wallets hold 80%.*the rest/);
    // Lesson 16: the watchlist, the fee that follows the money, the eggs, the plan card
    expect(words('watchlist')).toMatch(/ten.*made-up coins.*one pair of eyes/);
    expect(words('feesStack')).toMatch(
      /\$500 in one coin.*0\.50 \+ 0\.50.*five times 0\.20.*\$1\.00.*\$1\.00/
    );
    expect(words('eggsBasket')).toMatch(/one basket breaks.*the other is whole.*a flood wets both/);
    expect(words('planCardThree')).toMatch(
      /my plan.*why I buy.*what makes me sell.*how much I put in/
    );
    // Lesson 17: the same fall on two sizes, the bad run, the stop and the size it gives
    expect(words('sameDrop')).toMatch(
      /same fall.*22\.8%.*Lena.*\$200.*lost \$45\.60.*Zoe.*\$2,000.*lost \$456.*ten times the money/
    );
    expect(words('badRun')).toMatch(/five losses of 10%.*100.*90.*81.*73.*66.*59.*needs \+69%/);
    expect(words('exitLine')).toMatch(/buy at 100.*stop at 95.*5%.*\$10 ÷ 0\.05 = \$200/);
    // Lesson 18: two coins over the same days, and a post that was not true
    expect(words('twoCharts')).toMatch(
      /Bitcoin.*6 Oct to 11 Oct.*Solana.*6 Oct to 11 Oct.*the same days/
    );
    expect(words('fakeHeadline')).toMatch(/official.*Funds approved.*not true.*hacked/);
    // Lesson 19: the hours, the week, the quiet candle, a day's range, two coins' ranges
    expect(words('hoursBars')).toMatch(
      /each UTC hour.*0.*6.*12.*18.*busiest 14:00, about 740.*quietest 22:00, about 330/
    );
    expect(words('weekBars')).toMatch(/a weekday.*13,500.*a weekend day.*7,800.*about 42% less/);
    expect(words('quietCandle')).toMatch(
      /20 Nov 2025.*23:00 UTC.*open \$88,071.*close \$86,629.*low \$86,550.*1\.6% lower/
    );
    expect(words('rangeBox')).toMatch(/6 Nov 2025.*high 104,205.*range 3,916.*low 100,289/);
    expect(words('twoRanges')).toMatch(/3\.9%.*Bitcoin.*6\.7%.*Dogecoin.*never always/);
    // Lesson 20: the margin, the forced sell, the loop, two leverages
    expect(words('marginBar')).toMatch(/10x.*\$1,000.*\$100.*cushion/);
    expect(words('forcedSell')).toMatch(/buyers waiting.*one by one.*slips down the queue/);
    expect(words('cascadeLoop')).toMatch(
      /price falls.*liquidations.*forced sells.*price slips.*round again/
    );
    expect(words('twoLeverageSizes')).toMatch(/6% fall.*\$12.*2x.*\$60.*10x.*60% of the margin/);
    // Lesson 21: the night, the trigger, the market sale, the stop-loss, where, limit and stop, the gap, the real hour, the fork
    expect(words('stopNight')).toMatch(/overnight.*the price slides.*no one is watching/);
    expect(words('stopTrigger')).toMatch(
      /now 80\.00.*stop 76\.00.*nothing happens.*it wakes at a price/
    );
    expect(words('stopToMarket')).toMatch(
      /Stop sell.*waits.*Price hits.*76\.00.*Market.*sale.*at once, at the best bid.*a trigger, not a price/
    );
    expect(words('stopLossLine')).toMatch(
      /SunCoin 80\.00.*stop-loss sell 76\.00.*5%.*limits a loss, it does not remove one/
    );
    expect(words('stopWhere')).toMatch(
      /Spot.*Exits: Stop loss.*TP\/SL.*no Stop tab.*USDT Perpetual.*the Stop tab.*stop sell below.*stop buy above/
    );
    expect(words('limitVsStop')).toMatch(
      /Limit sell.*Stop sell.*waits above.*waits below.*a better price.*a worse price/
    );
    expect(words('stopGap')).toMatch(
      /made-up numbers.*stop 76\.00.*sold at 75\.60.*not a promised price/
    );
    expect(words('gapCandle')).toMatch(
      /8 Nov 2022.*19:00 UTC.*open 18,591\.5.*high 18,712\.5.*close 18,250\.5.*a stop at 18,000.*low 16,800.*9\.6% under the open/
    );
    expect(words('stopLimitFork')).toMatch(
      /trigger.*Stop \(market\).*price not fixed.*Stop-limit.*your price or no fill.*not available here/
    );
    // Lesson 22: the note, the take-profit, the size, reward against risk, the pair, the stale pair
    expect(words('planThree')).toMatch(
      /Zoe’s note.*In.*buy 80\.00.*Out up.*sell 88\.00.*Out down.*sell 76\.00.*not yet a plan/
    );
    expect(words('takeProfitLine')).toMatch(
      /take-profit sell 88\.00.*bought at 80\.00.*10%.*waits above.*a gain chosen in advance/
    );
    expect(words('sizeFromRisk')).toMatch(
      /Lesson 17.*the loss.*you accept.*the stop.*distance.*how much to buy.*smaller size.*estimate under each exit/
    );
    expect(words('rewardRisk')).toMatch(
      /target 88\.00.*entry 80\.00.*stop 76\.00.*8\.00.*4\.00.*2 to 1/
    );
    expect(words('exitPair')).toMatch(
      /Take-profit.*sell at 88\.00.*Stop-loss.*sell at 76\.00.*or.*2\.5 SunCoin.*one lock.*other is cancelled/
    );
    expect(words('staleOrder')).toMatch(
      /weeks later.*2 waiting sells.*still locked.*Orders tab now and then/
    );
    // Lesson 23: three trades on one account, and the stop against the liquidation line
    expect(words('threeTrades')).toMatch(
      /Zoe’s account: \$2,000.*Trade 1.*risks \$20.*Trade 2.*Trade 3.*3 × \$20 = \$60 at risk.*3% of the account.*all three at once/
    );
    expect(words('liqBeyondStop')).toMatch(
      /SunCoin 80\.00, 10x long.*stop 76\.00.*liquidation about 72\.00.*a stop at 70\.00 comes too late.*the stop must sit before the liquidation/
    );
    // Lesson 24: two coins' bands, the stop past the noise, the two sizes, Bitcoin's real ranges
    expect(words('rangeBand')).toMatch(/CalmCoin.*about 3 a day.*StormCoin.*about 9 a day/);
    expect(words('stopNoise')).toMatch(/stop 95: inside the noise.*stop 88: past the noise/);
    expect(words('twoCoinSizes')).toMatch(/5 coins.*gap 4.*1\.67 coins.*gap 12.*smaller size/);
    expect(words('quietThenWild')).toMatch(/11 to 13 Dec.*about 3\.2%.*14 to 18 Dec.*about 5\.9%/);
    // Lesson 25: the red week, the two ways to move, the 50 / 30 / 20 mix and the drifted one
    expect(words('sameWeek')).toMatch(/29 July to 5 August 2024.*BTC.*−19\.1%.*LINK.*−29\.9%/);
    expect(words('togetherApart')).toMatch(/together.*two boats, one rope.*apart.*one bet/);
    expect(words('mixBars')).toMatch(
      /large coin.*50%.*30%.*20%.*−10%.*−20%.*0%.*loses 11%.*\$1,000 × 0\.11 = \$110/
    );
    expect(words('driftPie')).toMatch(
      /before: \$1,000.*50%.*30%.*20%.*after: \$1,300.*\$500.*\$600.*\$200.*about 46%/
    );
    // Lesson 26: one coin through four clocks, and the bus fares
    expect(words('fourWindows')).toMatch(
      /one coin, four clocks.*Months.*position.*Days.*swing.*Hours.*day.*Minutes.*scalp.*the clock sets the style/
    );
    expect(words('fares')).toMatch(
      /many rides a day: many tickets.*2 rides a week: 2 tickets.*like a ticket/
    );
    // Lesson 27: two weeks, a pot, the same 2% on two accounts, a desk, four questions
    expect(words('weekGrids')).toMatch(
      /Lena.s week.*a few small gaps.*Zoe.s week.*long morning blocks.*dark: busy.*amber: free.*the week decides/
    );
    expect(words('pot')).toMatch(
      /simmer.*a glance.*now and then.*fast boil.*you at the pot,.*stirring/
    );
    expect(words('twoAccounts')).toMatch(
      /the same 2% gain.*on \$500.*\$10.*on \$5,000.*\$100.*ten times the dollars/
    );
    expect(words('desk')).toMatch(
      /faster speeds.*steady link.*slower speeds.*an alarm you set.*easiest limit to fix/
    );
    expect(words('fourQuestions')).toMatch(
      /Hours.*Nerves.*Money.*Tools.*four answers point to a speed/
    );
    // Lesson 28: two receipts, the plan card, the checklist, the Journal tab, a pattern
    expect(words('twoReceipts')).toMatch(
      /Mia.*entry 15.00.*lost about \$10.*Leo.*no stop.*lost about \$10.*only Mia can say/
    );
    expect(words('tradePlanCard')).toMatch(/trade plan.*Entry.*Stop.*Target.*Size/);
    expect(words('checklist')).toMatch(
      /bigger picture looked at.*entry set.*stop set.*size from my loss.*target set.*one no means wait/
    );
    expect(words('journalTab')).toMatch(/Journal.*Time.*Text.*my plan.*newest line first/);
    expect(words('journalPattern')).toMatch(/bought above my price.*read what repeats/);
    // Lesson 29: a record of candles, footprints, a known date, three people, what a candle cannot show
    expect(words('chartRecord')).toMatch(/\?.*a record, not a crystal ball/);
    expect(words('footprints')).toMatch(
      /footprints in sand.*\?.*where it went and which way.*not where it will stop/
    );
    expect(words('knownNews')).toMatch(
      /the day.*weeks of buying.*a known date is mostly priced in/
    );
    expect(words('crowdSame')).toMatch(
      /one feeling, three people.*similar feelings, similar shapes.*a tendency, not a rule/
    );
    expect(words('chartCannot')).toMatch(
      /why\?.*what next\?.*how much\?.*a candle shows what happened/
    );
    // Lesson 30: two real days, a candle's parts, four shapes, hours into a day, a chain of days
    expect(words('twoCandles')).toMatch(
      /20 Aug.*23 Jan.*far from the open.*near the open.*same coin/
    );
    expect(words('bodyWick')).toMatch(/upper wick.*body: open to close.*lower wick.*the lengths/);
    expect(words('candleShapes')).toMatch(/20 Aug.*21 Nov.*23 Jan.*14 Apr.*own range/);
    expect(words('hoursToDay')).toMatch(/24 hourly.*1 daily.*the same four prices, one day/);
    expect(words('candleChain')).toMatch(/17 Nov.*23 Nov.*each opens where the last closed/);
    // Lesson 31: a zigzag, five real highs, two steps of made-up prices
    expect(words('zigzag')).toMatch(/tops and bottoms both climb/);
    expect(words('swingLate')).toMatch(/swing high.*stay lower.*Today:.*not yet.*two days later/);
    expect(words('stairs')).toMatch(
      /swing highs.*swing lows.*70.00.*74.00.*\+4.00.*62.00.*65.00.*\+3.00.*above zero/
    );
    // Lesson 32: a ramp under two lows, a stop under a swing low, the five steps
    expect(words('trendRamp')).toMatch(/16 Apr low.*29 Apr low.*two lows draw the line/);
    expect(words('stopFromLow')).toMatch(
      /bought 80.00.*swing low 76.00.*stop 75.50.*room.*the stop sits just under the low/
    );
    expect(words('fiveSteps')).toMatch(
      /in this order.*clock.*swings.*direction.*stop.*wait.*skipping is a choice/
    );
    // Lesson 33: a rope pulled both ways, the three doji shapes, one candle at three moments of a day
    expect(words('tugOfWar')).toMatch(/far this way.*far that way.*a lot of effort, no winner/);
    expect(words('dojiFamily')).toMatch(/plus.*T.*flipped T.*open and close nearly equal/);
    expect(words('forming')).toMatch(
      /06:00.*long body.*14:00.*lower line.*24:00.*a T.*the shape can change all day/
    );
    // Lesson 34: the hammer and its mirror, three made-up candles, one shape in two places, a wait, a stop, a count
    expect(words('hammerShape')).toMatch(
      /run of falls.*little or no.*wick above.*small body.*lower wick at.*least 2x the body.*long tail below, after falls/
    );
    expect(words('starShape')).toMatch(
      /run of rises.*upper wick at.*least 2x the body.*small body.*little or no.*wick below.*long tail above, after rises/
    );
    expect(words('threeCandles')).toMatch(/A.*B.*C.*made-up SunCoin, one scale/);
    expect(words('placeMatters')).toMatch(/after falls.*after rises.*same shape, another place/);
    expect(words('confirmStep')).toMatch(
      /its high.*the pattern.*next close.*a close above its high is a sign/
    );
    expect(words('hammerStop')).toMatch(
      /the hammer.*confirming close.*stop, a little under the low.*the stop sits under the low/
    );
    expect(words('countBars')).toMatch(
      /next close higher.*next close lower.*42\.1%.*hammers.*49\.3%.*any day.*61\.1%.*stars.*50\.4%.*a clue, not a promise/
    );
    // Lesson 35: the engulfing pair drawn both ways, a stop under the pair, the count in bars
    expect(words('bullEngulf')).toMatch(
      /new close 101.*old open 100.*new open 96.*the new body covers the old one/
    );
    expect(words('bearEngulf')).toMatch(
      /new open 104.*old open 100.*new close 99.*the new body covers the old one/
    );
    expect(words('engulfStop')).toMatch(
      /its high.*the pair.*next close.*stop, just under the pair’s low.*the stop sits under the pair/
    );
    expect(words('countBarsEngulf')).toMatch(
      /next close higher.*next close lower.*51\.5%.*bullish.*49\.3%.*any day.*41\.5%.*bearish.*50\.4%.*a clue, not a promise/
    );
    // Lesson 36: volume bars drawn from real numbers, their colour, a coin against its usual, the count, three exchanges, the stat
    expect(words('volumeBars')).toMatch(
      /Bitcoin traded each day.*10 Mar.*real numbers; the app draws no bars/
    );
    expect(words('volumeUsual')).toMatch(
      /10 Mar.*the five days: usual 3,824.*the app draws no bars/
    );
    expect(words('volumeColour')).toMatch(
      /same height, same amount traded.*up candle.*down candle.*colour = the candle; height = amount/
    );
    expect(words('volumeVsAverage')).toMatch(
      /both about 2x their usual.*800.*small coin.*8,000.*Bitcoin.*judge a coin against itself/
    );
    expect(words('countBarsVolume')).toMatch(
      /next close higher.*next close lower.*crowd.*58\.8%.*thin.*51\.7%.*crowd.*33\.3%.*thin.*42\.6%.*49\.3% and 50\.4%/
    );
    expect(words('venueBars')).toMatch(
      /one coin, three volumes.*Exchange A.*Exchange B.*Exchange C.*made up/
    );
    expect(words('symbolBarStat')).toMatch(/Volume \(base\).*12,345.*a sum for the candles loaded/);
    // Lesson 37: a price between a floor and a ceiling, the orders that wait at a remembered price
    expect(words('floorCeiling')).toMatch(/ceiling.*floor.*bounces, but a level can break/);
    expect(words('memoryOrders')).toMatch(/orders.*that price.*orders often wait near it/);
    // Lesson 38: a band, a round number, a flipped floor and the two counts
    expect(words('levelBand')).toMatch(/zone.*a band, not a line/);
    expect(words('roundNumber')).toMatch(/round number.*price near a round number/);
    expect(words('flipZone')).toMatch(/old floor.*a floor can turn into a ceiling/);
    expect(words('countBarsRound')).toMatch(/12\.2%.*9\.9%.*what luck gives, 10\.0%/);
    expect(words('countBarsHold')).toMatch(/53%.*52%.*37%.*44%.*a small, overlapping sample/);
    // Lesson 39: a close over the line, through and back, a retest, stops past a level and our two counts
    expect(words('closeAbove')).toMatch(/close.*ceiling.*a close beyond the line/);
    expect(words('breakBack')).toMatch(/through.*back under.*through, then back under/);
    expect(words('breakRetest')).toMatch(/retest.*a return to the old level/);
    expect(words('stopsBeyond')).toMatch(/stop.*made up: stops wait past a level/);
    expect(words('countBarsBreak')).toMatch(
      /25 of 40 false.*under 1% beyond.*20 of 55 false.*1% or more beyond.*All: 45 of 95 \(47%\).*our own test; a small sample/
    );
    expect(words('volumeBreaks')).toMatch(
      /2\.60x.*Solana.*1\.42x.*Bitcoin.*usual: 1x.*the five days before/
    );
    expect(words('peekLevelPlan')).toMatch(
      /Bounce.*or break.*Stop.*beyond.*Target.*at next.*Skip.*the middle/
    );
    expect(words('levelTrade')).toMatch(
      /\?.*out.*in.*stop.*ceiling zone.*floor zone.*in, stop and out from the zones/
    );
    expect(words('slopingFloor')).toMatch(/close under.*a rising floor is still a band/);
    // Lesson 41: a dip against a turn and a bounce in a fall, behind one fence, and our count
    expect(words('dipOrTurn')).toMatch(
      /a dip in a climb.*a bounce in a fall.*fence.*a close beyond.*the fence: the last swing point/
    );
    expect(words('countBarsBounce')).toMatch(
      /40 big bounces.*19 of 40.*under again.*9 of 40.*past peak.*12 of 40.*neither.*our recipe: small, overlapping/
    );
    // Lesson 42: the four-part loop, the seasons, volume per part and the parts' lengths
    expect(words('cycleLoop')).toMatch(
      /base.*climb.*stall.*fall.*Bitcoin, 5 July to 18 August 2026:.*61,308.80 to 66,968.50/
    );
    expect(words('seasons')).toMatch(
      /winter.*base.*spring.*climb.*summer.*stall.*autumn.*fall.*a map, not a calendar/
    );
    expect(words('cycleLengths')).toMatch(
      /45.*base.*34.*climb.*37.*stall.*53 so far.*fall.*no calendar, no fixed length/
    );
    // Lesson 43: the lean's road and flip price, its three leans, the falling line and our count
    expect(words('leanBend')).toMatch(/flip price.*a lean, until the flip price/);
    expect(words('flipSteps')).toMatch(
      /Up.*Neutral.*Down.*up to neutral.*first close under the last low.*neutral to down.*a lower high and a lower low.*down to neutral.*close over the last lower high.*neutral to up.*a higher high and a higher low/
    );
    expect(words('downLine')).toMatch(/first high.*second high.*two highs draw the line/);
    expect(words('countBarsLean')).toMatch(
      /14 of 32.*5% up first.*18 of 32.*5% down first.*37.*35.*37, 35 of 73.*last two.*small, overlapping sample/
    );
    // Lesson 44: the three small charts and the three questions under them
    expect(words('addedThree')).toMatch(
      /Which\s*part\?Dip or\s*turn\?My\s*lean\?the same read, three times/
    );
    // Lesson 45: a made-up double top measured twice, a made-up head and shoulders, and our count
    expect(words('measuredMove')).toMatch(
      /top 60.00.*top 59.00.*neckline 52.00.*target 44.00.*8.00.*8.00.*SunCoin, made up/
    );
    expect(words('measuredMoveUp')).toMatch(
      /low 44.00.*low 45.00.*neckline 52.00.*target 60.00.*8.00.*8.00.*SunCoin, made up/
    );
    expect(words('headShoulders')).toMatch(
      /left shoulder.*head.*right shoulder.*neckline.*SunCoin, made up/
    );
    expect(words('countBarsNecklines')).toMatch(
      /85 closes beyond a neckline.*47 of 85.*ours.*56%.*random.*41 of 85.*ours.*50%.*any day.*reached the target.*20 days later.*our recipe: small, overlapping/
    );
    // Lesson 46: the box and two wedges, channel and flag, and our two counts
    expect(words('pauseShapes')).toMatch(/box.*rising\s*wedge.*falling\s*wedge.*SunCoin, made up/);
    expect(words('channelFlag')).toMatch(/channel.*flag.*drawn, not a real chart/);
    expect(words('countBarsPause')).toMatch(
      /broke the same way as the move before.*22 of 42.*a pause.*52%.*1,802 of 3,390.*any day.*53%.*our recipe, overlapping days/
    );
    expect(words('countBarsWedges')).toMatch(
      /Rising wedge broke down: 17 of 22.*77%.*65%.*Falling wedge broke up: 12 of 18.*67%.*60%.*Reached the target: 23 of 40.*58%.*63%.*20 days on, textbook way: 15 of 40.*38%.*50%.*ours amber, a random day grey/
    );
    // Lesson 47: three made-up triangles, one triangle's two lines and the way out, and our count
    expect(words('triangleTrio')).toMatch(
      /Ascending.*Descending.*Symmetrical.*Made up: the lines decide the name/
    );
    expect(words('triangleLines')).toMatch(
      /floor or ceiling.*Lessons 37 and 38.*trend line.*Lesson 32.*a close beyond.*Lesson 39/
    );
    expect(words('countBarsTriangles')).toMatch(
      /Ascending went up: 8 of 19.*42%.*46%.*Descending went down: 4 of 10.*40%.*49%.*Target reached: 23 of 36.*64%.*56%.*our rule, three coins:.*small, overlapping samples/
    );
    // Lesson 48: our count of shape breaks, the 90-day lean, and three clouds
    expect(words('countBarsFailed')).toMatch(
      /back inside within five days.*26 of 43.*under 1% beyond.*39 of 122.*1% or more beyond.*All: 65 of 165 \(39%\).*plain 20-day: 723 of 1,304 back across.*ours: small, overlapping days/
    );
    expect(words('countBarsShapeLean')).toMatch(
      /back inside within five days.*31 of 87.*with the 90 days.*33 of 75.*against them.*a small gap: a question, not a rule/
    );
    expect(words('cloudFaces')).toMatch(/a cloud.*a face\?.*a cloud.*the cloud never promised one/);
    // Lesson 49: a made-up line from candles, a window of closes, a season, the four jobs, and our count
    expect(words('fromCandles')).toMatch(
      /candles in, one line out.*same candles, same settings, same line/
    );
    expect(words('windowSlide')).toMatch(
      /the last 20 closes.*oldest out.*newest in.*add the 20, divide by 20.*one place a day: the line moves/
    );
    expect(words('seasonLine')).toMatch(
      /daily temperature.*season.*the season, not tomorrow’s weather/
    );
    expect(words('indicatorKinds')).toMatch(
      /Trend.*which way\?.*Momentum.*how fast\?.*Volume.*how many\?.*Volatility.*how wide\?.*this lesson’s lines: trend/
    );
    expect(words('countBarsCross')).toMatch(
      /price higher 10 days later.*50%.*53\.8%.*Cross up.*28 of 52.*57\.7%.*Cross down.*30 of 52.*51\.4%.*Any day.*1,010 of 1,966.*our count, overlapping days/
    );
    // Lesson 50: a line that runs late, a vane and a windmill, the weight of each close, the price of waiting
    expect(words('earlyLate')).toMatch(
      /price.*lagging line: late.*leading line: more false alarms/
    );
    expect(words('windVanes')).toMatch(
      /5.*50.*swings at every gust.*turns late, steadily.*a line’s length is its weight/
    );
    expect(words('weightBars')).toMatch(
      /how much each close counts.*5-day line.*0\.2 each.*20-day line.*0\.05 each.*20-day EMA.*0\.095 to 0\.014.*newest on the right/
    );
    expect(words('lagBars')).toMatch(
      /5-day line.*2 days, 28% of the climb gone.*20-day line.*7 days, 40%.*50-day line.*11 days, 45%.*Bitcoin, about 30 lows, hindsight/
    );
    // Lesson 51: price and the crowd
    expect(words('climbVolume')).toMatch(
      /closes 70,743 to 82,216.*avg 11,440.*avg 7,380.*drawn from real numbers;.*the app draws no volume bars/
    );
    expect(words('shopDoor')).toMatch(
      /price.*what one pays.*volume.*how much leaves.*the shop shelf/
    );
    expect(words('obvSteps')).toMatch(
      /day.*close.*volume.*total.*4 May.*79,861.*\+11,030.*11,030.*7 May.*80,012.*−8,293.*17,739.*8 May.*25,373.*up adds, down takes away/
    );
    expect(words('obvPanel')).toMatch(
      /Bitcoin, 12 Aug.*55,500 BTC under.*LINK, 8 Aug.*2\.6 million under.*dashed: the total’s early high/
    );
    expect(words('vwapPull')).toMatch(
      /VWAP: pulled to the big crowd.*grey dashed: a plain average/
    );
    expect(words('oneOpinion')).toMatch(
      /3 lines, 1 opinion.*a price line,.*a crowd line.*mix kinds: price, crowd.*and keep your plan/
    );
    expect(words('countBarsCrowd')).toMatch(
      /higher 5 days later.*57\.4.*39\.5.*BTC.*67\.1.*59\.4.*SOL.*50\.0.*46\.0.*LINK.*amber: loud day, grey: quiet day.*dashed: every 20-day high close.*12 comparisons, 10 lean this way/
    );
    // Lesson 52: the ladder, the Fibonacci row, the split of climbs and the count of dip depths
    expect(words('ladderDip')).toMatch(
      /23\.6%.*38\.2%.*50%.*61\.8%.*78\.6%.*high.*low.*dip.*lines at shares of the climb/
    );
    expect(words('fibNumbers')).toMatch(
      /each is the sum of the two before.*1.*1.*2.*3.*5.*8.*13.*21.*34.*55.*89.*34 ÷ 55 ≈ 0\.618.*21 ÷ 55 ≈ 0\.382.*0\.5 is just half.*arithmetic, not a law of markets/
    );
    expect(words('legSplit')).toMatch(
      /411 climbs of at least 10%.*129.*282.*129 \(31%\): the low broke.*282 \(69%\): the low held.*BTC, SOL, LINK, daily, since 2021/
    );
    expect(words('dipDepths')).toMatch(
      /282 dips that held the low.*1.*2.*12.*32.*41.*35.*43.*54.*31.*31.*none.*all.*how much was given back.*five marks.*moved 4 points/
    );
    // Lesson 53: a line beside an old floor, and our line-up count
    expect(words('lineUp')).toMatch(/far from it.*lines up.*old floor, a band/);
    expect(words('lineBars')).toMatch(
      /dip low within 1% of the level.*Lined up: 59 of 289.*20\.4%.*Not lined up: 53 of 360.*14\.7%.*most dips ended elsewhere:.*80% and 85%/
    );
    // Lesson 54: the first move copied up, our count of targets reached, coins sold in two pieces
    expect(words('extProject')).toMatch(
      /1\.0.*1\.272.*1\.618.*copy.*high.*low.*dip low.*first move, copied up/
    );
    expect(words('targetBars')).toMatch(
      /target before a close under the dip low.*1\.0.*48%.*1\.272.*41%.*1\.618.*32%.*white tick: a stop that sells on a touch.*of 282 dips, within 120 days.*how often reached, not a win rate/
    );
    expect(words('scaleOut')).toMatch(
      /sell at 70\.00.*sell at 75\.44.*one stop at 47\.00 under both.*two pieces, two targets/
    );
    // Lesson 55: a gap over ten candles, a speedometer, the 0 to 100 dial with and without its marks, 14 real changes, our count
    expect(words('pushGauge')).toMatch(/gap.*10 ago.*now.*now minus 10 ago/);
    expect(words('speedometer')).toMatch(/now.*the road ahead.*is not on the dial.*how fast now/);
    expect(words('rsiGauge')).toMatch(
      /all down.*all up.*even.*0 = all down, 100 = all up.*share of the movement that was up/
    );
    expect(words('rsiGauge')).not.toMatch(/30|70/);
    expect(words('rsiMarks')).toMatch(/30.*70.*all down.*all up.*even.*the 30 and 70 marks/);
    const changes = words('upDownBars');
    expect(changes).toContain('Bitcoin, 14 daily changes');
    for (const figure of [
      '334.60',
      '595.60',
      '40.10',
      '55.10',
      '929.10',
      '376.70',
      '112.30',
      '2.60',
      '446.30',
      '45.90',
      '184.60',
      '1,632.70',
      '192.80',
      '4,612.40',
    ]) {
      expect(changes, figure).toContain(figure);
    }
    // Seven up days in green above the line, seven down days in red below it
    const bars = render(<LessonArt id="upDownBars" />).container;
    expect(bars.querySelectorAll('rect[class*="up"]')).toHaveLength(7);
    expect(bars.querySelectorAll('rect[class*="down"]')).toHaveLength(7);
    expect(words('countBarsRsi')).toMatch(
      /higher 10 days later.*67\.9.*50\.6.*BTC.*57\.9.*47\.7.*SOL.*56\.8.*47\.2.*LINK.*amber: after RSI over 70, grey: any day.*days overlap: a tendency, not a rule/
    );
    // Lesson 56: two lines and the gap between them, two runners, our count of signal crosses
    expect(words('macdParts')).toMatch(
      /fast.*slow.*fast minus slow.*0.*the gap, drawn as one line/
    );
    expect(words('twoRunners')).toMatch(/the gap.*sprinter.*jogger.*one track, one gap/);
    expect(words('countBarsMacd')).toMatch(
      /higher 10 days later.*52\.2.*Cross up.*55\.1.*Cross down.*50\.9.*Any day.*Bitcoin, daily closes.*days overlap: a tendency, not a rule/
    );
    // Lesson 57: two thermometers, the two panes' fallback, our count after both lines lean the same way
    expect(words('twoThermometers')).toMatch(/22.*24.*one room.*same air|same air.*22.*24/);
    expect(words('clashPanes')).toMatch(
      /RSI 80\.1.*MACD gap.*still wider.*two lines, two readings/
    );
    expect(words('countBarsAgree')).toMatch(
      /higher 10 days later.*55.*48.*52.*BTC.*50.*48.*48.*SOL.*44.*48.*47.*LINK.*amber: both up, white: both down.*grey: any day.*days overlap: a tendency, not a rule/
    );
    // Lesson 58: four closes round their average, three lines round made-up candles, 100 squares, our count after a first close beyond a line
    expect(words('distanceBars')).toMatch(
      /SunCoin, made up.*96.*104.*96.*104.*average 100: every close is 4 away/
    );
    expect(words('bandLines')).toMatch(
      /three lines round the price.*top, middle and bottom line.*close: calm, far apart: wild/
    );
    expect(words('bandsInside')).toMatch(/87 inside.*13 outside.*of 100 closes.*3 coins/);
    const squares = render(<LessonArt id="bandsInside" />).container;
    expect(squares.querySelectorAll('rect[class*="amber"]')).toHaveLength(87);
    expect(squares.querySelectorAll('rect[class*="muted"]')).toHaveLength(13);
    expect(words('countBarsBands')).toMatch(
      /after a first close beyond a line.*44\.7.*33\.9.*back to middle.*in 10 days.*62\.1.*53\.7.*next close.*also beyond.*over the top line.*white: under the bottom line.*132 and 121 events/
    );
    // Lesson 59: our counts after a squeeze, and after a first close beyond a band; a made-up squeeze with two ways out
    expect(words('countBarsSqueeze')).toMatch(
      /wider swings in the next 10 days.*74\.5.*after a.*squeeze.*80\.4.*any very.*calm stretch.*48\.5.*any.*day.*47 squeezes, 3 coins.*a squeeze spots a calm, not a special one/
    );
    expect(words('countBarsPoke')).toMatch(
      /first close beyond a band.*36.*back inside.*66\.7.*further on.*50\.2.*any first.*amber: after a squeeze \(45\).*grey: any first close beyond a band \(253\).*a small lean, not a rule/
    );
    expect(words('squeezeExits')).toMatch(
      /three lines round the price.*top, middle and bottom line.*same calm, two ways out/
    );
    const exits = render(<LessonArt id="squeezeExits" />).container;
    // Five calm candles (three up, two down), four candles climbing and four falling
    expect(exits.querySelectorAll('g[class*="up"]').length).toBe(3 + 4);
    expect(exits.querySelectorAll('g[class*="down"]').length).toBe(2 + 4);
    // Lesson 60: our count of a flat 3% stop, three distances, fourteen days smoothed, our counts of stops and targets, a stop sum, Bitcoin's real days
    expect(words('fixedStops')).toMatch(
      /a stop 3% under the close.*54.*Bitcoin.*75.*Solana.*75.*LINK.*reached within 5 days.*the same 3%, three very different coins/
    );
    expect(words('trueRange')).toMatch(
      /SunCoin, made up.*4\.00.*high.*− low.*6\.00.*high −.*close.*−2\.00.*close.*− low.*the biggest counts: 6\.00/
    );
    expect(words('atrSmooth')).toMatch(
      /14 true ranges and one wild day, made up.*one wild day lifts the line a little.*by a 14th of how far it beat the line/
    );
    expect(words('atrStops')).toMatch(
      /1, 2 or 3 × ATR.*44\.4.*1 × ATR.*15\.7.*2 × ATR.*6\.0.*3 × ATR.*reached within 5 days, 5,603 days/
    );
    expect(words('atrStopSum')).toMatch(
      /SunCoin, made up.*ATR 4\.36.*ATR 4\.36.*entry 100\.00.*stop 91\.28.*stop 2 × ATR below the entry.*before fees and any fill below the stop/
    );
    expect(words('countBarsTarget')).toMatch(
      /touched within 5 days.*43\.4.*target.*44\.4.*stop.*16\.6.*15\.7.*a distance, not an edge.*3 coins, 5,603 days/
    );
    expect(words('atrBars')).toMatch(/Bitcoin, 1 to 6 December 2026.*bars: true range · line: ATR/);
    // Six candles over six bars of true range, and one line through the six ATR values
    const real = render(<LessonArt id="atrBars" />).container;
    expect(real.querySelectorAll('g[class*="up"], g[class*="down"]')).toHaveLength(6);
    expect(real.querySelectorAll('path[class*="amber"]')).toHaveLength(1);
    // Fourteen short bars and one tall one
    expect(
      render(<LessonArt id="atrSmooth" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(15);
    // Lesson 61: a zone top with a close over it and a wick over it, our count of buying the return
    expect(words('entryTrigger')).toMatch(
      /zone top.*close above:.*trigger met.*wick only:.*not yet.*one event, written before/
    );
    expect(words('countBarsReturn')).toMatch(
      /10-day return a confirmed break, in %.*\+1\.1.*no fill = 0.*\+1\.8.*buy at the.*close.*before fees; our recipe.*overlapping days.*three coins/
    );
    const trigger = render(<LessonArt id="entryTrigger" />).container;
    // Two candles, both up: one closes over the line, one only pokes a wick over it
    expect(trigger.querySelectorAll('g[class*="up"]')).toHaveLength(2);
    // Lesson 62: a candle before and after its close, our count of early against waiting, two rows of coins
    expect(words('earlyOrProof')).toMatch(
      /level.*early:.*before the close.*proof:.*after the close/
    );
    expect(words('countBarsEarly')).toMatch(
      /average 10-day return a push.*\+1\.5.*buy at the.*level, best case.*\+1\.4.*close above.*before fees; our recipe.*167 pushes.*three coins/
    );
    expect(words('splitEntry')).toMatch(
      /first piece,.*early.*second piece,.*after the close.*average cost.*one stop price under both/
    );
    // Two rows of three coins, one up candle for the early-or-proof picture
    expect(
      render(<LessonArt id="splitEntry" />).container.querySelectorAll('circle[class*="body"]')
    ).toHaveLength(6);
    expect(
      render(<LessonArt id="earlyOrProof" />).container.querySelectorAll('g[class*="up"]')
    ).toHaveLength(1);
    // Lesson 63: four ways joined to their orders, a limit that misses by a hair, a cancel rule
    expect(words('orderMap')).toMatch(
      /break, turn.*market buy.*after the close.*return, floor.*limit buy.*waits below the price.*early break.*stop buy.*Perpetual only/
    );
    expect(words('limitMiss')).toMatch(
      /107\.30 to 107\.60.*107\.50 fills.*low.*107\.37 no fill.*gap 0\.05.*gap enlarged/
    );
    expect(words('cancelRule')).toMatch(
      /cancel after 5 days.*cancel if price trades up to 118\.25.*10% over the limit, unfilled.*limit buy 107\.50, waiting.*our examples, not a rule/
    );
    // Five day boxes, one down candle on the strip
    expect(
      render(<LessonArt id="cancelRule" />).container.querySelectorAll('rect[class*="stroke"]')
    ).toHaveLength(5);
    expect(
      render(<LessonArt id="limitMiss" />).container.querySelectorAll('g[class*="down"]')
    ).toHaveLength(1);
    // Lesson 64: what the lesson covers, our count of big jumps, three clocks, a map before a street view, our count of the bigger clock
    expect(words('countBarsJumps')).toMatch(
      /higher 10 days later, in %.*5% jump.*47\.4.*8% jump.*44\.0.*10% jump.*44\.9.*any day: 48\.4.*our recipe; overlapping days.*three coins, Bybit spot/
    );
    expect(words('clockFlips')).toMatch(
      /signals per 100 days of one coin.*hourly.*75\.4.*flipped back 47\.8%.*4-hour.*18\.4.*flipped back 44\.9%.*daily.*2\.9.*flipped back 40\.2%.*three coins; one rule; our recipe.*daily sample is small/
    );
    expect(words('topDownMap')).toMatch(
      /daily: levels and swings.*zone.*swing low.*entry here.*hourly: place the entry/
    );
    expect(words('countBarsMap')).toMatch(
      /hourly breaks that flipped back, in %.*39\.7.*already over.*daily 20-day high.*48\.3.*more than 3%.*under it.*flip-back test; our recipe.*a tilt, not a filter/
    );
    // Eight daily candles and six hourly ones on the map; three bars for the jumps and the clocks, two for the bigger clock
    const map = render(<LessonArt id="topDownMap" />).container;
    expect(map.querySelectorAll('g[class*="up"], g[class*="down"]')).toHaveLength(14);
    expect(
      render(<LessonArt id="countBarsJumps" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(3);
    expect(
      render(<LessonArt id="clockFlips" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(3);
    expect(
      render(<LessonArt id="countBarsMap" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(2);
    // Lesson 65: what the lesson covers, a level with room and a stop under it, our count of stop room
    expect(words('stopRoom')).toMatch(
      /level.*stop.*room.*an ordinary wick reaches the level.*and stops short of the stop/
    );
    expect(words('countBarsRoom')).toMatch(
      /touched within 10 days, of 125.*74%.*at the.*level.*93.*61%.*0\.5 range.*76.*44%.*1 range.*55.*26%.*2 ranges.*32.*daily lows; fills at the stop price.*our recipe; overlapping days.*any day, 1\.7% under: 86%/
    );
    // Four bars, and two candles that dip under the level and stop short of the stop
    expect(
      render(<LessonArt id="countBarsRoom" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(4);
    expect(
      render(<LessonArt id="stopRoom" />).container.querySelectorAll(
        'g[class*="up"], g[class*="down"]'
      )
    ).toHaveLength(2);
    // Lesson 66: what the lesson covers, one buy and four ways out, a stop and a target, our count of four exits
    expect(words('exitFour')).toMatch(
      /Buy.*Target: price rises.*the exchange sells.*Stop: price falls.*the exchange sells.*Sign: a close under.*you sell by hand.*Clock: day 10.*you sell by hand/
    );
    expect(words('exitPairPlain')).toMatch(
      /Take-profit.*sell above.*Stop-loss.*sell below.*or.*your coins.*locked, one lock.*one fires, the other is cancelled/
    );
    expect(words('countBarsExits')).toMatch(
      /average a trade, %.*\+0\.65.*stop and.*target.*worst.*−4\.0.*\+0\.34.*with the.*sign.*\+1\.29.*stop.*only.*\+1\.72.*clock.*only.*worst.*−33\.5.*before fees; daily lows and highs.*stops fill at their price.*our recipe; overlapping days/
    );
    // Four bars, and four rows of ways out
    expect(
      render(<LessonArt id="countBarsExits" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(4);
    expect(
      render(<LessonArt id="exitFour" />).container.querySelectorAll('rect[class*="panel"]')
    ).toHaveLength(4);
    // Lesson 67: a ratchet, our counts of five ways to exit, a stop at the entry price, how you move a stop here
    expect(words('ratchetStop')).toMatch(/stop.*up only.*never down.*one click at a time/);
    expect(words('countBarsTrail')).toMatch(
      /average a buy, %.*\+3\.4.*23%.*\+2\.2.*28%.*\+2\.7.*27%.*\+3\.3.*19%.*\+0\.7.*39%.*125 buys, three coins, 30 days.*ended above the buy/
    );
    expect(words('countBarsRuns')).toMatch(
      /3\.4.*0\.7.*2\.2.*0\.4.*2\.7.*0\.5.*3\.3.*1\.1.*5,525 buys/
    );
    expect(words('countBarsEntry')).toMatch(
      /53 buys 4% up first.*\+13\.6.*\+13\.2.*\+3\.7 against 0\.0/
    );
    expect(words('entryStop')).toMatch(/fees.*buy 100\.00.*stop 100\.00.*−1\.00.*after both fees/);
    expect(words('moveStop')).toMatch(
      /On Spot.*On USDT Perpetual.*by hand: no trailing order here/
    );
    expect(
      render(<LessonArt id="countBarsTrail" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(5);
    expect(
      render(<LessonArt id="countBarsRuns" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(10);
    // Lesson 68: what the lesson covers, one pair drawn big, the four kinds, our count of the RSI kinds
    expect(words('divergenceOne')).toMatch(/price.*the line.*higher high, lower line/);
    expect(words('divergenceKinds')).toMatch(/price on top, the line under it/);
    expect(words('countBarsDivergence')).toMatch(
      /% higher \(left\), % lower \(right\).*regular.*bullish.*32\.6.*14 of 43.*hidden.*bullish.*50\.0.*35 of 70.*regular.*bearish.*55\.8.*29 of 52.*hidden.*bearish.*50\.0.*31 of 62.*any day 48\.5.*any day 51\.4.*RSI, three coins, ten days later.*overlapping days/
    );
    expect(
      render(<LessonArt id="countBarsDivergence" />).container.querySelectorAll(
        'rect[class*="body"]'
      )
    ).toHaveLength(4);
    // Four pairs, two white and two amber dots each
    expect(
      render(<LessonArt id="divergenceKinds" />).container.querySelectorAll('circle[r="3.5"]')
    ).toHaveLength(16);
    expect(
      render(<LessonArt id="divergenceOne" />).container.querySelectorAll('circle[r="3.5"]')
    ).toHaveLength(4);
    // Lesson 69: what the lesson covers, a zone with its wrong price and equal odds, our count near an old high
    expect(words('placeNotOdds')).toMatch(
      /proves it wrong.*zone.*line.*odds: same.*at a zone.*anywhere.*SunCoin, made up/
    );
    expect(words('countBarsPlace')).toMatch(
      /closed lower.*near,.*divergence.*42\.9.*12 of 28.*further,.*70\.8.*17 of 24.*near, plain.*higher highs.*55\.6.*30 of 54.*any day 51\.4.*RSI, three coins, ten days later.*before fees; small sets.*no sign a place helped/
    );
    expect(
      render(<LessonArt id="countBarsPlace" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(3);
    expect(
      render(<LessonArt id="placeNotOdds" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(2);
    // Lesson 70: what the lesson covers, five kinds of clue, the five we count, our count of stacked clues
    expect(words('clueSources')).toMatch(
      /a place.*a shape.*a candle.*a line’s reading.*a bigger clock.*plan.*five kinds of clue/
    );
    expect(words('clueCount')).toMatch(
      /a place.*floor.*a candle.*hammer.*a line’s reading.*RSI, histogram,.*divergence.*a shape.*weekly chart.*not counted.*three of our five counted clues.*come from one line/
    );
    expect(words('countBarsStack')).toMatch(
      /closed higher.*no clues.*48\.9.*1,418 of.*2,901.*1 clue.*49\.8.*766 of.*1,537.*2 clues.*45\.5.*385 of.*846.*3 or more.*45\.1.*83 of.*184.*any day 48\.5.*three coins, ten days later.*before fees; our recipe.*more clues, fewer days/
    );
    expect(
      render(<LessonArt id="countBarsStack" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(4);
    // Lesson 71: what the lesson covers, the eight steps of the reading order
    expect(words('readOrder')).toMatch(
      /1\. weekly chart.*2\. the place.*3\. a shape.*4\. line’s two points.*5\. a candle.*6\. trigger, order.*7\. stop and room.*8\. target and size.*one fixed.*order/
    );
    expect(
      render(<LessonArt id="readOrder" />).container.querySelectorAll('rect[class*="panel"]')
    ).toHaveLength(9);
    // Lesson 72: what the lesson covers, two coins with one chart, a chart beside a fact sheet, four questions, a ladder of sources, can and cannot, the note
    expect(words('priceAndThing')).toMatch(
      /BrightCoin.*PlumCoin.*team.*app.*plan.*a logo only.*both made up/
    );
    expect(words('chartVsFacts')).toMatch(
      /the price’s past.*what it does.*how many exist.*who uses it.*the coin’s facts/
    );
    expect(words('behindQuestions')).toMatch(
      /1.*What does.*it do\?.*2.*How many.*exist\?.*3.*When do locked.*coins open\?.*4.*Who really.*uses it\?/
    );
    expect(words('sourceLadder')).toMatch(
      /docs, code, the chain.*a post repeating it.*a rumour.*start here.*read on: write the date/
    );
    expect(words('canCannot')).toMatch(
      /a fact can say.*what the coin is.*what changes slowly.*a fact cannot say.*tomorrow’s price.*buy or sell/
    );
    expect(words('factNote')).toMatch(
      /1\. the fact.*2\. the date you read it.*3\. where you read it.*and: what would change my mind/
    );
    // Three ticks in the fact sheet, two in the can box, two crosses in the cannot box
    expect(
      render(<LessonArt id="chartVsFacts" />).container.querySelectorAll('path[d^="M2"]')
    ).toHaveLength(3);
    expect(
      render(<LessonArt id="behindQuestions" />).container.querySelectorAll(
        'circle[class*="badge"]'
      )
    ).toHaveLength(4);
    // Lesson 73: what the lesson covers, two price tags, three counts, five coins' rules, the ledger's pay, the schedule, a burn, old numbers, two sizes, a bar half out
    expect(words('priceTags')).toMatch(
      /bigger\?.*MintCoin.*1\.00 USDT.*bigger\?.*OakCoin.*100\.00 USDT.*\?.*both made up/
    );
    expect(words('threeCounts')).toMatch(
      /max supply.*the most that can ever exist.*total supply.*made so far.*circulating supply.*out now/
    );
    expect(words('supplyRules')).toMatch(
      /Bitcoin · its code.*halves every 210,000 blocks.*Avalanche · its FAQ.*720 million cap.*XRP · xrpl\.org.*100 billion at the start.*Ethereum · ethereum\.org.*no maximum stated on its page.*Dogecoin · its code.*10,000 new coins a block.*read 22 December 2026/
    );
    expect(words('newCoinsFlow')).toMatch(/ledger.*new coins.*fees.*keepers/);
    expect(words('supplyCurve')).toMatch(
      /new coins in each step, millions.*10\.5.*to 2012.*5\.25.*to 2016.*2\.625.*to 2020.*1\.3125.*to 2024.*next.*out in all, millions:.*10\.5, 15\.75, 18\.375, 19\.6875.*210,000 blocks, about four years/
    );
    expect(words('burnRule')).toMatch(/Ethereum: a base fee.*XRP, Avalanche: fees/);
    expect(words('oldNumbers')).toMatch(
      /Bitcoin’s reward a block.*6\.25 before 20 April 2024.*3\.125 since.*New ether a day.*the Merge, September 2022.*down about 88%.*read the date on every page/
    );
    expect(words('capSizes')).toMatch(
      /MintCoin: 1\.00 × 5,000 million.*= 5,000 million.*OakCoin: 100\.00 × 20 million.*= 2,000 million.*Bitcoin at the 20 December close:.*about 934\.85 billion USDT.*made up/
    );
    expect(words('halfOut')).toMatch(
      /SunCoin: 2\.00 USDT.*1,000 million will ever exist.*500 million.*out.*500 million.*not out yet/
    );
    // Lesson 74: what the lesson covers, a calendar, 36 months, a split, Arbitrum's split, a piece's size, two views of the closes
    expect(words('unlockCalendar')).toMatch(
      /100 million.*SunCoin unlock.*on Friday!.*no source.*SunCoin is made up/
    );
    expect(words('vestingGrid')).toMatch(
      /year 1: 12 months, nothing opens.*year 2: month 13 is the first piece.*year 3: month 36 is the last piece.*one piece at each month’s end/
    );
    expect(words('splitBar')).toMatch(
      /SunCoin: 1,000 million coins.*40%.*24%.*20%.*16%.*40% community · 24% team.*20% early backers · 16% project fund.*made up/
    );
    expect(words('arbSplit')).toMatch(
      /vote-run fund \(DAO\) 35\.28%.*team, contributors, advisors 26\.94%.*investors 17\.53%.*users, given free 11\.62%.*Arbitrum Foundation 7\.5%.*other DAOs, free 1\.13%.*read 22 Dec 2026.*striped: on a vesting lock.*not a coin you can trade here/
    );
    expect(words('unlockSize')).toMatch(
      /500 million out.*\+ 100 million = 20% of 500 million.*4,000 million out.*\+ 100 million = 2\.5% of 4,000 million.*each long bar is the coins already out/
    );
    expect(words('unlockDay')).toMatch(
      /16 Mar: first unlock starts.*1: 12 Mar close 2\.017.*2: 13 Mar close 2\.116.*3: 16 Mar close 1\.757.*spot daily closes, UTC.*not a coin you can trade here/
    );
    expect(words('unlockAfter')).toMatch(
      /16 Mar: first unlock starts.*−10\.7%.*−7\.6%.*−1\.9%.*15 Mar: against the 13 Mar close.*18 and 25 Mar: against the 16 Mar close.*not a coin you can trade here/
    );
    // Lesson 75: what the lesson covers, a banner, three bars, six real blocks, addresses and people, a story beside a count, the fact sheet
    expect(words('usersBanner')).toMatch(
      /1,000,000 users!.*no date, link or source.*people\? phones\? payments\? clicks\?.*what was counted\?.*AppCoin is made up/
    );
    expect(words('usageBars')).toMatch(
      /Transactions.*Fees paid.*Active.*addresses.*made-up heights/
    );
    expect(words('sixBlocks')).toMatch(
      /4,434.*3,885.*3,074.*fewest.*8,262.*most.*4,401.*3,892.*blocks 981,087 to 981,092, 21 Dec 2026.*27,948 transactions · 0\.10558 BTC fees.*16:22 to 17:18 UTC.*mempool\.space.*counts include each miner’s payout/
    );
    expect(words('addressVsPerson')).toMatch(
      /one person,.*many addresses.*one address,.*many people.*addresses are not people/
    );
    expect(words('storyOrCount')).toMatch(
      /partnered with.*a big company.*a story.*source · date.*a count.*could a stranger redo it\?/
    );
    expect(words('factSheet')).toMatch(
      /each line: a date and a source.*what it does.*coins out, and the most.*when locked coins open.*how it is used: one count.*what would change my mind/
    );
    // Lesson 76: what the lesson covers, a made-up post, a made-up explorer page, ten made-up days, a share, a count
    expect(words('flowPost')).toMatch(
      /made-up post.*7,500 coins just landed.*on an exchange\. Dump coming\?.*Sell now.*Short it.*Ignore it.*three friends answer at once/
    );
    expect(words('explorerPage')).toMatch(
      /Payment \(made up\).*Spends: 0\.5000 \(earlier payment\).*Pays: 0\.3000 to address A.*Pays: 0\.1990 to address B.*Fee: 0\.0010.*Block time stamp: 14:02 UTC.*made-up values; a real explorer.*shows the same kinds of fields/
    );
    expect(words('flowBars')).toMatch(
      /RiverCoin, made up: daily net flow.*−300.*day 1.*day 10.*above the line in, below it out/
    );
    expect(words('exchangeShare')).toMatch(
      /RiverCoin, made up: 4,000 coins.*600 at labelled exchange addresses.*3,400 elsewhere.*600 ÷ 4,000 = 15%/
    );
    expect(words('countBarsFlow')).toMatch(
      /higher 30 days later.*60%.*50%.*first 20.*40%.*60%.*next 20.*50%.*55%.*all 40.*amber: after exchanges held fewer.*white: after they held more.*RiverCoin, made up · 40 stretches/
    );
    // Lesson 77: three made-up books, two bars, a line over a mark, two scales, two rows of coins, five stretches
    expect(words('stickerBooks')).toMatch(
      /PineCoin, made up: sticker on each book.*8\.00.*ahead.*12\.00.*ahead.*20\.00.*under water.*tag today: 15\.00.*sticker 20\.00 is above today’s price/
    );
    expect(words('realizedCap')).toMatch(
      /PineCoin, made up.*market cap 4,500\.00.*every coin at 15\.00.*realized cap 4,000\.00.*each coin at its sticker.*4,500\.00 ÷ 4,000\.00 = 1\.125/
    );
    expect(words('mvrvLine')).toMatch(
      /MVRV over time.*1\.0.*above 1\.0: worth more than the stickers.*under 1\.0: worth less.*made-up values/
    );
    expect(words('nuplLine')).toMatch(
      /one reading, two scales.*MVRV.*NUPL.*0\.5.*−1.*1.*0.*1\.5.*0\.33.*2.*0\.5.*NUPL = 1 − 1 ÷ MVRV.*an MVRV of 1 is a NUPL of 0/
    );
    expect(words('twoGroups')).toMatch(
      /PineCoin, made up: 15\.00 today.*recent buyers: sticker 14\.00.*close to the price.*older holders: sticker 8\.00.*far under the price/
    );
    expect(words('stretchBars')).toMatch(
      /higher 90 days later.*100%.*40.*60%.*150.*90%.*100.*100%.*10.*50%.*200.*days.*dashed: all days 60%.*PineCoin, made up · 500 days under 1/
    );
    // Lesson 78: three coins, a till, a line over 1.0, an own ratio, a busy and a quiet day, four readings, two pairs of bars
    expect(words('threeCoins')).toMatch(
      /SunCoin, made up.*coin A.*sticker.*6\.00.*today.*9\.00.*up.*coin B.*14\.00.*11\.00.*down.*coin C.*5\.00.*5\.00.*level/
    );
    expect(words('soprTill')).toMatch(
      /spent for.*12\.00 \+ 15\.00 \+ 10\.00.*= 37\.00.*worth before.*10\.00 \+ 20\.00 \+ 8\.00.*= 38\.00.*ratio.*0\.97.*37\.00 ÷ 38\.00/
    );
    expect(words('soprLine')).toMatch(
      /Made-up line, to show the 1\.0 mark.*1\.0.*above 1: more than the last price.*below 1: less/
    );
    expect(words('ownRatio')).toMatch(/Made up.*Sold 45\.00.*Paid 50\.00.*ratio 0\.90/);
    expect(words('thinReading')).toMatch(
      /busy day.*many coins.*near 1\.00.*quiet day.*3 coins \+ 1 old.*1\.56/
    );
    expect(words('chainRead')).toMatch(
      /SunCoin, made up.*MVRV 0\.90.*NUPL −0\.111.*one reading, two scales.*on exchanges: 8%.*net flow: up and down.*none says what comes next/
    );
    expect(words('tvlBars')).toMatch(
      /DefiLlama.*all chains, real.*SunCoin, made up.*1,000 coins.*3 Dec.*66\.10 bn.*5 Dec.*57\.25 bn.*at 10\.00.*10,000\.00.*at 8\.00.*8,000\.00.*down 13\.4%.*down 20%/
    );
    // Lesson 80: two lines, the app against you, five answers, one tagged line, half a journal, two marks on a chart
    expect(words('entryCard')).toMatch(
      /A · Bought SunCoin, lost 15\.61\..*B · SunCoin, 14:00 UTC, made up.*Why in: a break over 8\.15.*In 8\.20, stop 8\.00, target 8\.60.*100 coins, I accept 20\.00.*Why out: worry, sold at 8\.06.*Result: −15\.61 after fees.*Felt: rushed.*Plan kept: 4 yes, exit no/
    );
    expect(words('appVsYou')).toMatch(
      /The app writes.*Only you write.*fills.*stops, targets.*closes, P&L pill.*your reason.*your feeling.*your plan check/
    );
    expect(words('planCheck')).toMatch(
      /five answers, made up.*Entry.*yes.*Stop.*yes.*Size.*yes.*Target.*no.*Exit.*no/
    );
    expect(words('tagStrip')).toMatch(
      /one line, made up.*Bought over 8\.15, calm.*SunCoin.*break.*14 UTC.*the coin · the setup · the hour/
    );
    expect(words('halfJournal')).toMatch(
      /a win, written down.*a loss, left out.*a win, written down.*a loss, left out.*a win, written down.*a loss, left out.*half a journal/
    );
    expect(words('markedChart')).toMatch(/drawn before the click.*entry.*stop/);
    // Six lines of half a journal: three written and three left out, as dashed outlines
    expect(
      render(<LessonArt id="halfJournal" />).container.querySelectorAll('rect[class*="dashed"]')
    ).toHaveLength(3);
    // Lesson 81: Lena's four, twenty results, two accounts, a ruler in R, win side against loss side
    expect(words('threeInFour')).toMatch(
      /Lena, made up.*win.*win.*loss.*win.*start.*now.*wins most, balance lower/
    );
    expect(words('twentyTrades')).toMatch(
      /SunCoin, made up, after fees.*\+38\.00.*−25\.00.*−22\.50.*\+51\.00.*−25\.00.*−18\.00.*\+27\.50.*−25\.00.*−24\.00.*\+70\.00.*−25\.00.*\+62\.50.*−20\.00.*−25\.00.*\+33\.00.*−23\.00.*\+41\.00.*−19\.50.*\+44\.00.*−21\.00.*8 wins 367\.00 · 12 losses 273\.00.*net \+94\.00/
    );
    expect(words('winRateTrap')).toMatch(
      /Made up.*A · 75% won · 6 of 8.*72\.00 − 90\.00 = −18\.00.*B · 40% won · 8 of 20 · \+94\.00/
    );
    expect(words('rLadder')).toMatch(
      /1R = the loss planned, 25\.00.*\+1\.52R.*\+38\.00 win.*0.*−1\.00R.*−25\.00 as planned.*−1\.50R.*−37\.50 past the plan/
    );
    expect(words('expectancyBars')).toMatch(
      /SunCoin, made up.*4\.70 a trade.*win side.*18\.35.*loss side.*13\.65.*33 in 100 to break even.*40 won/
    );
    // The twenty bars: eight up (wins) and twelve down (losses)
    const tradeBars = Array.from(
      render(<LessonArt id="twentyTrades" />).container.querySelectorAll('rect[class*="body"]')
    );
    expect(tradeBars.filter((r) => /up/.test(r.getAttribute('class') ?? ''))).toHaveLength(8);
    expect(tradeBars.filter((r) => /down/.test(r.getAttribute('class') ?? ''))).toHaveLength(12);
    // Lesson 82: the luck ranges, the true rates, the streak odds, the account line, the two tag tables
    expect(words('luckBars')).toMatch(
      /a fair flip, made up.*10 trades · 2 to 8 wins.*20 trades · 6 to 14 wins.*50 trades · 18 to 32 wins.*100 trades · 40 to 60 wins.*400 trades · 180 to 220 wins.*half.*dot: 12 wins in 20/
    );
    expect(words('trueRates')).toMatch(
      /what the list cannot rule out.*9 wins in 20 · about 23% to 68%.*90 wins in 200 · about 38% to 52%.*50%.*dot: the list’s 45%/
    );
    expect(words('lossRunBars')).toMatch(
      /lists of 100 trades with the run.*5 in a row · 50% wins.*81\.0%.*7 in a row · 50% wins.*31\.8%.*5 in a row · 40% wins.*97\.6%.*if trades are independent/
    );
    expect(words('peakAndLow')).toMatch(
      /SunCoin, made up · 20 trades.*1,115\.00 after trade 19.*Peak 1,041\.50.*after trade 4.*Low 977\.00.*after trade 9.*Fall 64\.50 = 6\.19%.*climb back 6\.60%/
    );
    expect(words('tagTable')).toMatch(
      /24 trades.*chased 5 of 6.*83% lost.*others 7 of 18.*39% lost.*luck alone.*15\.5 in 100.*120 trades.*chased 25 of 30.*83% lost.*others 35 of 90.*39% lost.*luck alone.*4 in 100,000/
    );
    // The account line of Lesson 81's 20 results from 1,000.00: the peak after trade 4, the low after 9, 1,115.00 after 19, the end 1,094.00
    const results = [
      38, -25, -22.5, 51, -25, -18, 27.5, -25, -24, 70, -25, 62.5, -20, -25, 33, -23, 41, -19.5, 44,
      -21,
    ];
    const account = results.reduce<number[]>((a, r) => [...a, a[a.length - 1] + r], [1000]);
    expect([account[4], account[9], account[19], account[20]]).toEqual([1041.5, 977, 1115, 1094]);
    expect(Math.max(...account.slice(0, 10))).toBe(1041.5);
    expect(Math.round(((1041.5 - 977) / 1041.5) * 10000) / 100).toBe(6.19);
    expect(Math.round((64.5 / 977) * 10000) / 100).toBe(6.6);
    // Zoe's tables: 5 of 6 against 7 of 18, 25 of 30 against 35 of 90 (83% and 39%, a gap of 0.44)
    expect([5 / 6, 7 / 18, 25 / 30, 35 / 90].map((v) => Math.round(v * 100))).toEqual([
      83, 39, 83, 39,
    ]);
    expect(Math.round((5 / 6 - 7 / 18) * 100) / 100).toBe(0.44);
    // The ranges as a share of the trades, and the bars on the picture's line
    expect([6 / 20, 14 / 20, 180 / 400, 220 / 400]).toEqual([0.3, 0.7, 0.45, 0.55]);
    expect(
      render(<LessonArt id="luckBars" />).container.querySelectorAll('rect[class*="amber"]')
    ).toHaveLength(5);
    expect(
      render(<LessonArt id="tagTable" />).container.querySelectorAll('rect[class*="down"]')
    ).toHaveLength(4);
    // Lesson 83: two plans, a sheet of five lines, ten trades in R, one real trade as three lines
    expect(words('ruleOrFeel')).toMatch(
      /Zoe’s plan.*buy when it.*looks strong.*Mia’s plan.*a close above the.*highest price of.*the 20 days before.*then buy at.*the next open.*same chart, two plans/
    );
    expect(words('ruleSheet')).toMatch(
      /1 Trigger \(Lesson 61\).*2 Stop \(Lesson 65\).*3 Exit \(Lesson 66\).*4 Size \(Lesson 17\).*5 What I skip.*same.*trades.*one sheet, two readers/
    );
    expect(words('tradeTally')).toMatch(
      /SunCoin, made up, in R.*−1.*\+2.*−1.*−1.*\+2.*−1.*\+1\.5.*−1.*−1.*\+2.*wins \+7\.5R · losses −6\.0R.*total \+1\.5R.*line: the running total/
    );
    expect(words('julyTrade')).toMatch(
      /Bitcoin, 10 July 2025, before fees.*Target 120,156\.80.*Entry 111,256\.30.*Stop 106,806\.05.*\+2\.00R.*−1\.00R.*twice as far/
    );
    // Ten bars: four wins (green) and six losses (red), and the sums the card says
    const tally = Array.from(
      render(<LessonArt id="tradeTally" />).container.querySelectorAll('rect[class*="body"]')
    );
    expect(tally.filter((r) => /up/.test(r.getAttribute('class') ?? ''))).toHaveLength(4);
    expect(tally.filter((r) => /down/.test(r.getAttribute('class') ?? ''))).toHaveLength(6);
    const rs = [-1, 2, -1, -1, 2, -1, 1.5, -1, -1, 2];
    expect([
      rs.filter((r) => r > 0).reduce((a, b) => a + b),
      rs.filter((r) => r < 0).reduce((a, b) => a + b),
      rs.reduce((a, b) => a + b),
    ]).toEqual([7.5, -6, 1.5]);
    // The trade's lines: 111,256.30 × 0.96 and × 1.08, the target twice as far as the stop
    expect([
      Math.round(111_256.3 * 0.96 * 100) / 100,
      Math.round(111_256.3 * 1.08 * 100) / 100,
      Math.round((120_156.8 - 111_256.3) * 100) /
        100 /
        (Math.round((111_256.3 - 106_806.05) * 100) / 100),
    ]).toEqual([106_806.05, 120_156.8, 2]);
    // Lesson 84: two real days, four log rows, the gap to the level, 63 trades, three coins, ranges, the fall
    expect(words('twoTrades')).toMatch(
      /10 Jul 2025.*Target 120,156\.80.*Buy 111,256\.30.*Stop 106,806\.05.*target hit: \+2\.00R.*17 Sep 2025.*Target 126,135\.90.*Buy 116,792\.50.*Stop 112,120\.80.*stop hit: −1\.00R.*the same rule, two real days/
    );
    expect(words('tradeLog')).toMatch(
      /4 of 63 trades.*10 Jul.*111,256\.30.*14 Jul.*target.*\+2\.00.*14 Aug.*123,319\.00.*stop.*−1\.00.*17 Sep.*116,792\.50.*22 Sep.*2 Oct.*118,584\.00.*10 Oct.*Net, one win in four.*−1\.00/
    );
    expect(words('levelGap')).toMatch(
      /9 July 2025.*Level 110,520\.80.*Close 111,256\.30.*= next open.*735\.50.*0\.67%/
    );
    expect(words('coinTally')).toMatch(
      /Bitcoin.*Solana.*Chainlink.*all 195.*solid: before fees · faded: after fees/
    );
    expect(words('windowRange')).toMatch(
      /63 trades: win rate 30% to 56%.*windows of 25: win rate 36% to 52%.*windows of 25: R −0\.05 to \+0\.44.*39 overlapping windows/
    );
    expect(words('logCurve')).toMatch(
      /High \+3\.00R, trade 3.*9 Aug 2021.*Low −3\.36R, trade 17.*16 Dec 2022.*End \+7\.80R.*fall 6\.36R/
    );
    expect(words('btTally')).toMatch(
      /5 Jul 2021 to 20 Dec 2026.*\+7\.80R.*63 trades: 27 up, 36 down/
    );
    // The 63 bars: 27 green, 36 red; the running total ends at 7.80 R (104 − 7.8 × 6 = 57.2) and the 63 results add to it
    const bt = Array.from(
      render(<LessonArt id="btTally" />).container.querySelectorAll('rect[class*="body"]')
    );
    expect(bt.filter((r) => /up/.test(r.getAttribute('class') ?? ''))).toHaveLength(27);
    expect(bt.filter((r) => /down/.test(r.getAttribute('class') ?? ''))).toHaveLength(36);
    expect(
      Number(
        render(<LessonArt id="btTally" />)
          .container.querySelector('path')!
          .getAttribute('d')!
          .split(' L ')
          .pop()!
          .split(' ')[1]
      )
    ).toBeCloseTo(57.2, 6);
    // The log curve's last point is the same +7.80R, at 100 − 7.8 × 6.2
    expect(
      Number(
        render(<LessonArt id="logCurve" />)
          .container.querySelector('path')!
          .getAttribute('d')!
          .split(' L ')
          .pop()!
          .split(' ')[1]
      )
    ).toBeCloseTo(51.64, 6);
    // Three coins, each a pair: four groups of two bars, the pooled after-fees bar the thinnest (about zero)
    expect(
      render(<LessonArt id="coinTally" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(8);
    // Lesson 85: the best of many, six stops, the split, six years, nine falls, four sizes
    const cls = (id: LessonArtId, sel: string) =>
      Array.from(render(<LessonArt id={id} />).container.querySelectorAll(sel)).map(
        (r) => r.getAttribute('class') ?? ''
      );
    expect(words('bestOfMany')).toMatch(
      /average R a trade, made up.*\+0\.62R.*\+0\.00R.*best of 200,.*first 30 trades.*the same system,.*next 30 trades.*1,000 repeats/
    );
    expect(cls('bestOfMany', 'rect[class*="body"]').filter((c) => /up/.test(c))).toHaveLength(1);
    expect(words('stopSweep')).toMatch(
      /by stop.*−0\.17.*2%.*237.*−0\.08.*3%.*218.*0\.00.*4%.*195.*\+0\.10.*5%.*178.*\+0\.19.*6%.*169.*\+0\.09.*8%.*159.*after fees/
    );
    // Wins above the line, losses below: 3 green, 2 red, the flat 4% neither
    const sweep = cls('stopSweep', 'rect[class*="body"]');
    expect(sweep.filter((c) => /up/.test(c))).toHaveLength(3);
    expect(sweep.filter((c) => /down/.test(c))).toHaveLength(2);
    expect(words('splitHistory')).toMatch(
      /504 settings, after fees.*choose.*kept aside.*5 Jul 2021.*31 Dec 2023.*20 Dec 2026.*best ten, average R.*\+0\.24R.*\+0\.14R.*the very best one.*\+0\.25R.*\+0\.07R.*127th of 504/
    );
    expect(words('yearBars')).toMatch(
      /by year.*−0\.41.*2021.*14.*−0\.43.*2022.*27.*\+0\.26.*2023.*49.*\+0\.21.*2024.*48.*−0\.17.*2025.*28.*−0\.03.*2026.*29.*after fees/
    );
    const years = cls('yearBars', 'rect[class*="body"]');
    expect(years.filter((c) => /up/.test(c))).toHaveLength(2);
    expect(years.filter((c) => /down/.test(c))).toHaveLength(4);
    // Nine falls: six hollow, one green, two red
    expect(cls('fallBars', 'rect[class*="hollow"]')).toHaveLength(6);
    const falls = cls('fallBars', 'rect[class*="body"]');
    expect(falls.filter((c) => /up/.test(c))).toHaveLength(1);
    expect(falls.filter((c) => /down/.test(c))).toHaveLength(2);
    expect(words('fallBars')).toMatch(
      /in %.*−28.*−28.*−25.*−59.*−43.*−32.*−36.*−33.*−32.*Bitcoin.*Solana.*Chainlink.*hollow: no trade open.*green \+0\.64R · red −1R stop/
    );
    expect(words('ruinBars')).toMatch(
      /chance of falling to half.*about 0%.*1%.*about 0\.2%.*2%.*about 14%.*5%.*about 50%.*10%.*share risked a trade.*made up, worked out exactly/
    );
    // Lesson 86 (2026-12-22): one win in eight, and a batch of 25, made up; wins above the line, losses below
    expect(words('oneInEight')).toMatch(
      /Zoe’s first eight trades.*\+2R.*seven stops, −1R each.*−5R in all.*made up/
    );
    const eight = cls('oneInEight', 'rect[class*="body"]');
    expect(eight.filter((c) => /up/.test(c))).toHaveLength(1);
    expect(eight.filter((c) => /down/.test(c))).toHaveLength(7);
    expect(2 - 7).toBe(-5);
    expect(words('batchBars')).toMatch(
      /one batch of 25 trades, in R.*low −3\.0R.*low −3\.0R.*ends \+0\.5R.*9 wins, 16 losses.*made up, rounded, fees in/
    );
    const batch = cls('batchBars', 'rect[class*="body"]');
    expect(batch.filter((c) => /up/.test(c))).toHaveLength(9);
    expect(batch.filter((c) => /down/.test(c))).toHaveLength(16);
    expect(6 * 2 + 3 * 1.5 - 16).toBe(0.5);
    // Lesson 87 (2026-12-22): the plan and the urge, a scale, the risk doubled; green and red only for gain and loss
    expect(words('lossTwoRooms')).toMatch(
      /Plan.*Urge.*stop hit,.*plan kept.*−12\.00.*Buy.*made up/
    );
    expect(cls('lossTwoRooms', 'text[class*="down"]')).toHaveLength(1);
    expect(cls('lossTwoRooms', '[class*="up"]')).toHaveLength(0);
    expect(words('lossScale')).toMatch(/\+100.*−100.*same size, different weight/);
    // The −100 coin hangs lower than the +100 coin, and gain is green, loss is red
    const scale = render(<LessonArt id="lossScale" />).container;
    const coins = Array.from(scale.querySelectorAll('circle[class*="amber"]')).map((c) =>
      Number(c.getAttribute('cy'))
    );
    expect(coins).toHaveLength(2);
    expect(coins[1]).toBeGreaterThan(coins[0]);
    expect(cls('lossScale', 'text[class*="up"]')).toHaveLength(1);
    expect(cls('lossScale', 'text[class*="down"]')).toHaveLength(1);
    expect(words('doubleBars')).toMatch(
      /risk doubled after each loss.*100.*loss 1.*200.*loss 2.*400.*loss 3.*800.*loss 4.*lost 1,500: 15% of 10,000.*four flat 1% bets: 400, 4%.*made up, fees left out/
    );
    const doubled = render(<LessonArt id="doubleBars" />).container;
    const heights = Array.from(doubled.querySelectorAll('rect[class*="body"]')).map((r) =>
      Number(r.getAttribute('height'))
    );
    // Each bar twice the one before, all losses (red); the four add to 1,500, 15% of 10,000
    expect(heights.map((h) => Math.round(h / 0.07))).toEqual([100, 200, 400, 800]);
    expect(cls('doubleBars', 'rect[class*="body"]').every((c) => /down/.test(c))).toBe(true);
    expect(100 + 200 + 400 + 800).toBe(1500);
    expect(1500 / 10000).toBe(0.15);
    expect(4 * 100).toBe(400);
    expect(words('peekAfterLoss')).toMatch(/Loss.*pain.*Win it.*back.*Chase.*a loss.*First.*step/);
    // Lesson 88 (2026-12-22): twenty trades, wins up in green and losses down in red, one run of three ringed; a door with no words
    expect(words('peekTooSure')).toMatch(/Win.*streak.*Busy.*week.*Hurry.*to join.*Steady.*size/);
    expect(words('streakBars')).toMatch(
      /20 trades, in order.*three wins in a row.*9 wins up, 11 losses down.*made up/
    );
    const streak = render(<LessonArt id="streakBars" />).container;
    const streakRects = Array.from(streak.querySelectorAll('rect[class*="body"]'));
    expect(streakRects).toHaveLength(20);
    expect(streakRects.filter((b) => /up/.test(b.getAttribute('class') ?? ''))).toHaveLength(9);
    expect(streakRects.filter((b) => /down/.test(b.getAttribute('class') ?? ''))).toHaveLength(11);
    // Wins sit above the baseline, losses below it; the only run of three wins is trades 5 to 7
    const streakYs = streakRects.map((b) => Number(b.getAttribute('y')));
    const streakKinds = streakRects.map((b) => (/up/.test(b.getAttribute('class') ?? '') ? 1 : 0));
    streakYs.forEach((y, i) => expect(y).toBe(streakKinds[i] ? 56 : 78));
    expect(streakKinds.join('').match(/1{3,}/g)).toEqual(['111']);
    expect(streakKinds.join('').indexOf('111')).toBe(4);
    expect(words('fomoDoor')).toBe('');
    // Lesson 89 (2026-12-22): 1,000 dots with 16 lit in amber; a tag on a sinking coin, down 30% in red only
    expect(words('peekStories')).toMatch(/Agree.*only.*Winners.*only.*Price.*paid.*Own.*records/);
    expect(words('leaderboard')).toMatch(
      /1,000 traders.*16 green six months running.*984 are not on the list.*made up: luck alone/
    );
    const board = render(<LessonArt id="leaderboard" />).container;
    const dots = Array.from(board.querySelectorAll('circle'));
    expect(dots).toHaveLength(1000);
    expect(dots.filter((d) => /amber/.test(d.getAttribute('class') ?? ''))).toHaveLength(16);
    expect(dots.filter((d) => /muted/.test(d.getAttribute('class') ?? ''))).toHaveLength(984);
    expect(1000 - 16).toBe(984);
    // Every dot sits inside the panel (x 96 to 316, y 6 to 156), clear of the captions below
    for (const d of dots) {
      expect(Number(d.getAttribute('cx'))).toBeGreaterThan(100);
      expect(Number(d.getAttribute('cx'))).toBeLessThan(312);
      expect(Number(d.getAttribute('cy'))).toBeLessThan(114);
    }
    expect(cls('leaderboard', '[class*="up"]')).toHaveLength(0);
    expect(cls('leaderboard', '[class*="down"]')).toHaveLength(0);
    expect(words('sunkTag')).toMatch(/paid 10\.00.*now 7\.00.*down 30%.*made up, fees left out/);
    expect(cls('sunkTag', 'text[class*="down"]')).toHaveLength(1);
    expect(cls('sunkTag', '[class*="up"]')).toHaveLength(0);
    expect((100 * 10 - 100 * 7) / (100 * 10)).toBe(0.3);
    // Lesson 90 (2026-12-22): a red candle over a Close button, an if-then card with a belt; red only for the falling candle
    expect(words('peekSteady')).toMatch(
      /Notice.*the urge.*Pause.*ten min.*If-then.*rule.*Rest.*a result/
    );
    expect(words('redCandle')).toMatch(/Close.*one tall.*red candle.*made up/);
    expect(cls('redCandle', '[class*="down"]')).toHaveLength(4);
    expect(cls('redCandle', '[class*="up"]')).toHaveLength(0);
    expect(words('ifThenCard')).toMatch(
      /If.*down 2%.*today.*Then.*stop for.*the day.*written before, like a belt/
    );
    expect(cls('ifThenCard', '[class*="up"]')).toHaveLength(0);
    expect(cls('ifThenCard', '[class*="down"]')).toHaveLength(0);
    expect(10000 * 0.02).toBe(200);
    // Lesson 91 (2026-12-22): two rooms with the same coin; the real closes of 2 to 5 December 2026 as four bars, three of them red
    expect(words('peekPracticeLive')).toMatch(
      /Paper.*money.*What it.*leaves out.*Heavier.*loss.*What it.*tells you/
    );
    expect(words('twoRooms')).toMatch(/Practice.*Real.*same rules.*same rules.*same coin, made up/);
    expect(cls('twoRooms', '[class*="up"]')).toHaveLength(0);
    expect(cls('twoRooms', '[class*="down"]')).toHaveLength(0);
    expect(words('btcFallBars')).toMatch(
      /58,934\.20.*2 Dec.*52,851\.10.*3 Dec.*45,490\.80.*4 Dec.*43,081\.30.*5 Dec.*down 26\.9%/
    );
    expect(cls('btcFallBars', 'rect[class*="down"]')).toHaveLength(3);
    expect(cls('btcFallBars', '[class*="up"]')).toHaveLength(0);
    expect(Math.round(((58934.2 - 43081.3) / 58934.2) * 1000) / 10).toBe(26.9);
    expect([
      +(58934.2 - 43081.3).toFixed(2),
      +(500 * 0.269).toFixed(2),
      +((4.2 / 100) * 10000).toFixed(2),
    ]).toEqual([15852.9, 134.5, 420]);
    // Lesson 92 (2026-12-22): two accounts of six months, one total; a short list and a longer one; one account's 24 trades;
    // Bitcoin's two stretches and its half fall (the fallbacks of the two chart scenes)
    expect(words('peekReadyCheck')).toMatch(
      /What the.*weeks held.*Enough.*trades.*Rate, size.*worst run.*Write it.*down/
    );
    expect(words('monthBars')).toMatch(
      /Lena · total \+6\.0 · worst −0\.5.*\+2\.0.*\+1\.5.*−0\.5.*\+1\.0.*\+1\.8.*\+0\.2.*Zoe · total \+6\.0 · worst −6\.0.*\+8\.0.*−5\.0.*\+7\.0.*−6\.0.*\+4\.0.*−2\.0/
    );
    // Gains above the line (green), losses below it (red), each loss also named in words
    expect(cls('monthBars', 'rect[class*="body"]').filter((c) => /up/.test(c))).toHaveLength(8);
    expect(cls('monthBars', 'rect[class*="body"]').filter((c) => /down/.test(c))).toHaveLength(4);
    expect((words('monthBars').match(/loss/g) ?? []).length).toBe(4);
    expect([2.0, 1.5, -0.5, 1.0, 1.8, 0.2].reduce((a, b) => +(a + b).toFixed(1), 0)).toBe(6.0);
    expect([8.0, -5.0, 7.0, -6.0, 4.0, -2.0].reduce((a, b) => +(a + b).toFixed(1), 0)).toBe(6.0);
    expect(words('sampleDots')).toBe('a short lista longer listsame pattern, made up');
    expect(cls('sampleDots', 'circle')).toHaveLength(100);
    // The same share lit on the short list (20 dots) and the longer one (80)
    const litDots = cls('sampleDots', 'circle').map((c) => /white/.test(c));
    expect(litDots.slice(0, 20).filter(Boolean).length / 20).toBe(
      litDots.slice(20).filter(Boolean).length / 80
    );
    expect(cls('sampleDots', '[class*="up"]')).toHaveLength(0);
    expect(cls('sampleDots', '[class*="down"]')).toHaveLength(0);
    expect(words('winLossBlocks')).toMatch(
      /wins 288\.00.*9 × 32\.00.*15 × 10\.00.*losses 150\.00.*net 138\.00 over 24 trades.*made up, after fees/
    );
    expect(cls('winLossBlocks', 'rect[class*="up"]')).toHaveLength(1);
    expect(cls('winLossBlocks', 'rect[class*="down"]')).toHaveLength(1);
    expect([9 * 32, 15 * 10, 9 * 32 - 15 * 10, (9 * 32 - 15 * 10) / 24]).toEqual([
      288, 150, 138, 5.75,
    ]);
    expect(words('twoStretchBars')).toMatch(
      /2\.25% a day.*6\.56% a day.*5 Jul to 18 Aug.*20 Nov to 20 Dec.*moved \+1\.7%.*moved −21\.2%/
    );
    expect(cls('twoStretchBars', 'text[class*="up"]')).toHaveLength(1);
    expect(cls('twoStretchBars', 'text[class*="down"]')).toHaveLength(1);
    expect(words('halfFallBars')).toMatch(
      /86,616\.30.*43,081\.30.*21 Sep, close.*5 Dec, close.*down 50\.3%.*20 Dec: still 46\.4% under the peak/
    );
    // The bars are in proportion, and the lower one (the fall) is the only red block
    const fall = Array.from(
      render(<LessonArt id="halfFallBars" />).container.querySelectorAll('rect[class*="body"]')
    ).map((r) => Number(r.getAttribute('height')));
    expect(fall[1] / fall[0]).toBeCloseTo(43081.3 / 86616.3, 6);
    expect(cls('halfFallBars', 'rect[class*="down"]')).toHaveLength(1);
    expect(cls('halfFallBars', 'rect[class*="up"]')).toHaveLength(0);
    expect([
      +(86616.3 - 43081.3).toFixed(2),
      +((86616.3 - 43081.3) / 86616.3).toFixed(4),
      Math.round(((86616.3 - 43081.3) / 86616.3) * 1000) / 10,
      +(43081.3 * 2).toFixed(2),
      Math.round((1 - 46444.3 / 86616.3) * 1000) / 10,
    ]).toEqual([43535, 0.5026, 50.3, 86162.6, 46.4]);
    // Lesson 93 (2026-12-22): two bars in proportion for 1% of two accounts and for one flat fee; an envelope; a month with one
    // circled day; a ladder of three steps; a jar with a coin sliding out. No green or red: nothing here is a gain or a loss
    expect(words('peekMoneyRules')).toMatch(
      /Risk.*capital.*Small.*account.*Review and.*growth.*Rule and.*reason/
    );
    expect(words('twoSizes')).toMatch(
      /practice, 10,000\.00.*100\.00.*small account, 750\.00.*7\.50.*both are 1%, made up.*a bar 13 times shorter/
    );
    const sizes = Array.from(
      render(<LessonArt id="twoSizes" />).container.querySelectorAll('rect[class*="body"]')
    ).map((r) => Number(r.getAttribute('width')));
    expect(sizes[0] / sizes[1]).toBeCloseTo(100 / 7.5, 6);
    expect(words('flatCostBars')).toMatch(
      /a small amount, 100\.00.*1%.*a large amount, 2,000\.00.*0\.05%.*the same flat 1\.00, made up.*20 times the share/
    );
    const flatBars = Array.from(
      render(<LessonArt id="flatCostBars" />).container.querySelectorAll('rect[class*="body"]')
    ).map((r) => Number(r.getAttribute('width')));
    expect(flatBars[0] / flatBars[1]).toBeCloseTo(20, 6);
    expect(words('riskEnvelope')).toMatch(
      /a hobby envelope.*empty: the hobby pauses.*the rent is still paid, made up/
    );
    expect(words('reviewCalendar')).toMatch(
      /a month, made up.*review date: change a rule only here.*not on a bad day/
    );
    expect(cls('reviewCalendar', 'circle[class*="amber"]')).toHaveLength(1);
    expect(words('sizeSteps')).toMatch(
      /size 1.*start.*size 2.*a review.*size 3.*a review.*one rung at a time, made up/
    );
    expect(words('moneyOut')).toMatch(
      /gain 120\.00.*30\.00 out.*90\.00 stays.*decide before the gain exists.*a made-up share, not advice/
    );
    for (const id of [
      'twoSizes',
      'flatCostBars',
      'riskEnvelope',
      'reviewCalendar',
      'sizeSteps',
      'moneyOut',
    ] as const) {
      expect(cls(id, '[class*="up"]'), id).toHaveLength(0);
      expect(cls(id, '[class*="down"]'), id).toHaveLength(0);
    }
    // Lesson 94 (2026-12-22): a phone and a crossed-out message beside a locked door; three checks; a password and a code
    // opening a lock; a coin, a fee slip and a stop line; the sums of 10.00 at 0.1% each way, in words; four second ways in;
    // a sheet with five column heads; two signposts. No green or red: nothing here is a gain or a loss
    expect(words('peekPlatformCheck')).toMatch(
      /Check the.*place.*Lock the.*account.*A tiny.*test.*Keep.*records/
    );
    expect(words('loginLocked')).toBe('');
    expect(cls('loginLocked', 'line')).toHaveLength(1);
    expect(words('placeChecklist')).toMatch(
      /three checks, no deposit.*licensed where you live\?.*fees easy to find\?.*how it handled trouble.*read first, pay nothing/
    );
    expect(cls('placeChecklist', 'rect[class*="amber"]')).toHaveLength(3);
    expect(words('lockCodes')).toMatch(
      /\+.*password.*a code.*locked.*recovery codes.*kept on paper, offline/
    );
    expect(words('microTest')).toMatch(
      /tiny order.*fee line.*stop line.*it waits and can be cancelled.*made up/
    );
    expect(words('testFeeBars')).toMatch(
      /buy 10\.00 USDT.*fee 0\.01.*sell 10\.00 USDT.*fee 0\.01.*both fees.*0\.02.*0\.02 of 10\.00.*0\.2%.*0\.1% each way, made up.*a real place’s rates are its own/
    );
    expect([10 * 0.001, 10 * 0.001 + 10 * 0.001, +((0.02 / 10) * 100).toFixed(1)]).toEqual([
      0.01, 0.02, 0.2,
    ]);
    expect(words('wayIn')).toMatch(
      /a second way in.*another.*device.*codes on.*paper.*support.*route.*phone.*hotspot/
    );
    expect(words('recordsSheet')).toMatch(
      /Date.*Coin.*Amount.*Price.*Fee.*one row for each real trade/
    );
    expect(words('neverGoLive')).toMatch(/not yet.*never.*both are fine answers/);
    for (const id of [
      'loginLocked',
      'placeChecklist',
      'lockCodes',
      'microTest',
      'testFeeBars',
      'wayIn',
      'recordsSheet',
      'neverGoLive',
    ] as const) {
      expect(cls(id, '[class*="up"]'), id).toHaveLength(0);
      expect(cls(id, '[class*="down"]'), id).toHaveLength(0);
    }
    // Lesson 95 (2026-12-23): eight loose notes, a card of eight numbered lines, Zoe's eight lines, three boxes, a short clue list.
    // Amber and white only: nothing here is a gain or a loss
    expect(words('peekPlanPage')).toMatch(
      /One page.*for all.*Eight.*lines.*Size and.*limits.*Keep.*a copy/
    );
    expect(words('scatteredNotes')).toMatch(
      /Stop idea.*Size sum.*Which coins.*Entry rule.*Exit rule.*\?.*Journal tip.*Lost one.*made up/
    );
    expect(cls('scatteredNotes', 'rect[class*="amber"]')).toHaveLength(1);
    expect(words('planPage')).toMatch(
      /one page, eight lines.*1.*clock.*2.*coins.*3.*read.*4.*in.*5.*out.*6.*size.*7.*skip.*8.*record/
    );
    expect(cls('planPage', 'line')).toHaveLength(8);
    expect(words('zoePage')).toMatch(
      /Zoe’s page.*1.*daily candles, 20 min a night.*2.*two coins, no thin hours.*3.*daily chart first.*4.*buy after a close above the zone.*5.*stop under zone, sell at 2 to 1.*6.*risk 1%, ceiling 5%, day stop 2%.*7.*no clean stack, no trade.*8.*one journal line a close.*made up, not advice/
    );
    expect(words('readInOut')).toMatch(
      /lines 3 to 5 of your page.*3.*read.*one fixed order.*4.*in.*a trigger and an order.*5.*out.*a stop and a way out/
    );
    expect(words('clueList')).toMatch(
      /clue list.*a place on the chart.*a candle.*a reading.*two or three, written.*each extra rule is one more to follow/
    );
    expect(cls('clueList', 'rect[class*="amber"]')).toHaveLength(3);
    for (const id of ['scatteredNotes', 'planPage', 'zoePage', 'readInOut', 'clueList'] as const) {
      expect(cls(id, '[class*="up"]'), id).toHaveLength(0);
      expect(cls(id, '[class*="down"]'), id).toHaveLength(0);
    }
    // Lesson 96 (2026-12-23): the peek, and four tiles, amber and white only
    expect(words('peekBadDay')).toMatch(
      /Hard.*days.*Read the.*page.*Silent.*lines.*Change.*at review/
    );
    expect(words('fourHardDays')).toMatch(/Stop.*fires.*Jump.*past.*Day.*limit.*Target.*passed/);
    expect(cls('fourHardDays', 'rect[class*="stroke"]')).toHaveLength(4);
    expect(cls('fourHardDays', '[class*="up"]')).toHaveLength(0);
    expect(cls('fourHardDays', '[class*="down"]')).toHaveLength(0);
    // Lesson 97 (2026-12-23): the peek, 25 trades with five stops in a row, 25 rows of five boxes, four batches, three strips
    expect(words('peekFirstRun')).toMatch(
      /A batch.*of 25.*Score the.*following.*What 25.*can show.*Paper is.*not real/
    );
    expect(words('runStrip')).toMatch(
      /25 trades, made up.*trades 14 to 18: five stops in a row.*13 wins above the line, 12 stops below/
    );
    expect(cls('runStrip', 'rect[class*="up"]')).toHaveLength(13);
    expect(cls('runStrip', 'rect[class*="down"]')).toHaveLength(12);
    expect(cls('runStrip', 'rect[class*="amber"]')).toHaveLength(1);
    expect(words('runSheet')).toMatch(
      /Entry.*Stop.*Size.*Target.*Exit.*one batch: 25 trades, 5 boxes each/
    );
    expect(cls('runSheet', 'rect[class*="white"]')).toHaveLength(125);
    expect(words('fourRuns')).toMatch(
      /9.*14.*neither 2.*2021–23.*11.*11.*neither 3.*2023–24.*13.*7.*neither 5.*2024.*9.*7.*neither 9.*2024–26.*three coins, one rule, our recipe/
    );
    expect(cls('fourRuns', 'rect[class*="up"]')).toHaveLength(4);
    expect(cls('fourRuns', 'rect[class*="down"]')).toHaveLength(4);
    expect(words('lossRun')).toMatch(
      /five losses in a row, 25 trades.*60% wins.*12\.8%.*50%.*31\.2%.*40%.*56\.9%.*exact sums: a model/
    );
    // Three strips: 10, 12 and 15 losses of 25, each with one stretch of five outlined
    expect(cls('lossRun', 'rect[class*="down"]')).toHaveLength(37);
    expect(cls('lossRun', 'rect[class*="up"]')).toHaveLength(38);
    expect(cls('lossRun', 'rect[class*="amber"]')).toHaveLength(3);
    // 5% a trade: 0.95^14 is under one half and 0.95^13 is over it
    expect([0.95 ** 13 > 0.5, 0.95 ** 14 < 0.5, (0.95 ** 14).toFixed(3)]).toEqual([
      true,
      true,
      '0.488',
    ]);
    // Lesson 79: twelve results, a balance, a note at the time, where it lives in the app, a loop of four
    expect(words('twelveTrades')).toMatch(
      /SunCoin, made up, after fees.*\+96\.00.*3 wins.*9 losses/
    );
    expect(words('memoryScale')).toMatch(
      /Zoe’s month, made up.*feeling.*“I’m up”.*list.*23\.50 down.*add up every line/
    );
    expect(words('lineAtTheTime')).toMatch(
      /Made up.*1.*before the click: my reason.*2.*after the close: what I did.*fix a typo: yes.*never change a reason/
    );
    expect(words('journalMap')).toMatch(
      /Journal tab · newest 200.*your lines and the app’s.*Closed P&L · newest 100.*closed trades.*Balance History.*balance before, after a close/
    );
    expect(words('loopFour')).toMatch(
      /1 trade \+ write.*2 read.*3 change one.*4 trade again.*the loop.*read it back, or it is a diary/
    );
    // Zoe's 12 results: 96.00 + 18.50 + 22.00 = 136.50; the nine losses add to 160.00; net −23.50; one chip each, one tall one
    const zoe = [-21, -14.5, 96, -18, -12, -25.5, 18.5, -16, -19.5, -13, 22, -20.5];
    expect(zoe).toHaveLength(12);
    expect(zoe.filter((v) => v > 0).reduce((a, b) => a + b)).toBe(136.5);
    expect(-zoe.filter((v) => v < 0).reduce((a, b) => a + b)).toBe(160);
    expect(zoe.reduce((a, b) => a + b)).toBe(-23.5);
    const chips = render(<LessonArt id="twelveTrades" />).container.querySelectorAll(
      'rect[class*="body"]'
    );
    expect(chips).toHaveLength(12);
    expect(
      render(<LessonArt id="loopFour" />).container.querySelectorAll('rect[class*="plate"]')
    ).toHaveLength(4);
    // 12 + 15 + 10 = 37; 10 + 20 + 8 = 38; 37 ÷ 38 = 0.97; 45 ÷ 50 = 0.90; (30 + 20) ÷ (30 + 2) = 1.56; the bars keep their scale
    expect([12 + 15 + 10, 10 + 20 + 8, Math.round((37 / 38) * 100) / 100]).toEqual([37, 38, 0.97]);
    expect([45 / 50, Math.round((50 / 32) * 100) / 100]).toEqual([0.9, 1.56]);
    expect([66102770914, 57245959880].map((v) => Math.round(v / 1e7) / 100)).toEqual([66.1, 57.25]);
    expect(Math.round((57245959880 / 66102770914 - 1) * 1000) / 10).toBe(-13.4);
    expect([1000 * 10, 1000 * 8, Math.round((8000 / 10000 - 1) * 100)]).toEqual([10000, 8000, -20]);
    expect(
      render(<LessonArt id="tvlBars" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(4);
    // 800 + 1,200 + 2,000 = 4,000; 300 × 15 = 4,500; NUPL = 1 − 1 ÷ MVRV on every ruler pair; 500 days, 330 higher
    expect([100 * 8 + 100 * 12 + 100 * 20, 300 * 15]).toEqual([4000, 4500]);
    expect([0.5, 1, 1.5, 2].map((m) => Math.round((1 - 1 / m) * 100) / 100)).toEqual([
      -1, 0, 0.33, 0.5,
    ]);
    expect(
      render(<LessonArt id="stretchBars" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(5);
    // 0.3000 + 0.1990 + 0.0010 = 0.5000 (the made-up payment), and ten bars: five in, five out, the nine small days adding to 75
    expect(Math.round((0.3 + 0.199 + 0.001) * 1e4) / 1e4).toBe(0.5);
    const flows = [40, -30, 60, -20, 50, -35, 25, -300, 30, -45];
    expect(flows).toHaveLength(10);
    expect(flows.filter((v) => v !== -300).reduce((a, b) => a + b)).toBe(75);
    expect(600 / 4000).toBe(0.15);
    expect(
      render(<LessonArt id="flowBars" />).container.querySelectorAll('rect[class*="body"]')
    ).toHaveLength(10);
    // Six bars, the counts add up to the card's 27,948, and the bars say who is most and fewest
    expect(
      render(<LessonArt id="sixBlocks" />).container.querySelectorAll('rect[class*="amber"]')
    ).toHaveLength(6);
    expect([4434, 3885, 3074, 8262, 4401, 3892].reduce((a, b) => a + b)).toBe(27_948);
    // Three people and one address, one person and three addresses: six arrows
    expect(
      render(<LessonArt id="addressVsPerson" />).container.querySelectorAll('g[class*="muted"]')
    ).toHaveLength(6);
    // The closes are drawn as 14 dots, one a day from 12 to 25 March, and the stripes mark exactly three locked parts
    expect(
      render(<LessonArt id="unlockDay" />).container.querySelectorAll('circle[class*="white"]')
    ).toHaveLength(14);
    expect(
      render(<LessonArt id="arbSplit" />).container.querySelectorAll('rect[fill^="url(#"]')
    ).toHaveLength(6);
    // The grid: 12 empty boxes and 24 filled, two ringed
    expect(
      render(<LessonArt id="vestingGrid" />).container.querySelectorAll('rect[class*="dashed"]')
    ).toHaveLength(12);
    // The schedule's bars fall by half: five bars, the last one dashed
    expect(
      render(<LessonArt id="supplyCurve" />).container.querySelectorAll('rect[class*="amber"]')
    ).toHaveLength(5);
    expect(
      render(<LessonArt id="threeCounts" />).container.querySelectorAll('rect[class*="panel"]')
    ).toHaveLength(3);
    const badges = render(<LessonArt id="tickerBadges" />).container.textContent ?? '';
    expect(badges).toMatch(/BTC.*ETH.*SOL.*BNB.*XRP.*ADA.*AVAX.*DOGE.*LINK.*a token/);
    // The chain: each block's prev is the fingerprint of the block before it
    const chain = render(<LessonArt id="hashChain" />).container.textContent ?? '';
    expect(chain).toMatch(/#k7q2.*#k7q2.*#m4x9.*#m4x9/);
    // The broken seal: the edited block, and the links after it crossed out
    const seal = render(<LessonArt id="sealBroken" />).container;
    expect(seal.textContent).toMatch(/pays 5 → 9.*redo every block after/);
    expect([...seal.querySelectorAll('text')].filter((t) => t.textContent === '✕')).toHaveLength(2);
  });

  it('should show real coin logos, not plain ticker circles (owner 2026-11-20)', () => {
    const logos = (id: LessonArtId) =>
      render(<LessonArt id={id} />).container.querySelectorAll('image').length;
    expect(logos('tickerBadges')).toBe(9); // the eight coins and LINK
    expect(logos('usdtPair')).toBe(2); // BTC and USDT
    expect(logos('parkProfit')).toBe(1); // USDT
    expect(logos('twoJars')).toBe(2); // ETH and USDC
    expect(logos('jarPrice')).toBe(4);
    expect(logos('jarFillers')).toBe(2);
  });

  it('should draw no presenter when none is given (a chart card’s stand-in picture)', () => {
    const { container } = render(<LessonArt id="etf" />);
    expect(container.querySelector('[data-mood]')).toBeNull();
  });

  it('should spread the ledgers across a dotted world map', () => {
    const { container } = render(<LessonArt id="ledger" />);
    expect(WORLD_DOTS.length).toBeGreaterThan(900);
    for (const [x, y] of WORLD_DOTS) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(WORLD_DOTS_WIDTH);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(WORLD_DOTS_HEIGHT);
    }
    // the dots, then 7 ledger copies, each with a halo
    expect(container.querySelectorAll('circle[r="1.25"]').length).toBe(WORLD_DOTS.length);
    expect(container.querySelectorAll('circle[r="11"]').length).toBe(7);
  });
});
