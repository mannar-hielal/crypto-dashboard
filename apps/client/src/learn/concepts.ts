/**
 * The concept spine (owner 2026-10-23): one idea, one id. A concept carries its "peek" (one sentence
 * and a "Think of it as…" line, shown when a term is tapped in a lesson, and later behind "?" icons in
 * the trading UI) and the tours that practise it. Lessons only declare the concepts they use; the
 * links to the lessons are worked out from that (`graph.ts`), so they can't go stale. Since
 * 2026-11-18 a concept has no article: the Blog's articles stand apart from the lessons.
 *
 * One metaphor per idea, everywhere: SunCoin and Nora's notebook for the ledger, the mailbox for
 * addresses and keys, two queues meeting at one number for the price.
 *
 * Pure data: no React, so the tests can walk every concept.
 */

import { FREE, type Entitlement } from './access';

export const CONCEPT_IDS = [
  'money',
  'satoshi-nakamoto',
  'satoshi',
  'mining',
  'ledger',
  'blockchain',
  'node',
  'decentralized',
  'exchange',
  'order-book',
  'last-price',
  'spread',
  'liquidity',
  'candle',
  'hindsight',
  'volatility',
  'rug-pull',
  'slippage',
  'address',
  'private-key',
  'custody',
  'pseudonymous',
  // Chapter 2, Lesson 5 (2026-11-19)
  'coin',
  'token',
  'altcoin',
  'staking',
  // Chapter 2, Lesson 6 (2026-11-19)
  'stablecoin',
  'peg',
  // Chapter 2, Lesson 7 (2026-11-22)
  'wallet',
  'recovery-phrase',
  'hardware-wallet',
  // Chapter 2, Lesson 8 (2026-11-22)
  'validator',
  'network-fee',
  // Chapter 2, Lesson 9 (2026-11-28)
  'smart-contract',
  'dapp',
  'liquidity-pool',
  'liquidity-provider',
  // Chapter 3, Lesson 11 (2026-11-30)
  'trading-pair',
  'base-currency',
  'quote-currency',
  // Chapter 3, Lesson 12 (2026-12-03)
  'bid',
  'ask',
  'market-depth',
  'price-discovery',
  // Chapter 3, Lesson 13 (2026-12-19)
  'market-order',
  'limit-order',
  'partial-fill',
  'maker-taker',
  // Chapter 3, Lesson 14 (2026-12-19)
  'slippage-tolerance',
  // Chapter 4, Lesson 15 (2026-12-19)
  'pump-and-dump',
  // Chapter 4, Lesson 16 (2026-12-19)
  'diversification',
  // Chapter 4, Lesson 17 (2026-12-19)
  'position-size',
  'risk-per-trade',
  'stop-loss',
  // Chapter 4, Lesson 18 (2026-12-19)
  'fear-and-greed',
  // Chapter 5, Lesson 19 (2026-12-19)
  'thin-hours',
  'daily-range',
  // Chapter 5, Lesson 20 (2026-12-19)
  'liquidation',
  'forced-sell',
  // Chapter 6, Lesson 21 (2026-12-19)
  'stop-order',
  'trigger-price',
  'stop-limit',
  // Chapter 6, Lesson 22 (2026-12-19)
  'take-profit',
  'risk-reward',
  'oco-pair',
  // Chapter 7, Lesson 23 (2026-12-19)
  'total-exposure',
  // Chapter 7, Lesson 24 (2026-12-19)
  'average-range',
  // Chapter 7, Lesson 25 (2026-12-19)
  'correlation',
  'rebalancing',
  // Chapter 8, Lesson 26 (2026-12-19)
  'time-frame',
  'position-trading',
  'swing-trading',
  'day-trading',
  'scalping',
  'break-even',
  // Chapter 8, Lesson 27 (2026-12-19)
  'risk-tolerance',
  'account-size',
  // Chapter 8, Lesson 28 (2026-12-19)
  'trade-plan',
  'pre-trade-checklist',
  'trade-journal',
  // Chapter 9, Lesson 29 (2026-12-21)
  'technical-analysis',
  'priced-in',
  'trend',
  // Chapter 9, Lesson 30 (2026-12-21)
  'candle-body',
  'wick',
  // Chapter 9, Lesson 31 (2026-12-21)
  'swing-high',
  'swing-low',
  'uptrend',
  'downtrend',
  'sideways',
  // Chapter 9, Lesson 32 (2026-12-21)
  'trend-line',
  'confirmation',
  // Chapter 10, Lesson 33 (2026-12-21)
  'indecision',
  'doji',
  'closed-candle',
  // Chapter 10, Lesson 34 (2026-12-21)
  'hammer',
  'shooting-star',
  // Chapter 10, Lesson 35 (2026-12-21)
  'engulfing',
  // Chapter 10, Lesson 36 (2026-12-21)
  'volume',
  'relative-volume',
  // Chapter 11, Lesson 37 (2026-12-21)
  'resistance',
  'support',
  // Chapter 11, Lesson 38 (2026-12-21)
  'price-zone',
  'role-flip',
  'round-number',
  // Chapter 11, Lesson 39 (2026-12-21)
  'breakout',
  'false-breakout',
  'retest',
  // Chapter 12, Lesson 41 (2026-12-21)
  'pullback',
  'relief-rally',
  // Chapter 12, Lesson 42 (2026-12-21)
  'market-cycle',
  'accumulation',
  'markup',
  'distribution',
  'markdown',
  // Chapter 12, Lesson 43 (2026-12-21)
  'bias',
  // Chapter 13, Lesson 45 (2026-12-21)
  'double-top',
  'double-bottom',
  'neckline',
  'head-and-shoulders',
  'measured-move',
  // Chapter 13, Lesson 46 (2026-12-21)
  'rectangle',
  'rising-wedge',
  'falling-wedge',
  // Chapter 13, Lesson 47 (2026-12-21)
  'ascending-triangle',
  'descending-triangle',
  'symmetrical-triangle',
  // Chapter 14, Lesson 49 (2026-12-22)
  'indicator',
  'moving-average',
  'crossover',
  // Chapter 14, Lesson 50 (2026-12-22)
  'lagging-indicator',
  'leading-indicator',
  'exponential-moving-average',
  'whipsaw',
  // Chapter 14, Lesson 51 (2026-12-22)
  'on-balance-volume',
  'vwap',
  // Chapter 15, Lesson 52 (2026-12-22)
  'fibonacci-retracement',
  // Chapter 15, Lesson 54 (2026-12-22)
  'fibonacci-extension',
  'scale-out',
  // Chapter 16, Lesson 55 (2026-12-22)
  'momentum',
  'rsi',
  'overbought',
  'oversold',
  // Chapter 16, Lesson 56 (2026-12-22)
  'macd',
  'signal-line',
  'macd-histogram',
  // Chapter 17, Lesson 58 (2026-12-22)
  'standard-deviation',
  'bollinger-bands',
  'bandwidth',
  'band-walk',
  // Chapter 17, Lesson 59 (2026-12-22)
  'band-squeeze',
  // Chapter 17, Lesson 60 (2026-12-22)
  'true-range',
  'atr',
  // Chapter 18, Lesson 61 (2026-12-22)
  'entry-trigger',
  // Chapter 18, Lesson 62 (2026-12-22)
  'early-entry',
  'scale-in',
  // Chapter 18, Lesson 64 (2026-12-22)
  'chasing',
  'top-down',
  // Chapter 19, Lesson 65 (2026-12-22)
  'stop-buffer',
  // Chapter 19, Lesson 66 (2026-12-22)
  'exit-trigger',
  'time-stop',
  // Chapter 19, Lesson 67 (2026-12-22)
  'trailing-stop',
  // Chapter 20, Lesson 68 (2026-12-22)
  'divergence',
  'hidden-divergence',
  // Chapter 20, Lesson 70 (2026-12-22)
  'confluence',
  // Chapter 21, Lesson 72 (2026-12-22)
  'fundamental-analysis',
  'primary-source',
  // Chapter 21, Lesson 73 (2026-12-22)
  'circulating-supply',
  'max-supply',
  'issuance',
  'burn',
  'market-cap',
  'fully-diluted-value',
  // Chapter 21, Lesson 74 (2026-12-22)
  'vesting',
  'cliff',
  'token-unlock',
  // Chapter 21, Lesson 75 (2026-12-22)
  'usage-count',
  'fact-sheet',
  // Chapter 22, Lesson 76 (2026-12-22)
  'on-chain-data',
  'block-explorer',
  'exchange-flow',
  // Chapter 22, Lesson 77 (2026-12-22)
  'realized-cap',
  'mvrv',
  'nupl',
  'long-term-holder',
  // Chapter 22, Lesson 78 (2026-12-22)
  'sopr',
  'tvl',
  // Chapter 23, Lesson 79 (2026-12-22)
  'selective-memory',
  'feedback-loop',
  // Chapter 23, Lesson 80 (2026-12-22)
  'journal-tag',
  'plan-check',
  // Chapter 23, Lesson 81 (2026-12-22)
  'win-rate',
  'r-multiple',
  'expectancy',
  'edge',
  // Chapter 23, Lesson 82 (2026-12-22)
  'sample-size',
  'losing-streak',
  'drawdown',
  // Chapter 24, Lesson 83 (2026-12-22)
  'trading-system',
  'profit-factor',
  // Chapter 24, Lesson 84 (2026-12-22)
  'backtest',
  'look-ahead',
  // Chapter 24, Lesson 85 (2026-12-22)
  'overfitting',
  'out-of-sample',
  'stress-test',
  'risk-of-ruin',
  // Chapter 24, Lesson 86 (2026-12-22)
  'forward-test',
  // Chapter 25, Lesson 87 (2026-12-22)
  'loss-aversion',
  'revenge-trading',
  // Chapter 25, Lesson 88 (2026-12-22)
  'overconfidence',
  'overtrading',
  'fomo',
  // Chapter 25, Lesson 89 (2026-12-22)
  'confirmation-bias',
  'survivorship-bias',
  'sunk-cost',
  'disposition-effect',
  // Chapter 25, Lesson 90 (2026-12-22)
  'if-then-rule',
  // Chapter 26, Lesson 91 (2026-12-22)
  'paper-trading',
  // Chapter 26, Lesson 92 (2026-12-22)
  'readiness-check',
  // Chapter 26, Lesson 93 (2026-12-22)
  'risk-capital',
  'size-step',
  // Chapter 26, Lesson 94 (2026-12-22)
  'two-step-login',
  'micro-test',
  // Chapter 27, Lesson 95 (2026-12-23)
  'plan-page',
  // Chapter 27, Lesson 97 (2026-12-23)
  'follow-score',
] as const;

export type ConceptId = (typeof CONCEPT_IDS)[number];

export function isConceptId(value: string): value is ConceptId {
  return (CONCEPT_IDS as readonly string[]).includes(value);
}

export interface Concept {
  id: ConceptId;
  /** The term as a heading: "Ledger" */
  term: string;
  /** One plain sentence */
  peek: string;
  /** Completes "Think of it as…" */
  think: string;
  access: Entitlement;
}

export const CONCEPTS: readonly Concept[] = [
  {
    id: 'money',
    term: 'Someone in charge',
    peek: 'Almost every kind of money depends on a government, a bank or a company that can print more or change the rules.',
    think: 'a game company setting the price of its tokens: fine until it changes its mind.',
    access: FREE,
  },
  {
    id: 'satoshi-nakamoto',
    term: 'Satoshi Nakamoto',
    peek: 'The name used by whoever published Bitcoin’s plan in October 2008. Nobody knows who it is.',
    think: 'an author who signed with a pen name, then disappeared.',
    access: FREE,
  },
  {
    id: 'satoshi',
    term: 'Satoshi',
    peek: 'The smallest unit of bitcoin: one bitcoin is 100,000,000 satoshis, so you never need to buy a whole coin.',
    think: 'a slice of pizza: you don’t have to buy the whole pizza.',
    // Moved from Bitcoin's story when its satoshis section went (review #278): buying a fraction
    access: FREE,
  },
  {
    id: 'mining',
    term: 'Mining',
    peek: 'Adding a new block to the blockchain by solving a hard puzzle, paid in new bitcoin and fees.',
    think: 'digging for gold, where the shovel is a computer.',
    access: FREE,
  },
  {
    id: 'ledger',
    term: 'Ledger',
    peek: 'A list of every payment, in order. Balances aren’t stored: they’re worked out by reading the list.',
    think: 'a notebook with one new line per payment, and nothing ever erased.',
    access: FREE,
  },
  {
    id: 'blockchain',
    term: 'Blockchain',
    peek: 'Bitcoin’s ledger: payments grouped into blocks, each sealed with a fingerprint of the one before.',
    think:
      'a stack of sealed envelopes, each stamped with the previous seal. Open one and the rest break.',
    access: FREE,
  },
  {
    id: 'node',
    term: 'Node',
    peek: 'A computer that keeps a full copy of the blockchain and checks every new payment against the rules.',
    // Owner 2026-11-12: the sceptical office worker, not Nora (Lesson 2 no longer leans on her)
    think: 'a sceptical office worker who checks every payment before filing it.',
    access: FREE,
  },
  {
    id: 'decentralized',
    term: 'Decentralized',
    peek: 'No single person or company can change the records alone: many independent computers must agree.',
    think: 'a group chat where the majority decides what really happened.',
    access: FREE,
  },
  {
    id: 'exchange',
    term: 'Exchange',
    peek: 'A company that matches people who want to buy with people who want to sell, and holds their funds while they trade.',
    think: 'a marketplace with a very fast auctioneer.',
    access: FREE,
  },
  {
    id: 'order-book',
    term: 'Order book',
    peek: 'The waiting lists of offers to buy and to sell, sorted by price.',
    think: 'two queues: buyers bidding up from below, sellers asking down from above.',
    access: FREE,
  },
  {
    id: 'last-price',
    term: 'Last price',
    peek: 'The price of the most recent deal. It’s what “the price” on your screen means.',
    think: 'the number where the two queues just met.',
    access: FREE,
  },
  {
    id: 'spread',
    term: 'Spread',
    peek: 'The gap between the best offer to buy (the bid) and the best offer to sell (the ask).',
    think: 'the space between the front of the two queues.',
    access: FREE,
  },
  {
    id: 'liquidity',
    term: 'Liquidity',
    peek: 'How many offers wait close to the price. More of them means you can trade without moving the price much.',
    think: 'a busy market versus a quiet one: in a busy one, a buyer is always near.',
    access: FREE,
  },
  {
    id: 'candle',
    term: 'Candle',
    peek: 'A summary of every deal in one slice of time: where the price opened, how high and low it went, and where it closed.',
    think: 'a day’s weather report, but for the price. It describes, it doesn’t forecast.',
    access: FREE,
  },
  {
    id: 'hindsight',
    term: 'Hindsight',
    peek: 'Knowing how a story ended makes the ending feel obvious. On the day, nobody knew.',
    think: 'watching a match when you already know the score.',
    access: FREE,
  },
  {
    id: 'volatility',
    term: 'Volatility',
    peek: 'How far and how fast a price swings. Crypto’s swings are big, in both directions.',
    think: 'the weather at sea: some days calm, some days stormy.',
    access: FREE,
  },
  {
    id: 'rug-pull',
    term: 'Rug pull',
    peek: 'When a coin’s creators take the buyers’ money and vanish, often after making the coin hard or impossible to sell.',
    think: 'a shop that takes everyone’s deposits, then locks its doors overnight.',
    access: FREE,
  },
  {
    id: 'slippage',
    term: 'Slippage',
    peek: 'The gap between the price you expected and the price you got. It comes from time, because the price moves before your order runs, and from size, because a big order uses more than the best price.',
    think: 'the difference between the price tag you saw and the one at the till.',
    access: FREE,
  },
  {
    id: 'address',
    term: 'Address',
    peek: 'Where bitcoin can be sent. Safe to share: anyone can pay into it, and no one can take anything out with it.',
    think: 'a mailbox slot.',
    access: FREE,
  },
  {
    id: 'private-key',
    term: 'Private key',
    peek: 'The secret that lets its holder spend what an address received. Whoever has it controls that bitcoin.',
    think: 'the only key to the mailbox.',
    access: FREE,
  },
  {
    id: 'custody',
    term: 'Custody',
    peek: 'Who holds the private keys: an exchange holding them for you, or you, in a wallet you control.',
    think: 'a coat check versus taking your coat home.',
    access: FREE,
  },
  {
    id: 'pseudonymous',
    term: 'Pseudonymous',
    peek: 'Every payment is public, but addresses carry no names. Hidden is not the same as invisible.',
    think: 'a party where everyone wears a mask, but everyone can see what each mask does.',
    access: FREE,
  },
  {
    id: 'coin',
    term: 'Coin',
    peek: 'The money of its own blockchain: it pays for that road’s upkeep and pays the people who keep it running.',
    think: 'the money of a road that belongs to it alone.',
    access: FREE,
  },
  {
    id: 'token',
    term: 'Token',
    peek: 'A crypto that has no blockchain of its own. It lives on another one, such as Ethereum, and follows that road’s rules.',
    think: 'a shop built along someone else’s road.',
    access: FREE,
  },
  {
    id: 'altcoin',
    term: 'Altcoin',
    peek: 'Short for “alternative coin”: any crypto that is not bitcoin.',
    think: 'every crypto except the first one.',
    access: FREE,
  },
  {
    id: 'staking',
    term: 'Staking',
    peek: 'Putting coins aside to help keep a blockchain safe, and earning a reward for it. The reward is not guaranteed.',
    think: 'helping keep the road safe, for a reward.',
    access: FREE,
  },
  {
    id: 'stablecoin',
    term: 'Stablecoin',
    peek: 'A token built to keep one steady price, usually one US dollar.',
    think: 'a ticket for a dollar kept in a cloakroom.',
    access: FREE,
  },
  {
    id: 'peg',
    term: 'Peg',
    peek: 'The steady price a stablecoin aims for. If it slips off, the coin has lost its peg.',
    think: 'the line it is meant to stay on.',
    access: FREE,
  },
  {
    id: 'wallet',
    term: 'Wallet',
    peek: 'The app or device that keeps your keys. It does not hold coins: they are records on the blockchain.',
    think: 'a key ring: the mailboxes stay in the building.',
    access: FREE,
  },
  {
    id: 'recovery-phrase',
    term: 'Recovery phrase',
    peek: 'A list of words, usually 12 or 24, that can rebuild a wallet’s keys. Whoever has it can take everything.',
    think:
      'the master key to every mailbox on the ring: keep it on paper, offline, and tell no one.',
    access: FREE,
  },
  {
    id: 'hardware-wallet',
    term: 'Hardware wallet',
    peek: 'A small device that keeps your key away from the internet and signs payments inside itself.',
    think: 'signing a paper in a locked room and passing out only the signed page.',
    access: FREE,
  },
  {
    id: 'validator',
    term: 'Validator',
    peek: 'A computer that picks waiting payments and adds them to the next block. On Bitcoin the same job is done by miners.',
    think: 'the driver who picks the passengers for the next bus.',
    access: FREE,
  },
  {
    id: 'network-fee',
    term: 'Network fee',
    peek: 'A small fee paid when you send crypto, for a seat in the next block. It rises when many people send at once.',
    think: 'the toll on a road, higher at rush hour.',
    access: FREE,
  },
  {
    id: 'smart-contract',
    term: 'Smart contract',
    peek: 'A program stored on a blockchain that does what its code says each time someone uses it.',
    think: 'a vending machine: the right coins and a button, and it does the rest.',
    access: FREE,
  },
  {
    id: 'dapp',
    term: 'DApp',
    peek: 'An app whose main rules run as smart contracts on a blockchain. You use it by connecting a wallet.',
    think: 'a self-service counter where you bring your own wallet.',
    access: FREE,
  },
  {
    id: 'liquidity-pool',
    term: 'Liquidity pool',
    peek: 'Usually two tokens held in a smart contract, so people can swap one for the other. A formula sets the price from the mix.',
    think: 'two jars: pour into one, scoop from the other.',
    access: FREE,
  },
  {
    id: 'liquidity-provider',
    term: 'Liquidity provider',
    peek: 'Someone who puts tokens into a pool and earns a share of its fees, and can also lose value.',
    think: 'the person who fills the jars and gets a small share of the fee on each scoop.',
    access: FREE,
  },
  {
    id: 'trading-pair',
    term: 'Trading pair',
    peek: 'A market where two assets are traded for each other, written like BTC/USDT.',
    think: 'a sign saying what is on offer and what pays for it.',
    access: FREE,
  },
  {
    id: 'base-currency',
    term: 'Base currency',
    peek: 'The first name in a pair: the thing you buy or sell.',
    think: 'the goods on the stall.',
    access: FREE,
  },
  {
    id: 'quote-currency',
    term: 'Quote currency',
    peek: 'The second name in a pair: what the price is counted in, and what you pay or receive.',
    think: 'the money on the price tag.',
    access: FREE,
  },
  {
    id: 'bid',
    term: 'Bid',
    peek: 'An offer to buy at a price: the most one buyer will pay.',
    think: 'a buyer’s raised hand with a number on it.',
    access: FREE,
  },
  {
    id: 'ask',
    term: 'Ask',
    peek: 'An offer to sell at a price: the least one seller will take.',
    think: 'a seller’s price tag.',
    access: FREE,
  },
  {
    id: 'market-depth',
    term: 'Market depth',
    peek: 'How much is on offer near the price, on both sides of the book.',
    think: 'the crowd standing behind the front of each queue.',
    access: FREE,
  },
  {
    id: 'price-discovery',
    term: 'Price discovery',
    peek: 'How buyers and sellers find a price by trading with each other.',
    think: 'the haggling that ends in a handshake.',
    access: FREE,
  },
  {
    id: 'market-order',
    term: 'Market order',
    peek: 'An order to trade right now at the best price on offer.',
    think: 'buying at the counter: you pay whatever the tag says today.',
    access: FREE,
  },
  {
    id: 'limit-order',
    term: 'Limit order',
    peek: 'An order to trade only at your price or better. It waits until the price reaches it.',
    think: 'leaving a note: call me when it costs this much.',
    access: FREE,
  },
  {
    id: 'partial-fill',
    term: 'Partial fill',
    peek: 'When only part of an order trades and the rest keeps waiting.',
    think: 'a full cart paid for in two trips.',
    access: FREE,
  },
  {
    id: 'maker-taker',
    term: 'Maker and taker',
    peek: 'A maker adds an order that waits. A taker accepts an order already waiting.',
    think: 'the baker who puts bread out, and the shopper who picks it up.',
    access: FREE,
  },
  {
    id: 'slippage-tolerance',
    term: 'Slippage tolerance',
    peek: 'The biggest drop in what you receive that you accept on a swap, as a percent of the quote. Below it, the swap is refused.',
    think: 'telling the driver: let me out if the fare goes above this.',
    access: FREE,
  },
  {
    id: 'pump-and-dump',
    term: 'Pump-and-dump',
    peek: 'A group buys a small coin cheaply, spreads buzz so newcomers buy and the price jumps, then sells to them as the price falls. The latecomers take the loss.',
    think:
      'a seller who fills a shop window with cheering friends, sells to the crowd that gathers, then shuts up the shop.',
    access: FREE,
  },
  {
    id: 'diversification',
    term: 'Diversification',
    peek: 'Spreading your money over several coins, so one coin failing does not take everything. It does not protect you when the whole market falls, because coins often move together.',
    think: 'eggs in two baskets: a trip breaks one, not both.',
    access: FREE,
  },
  {
    id: 'position-size',
    term: 'Position size',
    peek: 'How much money you put into one trade. The same move gains or loses more money on a bigger size.',
    think: 'how high you climb a ladder: the same slip hurts more from the top.',
    access: FREE,
  },
  {
    id: 'risk-per-trade',
    term: 'Risk per trade',
    peek: 'The loss you accept if one trade goes wrong, often written as a share of your account. Many traders keep it small, often 1% to 2%.',
    think: 'a budget for one trip: you set it before you leave.',
    access: FREE,
  },
  {
    id: 'stop-loss',
    term: 'Stop-loss',
    peek: 'An order that sells for you when the price falls to a level you pick. It can fill a little worse than that level.',
    think: 'an alarm you set before you leave.',
    access: FREE,
  },
  {
    id: 'fear-and-greed',
    term: 'Fear and greed',
    peek: 'The two feelings that push a crowd: fear, which makes people sell, and greed, which makes them buy for fear of missing out. A crowd can push a price further than the news deserves.',
    think:
      'a tide in people’s moods: it can come in and go out even when the news has not changed.',
    access: FREE,
  },
  {
    id: 'thin-hours',
    term: 'Thin hours',
    peek: 'The hours when fewer people trade, so fewer offers wait near the price. One order can move the price further then.',
    think: 'a market stall at 3 a.m.: one big order is noticed by the whole street.',
    access: FREE,
  },
  {
    id: 'daily-range',
    term: 'Daily range',
    peek: 'A day’s highest price minus its lowest: one number for how far a coin travelled that day.',
    think: 'a tide mark: the gap between the day’s high water and low water.',
    access: FREE,
  },
  {
    id: 'liquidation',
    term: 'Liquidation',
    peek: 'When the mark price reaches your liquidation price, the exchange closes your leveraged position and, in isolated margin, that position’s margin is lost.',
    think:
      'a rental deposit the landlord keeps when damage nearly uses it up, and ends the rental.',
    access: FREE,
  },
  {
    id: 'forced-sell',
    term: 'Forced sell',
    peek: 'A sale the exchange makes for you to close a position, not one you chose. On a thin book it can push the price down.',
    think:
      'a pawn shop selling an item when the loan is not repaid: it sells at once, with no waiting period.',
    access: FREE,
  },
  {
    id: 'stop-order',
    term: 'Stop order',
    peek: 'An order that waits until the last price reaches a level you pick, then becomes a market order. Its price is a trigger, not the price you get.',
    think: 'an alarm clock for your order.',
    access: FREE,
  },
  {
    id: 'trigger-price',
    term: 'Trigger price',
    peek: 'The price that wakes a stop order. The sale or buy then happens at the best price on offer, which can differ from it.',
    think: 'the time you set on an alarm.',
    access: FREE,
  },
  {
    id: 'stop-limit',
    term: 'Stop-limit',
    peek: 'On real exchanges, a stop that places a limit order, not a market one, when triggered. You keep a price limit, but it may never fill. Not available here.',
    think: 'a door that opens only at your price: you may be left outside.',
    access: FREE,
  },
  {
    id: 'take-profit',
    term: 'Take-profit',
    peek: 'An order that sells your coins when the price rises to a level you pick. It can fill a little away from that level.',
    think: 'a sale sign you put up before you leave.',
    access: FREE,
  },
  {
    id: 'risk-reward',
    term: 'Reward against risk',
    peek: 'The gap from your entry to the target, set against the gap to the stop. A target twice as far as the stop is 2 to 1.',
    think: 'a seesaw with the gain you hope for on one side and the loss you accept on the other.',
    access: FREE,
  },
  {
    id: 'oco-pair',
    term: 'Linked exits (OCO)',
    peek: 'A take-profit and a stop-loss placed together on the same coins: when one fires, the other is cancelled.',
    think: 'one parcel and two doors.',
    access: FREE,
  },
  {
    id: 'total-exposure',
    term: 'Total exposure',
    peek: 'The loss you would take if every open trade hit its stop: the sum of what each trade risks. Some places use the word for the full value of the positions; here it means the loss at stake.',
    think:
      'a bag you fill during the day: each trade drops a stone in, and the bag has a weight limit.',
    access: FREE,
  },
  {
    id: 'average-range',
    term: 'Average range',
    peek: 'How far a coin usually travels in a day: the daily ranges of about two weeks, added and divided. It is a usual swing, not a limit.',
    think: 'a walker’s usual stride: some days longer, but about this far.',
    access: FREE,
  },
  {
    id: 'correlation',
    term: 'Correlation',
    peek: 'How closely two prices move together. Coins that rise and fall at the same time are correlated.',
    think:
      'two boats tied to one rope. When the tide pulls one, it pulls the other. Where it stops matching: a rope pulls both equally, while coins follow each other only roughly.',
    access: FREE,
  },
  {
    id: 'rebalancing',
    term: 'Rebalancing',
    peek: 'Selling some of what grew and buying what shrank, to bring a mix back to the shares you chose. On spot each trade pays a fee.',
    think:
      'trimming a hedge that grew unevenly. Where it stops matching: a hedge grows back for free, while a trim costs a fee.',
    access: FREE,
  },
  {
    id: 'time-frame',
    term: 'Time-frame',
    peek: 'The clock a trader works by: the length of time they plan to hold, or the length of one candle they watch.',
    think: 'the zoom on a map: close in for a street, far out for a country.',
    access: FREE,
  },
  {
    id: 'position-trading',
    term: 'Position trading',
    peek: 'Holding for weeks or months, looking at the daily or weekly chart.',
    think: 'a long road trip with a map made before you leave.',
    access: FREE,
  },
  {
    id: 'swing-trading',
    term: 'Swing trading',
    peek: 'Holding for days to a few weeks to catch one move up or down.',
    think: 'riding one wave of the tide, not the whole sea.',
    access: FREE,
  },
  {
    id: 'day-trading',
    term: 'Day trading',
    peek: 'Opening and closing trades within one day. In crypto, you choose where your day ends.',
    think: 'a shop that you shut yourself at the hour you pick.',
    access: FREE,
  },
  {
    id: 'scalping',
    term: 'Scalping',
    peek: 'Many trades, each held for seconds to minutes, each aiming at a very small move.',
    think: 'a street vendor selling many cheap items all day.',
    access: FREE,
  },
  {
    id: 'break-even',
    term: 'Break-even',
    peek: 'The price move that just pays both fees. On spot, with 0.1% each way, about 0.2%.',
    think: 'the start line of a race that is a little ahead of where you stand.',
    access: FREE,
  },
  {
    id: 'risk-tolerance',
    term: 'Risk tolerance',
    peek: 'How big a swing in your money you can sit through and still follow your plan.',
    think: 'how much heat you can stand in a kitchen.',
    access: FREE,
  },
  {
    id: 'account-size',
    term: 'Account size',
    peek: 'The money you have to trade with. The same percent move is more dollars on a larger account.',
    think: 'the size of a tank: the same share is more water in a big one.',
    access: FREE,
  },
  {
    id: 'trade-plan',
    term: 'Trade plan',
    peek: 'A short note written before you click: the entry, the stop, the target and the size.',
    think: 'a map you draw before the hike.',
    access: FREE,
  },
  {
    id: 'pre-trade-checklist',
    term: 'Pre-trade checklist',
    peek: 'Five yes-or-no questions you answer before you click. One “no” means wait.',
    think: 'the list a pilot reads before takeoff.',
    access: FREE,
  },
  {
    id: 'trade-journal',
    term: 'Trade journal',
    peek: 'Your record of trades and notes, written so you can read it back and find what repeats.',
    think: 'a diary for your trades.',
    access: FREE,
  },
  {
    id: 'technical-analysis',
    term: 'Technical analysis',
    peek: 'Studying a chart of past prices: where price has been, how far it moved and which way it was heading. It describes the past. It cannot promise the future.',
    think: 'footprints in sand: they show where someone walked, not where they will stop.',
    access: FREE,
  },
  {
    id: 'priced-in',
    term: 'Priced in',
    peek: 'News many people already know has mostly moved the price before it arrives. A surprise can still move it.',
    think: 'a wedding date everyone knows: guests have booked their trips long before the day.',
    access: FREE,
  },
  {
    id: 'trend',
    term: 'Trend',
    peek: 'A direction a price has held over a stretch: up, down or sideways. A trend tends to carry on for a while, and it can end at any time.',
    think: 'a river’s current: a boat drifts along it until the river bends.',
    access: FREE,
  },
  {
    id: 'candle-body',
    term: 'Candle body',
    peek: 'The block between a candle’s open and its close. A long body means price ended far from where it began; a short one means it ended near where it began.',
    think: 'the distance between where a walk began and where it ended, with the detours left out.',
    access: FREE,
  },
  {
    id: 'wick',
    term: 'Wick',
    peek: 'The thin line past a candle’s body, up to the high or down to the low. A long wick means price went that far, then came back.',
    think: 'the top of a tossed ball’s flight: it really got that high, even though it came down.',
    access: FREE,
  },
  {
    id: 'swing-high',
    term: 'Swing high',
    peek: 'A candle whose high is above the highs of the two candles on each side of it. It is a turning point, and it is only known two days later on a daily chart.',
    think: 'the top of a hill, which you can only be sure of once the path has started down.',
    access: FREE,
  },
  {
    id: 'swing-low',
    term: 'Swing low',
    peek: 'A candle whose low is under the lows of the two candles on each side of it. A turning point, known late.',
    think: 'the bottom of a valley, which you only see once the path climbs again.',
    access: FREE,
  },
  {
    id: 'uptrend',
    term: 'Uptrend',
    peek: 'A stretch where each swing high and each swing low is higher than the one before.',
    think: 'a staircase going up. Where it stops matching: a price staircase can break.',
    access: FREE,
  },
  {
    id: 'downtrend',
    term: 'Downtrend',
    peek: 'A stretch where each swing high and each swing low is lower than the one before.',
    think: 'a staircase going down. A falling trend can end, too.',
    access: FREE,
  },
  {
    id: 'sideways',
    term: 'Sideways',
    peek: 'A stretch where swing highs and swing lows stay at about the same levels, so the price moves in a band.',
    think: 'a ball rolling to and fro in a shallow dish.',
    access: FREE,
  },
  {
    id: 'trend-line',
    term: 'Trend line',
    peek: 'A straight line through two swing lows (in a climb) or two swing highs (in a slide), pushed forward. A close beyond it is a warning.',
    think: 'a ramp under a rolling ball: the ball can still leave it.',
    access: FREE,
  },
  {
    id: 'confirmation',
    term: 'Confirmation',
    peek: 'A second sign you wait for before you act, so one move does not fool you. Waiting can cost the first part of a real turn.',
    think: 'asking a second witness before you believe a story.',
    access: FREE,
  },
  {
    id: 'indecision',
    term: 'Indecision',
    peek: 'A day when price travelled far and closed near where it opened: a tiny body in a big range.',
    think: 'a rope pulled both ways: the flag ends where it began.',
    access: FREE,
  },
  {
    id: 'doji',
    term: 'Doji',
    peek: 'A candle whose open and close are equal or very close, so its body is a thin line. It reports a pause, not a turn.',
    think:
      'a held breath: the day stopped where it started. Where it stops matching: a held breath ends in a move, and a doji promises none.',
    access: FREE,
  },
  {
    id: 'closed-candle',
    term: 'Closed candle',
    peek: 'A candle whose time has ended, so its open, high, low and close are final. Until then its close is just the latest price.',
    think: 'a drawing that is not dry yet: wait before you judge it.',
    access: FREE,
  },
  {
    id: 'hammer',
    term: 'Hammer',
    peek: 'A candle with a small body near its top, a lower wick at least twice the body and little or no wick above, after a run of falls. It describes a day. It does not promise a turn.',
    think:
      'a diver who touched the bottom and came back up: the dive happened. Where it stops matching: it does not say where the swim goes next.',
    access: FREE,
  },
  {
    id: 'shooting-star',
    term: 'Shooting star',
    peek: 'The mirror of the hammer: a small body low in the range, an upper wick at least twice the body and little or no wick below, after a run of rises. A clue, not a promise.',
    think:
      'a rocket that shot up and came back down near its launch pad. Where it stops matching: a rocket falls by physics, a price by choices.',
    access: FREE,
  },
  {
    id: 'engulfing',
    term: 'Engulfing',
    peek: 'Two candles in a row where the second body covers the whole first body. Bullish after a fall, bearish after a rise. It describes what happened; it is a clue, not a promise.',
    think:
      'a big wave washing over a small one. It shows the wave rolled, not what the next one does.',
    access: FREE,
  },
  {
    id: 'volume',
    term: 'Volume',
    peek: 'How much of a coin traded in one candle, counted in the coin. It says how busy the candle was, not who won.',
    think:
      'a shop’s till that counts every item sold in a day: it shows how busy the day was, not whether shoppers were happy.',
    access: FREE,
  },
  {
    id: 'relative-volume',
    term: 'Relative volume',
    peek: 'A candle’s volume divided by the average of the same coin’s five days before. About 1 is usual; 2 is twice usual.',
    think: 'a corner shop’s busy day, judged against that shop’s own usual.',
    access: FREE,
  },
  {
    id: 'resistance',
    term: 'Resistance',
    peek: 'A price where it has turned down before. Many traders call it a ceiling. It is a tendency, not a promise, and it can give way.',
    think:
      'a low ceiling in an attic: you have bumped your head on it before, and a ceiling can still be raised.',
    access: FREE,
  },
  {
    id: 'support',
    term: 'Support',
    peek: 'A price where it has turned up before. Many traders call it a floor. It is a tendency, not a promise, and it can give way.',
    think: 'a shelf: things have rested on it before, but a shelf can still break.',
    access: FREE,
  },
  {
    id: 'price-zone',
    term: 'Price zone',
    peek: 'A level drawn as a band, from the lowest to the highest of its touches, because price rarely turns at one exact number. It is our rule: other traders draw zones other ways.',
    think: 'a doormat: you do not step on one thread, you step on the mat.',
    access: FREE,
  },
  {
    id: 'role-flip',
    term: 'Flip',
    peek: 'When price closes beyond a level, the old floor may act as a ceiling, or the old ceiling as a floor, for a while. It is a tendency: in our one case it lasted three days.',
    think:
      'one slab between two flats: the floor of the upper flat, the ceiling of the lower one. A level, unlike a slab, can fade.',
    access: FREE,
  },
  {
    id: 'round-number',
    term: 'Round number',
    peek: 'A price people like to name, such as 60,000 or 100. Traders watch them. In our count of Bitcoin swing points they sat near round numbers about as often as luck gives.',
    think: 'a milestone on a road: drivers notice it, but the road does not change there.',
    access: FREE,
  },
  {
    id: 'breakout',
    term: 'Breakout',
    peek: 'A close beyond the zone around a level: above a ceiling’s top, or under a floor’s bottom. A wick that pokes out and closes back inside is not one.',
    think:
      'crossing a river: you are across when both feet are on the far bank, not when one toe is wet.',
    access: FREE,
  },
  {
    id: 'false-breakout',
    term: 'False breakout',
    peek: 'A breakout that closes back under a ceiling’s top (or over a floor’s bottom) within a few days (three, in our rule). It shows a break is a clue, not a promise.',
    think: 'a swing door: you push through and it swings back.',
    access: FREE,
  },
  {
    id: 'retest',
    term: 'Retest',
    peek: 'After a break, price comes back to the old level to see whether it holds. It can hold or give way.',
    think: 'testing a new floorboard before putting your whole weight on it.',
    access: FREE,
  },
  {
    id: 'pullback',
    term: 'Pullback',
    peek: 'A dip inside a climb that stays above the last swing low. Many traders call a dip under 10% a pullback and a deeper one a correction; that line is habit, not law.',
    think:
      'a runner slowing on a hill, still on the path. Where it stops matching: a runner chooses to go on, a price does not.',
    access: FREE,
  },
  {
    id: 'relief-rally',
    term: 'Relief rally',
    peek: 'A rise inside a fall that stops under the last lower high. Also called a bear-market rally. The fall is only in question once a close goes beyond that high.',
    think: 'a ball bouncing down a staircase: it rises each time and still ends lower.',
    access: FREE,
  },
  {
    id: 'market-cycle',
    term: 'Market cycle',
    peek: 'A common order of four parts: a base, a climb, a stall and a fall. It is a map drawn afterwards: it describes, it cannot promise.',
    think: 'the four seasons of a year. Where it stops matching: a market follows no calendar.',
    access: FREE,
  },
  {
    id: 'accumulation',
    term: 'Accumulation',
    peek: 'The chart name for a base: a sideways stretch after a fall. The name guesses that buyers are quietly collecting. A chart cannot show who buys.',
    think: 'a hiker resting at the foot of a hill: you see the rest, not what the hiker plans.',
    access: FREE,
  },
  {
    id: 'markup',
    term: 'Markup',
    peek: 'The chart name for a climb. It starts at the first close above the base, and the highs mostly step up.',
    think: 'spring after a quiet winter: growth, with a few cold days on the way.',
    access: FREE,
  },
  {
    id: 'distribution',
    term: 'Distribution',
    peek: 'The chart name for a stall: a sideways stretch after a climb. The name guesses that sellers are quietly unloading. A chart cannot show who sells.',
    think: 'the last warm days of summer: the end of the heat, or only a warm spell.',
    access: FREE,
  },
  {
    id: 'markdown',
    term: 'Markdown',
    peek: 'The chart name for a fall. It starts at the first close under the stall’s floor, and swing highs step down.',
    think: 'autumn after a long summer: leaves come down, a few at first.',
    access: FREE,
  },
  {
    id: 'bias',
    term: 'Bias',
    peek: 'The way you lean while the swing points say so: up, down or neutral, with one flip price that changes your mind. It is a way of looking, not a forecast.',
    think:
      'leaning into a bend in the road: you lean while it curves and sit up when it straightens.',
    access: FREE,
  },
  {
    id: 'double-top',
    term: 'Double top',
    peek: 'Two peaks at about the same height with a dip between them. A close under the dip’s low, the neckline, is the signal our rule waits for.',
    think: 'two bumps on the same low ceiling: until you step under the line, it is only bumps.',
    access: FREE,
  },
  {
    id: 'double-bottom',
    term: 'Double bottom',
    peek: 'Two lows at about the same height with a rally between them. A close over the rally’s high, the neckline, is the signal.',
    think: 'a ball dropped twice that stops at the same floor.',
    access: FREE,
  },
  {
    id: 'neckline',
    term: 'Neckline',
    peek: 'The line across the dip between two peaks (or the rally between two lows), or through the two lows of a head and shoulders. A close beyond it is the signal.',
    think: 'a shelf the price stands on.',
    access: FREE,
  },
  {
    id: 'head-and-shoulders',
    term: 'Head and shoulders',
    peek: 'Three peaks in a row with the middle one highest, and a neckline through the two lows between them. Upside down it is an inverse head and shoulders.',
    think: 'a person seen from behind: two shoulders and a head in the middle.',
    access: FREE,
  },
  {
    id: 'measured-move',
    term: 'Measured move',
    peek: 'A rule of thumb: measure the shape’s height, then measure it again from the neckline the way price broke. It gives a target, not a promise.',
    think: 'marking a ruler’s length, then stepping the same distance once more.',
    access: FREE,
  },
  {
    id: 'rectangle',
    term: 'Rectangle',
    peek: 'A sideways stretch once its floor and ceiling are drawn as two flat lines. Its height is the gap between them. From Lessons 31 and 37; here it gets a name and a measure.',
    think: 'a window frame: price moves inside it until a close lands outside.',
    access: FREE,
  },
  {
    id: 'rising-wedge',
    term: 'Rising wedge',
    peek: 'Highs and lows both rise on two lines that squeeze together, the lower one faster. Textbooks read it as a warning of a fall. In our count it leaned that way, within what luck gives.',
    think: 'climbing steps that get shorter: still up, with less room each time.',
    access: FREE,
  },
  {
    id: 'falling-wedge',
    term: 'Falling wedge',
    peek: 'Highs and lows both fall on two lines that squeeze together, the upper one faster. Textbooks read it as a hint of a rise. In our count it leaned that way, within what luck gives.',
    think: 'a funnel narrowing toward its spout: still down, with less room each time.',
    access: FREE,
  },
  {
    id: 'ascending-triangle',
    term: 'Ascending triangle',
    peek: 'A flat top with rising lows: price keeps stopping at one ceiling, but each dip is higher. Its name says up; in our count it did not call the way out.',
    think: 'a staircase under a low ceiling: each step is higher, the ceiling stays put.',
    access: FREE,
  },
  {
    id: 'descending-triangle',
    term: 'Descending triangle',
    peek: 'A flat floor with falling tops: price keeps landing on one floor, but each rally is lower. Its name says down; in our count it did not call the way out.',
    think: 'a ball bouncing under a sloping roof: each bounce has less room.',
    access: FREE,
  },
  {
    id: 'symmetrical-triangle',
    term: 'Symmetrical triangle',
    peek: 'Falling tops and rising lows, so both lines lean in. Neither side is flat, and it can break up or down.',
    think: 'a spring pressed from both sides.',
    access: FREE,
  },
  // Chapter 14, Lesson 49 (2026-12-22)
  {
    id: 'indicator',
    term: 'Indicator',
    peek: 'A sum worked out from the candles and drawn on the chart. Same candles and settings, same line for everyone. It re-shapes the record and adds nothing new.',
    think: 'a thermometer reading: it reports what is there, it does not say what comes.',
    access: FREE,
  },
  {
    id: 'moving-average',
    term: 'Moving average',
    peek: 'The last N closes added up and divided by N, joined day after day into one line. Each new day, the oldest close drops out.',
    think: 'the average temperature of the last 20 days: the season, not tomorrow’s weather.',
    access: FREE,
  },
  {
    id: 'crossover',
    term: 'Crossover',
    peek: 'A close ending on the other side of a line, or one line crossing another. It says what happened, not what comes.',
    think:
      'a runner stepping over a line on the track: you know where they are now, not where they will stop.',
    access: FREE,
  },
  // Chapter 14, Lesson 50 (2026-12-22)
  {
    id: 'lagging-indicator',
    term: 'Lagging indicator',
    peek: 'A line that follows price and confirms a move after it has begun. Every line built from past prices runs behind price; some run further behind.',
    think: 'an echo: it comes back after the shout.',
    access: FREE,
  },
  {
    id: 'leading-indicator',
    term: 'Leading indicator',
    peek: 'A name for a line meant to turn sooner than price. It is still built from past prices, so turning sooner tends to bring more false alarms. It does not forecast.',
    think: 'a touchy smoke alarm: it sounds sooner, and sometimes for burnt toast.',
    access: FREE,
  },
  {
    id: 'exponential-moving-average',
    term: 'Exponential moving average (EMA)',
    peek: 'A moving average that gives the newest close more weight and older closes less. At the same length it behaves much like the simple one.',
    think: 'a talk where the latest remark counts most and older ones fade.',
    access: FREE,
  },
  {
    id: 'whipsaw',
    term: 'Whipsaw',
    peek: 'A cross of a line that is undone a few days later, so the line says one thing and then the opposite. Short lines and sideways stretches make it likelier.',
    think: 'a saw: forward, then back.',
    access: FREE,
  },
  // Chapter 14, Lesson 51 (2026-12-22)
  {
    id: 'on-balance-volume',
    term: 'On-balance volume',
    peek: 'A running total of volume: add a day’s volume when it closes above the day before, take it away when it closes below. Its direction against price is what you read.',
    think:
      'a scoreboard that goes up on a day price rises and down on a day it falls, by the size of that day’s crowd.',
    access: FREE,
  },
  {
    id: 'vwap',
    term: 'VWAP',
    peek: 'The average price over a stretch where each candle counts by its volume. The Indicators menu has it, and its Anchor Period says where the count restarts.',
    think:
      'an average where each basket counts by its size: a big basket pulls the average more than a small one.',
    access: FREE,
  },
  // Chapter 15, Lesson 52 (2026-12-22)
  {
    id: 'fibonacci-retracement',
    term: 'Fibonacci retracement',
    peek: 'Lines under a climb’s high at set shares of the climb: 23.6, 38.2, 50, 61.8 and 78.6 percent. The share a dip reaches is its depth. The lines are marks, not forces.',
    think:
      'pencil marks on a door frame: they show where a height falls, they do not make anyone grow.',
    access: FREE,
  },
  // Chapter 15, Lesson 54 (2026-12-22)
  {
    id: 'fibonacci-extension',
    term: 'Fibonacci extension',
    peek: 'The first move, from a swing low to a swing high, copied up from the dip low. One copy is the 1.0 line; bigger copies are 1.272 and 1.618 times the move. A place to look, not a forecast.',
    think:
      'a ruler laid down at the dip low, marked in whole and part lengths of the first move. Where it stops matching: a ruler’s marks are exact, price owes them nothing.',
    access: FREE,
  },
  {
    id: 'scale-out',
    term: 'Scale-out',
    peek: 'Selling a holding in pieces at different targets, such as half near and half far. It trades the biggest gain for a gain already held.',
    think: 'picking half the fruit today and leaving half to ripen.',
    access: FREE,
  },
  // Chapter 16, Lesson 55 (2026-12-22)
  {
    id: 'momentum',
    term: 'Momentum',
    peek: 'How far price moved over the last N candles: today’s close minus the close N candles ago. A big plus number is a big climb in those days.',
    think: 'a speedometer: how fast you are going now, not where the road ends.',
    access: FREE,
  },
  {
    id: 'rsi',
    term: 'RSI',
    peek: 'The Relative Strength Index: about the share of the last 14 days’ movement that went up, from 0 to 100. It compares ups with downs inside one coin.',
    think: 'a tug of war’s score over the last 14 days, not a forecast of the next pull.',
    access: FREE,
  },
  {
    id: 'overbought',
    term: 'Overbought',
    peek: 'An RSI over 70: the last days were very one-sided up. A habit, not a law, and a line can stay there for weeks.',
    think: 'a stretched spring: tight, but it may stay stretched.',
    access: FREE,
  },
  {
    id: 'oversold',
    term: 'Oversold',
    peek: 'An RSI under 30: the last days were very one-sided down. It does not mark a bottom.',
    think: 'a deep dip on a road: you are down low, but the road may keep falling.',
    access: FREE,
  },
  // Chapter 16, Lesson 56 (2026-12-22)
  {
    id: 'macd',
    term: 'MACD',
    peek: 'A fast EMA minus a slow one, usually 12 and 26 days, drawn as one line under the chart. Above zero, the fast line is over the slow.',
    think: 'the gap between a sprinter and a jogger on one track.',
    access: FREE,
  },
  {
    id: 'signal-line',
    term: 'Signal line',
    peek: 'A 9-day EMA of the MACD line: a slower copy of it. When the MACD line crosses it, that is a cross.',
    think: 'a slow shadow that trails a runner.',
    access: FREE,
  },
  {
    id: 'macd-histogram',
    term: 'Histogram',
    peek: 'The gap bars under MACD: the MACD line minus the signal line. Zero where the two lines cross.',
    think: 'the distance between a runner and its shadow, drawn as bars.',
    access: FREE,
  },
  // Chapter 17, Lesson 58 (2026-12-22)
  {
    id: 'standard-deviation',
    term: 'Standard deviation',
    peek: 'A usual gap from the average: small when closes stay near it, bigger when a few sit far out. It is never a limit.',
    think: 'how far a dog usually roams from its walker.',
    access: FREE,
  },
  {
    id: 'bollinger-bands',
    term: 'Bollinger Bands',
    peek: 'Three lines: the 20-day average of closes, with a line two usual gaps above it and one two below. They are not in the app; its SMA at Length 20 is the middle line.',
    think: 'a dog on a long lead, where the lead changes length with the swings.',
    access: FREE,
  },
  {
    id: 'bandwidth',
    term: 'Bandwidth',
    peek: 'The width between the outer lines divided by the middle line, as a share. A big share says closes were spread out lately, a small one says they stayed close to their average.',
    think:
      'a tape measure held against the price: the same gap is big for a cheap coin and small for a dear one.',
    access: FREE,
  },
  {
    id: 'band-walk',
    term: 'Band walk',
    peek: 'A run of closes along one outer line. A strong move can sit on a line for days, so a touch is not a turn.',
    think: 'a hiker following a fence line for miles, not one who touched it and turned back.',
    access: FREE,
  },
  // Chapter 17, Lesson 59 (2026-12-22)
  {
    id: 'band-squeeze',
    term: 'Band squeeze',
    peek: 'The bands at their narrowest in the last 125 days: swings have been small for a while. It says nothing about the direction.',
    think: 'a long quiet in a classroom: someone may speak, but the quiet cannot say who.',
    access: FREE,
  },
  // Chapter 17, Lesson 60 (2026-12-22)
  {
    id: 'true-range',
    term: 'True range',
    peek: 'The biggest of three distances for one day: high minus low, high minus yesterday’s close, and yesterday’s close minus low. On Bybit’s daily candles it equals the plain range.',
    think: 'a tape measure that also counts the jump from where yesterday ended.',
    access: FREE,
  },
  {
    id: 'atr',
    term: 'ATR (average true range)',
    peek: 'The true range of the last 14 days, smoothed so newer days count most. It says how far a day usually travels, never which way.',
    think: 'a river’s usual width.',
    access: FREE,
  },
  // Chapter 18, Lesson 61 (2026-12-22)
  {
    id: 'entry-trigger',
    term: 'Entry trigger',
    peek: 'The one event your plan waits for before buying, written before it happens: a close above a price, or a price reached. It is a price or a candle, never a feeling.',
    think: 'a starting gun: runners go at the shot, not when they feel ready.',
    access: FREE,
  },
  // Chapter 18, Lesson 62 (2026-12-22)
  {
    id: 'early-entry',
    term: 'Early entry',
    peek: 'Buying before the sign you would wait for, such as the close above a level. It can give a closer stop and a better price, and it is stopped out on the breaks that fail.',
    think: 'boarding before the gate opens.',
    access: FREE,
  },
  {
    id: 'scale-in',
    term: 'Scale-in',
    peek: 'Buying in two or more pieces, such as half early and half after the close. The pieces share one average cost, and one stop price covers them all.',
    think: 'filling a bucket in two pours.',
    access: FREE,
  },
  // Chapter 18, Lesson 64 (2026-12-22). The word first appears in Lesson 13's Why; this entry owns it
  {
    id: 'chasing',
    term: 'Chasing',
    peek: 'Paying more than the price you chose, often after a big jump, because of a feeling. It lets the crowd, not your plan, set the entry.',
    think: 'running after a bus that has already left: you spend the effort and may still be late.',
    access: FREE,
  },
  {
    id: 'top-down',
    term: 'Top-down',
    peek: 'Reading the bigger clock first for levels and swings, then the smaller one to place the entry.',
    think: 'a map before a street view.',
    access: FREE,
  },
  // Chapter 19, Lesson 65 (2026-12-22)
  {
    id: 'stop-buffer',
    term: 'Stop buffer',
    peek: 'The room you leave between the level your idea depends on and your stop, sized by the coin’s usual swing, so an ordinary wick does not trigger it.',
    think: 'a picture hung a hand’s width past a door’s swing: a usual swing never touches it.',
    access: FREE,
  },
  // Chapter 19, Lesson 66 (2026-12-22)
  {
    id: 'exit-trigger',
    term: 'Exit trigger',
    peek: 'The one event your plan waits for before selling, written before you buy: a price reached, a close or a day. Never a feeling.',
    think: 'a fire exit marked before the party starts.',
    access: FREE,
  },
  {
    id: 'time-stop',
    term: 'Time stop',
    peek: 'A day you write before you buy: if nothing has sold your coins by then, you sell that day, win or lose. It sets when you leave, not how much you can lose on the way.',
    think: 'a parking meter that runs out at a time you chose.',
    access: FREE,
  },
  // Chapter 19, Lesson 67 (2026-12-22)
  {
    id: 'trailing-stop',
    term: 'Trailing stop',
    peek: 'A stop you raise as the price climbs, under each new swing low, and never lower. Here you move it by hand.',
    think: 'a ratchet that only turns one way.',
    access: FREE,
  },
  // Chapter 20, Lesson 68 (2026-12-22)
  {
    id: 'divergence',
    term: 'Divergence',
    peek: 'Price and a line made from it, such as the RSI or the MACD line, moving in different ways between two swing points. The pair of points is fixed by a rule before you look. In the regular kinds price makes a new high or low and the line does not follow. It describes a weaker push; it does not forecast.',
    think: 'a runner still ahead while the watch shows a slowing pace.',
    access: FREE,
  },
  {
    id: 'hidden-divergence',
    term: 'Hidden divergence',
    peek: 'The reverse picture inside a move already going on: in a climb, a higher low in price with a lower low in the line (bullish); in a fall, a lower high in price with a higher high in the line (bearish). A chart-reading name; books use others. A clue, not a promise.',
    think: 'a hiker’s dip that hurt the legs more than the map shows.',
    access: FREE,
  },
  // Chapter 20, Lesson 70 (2026-12-22)
  {
    id: 'confluence',
    term: 'Confluence',
    peek: 'Two or more clues of different kinds pointing the same way: a place, a candle, a reading of a line. Two clues worked out from the same closes overlap, so they count as less than two. It is a filter, not a forecast.',
    think:
      'three witnesses who each saw something different and tell one story. Where it stops matching: they watched one price, so they can all be wrong together.',
    access: FREE,
  },
  // Chapter 21, Lesson 72 (2026-12-22)
  {
    id: 'fundamental-analysis',
    term: 'Fundamental analysis',
    peek: 'Judging a coin by facts about the coin itself: what it does, how many exist, who uses it. A chart studies the price’s past; this studies the thing behind it. It is a set of clues, not a prediction.',
    think:
      'reading a house’s survey, not its sale prices. The survey says what the house is. Where it stops matching: a house’s survey does not change when the market moves, while a coin’s facts can.',
    access: FREE,
  },
  {
    id: 'primary-source',
    term: 'Primary source',
    peek: 'The place a fact starts: a project’s own docs, its code, or the chain itself. A post or article repeating it is second-hand. Write the date you read it, because pages go out of date.',
    think:
      'a recipe from the cook’s own kitchen, not a friend retelling it. Where it stops matching: a cook can be wrong too, so a primary source is where to start, not proof.',
    access: FREE,
  },
  // Chapter 21, Lesson 73 (2026-12-22)
  {
    id: 'circulating-supply',
    term: 'Circulating supply',
    peek: 'The coins out in the world now. Each data site decides what counts as out, so read its definition.',
    think: 'the tickets sold for a hall, not the seats the plans allow.',
    access: FREE,
  },
  {
    id: 'max-supply',
    term: 'Max supply',
    peek: 'The most coins that can ever exist under a coin’s rules. Not every coin has one.',
    think: 'the seat count on the hall’s plans.',
    access: FREE,
  },
  {
    id: 'issuance',
    term: 'Issuance',
    peek: 'New coins made by a coin’s rules, mostly to pay the people who keep the ledger.',
    think: 'wages paid in new coins at a published rate.',
    access: FREE,
  },
  {
    id: 'burn',
    term: 'Burn',
    peek: 'Coins destroyed by a coin’s rules, so they leave the supply for good.',
    think: 'a bank tearing up banknotes it has taken back.',
    access: FREE,
  },
  {
    id: 'market-cap',
    term: 'Market cap',
    peek: 'The price times the coins out now: a coin’s size, not its price.',
    think: 'the price of one apple times all the apples in the orchard.',
    access: FREE,
  },
  {
    id: 'fully-diluted-value',
    term: 'Fully diluted value',
    peek: 'The price times the most coins that can exist, as if all were out already.',
    think: 'the orchard’s value if every tree had already borne fruit.',
    access: FREE,
  },
  // Chapter 21, Lesson 74 (2026-12-22)
  {
    id: 'vesting',
    term: 'Vesting',
    peek: 'Coins locked at the start that open in pieces over time instead of all at once. The schedule is in the project’s docs.',
    think: 'an allowance paid in instalments.',
    access: FREE,
  },
  {
    id: 'cliff',
    term: 'Cliff',
    peek: 'The wait before a vesting schedule’s first piece opens. Nothing moves until it ends.',
    think: 'the quiet months before the first instalment.',
    access: FREE,
  },
  {
    id: 'token-unlock',
    term: 'Token unlock',
    peek: 'A day when locked coins become free to move. Holders may keep, send or sell them; the schedule cannot say which.',
    think: 'a door that opens, not a sale.',
    access: FREE,
  },
  // Chapter 21, Lesson 75 (2026-12-22)
  {
    id: 'usage-count',
    term: 'Usage count',
    peek: 'A number that counts how much a chain is used, such as transactions, fees paid or active addresses.',
    think:
      'a till tally at a shop: it tells you something was rung up, not who the customers were.',
    access: FREE,
  },
  {
    id: 'fact-sheet',
    term: 'Fact sheet',
    peek: 'One page about one coin: what it does, how many exist, when locked coins open and how it is used, each line with a date and a source.',
    think:
      'a car’s service record: it lists what is known, and does not say whether to buy the car.',
    access: FREE,
  },
  // Chapter 22, Lesson 76 (2026-12-22)
  {
    id: 'on-chain-data',
    term: 'On-chain data',
    peek: 'Everything a blockchain records: which coins moved, to which addresses, how much, the fee, and the time stamp of the block that holds it.',
    think: 'a roll of public receipts: every sale is written down, with no names and no reasons.',
    access: FREE,
  },
  {
    id: 'block-explorer',
    term: 'Block explorer',
    peek: 'A free website that lets anyone search a blockchain: its blocks, payments and addresses.',
    think: 'a records office with a public search window.',
    access: FREE,
  },
  {
    id: 'exchange-flow',
    term: 'Exchange flow',
    peek: 'Coins arriving at (inflow) and leaving (outflow) addresses researchers label as an exchange’s. Net flow is inflow minus outflow.',
    think: 'a counter at a shop door: it tallies who walks in and out, not why.',
    access: FREE,
  },
  // Chapter 22, Lesson 77 (2026-12-22)
  {
    id: 'realized-cap',
    term: 'Realized cap',
    peek: 'Every coin counted at the price on the day it last moved, added up: an estimate of what holders paid in all. Defined coin by coin, most often quoted for Bitcoin.',
    think: 'a bookshop’s stock counted at what the shop paid, not at today’s shelf prices.',
    access: FREE,
  },
  {
    id: 'mvrv',
    term: 'MVRV',
    peek: 'Market cap divided by realized cap. Above 1, coins are worth more than their stickers on average; under 1, less. A past pattern, not a rule.',
    think: 'a shop’s shelf prices divided by what it paid for the stock.',
    access: FREE,
  },
  {
    id: 'nupl',
    term: 'NUPL',
    peek: 'Market cap minus realized cap, divided by market cap: MVRV on another scale, 0 where MVRV is 1. Above 0 the market holds more paper profit than loss.',
    think: 'the same shop’s ledger, read as a share of its shelf value instead of a ratio.',
    access: FREE,
  },
  {
    id: 'long-term-holder',
    term: 'Long-term holder',
    peek: 'Coins that have not moved for about 155 days, one data firm’s convention, not a law.',
    think: 'books that have sat on the shelf so long they rarely sell.',
    access: FREE,
  },
  // Chapter 22, Lesson 78 (2026-12-22)
  {
    id: 'sopr',
    term: 'SOPR',
    peek: 'Spent Output Profit Ratio: what the coins that moved were worth when spent, divided by what they were worth when they last moved. Above 1 they were spent, on average, for more than their last price; below 1, for less. Most often quoted for Bitcoin.',
    think: 'a shop’s till at closing: what the sales took in, against what the goods cost.',
    access: FREE,
  },
  {
    id: 'tvl',
    term: 'Total value locked',
    peek: 'TVL: the dollar value of the assets users have deposited in an app’s smart contracts, added up. A price fall lowers it, even if nobody leaves.',
    think:
      'the goods on a self-service shop’s shelves, priced in dollars: when prices drop the shelves are worth less, though nobody took anything.',
    access: FREE,
  },
  // Chapter 23, Lesson 79 (2026-12-22)
  {
    id: 'selective-memory',
    term: 'Selective memory',
    peek: 'A month can feel like its loudest trade. The list of results often tells a different story.',
    think:
      'a holiday photo album: it keeps the sunny days and skips the queues. The list is the full camera roll.',
    access: FREE,
  },
  {
    id: 'feedback-loop',
    term: 'Feedback loop',
    peek: 'Trade, write it down, read it back, change one thing, trade again. Reading it back is the step that makes it a loop.',
    think: 'a fuel log in a car: a page of fill-ups shows the car’s real thirst.',
    access: FREE,
  },
  // Chapter 23, Lesson 80 (2026-12-22)
  {
    id: 'journal-tag',
    term: 'Journal tag',
    peek: 'One short word at the end of a journal line, the same word every time, so lines can be counted later: the coin, the reason, the hour.',
    think: 'a label on a storage box: you can count the boxes by label without opening them.',
    access: FREE,
  },
  {
    id: 'plan-check',
    term: 'Plan check',
    peek: 'Five yes-or-no questions after a close: did I keep the entry, the stop, the size, the target and the exit as I wrote them?',
    think: 'a teacher marking the method, not only the answer.',
    access: FREE,
  },
  // Chapter 23, Lesson 81 (2026-12-22)
  {
    id: 'win-rate',
    term: 'Win rate',
    peek: 'The share of your closed trades that ended in a gain. Wins divided by all closed trades. It says how often you win, not how much.',
    think: 'counting how many matches a team won, without looking at the scores.',
    access: FREE,
  },
  {
    id: 'r-multiple',
    term: 'R multiple',
    peek: 'A trade’s result divided by the loss you planned on it. A 38.00 win on a planned 25.00 loss is 1.52R; a stop hit as planned is about −1R.',
    think: 'a ruler made from your planned loss.',
    access: FREE,
  },
  {
    id: 'expectancy',
    term: 'Expectancy',
    peek: 'The average result of one trade over a list: win share × average win, minus loss share × average loss. It equals the net result divided by the number of trades.',
    think: 'the average mark over a school term, not one test.',
    access: FREE,
  },
  {
    id: 'edge',
    term: 'Edge',
    peek: 'An average result per trade above zero that keeps holding over many trades, after costs. A short list cannot show it.',
    think:
      'a coin that lands your way a little more than half the time, which only tens of thousands of throws can show.',
    access: FREE,
  },
  // Chapter 23, Lesson 82 (2026-12-22)
  {
    id: 'sample-size',
    term: 'Sample size',
    peek: 'How many trades a number is counted from. The fewer, the wider the range that luck alone can give around a win rate.',
    think: 'tasting soup: one spoonful tells little, a bowl tells more.',
    access: FREE,
  },
  {
    id: 'losing-streak',
    term: 'Losing streak',
    peek: 'Losses in a row. In a long enough list they are normal even for a plan that wins half its trades: a run of at least 5 turns up in 81 of 100 lists of 100 trades, if the trades are independent.',
    think: 'a run of heads from a coin: it happens, and it does not mean the coin changed.',
    access: FREE,
  },
  {
    id: 'drawdown',
    term: 'Drawdown',
    peek: 'The fall from the highest account value so far to the next low, as a share of that peak. A list that ends up can still contain one.',
    think:
      'the drop from a hilltop to the next valley floor, measured from the highest point you stood on.',
    access: FREE,
  },
  // Chapter 24, Lesson 83 (2026-12-22)
  {
    id: 'trading-system',
    term: 'Trading system',
    peek: 'Your rules on one sheet, clear enough that two people get the same trades from the same chart. A trade plan (Lesson 28) covers one trade; a sheet covers every trade.',
    think: 'a recipe with grams, not “a pinch”.',
    access: FREE,
  },
  {
    id: 'profit-factor',
    term: 'Profit factor',
    peek: 'The R your wins brought, divided by the R your losses cost. Above 1 the wins outweigh the losses; it does not say how many trades are behind it.',
    think: 'a scoreboard: points for, over points against.',
    access: FREE,
  },
  // Chapter 24, Lesson 84 (2026-12-22)
  {
    id: 'backtest',
    term: 'Backtest',
    peek: 'Running your written rules over old candles, one trade at a time, and logging every trade. It shows what the rules would have done, not what they will do.',
    think: 'a flight simulator flown through old weather.',
    access: FREE,
  },
  {
    id: 'look-ahead',
    term: 'Look-ahead',
    peek: 'Using a price or a fact that was not yet known when the rule acts, such as buying at a level before the close had confirmed it. It usually makes a test look better than the rule could be.',
    think: 'a peek at tomorrow’s newspaper.',
    access: FREE,
  },
  // Chapter 24, Lesson 85 (2026-12-22)
  {
    id: 'overfitting',
    term: 'Overfitting',
    peek: 'A rule fitted so tightly to one stretch of candles that it copies that stretch’s luck: the more settings you try, the better the best one looks by chance.',
    think:
      'learning last year’s exam answers by heart. Where it stops matching: a market may repeat some habits.',
    access: FREE,
  },
  {
    id: 'out-of-sample',
    term: 'Out of sample',
    peek: 'A later stretch of candles you keep aside and look at once, after you have chosen your settings.',
    think: 'a sealed second exam paper, opened after you have studied.',
    access: FREE,
  },
  {
    id: 'stress-test',
    term: 'Stress test',
    peek: 'Running your written rules through a hard stretch, such as a sharp fall or a flat spell, and asking what would happen.',
    think: 'a fire drill: you practise the bad day on a quiet one.',
    access: FREE,
  },
  {
    id: 'risk-of-ruin',
    term: 'Risk of ruin',
    peek: 'The chance that an account falls to a level you cannot go on from (here, half). It depends on the edge and on the size of each trade.',
    think: 'a rope bridge: the same bridge holds one walker and not a crowd.',
    access: FREE,
  },
  // Chapter 24, Lesson 86 (2026-12-22)
  {
    id: 'forward-test',
    term: 'Forward test',
    peek: 'Following your written rules on candles as they form, one trade at a time, and logging every trade, with the sheet frozen for a batch. It comes after a backtest and a kept-aside test.',
    think: 'a dress rehearsal on the real stage.',
    access: FREE,
  },
  // Chapter 25, Lesson 87 (2026-12-22)
  {
    id: 'loss-aversion',
    term: 'Loss aversion',
    peek: 'A loss tends to feel bigger than a gain of the same size. Studies disagree on how much, and for whom.',
    think:
      'a seesaw where the loss end sits a little heavier. Where it stops matching: the weight changes with the person and the day.',
    access: FREE,
  },
  {
    id: 'revenge-trading',
    term: 'Revenge trading',
    peek: 'A trade placed to win a loss back, not because the plan says so.',
    think:
      'raising the stakes at a card table to win back a loss. The cards do not owe you the win.',
    access: FREE,
  },
  // Chapter 25, Lesson 88 (2026-12-22)
  {
    id: 'overconfidence',
    term: 'Overconfidence',
    peek: 'Trusting yourself more than your record supports. One kind is rating your own results higher than they were.',
    think: 'a driver with no accident yet who stops checking the mirrors.',
    access: FREE,
  },
  {
    id: 'overtrading',
    term: 'Overtrading',
    peek: 'More trades than your plan has reasons for. Each one pays a fee.',
    think: 'buying a bus ticket for every short walk: the tickets add up.',
    access: FREE,
  },
  {
    id: 'fomo',
    term: 'FOMO',
    peek: 'Fear of missing out: the rush to join a move already under way. It is a feeling, not a reason.',
    think: 'a queue that looks like proof: people line up because others are lined up.',
    access: FREE,
  },
  // Chapter 25, Lesson 89 (2026-12-22)
  {
    id: 'confirmation-bias',
    term: 'Confirmation bias',
    peek: 'Noticing what agrees with what you already think and waving off what does not.',
    think:
      'a notebook that only has the agreeing days in it. Where it stops matching: a notebook is on paper, the habit is in the head.',
    access: FREE,
  },
  {
    id: 'survivorship-bias',
    term: 'Survivorship bias',
    peek: 'Judging from the winners you can see and forgetting the many who dropped out of the list.',
    think:
      'a wall of photos of lottery winners. Where it stops matching: tickets are pure chance, trading is not.',
    access: FREE,
  },
  {
    id: 'sunk-cost',
    term: 'Sunk cost',
    peek: 'Money already spent that you cannot get back. It is a poor reason for the next choice.',
    think:
      'a ticket for a film you no longer want to see: the price is gone whether you stay or leave.',
    access: FREE,
  },
  {
    id: 'disposition-effect',
    term: 'Disposition effect',
    peek: 'The pull to sell winners early and hold losers too long. Found in some samples, not a law.',
    think: 'keeping the umbrella that leaks and selling the one that works.',
    access: FREE,
  },
  // Chapter 25, Lesson 90 (2026-12-22)
  {
    id: 'if-then-rule',
    term: 'If-then rule',
    peek: 'One line written before: if this visible thing happens, I do this one thing. It needs a trigger you can see and a single action.',
    think: 'buckling the seat belt before the drive.',
    access: FREE,
  },
  // Chapter 26, Lesson 91 (2026-12-22)
  {
    id: 'paper-trading',
    term: 'Paper trading',
    peek: 'Practising with simulated money at real market prices. In this app you start with 10,000 USDT and the prices follow Bybit’s live feed, but nothing real moves.',
    think: 'practising a speech in an empty room: the words are the same, the room is not.',
    access: FREE,
  },
  // Chapter 26, Lesson 92 (2026-12-22)
  {
    id: 'readiness-check',
    term: 'Readiness check',
    peek: 'A short written list of tests you set for yourself, such as enough trades, a plan kept and a bad stretch survived, with a date to review it. It helps you decide. No one can confirm it for you, and not yet is a fine answer.',
    think: 'a pilot’s list before take-off, written on a calm day.',
    access: FREE,
  },
  // Chapter 26, Lesson 93 (2026-12-22)
  {
    id: 'risk-capital',
    term: 'Risk capital',
    peek: 'Money whose loss would not touch your rent, food, bills or debts, or keep you awake. No amount is right for everyone.',
    think: 'a hobby envelope: when it is empty the hobby pauses and the rent is still paid.',
    access: FREE,
  },
  {
    id: 'size-step',
    term: 'Size step',
    peek: 'A written step for when your size may grow, changed only at a review, never after a win or to win a loss back.',
    think: 'a ladder with set rungs, not a jump.',
    access: FREE,
  },
  // Chapter 26, Lesson 94 (2026-12-22)
  {
    id: 'two-step-login',
    term: 'Two-step login',
    peek: 'A second proof after your password, such as a code from an app or a device. A stolen password alone then does not open the account.',
    think: 'a second lock on the same door.',
    access: FREE,
  },
  {
    id: 'micro-test',
    term: 'Micro-test',
    peek: 'A very small order made only to watch how a place behaves: the fee line, the fill, and how a stop waits and cancels. This course does not ask for one.',
    think: 'a test drive on a tiny budget.',
    access: FREE,
  },
  // Chapter 27, Lesson 95 (2026-12-23)
  {
    id: 'plan-page',
    term: 'Plan page',
    peek: 'One page of rules for all your trades, written once on a calm day and read before each trade: your rule sheet plus your clock and coins, your limits and your record.',
    think:
      'a recipe card taped inside a cupboard: you choose on a calm evening and read it with flour on your hands.',
    access: FREE,
  },
  // Chapter 27, Lesson 97 (2026-12-23)
  {
    id: 'follow-score',
    term: 'Follow score',
    peek: 'After each close, tick five yes-or-no boxes: entry, stop, size, target, exit, each as written. The score is the boxes ticked over all boxes in a batch. A profit does not tick a box.',
    think: 'a driving lesson: the instructor marks the rules you kept, not who arrived first.',
    access: FREE,
  },
];

export function getConcept(id: ConceptId): Concept {
  const concept = CONCEPTS.find((c) => c.id === id);
  if (!concept) throw new Error(`Unknown concept ${id}`);
  return concept;
}
