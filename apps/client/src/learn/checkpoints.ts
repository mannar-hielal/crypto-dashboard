/**
 * A chapter's checkpoint (learning map, owner's visual Q&A 2026-10-24): ten mixed questions drawn
 * from the whole chapter, so the learner retrieves what each lesson taught rather than re-reading
 * it. Passing (8 of 10) opens the next chapter, and anyone may take it early to "test out". Every
 * answer is explained and a miss points back to where it was taught; there are no lives, prizes or
 * timers. Pure data: no React.
 */

import { FREE, type Entitlement } from './access';
import type { LessonId, LessonQuestion } from '@/guide/lessons';
import type { TourId } from '@/guide/tours';

export const CHECKPOINT_IDS = [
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
export type CheckpointId = (typeof CHECKPOINT_IDS)[number];

export function isCheckpointId(value: string): value is CheckpointId {
  return (CHECKPOINT_IDS as readonly string[]).includes(value);
}

/** Where a question's idea was taught: a miss offers to go back there */
export type TaughtIn = { kind: 'lesson'; id: LessonId } | { kind: 'tour'; id: TourId };

export interface CheckpointQuestion extends LessonQuestion {
  taughtIn: TaughtIn;
}

export interface Checkpoint {
  id: CheckpointId;
  title: string;
  /** Right answers needed to pass */
  pass: number;
  /**
   * The question set's version, sent with a pass: the server ignores a pass from an earlier set (the
   * SDK's `CHECKPOINT_VERSIONS`, which a test holds this to). Raise it when the questions change
   */
  version: number;
  questions: CheckpointQuestion[];
  access: Entitlement;
}

const checkpointCh1: Checkpoint = {
  id: 'checkpoint-ch1',
  // Owner 2026-11-16: our own name (unit 1 is "Start here: crypto and trading basics")
  title: 'Chapter 1 checkpoint',
  // Ten questions, pass at eight (owner 2026-11-18: the length of the benchmark's checkpoint, whose
  // pass mark isn't shown; 80%, as our five-question set's four)
  pass: 8,
  // 3: the finished chapter's ten questions across Lessons 1–4 (owner 2026-11-18: earlier passes no
  // longer count); 2 was the Lessons 1–3 rewrite's five
  version: 3,
  access: FREE,
  questions: [
    {
      question: 'Why can’t one person quietly change a Bitcoin balance?',
      options: [
        'A bank checks every change',
        'Thousands of copies of the record would reject it',
        'The price would drop first',
      ],
      correct: 1,
      explain:
        'Bitcoin’s record is copied on thousands of computers. An edit that doesn’t match the other copies is simply rejected — no bank needed.',
      taughtIn: { kind: 'lesson', id: 'lesson-ownership' },
    },
    {
      // Lesson 1 since the rewrite (2026-11-16): the recovery-phrase question moved with keys and
      // custody to a later lesson
      context:
        'You hold Bitcoin. Your plan: sell if a day closes below $50,000. Today it closed at $48,700.',
      question: 'What does your plan say to do?',
      options: [
        'Sell, as the plan says',
        'Wait: it might bounce back',
        'Buy more while it’s cheap',
      ],
      correct: 0,
      explain:
        'The plan set the rule before the move, so the close below $50,000 decides it. Waiting or buying more is the gut talking, not the plan.',
      taughtIn: { kind: 'lesson', id: 'lesson-01' },
    },
    {
      question: 'What sets Bitcoin’s price on an exchange right now?',
      options: [
        'The exchange decides it',
        'The latest trades between buyers and sellers',
        'Bitcoin’s creator',
      ],
      correct: 1,
      explain:
        'The price is simply where the last buyer and seller agreed to trade. More eager buyers push it up, more eager sellers push it down.',
      taughtIn: { kind: 'lesson', id: 'lesson-02' },
    },
    {
      context: 'Headline: “Big bank says Bitcoin will double this year.”',
      question: 'What do you know about tomorrow’s price?',
      options: ['It will rise', 'It will fall', 'Nothing for sure: a forecast isn’t a fact'],
      correct: 2,
      explain:
        'Good news can move a price either way, and forecasts are often wrong. No one knows the next move in advance.',
      taughtIn: { kind: 'lesson', id: 'lesson-02' },
    },
    {
      question:
        'You buy $100 of Bitcoin and sell it straight back. The price hasn’t moved. Where do you end up?',
      options: ['Exactly $100', 'A little under $100', 'A little over $100'],
      correct: 1,
      explain:
        'Spot charges 0.1% when you buy and again when you sell. The price has to move further than the fees before a trade pays.',
      taughtIn: { kind: 'tour', id: 'sell-and-review' },
    },
    {
      context: 'You expect a coin’s price to fall over the next week.',
      question: 'Which trade would profit if you’re right?',
      options: ['Going long', 'Going short', 'Staying out'],
      correct: 1,
      explain:
        'Going short profits when the price falls: you sell first and buy back lower. Going long is the other side: it profits when the price rises.',
      taughtIn: { kind: 'lesson', id: 'lesson-01' },
    },
    {
      question: 'How is the crypto market different from a shop?',
      options: [
        'It is open all day, every day, so prices can move while you sleep',
        'It closes at night, like a shop',
        'Only professionals can trade at weekends',
      ],
      correct: 0,
      explain:
        'Crypto never closes: there is no opening time and no weekend. That’s why a plan, with its exit set in advance, matters.',
      taughtIn: { kind: 'lesson', id: 'lesson-01' },
    },
    {
      context:
        'A coin has only a few buyers waiting, far apart in price. One big market sell order (sell at any price) arrives.',
      question: 'What happens to the price?',
      options: [
        'It barely moves',
        'It jumps down as the order uses up the few buyers',
        'It rises, because someone is selling',
      ],
      correct: 1,
      explain:
        'In a thin market the order uses up the nearby buyers and has to reach the ones far below. A deep market, with many buyers close by, absorbs it.',
      taughtIn: { kind: 'lesson', id: 'lesson-02' },
    },
    {
      context: 'A stranger online says a brand-new coin “can’t lose” and tells you to hurry.',
      question: 'What’s the smartest first move?',
      options: [
        'Buy a little, just to test it',
        'Borrow money to buy more',
        'Check who runs it and whether you could sell it',
      ],
      correct: 2,
      explain:
        'Hurry and “can’t lose” are classic scam warning signs. Before any money moves, check who is behind the coin and whether buyers exist, so you could get out.',
      taughtIn: { kind: 'lesson', id: 'lesson-02' },
    },
    {
      question: 'Which describes an investor, not a trader?',
      options: [
        'Holds for years and ignores daily moves',
        'Buys and sells several times a day',
        'Picks the coins that move fastest',
      ],
      correct: 0,
      explain:
        'Investors hold for a long time, often years, and look at the big picture. Buying and selling often is a trader’s habit, and chasing the fastest movers is usually a short-term, trader-style approach.',
      taughtIn: { kind: 'lesson', id: 'lesson-04' },
    },
  ],
};

// Chapter 2's checkpoint (owner 2026-11-28, the comparison's row T22): ten multiple-choice questions
// across Lessons 5 to 9, in our own order, words and situations; pass at eight, as chapter 1's. Fact
// checked with Lesson 9 (the draft, then the built text); PlantPoint is made up.
const checkpointCh2: Checkpoint = {
  id: 'checkpoint-ch2',
  title: 'Checkpoint: wallets, fees and the networks',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Which of these makes a crypto a coin, not a token?',
      options: [
        'It runs on its own blockchain',
        'It costs more than one dollar',
        'It is listed on many exchanges',
      ],
      correct: 0,
      explain:
        'A coin is the money of its own blockchain. A token lives on someone else’s. Price and listings do not decide it.',
      taughtIn: { kind: 'lesson', id: 'lesson-coins' },
    },
    {
      question: 'Your coins sit in an exchange account. Which risk comes with that?',
      options: [
        'If you lose your recovery phrase, the company cannot help',
        'If the company freezes or fails, you may not get them out',
        'The blockchain deletes coins that sit still for too long',
      ],
      correct: 1,
      explain:
        'The exchange holds the keys, so your access depends on the company. FTX customers found that out in 2022.',
      taughtIn: { kind: 'lesson', id: 'lesson-wallets' },
    },
    {
      question: 'What is a stablecoin built to do?',
      options: [
        'Pay a fixed profit every year',
        'Rise faster than other crypto',
        'Hold a steady price, usually one US dollar',
      ],
      correct: 2,
      explain: 'A stablecoin aims to stay at its peg. That is a goal, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-stablecoins' },
    },
    {
      question: 'Why does sending crypto cost a network fee?',
      options: [
        'A bank collects it as a tax on every payment you make',
        'It helps run or protect the network, and makes spam costly',
        'It buys you a refund if the price falls after you send',
      ],
      correct: 1,
      explain:
        'The fee pays for a seat in a block. On most chains it helps pay the people who run the network (some chains burn part or all of it), and it makes floods of junk payments expensive.',
      taughtIn: { kind: 'lesson', id: 'lesson-fees' },
    },
    {
      question:
        'You send PlantPoint, a token on Ethereum, from your own wallet. What do you pay the network fee with?',
      options: [
        'Ether (ETH), the coin of that blockchain',
        'PlantPoint, the token you are sending',
        'Nothing: tokens travel for free',
      ],
      correct: 0,
      explain:
        'A token runs on another coin’s road. Fees on Ethereum are paid in ether, not in PlantPoint.',
      taughtIn: { kind: 'lesson', id: 'lesson-coins' },
    },
    {
      question: 'What can someone do with your private key?',
      options: [
        'See your balance, but nothing more',
        'Send you coins, but nothing more',
        'Spend the coins at your address',
      ],
      correct: 2,
      explain:
        'The key signs payments, so whoever holds it can spend. With only your address, they can look but not spend.',
      taughtIn: { kind: 'lesson', id: 'lesson-wallets' },
    },
    {
      question: 'In a pool on a decentralized exchange, what does a liquidity provider do?',
      options: [
        'Approves each swap by hand',
        'Adds tokens and earns part of the fees',
        'Stops the pool’s price from moving',
      ],
      correct: 1,
      explain:
        'Providers put tokens into the pool, and other people swap with it. Providers earn from fees, and can also lose value.',
      taughtIn: { kind: 'lesson', id: 'lesson-dapps' },
    },
    {
      question: 'Which of these is a utility token?',
      options: [
        'One that stands for a share in a company',
        'One whose main job is voting on a project’s rules',
        'One you spend to use an app’s service',
      ],
      correct: 2,
      explain:
        'A utility token is used for something, like credits at an arcade. The other two are a security token and a governance token.',
      taughtIn: { kind: 'lesson', id: 'lesson-coins' },
    },
    {
      question: 'You sold a coin and want to wait before your next buy. How can a stablecoin help?',
      options: [
        'You can wait without big price swings, then buy',
        'You earn a sure profit while you wait',
        'Your money gets bank-style protection while you wait',
      ],
      correct: 0,
      explain:
        'It is a place to wait without the big swings. The peg can still slip, and it is not a bank account.',
      taughtIn: { kind: 'lesson', id: 'lesson-stablecoins' },
    },
    {
      question: 'One letter of a swap app’s web address looks wrong. What is the safe move?',
      options: [
        'Connect, but swap only a little',
        'Close it and use the project’s official address',
        'Connect: the page looks the same as always',
      ],
      correct: 1,
      explain:
        'A real app’s look is easy to copy. Do not connect or sign on a doubtful address: leave, and open the app from the project’s official link.',
      taughtIn: { kind: 'lesson', id: 'lesson-dapps' },
    },
  ],
};

// Chapter 3's checkpoint (owner 2026-12-19, note 69 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 10 to 14, our own situations (Mia, Zoe, LINK, ETH/USDT);
// pass at eight, as the others. Each question stands alone, a few say "on a real exchange" or "on our
// practice market" where the two differ.
const checkpointCh3: Checkpoint = {
  id: 'checkpoint-ch3',
  title: 'Checkpoint: pairs, orders and prices',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Which of these should you check before you confirm a buy?',
      options: [
        'How many people cheer in the chat',
        'A stranger’s guess about the price',
        'The total, with every fee',
        'The countdown in a message that told you to hurry',
      ],
      correct: 2,
      explain:
        'The total is a fact on your screen. Cheering, guesses and a countdown in a message only push you.',
      taughtIn: { kind: 'lesson', id: 'lesson-first-buy' },
    },
    {
      question:
        'A message says: “Your account is locked, act in 10 minutes.” What is the safe move?',
      options: [
        'Do not tap its link: open the official app or web address yourself',
        'Tap the link, but log in fast',
        'Send your login code to the sender, to prove it is you',
        'Wait for the timer to run out',
      ],
      correct: 0,
      explain:
        'Hurry stops you from checking, and messages can lead to a copied site. Real support will never ask for your password, login code or recovery phrase.',
      taughtIn: { kind: 'lesson', id: 'lesson-first-buy' },
    },
    {
      question: 'You press Sell on the spot market ETH/USDT. What do you give and what do you get?',
      options: [
        'You give USDT and get ETH',
        'You give ETH and get money in your bank account',
        'You give USDT and get a fee back',
        'You give ETH and get USDT',
      ],
      correct: 3,
      explain:
        'Buy and Sell talk about the base. Selling gives the base, ETH, and gets the quote, USDT. Money in a bank takes one more step: sell the USDT for ordinary money, then withdraw.',
      taughtIn: { kind: 'lesson', id: 'lesson-pairs' },
    },
    {
      question:
        'You hold ADA worth 500 USDT. There is no ADA/LINK pair, so you sell the ADA for USDT, then buy LINK with that USDT. Each trade costs 0.1%, and prices stay still. About how much LINK, in USDT, is left?',
      options: ['About 500.00 USDT', 'About 499.00 USDT', 'About 499.50 USDT', 'About 495.00 USDT'],
      correct: 1,
      explain:
        'Two trades, two fees: 500 × 0.999 × 0.999 ≈ 499.00, so about 1 USDT went on fees. One fee alone would leave 499.50.',
      taughtIn: { kind: 'lesson', id: 'lesson-pairs' },
    },
    {
      question:
        'A book shows a best bid of 2,998 and a best ask of 3,003 USDT. What is the spread?',
      options: ['5 USDT', '3,000.5 USDT', '2.5 USDT', '6,001 USDT'],
      correct: 0,
      explain:
        'The spread is the best ask minus the best bid: 3,003 − 2,998 = 5. The middle, 3,000.5, is only halfway, and 2.5 is half the gap.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-book' },
    },
    {
      question:
        'On a real exchange, a LINK book offers asks of 4 at 15.00, 6 at 15.02 and 10 at 15.05. You buy 8 LINK with a market order. What does it cost (fees left out)?',
      options: [
        '120.00 USDT, 8 × 15.00',
        '119.84 USDT, 8 × 14.98',
        '120.08 USDT',
        '120.16 USDT, 8 × 15.02',
      ],
      correct: 2,
      explain:
        'You meet the lowest ask first and the rest moves up: 4 × 15.00 + 4 × 15.02 = 60.00 + 60.08 = 120.08, an average of 15.01, a little above the best ask. The 15.05 level is not reached.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-book' },
    },
    {
      question:
        'On our practice market, LINK trades at 15.00. You place a limit buy at 14.50, and the price climbs to 16 and never comes back. What happens to your order?',
      options: [
        'It trades at once at 15.00',
        'It stays waiting, unfilled, until you cancel it',
        'It trades at 14.50 once the price is above it',
        'It is cancelled for you when the price moves away',
      ],
      correct: 1,
      explain:
        'A limit order is sure about the price, not about the trade. Buys below the market fill only if the price falls to them. Here a waiting order stays open until it fills or you cancel it, and its money stays reserved.',
      taughtIn: { kind: 'lesson', id: 'lesson-orders' },
    },
    {
      question:
        'On a real exchange, only 4 LINK are offered at 15.00. You place an ordinary limit buy for 10 LINK at 15.00, one that stays open until you cancel it. What can happen?',
      options: [
        'All 10 trade at once, the last 6 at higher prices',
        'Nothing trades, because the order cannot fill in full',
        'The order is refused for being too big',
        '4 trade now, and the other 6 wait as a buy order',
      ],
      correct: 3,
      explain:
        'A limit buy never pays more than its price, so the part that cannot trade at 15.00 waits. That is a partial fill. (Some exchanges offer special instructions, such as all-or-nothing; this is the ordinary order.) Our practice market fills a waiting order all at once instead.',
      taughtIn: { kind: 'lesson', id: 'lesson-orders' },
    },
    {
      question:
        'Mia looks at a swap quote, then signs. In those few seconds another trader’s swap arrives first, and she gets less than the quote. Which cause is it?',
      options: [
        'Size: her order was too big for the best price',
        'Time: the price moved before her swap ran',
        'A fee: slippage is another word for the fee',
        'Tolerance: her setting made the price drop',
      ],
      correct: 1,
      explain:
        'Time is the world moving on before your order runs, and a swap that arrives first moves the price while you wait. Slippage is a gap in price, not a fee. Tolerance only limits how big a gap you accept.',
      taughtIn: { kind: 'lesson', id: 'lesson-slippage' },
    },
    {
      question:
        'Zoe’s swap quotes 0.5 ETH, and her tolerance is 1%. Just before it runs, other swaps leave her only 0.49 ETH. What happens?',
      options: [
        'The swap is refused: 0.49 is below her least, 0.495 ETH',
        'It is completed with 0.49 ETH',
        'It is completed with 0.495 ETH, her least',
        'It is completed with the quote of 0.5 ETH',
      ],
      correct: 0,
      explain:
        'Tolerance sets a floor: 0.5 × 0.99 = 0.495. Below it the swap is refused and she keeps her coins (a real chain usually still charges the network fee). At or above it, she would get what the pool gives.',
      taughtIn: { kind: 'lesson', id: 'lesson-slippage' },
    },
  ],
};

// Chapter 4's checkpoint (owner 2026-12-19, note 98 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 15 to 18, our own situations (Zoe, a made-up token, a
// $3,000 account); pass at eight, as the others. Each question stands alone.
const checkpointCh4: Checkpoint = {
  id: 'checkpoint-ch4',
  title: 'Checkpoint: beginner traps',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A new token’s team uses only cartoon pictures and nicknames, and its “app” says “Launching soon”. Which two checks does it fail?',
      options: [
        'What it does, and who holds the coins',
        'Whether the pool is locked, and how they treat questions',
        'Who is behind it, and whether it works today',
        'None: a website and a nickname are enough',
      ],
      correct: 2,
      explain:
        'Nobody can be named or looked up, and nothing can be used today. A website is only a page, and a name alone is not proof.',
      taughtIn: { kind: 'lesson', id: 'lesson-hype-trap' },
    },
    {
      question: 'In a pump-and-dump, what usually happens to the people who buy late?',
      options: [
        'The group sells its coins to them, and they are left with the loss',
        'They gain most, because they join a rising price',
        'They are paid back when the price falls',
        'Nothing: the price returns to where it started',
      ],
      correct: 0,
      explain:
        'A group buys quietly, spreads buzz, then sells into the newcomers, so the group usually gains and the latecomers pay.',
      taughtIn: { kind: 'lesson', id: 'lesson-hype-trap' },
    },
    {
      question:
        'A new token’s creators say its pool is locked until next year. What does a lock do?',
      options: [
        'It guarantees the price will not fall',
        'It stops the creators pulling their share out of the pool until the date, and nothing more',
        'It stops insiders selling their own coins',
        'It proves the team is real',
      ],
      correct: 1,
      explain:
        'A lock blocks one trick only. Insiders can still sell their own coins, and “locked” can be a false claim, so check the lock yourself. Passing a check is a sign, not proof.',
      taughtIn: { kind: 'lesson', id: 'lesson-hype-trap' },
    },
    {
      question: 'Zoe follows ten coins every day. Which is a real cost?',
      options: [
        'The exchange charges a fee for each coin on her watchlist',
        'Her account locks after ten coins',
        'Her coins stop moving when she looks away',
        'She misses moves and understands each coin less',
      ],
      correct: 3,
      explain:
        'Attention is the cost: missed moves, hurried sales and less understanding of each coin. Watching is free, and the market keeps moving whether you look or not.',
      taughtIn: { kind: 'lesson', id: 'lesson-too-many-coins' },
    },
    {
      question:
        'Zoe holds eight different coins. Then the whole market falls for a week. What is most likely?',
      options: [
        'Only one falls, because they are different',
        'Seven fall and one rises, to balance them out',
        'Many of the eight fall at about the same time',
        'None fall, because she spread her money',
      ],
      correct: 2,
      explain:
        'Coins often move together, so a market-wide fall tends to pull many down at once, not always by the same amount. Spreading helps against one coin failing, much less against a fall of the whole market.',
      taughtIn: { kind: 'lesson', id: 'lesson-too-many-coins' },
    },
    {
      question: 'What is the main danger of putting your whole account into one trade?',
      options: [
        'One bad fall can take most or all of it, leaving nothing to try again with',
        'The fee grows past 0.1%',
        'You cannot set an exit',
        'The exchange refuses the order',
      ],
      correct: 0,
      explain:
        'A small fall hurts a lot, a big fall takes most, and a coin that goes to zero takes all. A trader still in the game can learn from a loss. A bigger trade does not raise the 0.1% rate.',
      taughtIn: { kind: 'lesson', id: 'lesson-position-size' },
    },
    {
      question:
        'Your account is $3,000, your risk is 2% and your stop is 5% below your entry. What position size fits?',
      options: ['$60', '$1,200', '$150', '$3,000'],
      correct: 1,
      explain:
        '2% of $3,000 is $60, the risk. Size is the risk divided by the stop distance: 60 ÷ 0.05 = 1,200. $60 is the risk, not the size. $150 is 5% of the account, a mix-up of two numbers. $3,000 is the whole account.',
      taughtIn: { kind: 'lesson', id: 'lesson-position-size' },
    },
    {
      question:
        'You bought at 100 and set a stop at 95. The price falls fast through 95. What can happen?',
      options: [
        'It always sells at exactly 95',
        'It is cancelled because the price moved too fast',
        'It sells at a higher price than 95',
        'It sells for you, and can fill a little worse than 95',
      ],
      correct: 3,
      explain:
        'A stop-loss sells for you when the price reaches your level, but it can fill a little worse than that level. Leave room for it, and for the fees that come on top.',
      taughtIn: { kind: 'lesson', id: 'lesson-position-size' },
    },
    {
      question:
        'On the same days Bitcoin closed about 11% lower and Solana about 24% lower. What does seeing both charts tell you?',
      options: [
        'Only Solana has a problem',
        'Bitcoin caused the fall in Solana',
        'The market fell, and the smaller coin fell about twice as far',
        'Solana will rise next',
      ],
      correct: 2,
      explain:
        'Both fell over the same days, so the move was bigger than one coin, and the smaller coin swung harder. A look at the market first can stop you blaming, or selling, the wrong thing. It says nothing about the next move.',
      taughtIn: { kind: 'lesson', id: 'lesson-bigger-picture' },
    },
    {
      question:
        'A headline says a regulator has just approved something big, and your friends are buying. What is the best first step?',
      options: [
        'Buy a little now, before it rises more',
        'Pause, then check who posted it and find a second source you reach yourself',
        'Ask the person who posted it if it is true',
        'Sell what you hold, in case it is bad news',
      ],
      correct: 1,
      explain:
        'A hurry is how a false story wins, so pause first. Who posted it only rules out copies: a real account can be hacked. A second source you reach yourself comes before you decide with your plan. The poster gains if you act.',
      taughtIn: { kind: 'lesson', id: 'lesson-bigger-picture' },
    },
  ],
};

// Chapter 5's checkpoint (owner 2026-12-19, note 107 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 19 and 20, our own numbers and made-up books; pass at
// eight, as the others. Each question stands alone.
const checkpointCh5: Checkpoint = {
  id: 'checkpoint-ch5',
  title: 'Checkpoint: quiet hours and chain reactions',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A big market buy reaches a real exchange while few traders are online. Why can it cost more per coin than in a busy hour?',
      options: [
        'The exchange adds a night surcharge',
        'Quiet hours always swing more than busy ones',
        'Fewer offers wait near the price, so the order reaches further down the queue',
        'Market orders are not allowed in thin hours',
      ],
      correct: 2,
      explain:
        'Fewer traders leave fewer offers near the price, so one order goes further and pays more per coin. That is how a real book works; our practice market fills at the best price.',
      taughtIn: { kind: 'lesson', id: 'lesson-quiet-hours' },
    },
    {
      question:
        'On Bybit’s Bitcoin spot market in November 2025, 14:00 UTC traded about 740 BTC an hour on average and 22:00 about 330. Which hour likely has thinner queues?',
      options: [
        '22:00: fewer traders usually mean fewer offers near the price',
        '14:00: more traders always thin the queues',
        'Both: volume says nothing about queues',
        'Neither: crypto has no busy hours',
      ],
      correct: 0,
      explain:
        'Fewer traders usually means fewer offers waiting. It is a pattern from one month on one exchange, not a rule, and it shifts by coin and season.',
      taughtIn: { kind: 'lesson', id: 'lesson-quiet-hours' },
    },
    {
      question:
        'A coin’s daily candle has a high of 120, a low of 100 and a close of 110. Written as a share of the close, about how big is its daily range?',
      options: ['About 16.7%', 'About 18.2%', 'About 20.0%', '20 dollars'],
      correct: 1,
      explain:
        'Range = high minus low = 20. As a share of the close: 20 ÷ 110 ≈ 0.182, about 18.2%. 16.7% divides by the high, 20.0% by the low, and 20 is the range, not a share.',
      taughtIn: { kind: 'lesson', id: 'lesson-quiet-hours' },
    },
    {
      question:
        'Bitcoin and a smaller coin such as Dogecoin each have a daily range. Which is the usual picture over a few weeks?',
      options: [
        'Both always match',
        'Bitcoin’s range is always the wider',
        'The range shows which way the price went',
        'The smaller coin’s range is often wider, though not always',
      ],
      correct: 3,
      explain:
        'In the lesson’s 28 days Dogecoin’s daily range averaged about 7.5% and Bitcoin’s about 4.3%. Often, never always. A range is a size, not a direction.',
      taughtIn: { kind: 'lesson', id: 'lesson-quiet-hours' },
    },
    {
      question:
        'In a made-up book one round trip costs 0.45 USDT, and the price does not move. What do twelve round trips cost?',
      options: ['0.45 USDT', '5.40 USDT', '4.50 USDT', '54.00 USDT'],
      correct: 1,
      explain:
        'Costs come on every trade: 0.45 × 12 = 5.40. 4.50 is ten trips, and 54.00 shifts the decimal point.',
      taughtIn: { kind: 'lesson', id: 'lesson-quiet-hours' },
    },
    {
      question: 'What is a liquidation?',
      options: [
        'The exchange closes your leveraged position when the mark price reaches your liquidation price',
        'You close it yourself at a price you name',
        'The exchange refunds your spare margin',
        'A coin is removed from trading',
      ],
      correct: 0,
      explain:
        'The exchange acts on its own rule, not on your order. In isolated margin you lose that position’s margin and nothing more; in cross margin your whole balance backs the position.',
      taughtIn: { kind: 'lesson', id: 'lesson-chain-reaction' },
    },
    {
      question: 'Which setup lets one fall feed the next in a chain reaction?',
      options: [
        'One small position on a deep book',
        'A fall of exactly 1% on a closed market',
        'Many leveraged positions with close liquidation prices, and a book too thin to absorb the forced sells',
        'Traders using no leverage',
      ],
      correct: 2,
      explain:
        'Each forced sell pushes the price down and can reach the next liquidation prices. It needs crowded positions and a thin book, and many falls never turn into a chain.',
      taughtIn: { kind: 'lesson', id: 'lesson-chain-reaction' },
    },
    {
      question:
        'Two traders each put $200 of margin in, one at 2x and one at 10x. The price falls 5%. What does each lose?',
      options: [
        'Both lose $10',
        '$20 at 2x and $20 at 10x',
        '$100 at 2x and $20 at 10x',
        '$20 at 2x and $100 at 10x, half the margin',
      ],
      correct: 3,
      explain:
        'The same move costs a bigger position more: 200 × 2 × 0.05 = 20, and 200 × 10 × 0.05 = 100. Fees are left out.',
      taughtIn: { kind: 'lesson', id: 'lesson-chain-reaction' },
    },
    {
      question: 'Which choice lowers the chance of being liquidated on a long?',
      options: [
        'Raising leverage to hold a bigger position',
        'Dropping your stop so the exchange picks the exit',
        'Lowering your leverage, so the liquidation price sits further away',
        'Opening only in a quiet hour',
      ],
      correct: 2,
      explain:
        'Lower leverage puts the line further from your entry. A stop you set before the line lets you choose the exit, though it can still fill worse in a fast fall. A quiet hour does not move the line.',
      taughtIn: { kind: 'lesson', id: 'lesson-chain-reaction' },
    },
    {
      question:
        'A trader opens a long at 4x. In isolated margin, and ignoring the exchange’s small safety margin, about how far can the price fall before the margin is used up?',
      options: ['About 4%', 'About 25%', 'About 40%', 'About 50%'],
      correct: 1,
      explain:
        'At 4x, $100 of margin holds $400: 100 ÷ 400 = 0.25, about 25%. The real line is a little closer, because of the exchange’s safety margin. 50% is the answer at 2x.',
      taughtIn: { kind: 'lesson', id: 'lesson-chain-reaction' },
    },
  ],
};

// Chapter 6's checkpoint (owner 2026-12-19, note 110 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 21 and 22; pass at eight, as the others. Each question
// stands alone.
const checkpointCh6: Checkpoint = {
  id: 'checkpoint-ch6',
  title: 'Checkpoint: orders and plans',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'A coin trades at 70.00. You set a stop sell at 60.00. What does the 60.00 mean?',
      options: [
        'The price you are promised for the sale',
        'The price at which the order wakes up and goes to the market',
        'The lowest price the coin can reach',
        'The fee the exchange will charge',
      ],
      correct: 1,
      explain:
        'A stop price is a trigger, not the price you get. When the last price reaches it, the order starts and trades at what is on offer.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-orders' },
    },
    {
      question:
        'You hold coins and want them sold for you if the price falls to a level below today’s. Which order does that job?',
      options: [
        'A limit buy below the price',
        'A stop buy above the price',
        'A market order',
        'A stop sell below the price, a stop-loss',
      ],
      correct: 3,
      explain:
        'A stop-loss protects coins you hold, so it sells, and it waits below the price. A stop buy waits above it, and a market order acts at once.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-orders' },
    },
    {
      question:
        'The last price reaches the stop price of a plain stop order. What does the order become?',
      options: [
        'A market order',
        'A limit order at the stop price',
        'A cancelled order',
        'A waiting order that holds out for a better price',
      ],
      correct: 0,
      explain:
        'A plain stop turns into a market order, as in Lesson 13: it trades at once at the best price on offer, usually near the stop and often a little below.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-orders' },
    },
    {
      question:
        'Which situation most likely makes a woken stop sell fill well under its stop price?',
      options: [
        'A calm market with many buyers near the stop',
        'A slow drift down through the stop',
        'A fast fall, where few buyers wait at the stop price',
        'The exchange taking its fee out of the price',
      ],
      correct: 2,
      explain:
        'A woken stop is a market order, so a fast fall can meet only lower bids. Fees are a separate charge, not a change to the fill price. Never treat a stop as a guaranteed price.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-orders' },
    },
    {
      question: 'In our practice market, which one has a Stop tab?',
      options: ['Spot only', 'USDT Perpetual only', 'Both Spot and USDT Perpetual', 'Neither'],
      correct: 1,
      explain:
        'The Stop tab is on USDT Perpetual only. On Spot you set a stop sell with the Stop loss field under Exits on a buy, or with TP/SL in Assets for coins you hold.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-orders' },
    },
    {
      question: 'Before you click buy, which three decisions make up a plan?',
      options: [
        'Where you get in, which news you read, how long you watch',
        'Where you get in, where the price will peak, where it will bottom',
        'How you pay the fee, how you log in, how you get out',
        'How you get in, where you take a gain, where you accept a loss',
      ],
      correct: 3,
      explain:
        'A plan is the way in, the way out upward and the way out downward, written before the trade. A forecast of the peak or the bottom is a hope, not a decision.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-plan' },
    },
    {
      question:
        'A pair of exits waits on your spot coins: a take-profit and a stop-loss. The stop-loss sells the coins. What happens to the take-profit?',
      options: [
        'It is cancelled, because the pair shares one set of coins',
        'It keeps waiting at its price',
        'It sells too',
        'It moves down to the stop price',
      ],
      correct: 0,
      explain:
        'Linked exits (OCO) share one lock on the coins. Once one fires there is nothing left to sell, so the other is cancelled. A pair never sells the same coins twice.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-plan' },
    },
    {
      question:
        'A plan has an entry at 50.00, a stop at 45.00 and a target at 65.00. About how many times as far from the entry is the target as the stop? Fees left out.',
      options: ['About 1.5 times', 'About 2 times', 'About 3 times', 'About 5 times'],
      correct: 2,
      explain:
        'The stop is 5.00 away and the target 15.00 away: 15.00 ÷ 5.00 = 3. It says how big the gain hoped for is against the loss accepted, not how likely the target is.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-plan' },
    },
    {
      question:
        'You accept a loss of 12.00. Your entry is 50.00 and your stop 46.00. How many coins does that size allow? Fees left out.',
      options: ['2 coins', '3 coins', '4 coins', '12 coins'],
      correct: 1,
      explain:
        'Size is the loss you accept divided by the stop distance: 12.00 ÷ 4.00 = 3 coins. A fast jump can fill the stop lower, so the real loss can be a little more.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-plan' },
    },
    {
      question:
        'You no longer want a pair of exits waiting on your spot coins. What frees the coins?',
      options: [
        'Selling them by hand',
        'Cancelling only the stop-loss',
        'Waiting, because the pair expires',
        'Cancelling both waiting sells in the Orders tab',
      ],
      correct: 3,
      explain:
        'A waiting order stays until it fills or you cancel it. Locked coins cannot be sold by hand, and one leg left behind keeps the lock, so cancel both.',
      taughtIn: { kind: 'lesson', id: 'lesson-order-plan' },
    },
  ],
};

// Chapter 7's checkpoint (owner 2026-12-19, note 113 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 23 to 25; pass at eight, as the others. Each question
// stands alone.
const checkpointCh7: Checkpoint = {
  id: 'checkpoint-ch7',
  title: 'Checkpoint: risk and your account',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'Two trades are open on a $4,000 account. One risks $30 and the other $50. What is the total at risk?',
      options: [
        '$30, which is 0.75% of the account',
        '$50, which is 1.25% of the account',
        '$80, which is 2% of the account',
        '$80, which is 20% of the account',
      ],
      correct: 2,
      explain:
        'Add the risks: 30 + 50 = 80. Then compare with the account: 80 ÷ 4,000 = 0.02, so 2%. Only the loss the stops allow is at risk, not the whole account.',
      taughtIn: { kind: 'lesson', id: 'lesson-total-exposure' },
    },
    {
      question:
        'A $3,000 account has a ceiling of 5% for total risk, and $90 is at risk already. How much more risk fits under the ceiling?',
      options: ['$60', '$90', '$150', '$240'],
      correct: 0,
      explain:
        'The ceiling is 5% of 3,000 = $150. Take away what is at risk: 150 − 90 = $60. A ceiling is a rule of thumb you set, not a law.',
      taughtIn: { kind: 'lesson', id: 'lesson-total-exposure' },
    },
    {
      question:
        'Two traders open the same size with the stop at the same price, one at 2x and one at 10x. Fees aside, what is true?',
      options: [
        'The 10x trade loses five times as much at the stop',
        'Both lose about the same at the stop, and the 10x trade locks less cash',
        'The 2x trade loses more, because it locks more cash',
        'Leverage changes nothing, not even the liquidation price',
      ],
      correct: 1,
      explain:
        'Leverage sets the margin, the cash locked. The stop and the size set the loss. Leverage does move the liquidation price, which is why the stop has to be checked against it.',
      taughtIn: { kind: 'lesson', id: 'lesson-total-exposure' },
    },
    {
      question:
        'A perpetual long has its stop below the estimated liquidation price. What is the risk?',
      options: [
        'Nothing: the stop always acts first',
        'The stop turns into a limit order at the entry',
        'The order form will not accept the order',
        'The exchange may close the position at the liquidation price before the price reaches the stop',
      ],
      correct: 3,
      explain:
        'The stop must sit between the entry and the liquidation price. A stop on the far side never gets the chance to act. The order form shows an Est. liq. price to check against, in either margin mode.',
      taughtIn: { kind: 'lesson', id: 'lesson-total-exposure' },
    },
    {
      question: 'A coin’s average range is 6. What does that number tell you?',
      options: [
        'Which way the coin will move next',
        'The most the coin can move in a day',
        'How far the coin usually travels in a day, from low to high',
        'The price where a stop belongs',
      ],
      correct: 2,
      explain:
        'The average range is the daily high minus low, averaged over about two weeks. It is a usual swing, not a limit and not a direction, so a wider day can still come.',
      taughtIn: { kind: 'lesson', id: 'lesson-volatility-sizing' },
    },
    {
      question:
        'You plan to buy a coin at 50 whose average daily range is about 6. Which stop gives an ordinary day room?',
      options: [
        '42, which is 8 below',
        '48, which is 2 below',
        '46, which is 4 below',
        '20, which is 30 below',
      ],
      correct: 0,
      explain:
        'A stop inside the usual swing is hit by an ordinary day. 42 is past it. 20 is so far that a hit would cost 30 a coin, and the size would shrink to almost nothing.',
      taughtIn: { kind: 'lesson', id: 'lesson-volatility-sizing' },
    },
    {
      question:
        'You risk $30 on each of two coins. The calm coin has a stop 3 away, so 10 coins. The wilder coin needs a stop 15 away. How many coins?',
      options: ['5 coins', '10 coins', '15 coins', '2 coins'],
      correct: 3,
      explain:
        'Size is the dollar risk divided by the gap: 30 ÷ 15 = 2 coins. The wilder coin gets the smaller size for the same $30 at risk.',
      taughtIn: { kind: 'lesson', id: 'lesson-volatility-sizing' },
    },
    {
      question:
        'A trader holds ten different coins, and a sell-off hits the whole market. Why can all ten still fall?',
      options: [
        'Exchanges sell every coin together at a set time',
        'In a storm, coins tend to move closer together, so many coins is not much cushion',
        'Stops stop working in a storm',
        'Ten coins is too few to count as spread',
      ],
      correct: 1,
      explain:
        'Correlated coins tend to rise and fall together, most in a storm. Spreading helps less than it seems, and a share held in a stablecoin is the part that aims to stay out of the fall.',
      taughtIn: { kind: 'lesson', id: 'lesson-spread-risk' },
    },
    {
      question:
        'A $2,000 mix holds $500 in a stablecoin that stays flat and $1,500 in coins that fall 20% on a bad day. What does it lose?',
      options: [
        '$400, which is 20% of the mix',
        '$500, the stablecoin share',
        '$300, which is 15% of the mix',
        '$100, which is 5% of the mix',
      ],
      correct: 2,
      explain:
        'Each part counts by its share: 1,500 × 0.20 = 300, and 300 ÷ 2,000 = 0.15. The loss is not 20%, because a quarter of the money did not fall, as long as the stablecoin holds its peg.',
      taughtIn: { kind: 'lesson', id: 'lesson-spread-risk' },
    },
    {
      question:
        'Your written limit is 2% of the account for a day, and you hit it by lunch. What does the plan say?',
      options: [
        'Stop for the day and review the trades',
        'Double the size, to be back at zero by the evening',
        'Move to a wilder coin that can recover faster',
        'Take off the stops so the trades have room',
      ],
      correct: 0,
      explain:
        'A brake is a rule written before you start. A bigger size, a wilder coin or no stops all make the next loss bigger. Stopping to review is a plan, not a defeat.',
      taughtIn: { kind: 'lesson', id: 'lesson-spread-risk' },
    },
  ],
};

// Chapter 8's checkpoint (owner 2026-12-19, note 116 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 26 to 28; pass at eight, as the others. Each question
// stands alone.
const checkpointCh8: Checkpoint = {
  id: 'checkpoint-ch8',
  title: 'Checkpoint: trading styles and planning',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A trader opens and closes many trades within minutes, each aiming at a very small move. Which style is this?',
      options: ['Position trading', 'Swing trading', 'Scalping', 'Investing'],
      correct: 2,
      explain:
        'Scalping is the fastest style: many trades, each held seconds to minutes. Position trading holds weeks to months, swing trading days to weeks, and investing is the long hold of Lesson 4.',
      taughtIn: { kind: 'lesson', id: 'lesson-trading-speeds' },
    },
    {
      question:
        'On Spot, each buy and each sell costs 0.1%. You buy a coin at 200. About how far must it rise, in dollars, just to cover the fees? (Ignore the spread.)',
      options: ['$0.40', '$0.20', '$2.00', '$4.00'],
      correct: 0,
      explain:
        'The fee comes off twice, so about 0.2% in all: 200 × 0.002 = $0.40. $0.20 counts only one fee, and the others are 1% and 2%. The spread comes on top.',
      taughtIn: { kind: 'lesson', id: 'lesson-trading-speeds' },
    },
    {
      question:
        'Compared with scalping, what is the main extra risk of a slow style such as swing or position trading?',
      options: [
        'More fees, because there are more trades',
        'The exchange closes at night',
        'The spread grows every day you hold',
        'More hours in which news can land while you are not watching',
      ],
      correct: 3,
      explain:
        'A longer hold spends more hours asleep or at work, and news can move the price before you look. Crypto never closes, and a slow style makes fewer trades, so it pays fewer fees.',
      taughtIn: { kind: 'lesson', id: 'lesson-trading-speeds' },
    },
    {
      question:
        'In our practice account a perpetual market order is a taker, at 0.055%. What does one such order cost on a $1,000 position?',
      options: ['$0.20', '$0.55', '$1.00', '$5.50'],
      correct: 1,
      explain:
        'The fee is a share of the whole position: 1,000 × 0.00055 = $0.55. $0.20 is the 0.02% maker rate, $1.00 the 0.1% spot rate, and $5.50 is ten times too much.',
      taughtIn: { kind: 'lesson', id: 'lesson-trading-speeds' },
    },
    {
      question:
        'Which kind of time do the faster speeds ask for, and which kind do the slower speeds fit?',
      options: [
        'Check-ins for the faster, focus blocks for the slower',
        'Both ask for focus blocks',
        'Neither needs set time',
        'Focus blocks for the faster, short check-ins for the slower',
      ],
      correct: 3,
      explain:
        'A focus block is time at the screen with nobody interrupting; a check-in is a short look. Slower speeds fit check-ins, but they hold through the night, so news can land while you are away.',
      taughtIn: { kind: 'lesson', id: 'lesson-style-fit' },
    },
    {
      question:
        'A 2% gain is pictured on two made-up accounts, $800 and $8,000. What is the gain on each?',
      options: ['$16 on both', '$1.60 and $16', '$16 and $160', '$16 and $1,600'],
      correct: 2,
      explain:
        'Percent first, dollars second: 800 × 0.02 = 16 and 8,000 × 0.02 = 160. The same percent is ten times the dollars on an account ten times bigger.',
      taughtIn: { kind: 'lesson', id: 'lesson-style-fit' },
    },
    {
      question:
        'A person with $1,000 wants to earn $500 a month. What does that goal change about how much they risk on one trade?',
      options: [
        'Nothing: the risk per trade still follows the rule, and the goal is a wish of 50% a month',
        'Raise the size until the goal looks reachable',
        'Move to the fastest speed',
        'Drop the stop-loss so trades can run',
      ],
      correct: 0,
      explain:
        '$500 on $1,000 is 50% a month, 500 ÷ 1,000 = 0.5. A goal is a wish about the result; risk is a limit on the loss, and the size rule of Lesson 17 does not read the goal.',
      taughtIn: { kind: 'lesson', id: 'lesson-style-fit' },
    },
    {
      question: 'In a trade plan, which part is the price where the idea has failed, so you leave?',
      options: ['The entry', 'The stop', 'The target', 'The size'],
      correct: 1,
      explain:
        'The entry is where you get in, the target where you take a gain, the size how much you put in. The stop is the price that proves you wrong.',
      taughtIn: { kind: 'lesson', id: 'lesson-trade-plan' },
    },
    {
      question:
        'Zoe buys exactly as her plan said, and the trade ends in a small loss. How does she score it?',
      options: [
        'A bad trade, because it lost money',
        'A mistake in the stop',
        'A trade that followed the plan, so the process was sound, even though it lost',
        'Nothing to review, a loss is just a loss',
      ],
      correct: 2,
      explain:
        'Score the plan first and the result second. A loss that followed the plan is part of trading; the review looks for where she left the plan, not for the loss itself.',
      taughtIn: { kind: 'lesson', id: 'lesson-trade-plan' },
    },
    {
      question:
        'A trader wins four of her first five trades and says her method is proven. What is the fairest view?',
      options: [
        'Five trades can hint but not prove; keep recording more',
        'Proven, because most trades won',
        'Proven once she wins the next one',
        'Worthless, because five is too few to look at',
      ],
      correct: 0,
      explain:
        'A few trades can repeat by chance, so a hint needs more trades before you lean on it. It is still worth writing down, because records are how a pattern shows.',
      taughtIn: { kind: 'lesson', id: 'lesson-trade-plan' },
    },
  ],
};

// Chapter 9's checkpoint (owner 2026-12-21, note 140 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 29 to 32; pass at eight, as the others. Each question
// stands alone, with made-up numbers.
const checkpointCh9: Checkpoint = {
  id: 'checkpoint-ch9',
  title: 'Checkpoint: reading the chart',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Which of these news items is most likely to move a coin’s price at once?',
      options: [
        'An upgrade date announced a month ago',
        'A delay announced with no warning',
        'A launch everyone has expected for weeks',
        'A plan the team has repeated often',
      ],
      correct: 1,
      explain:
        'News people already know has mostly moved the price before it arrives. A surprise is different: nobody planned for it, so it can move the price at once. Priced in is a tendency, not a rule.',
      taughtIn: { kind: 'lesson', id: 'lesson-chart-ideas' },
    },
    {
      question:
        'A trader says a pattern “never fails” because it worked on the last four coins she checked. Which view is fairest?',
      options: [
        'A law, so the stop is not needed',
        'Worthless, so charts should never be read',
        'Proof, once it works a fifth time',
        'A tendency that can fail, so keep a stop and a small size',
      ],
      correct: 3,
      explain:
        'Four times is a hint, not a law, and the same shape can end either way. A stop and a small size let her try the idea and survive being wrong. Dropping charts throws away what a chart does show.',
      taughtIn: { kind: 'lesson', id: 'lesson-chart-ideas' },
    },
    {
      question:
        'A made-up candle opened at 60.00, reached a high of 70.00 and a low of 58.00, and closed at 68.00. How long is its body?',
      options: ['8.00', '12.00', '10.00', '2.00'],
      correct: 0,
      explain:
        'The body runs from the open to the close: 68.00 − 60.00 = 8.00. 12.00 is the whole high-to-low range, 10.00 is open to high, and 2.00 is low to open.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-candle' },
    },
    {
      question:
        'A daily candle has a long lower wick and closed near its high. What did price do that day?',
      options: [
        'Rose all day without dipping',
        'Fell all day and closed at its low',
        'Fell far, then came back up before the close',
        'Did not move',
      ],
      correct: 2,
      explain:
        'A long wick means price went that far and came back. The close near the high shows the recovery. It describes the day that is over, not the next one.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-candle' },
    },
    {
      question:
        'A daily candle is built from 24 hourly candles. Where does the daily candle’s close come from?',
      options: [
        'The close of the last hourly candle',
        'The average of the 24 hourly closes',
        'The highest of the 24 hourly closes',
        'The close of the first hourly candle',
      ],
      correct: 0,
      explain:
        'The close is where the day ended, so it is the last hour’s close. The open is the first hour’s open, the high the highest hourly high and the low the lowest hourly low. An average is a price nobody traded at the end.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-candle' },
    },
    {
      question: 'On our rule for a daily chart, what makes a candle a swing high?',
      options: [
        'Its close is the highest of the week',
        'Its high is under the highs of the two candles on each side',
        'It is green and has the longest body',
        'Its high is above the highs of the two candles on each side',
      ],
      correct: 3,
      explain:
        'A swing high is a turning point: higher than the two candles before it and the two after. It is our rule, and other traders count differently. Colour and body size do not decide it.',
      taughtIn: { kind: 'lesson', id: 'lesson-swings-trends' },
    },
    {
      question:
        'A made-up coin’s swing highs were 70.00, 68.00 and 66.00, and its swing lows 60.00, 58.00 and 56.00. Which name fits?',
      options: ['Uptrend', 'Downtrend', 'Sideways', 'No name fits'],
      correct: 1,
      explain:
        'Each swing high and each swing low is lower than the one before, which is a downtrend. A rise in both would be an uptrend, and level highs and lows would be sideways. A downtrend can still end.',
      taughtIn: { kind: 'lesson', id: 'lesson-swings-trends' },
    },
    {
      question: 'On a daily chart, why can the newest candle never be a swing high yet?',
      options: [
        'Swing highs only form at the weekend',
        'A swing high must be a red candle',
        'Two later candles must stay under its high, and they have not formed yet',
        'The newest candle is always the highest',
      ],
      correct: 2,
      explain:
        'A swing high is known only after two later candles stay under it, so the newest two candles are never swing points yet. It is a sign that arrives late, not a forecast.',
      taughtIn: { kind: 'lesson', id: 'lesson-swings-trends' },
    },
    {
      question:
        'A day closes just under a rising trend line you drew through two swing lows. Which reading is fairest?',
      options: [
        'A warning to look again, not proof, so keep the plan you wrote',
        'Proof the climb is over, so sell everything',
        'Nothing, since a line is only a drawing',
        'A sign to buy more',
      ],
      correct: 0,
      explain:
        'A close beyond a line is a warning, and a line with two touches is a judgement. Choose your rule before you trade and act on that plan, not on one close.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-chart' },
    },
    {
      question:
        'Made-up case: the last swing low is 150.00. You buy at 160.00 with a stop 1.00 under that low, and accept a loss of 22.00. How many coins do you buy? (Fees and any gap left out.)',
      options: ['0.5', '11', '22', '2'],
      correct: 3,
      explain:
        'The stop is 150.00 − 1.00 = 149.00, so the distance is 160.00 − 149.00 = 11.00, and 22.00 ÷ 11.00 = 2 coins (Lesson 17). 0.5 turns the division over, 11 is the distance, and 22 is the loss.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-chart' },
    },
  ],
};

// Chapter 10's checkpoint (owner 2026-12-21, note 141 of the topic notes, fact checked): ten
// multiple-choice questions across Lessons 33 to 36; pass at eight, as the others. Each question
// stands alone, with made-up numbers.
const checkpointCh10: Checkpoint = {
  id: 'checkpoint-ch10',
  title: 'Checkpoint: candle patterns',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'On one day a made-up coin opened at 50.00, closed at 50.10, and traded between 48.00 and 52.00. What is this candle?',
      options: ['A candle with a long body', 'A doji', 'A hammer', 'An engulfing pair'],
      correct: 1,
      explain:
        'The body is 0.10 in a range of 4.00, only 2.5% of it, so open and close are almost equal: a doji. A hammer needs little or no wick above, and an engulfing is two candles.',
      taughtIn: { kind: 'lesson', id: 'lesson-doji-pause' },
    },
    {
      question: 'A candle has a tiny body but a large range. What can you say about that day?',
      options: [
        'Very few trades took place that day',
        'Buyers beat sellers that day',
        'The price must turn around tomorrow',
        'Price travelled far and came back near its start',
      ],
      correct: 3,
      explain:
        'A tiny body in a big range is a standoff: price travelled far and ended near its start. Plenty of trades happened, every deal has a buyer and a seller, and a candle never says what comes next.',
      taughtIn: { kind: 'lesson', id: 'lesson-doji-pause' },
    },
    {
      question:
        'You watch 1-hour candles. At 13:20 UTC the current candle looks like a doji. When is its shape final?',
      options: [
        'At 14:00 UTC, when that hour’s candle closes',
        'Now, because 13:20 is already past the middle of it',
        'At 00:00 UTC, when the day closes',
        'Never, because a candle keeps changing',
      ],
      correct: 0,
      explain:
        'Until its time ends, a candle’s close is only the latest price. A 1-hour candle closes every hour (Lesson 26), so this one ends at 14:00 UTC. Midnight is for daily candles.',
      taughtIn: { kind: 'lesson', id: 'lesson-doji-pause' },
    },
    {
      question: 'Which description fits a hammer?',
      options: [
        'A body that fills most of the day, with very short wicks on both sides',
        'A small body low in the range with a wick above at least twice the body, after a rise',
        'A small body high in the range with a wick below at least twice the body, after falls',
        'A tiny body with wicks of equal length on both sides, in the middle of a range',
      ],
      correct: 2,
      explain:
        'A hammer is a small body near the top, a wick below at least twice the body and little wick above, after a run of falls. The second option is its mirror, the shooting star; the last is a doji (Lesson 33).',
      taughtIn: { kind: 'lesson', id: 'lesson-hammer-star' },
    },
    {
      question:
        'A made-up coin rose for five days. Today it opened at 80.00, reached 90.00, dipped to 79.90 and closed at 81.60. What is this candle?',
      options: ['A hammer', 'A shooting star', 'A doji', 'A bullish engulfing'],
      correct: 1,
      explain:
        'The body is 1.60 and sits at the bottom of a 10.10 range, the wick above is 8.40 (over 5 times the body), the wick below only 0.10, and a rise came before: a shooting star. A hammer has its tail below, after falls.',
      taughtIn: { kind: 'lesson', id: 'lesson-hammer-star' },
    },
    {
      question:
        'A hammer has a high of 40.00 and a low of 36.00. Which next close meets the common, strict rule for acting on it?',
      options: [
        '38.00, above its low',
        '37.00, close to its low',
        '39.50, just under its high',
        '41.00, above its high',
      ],
      correct: 3,
      explain:
        'The rule asks for a next close above the hammer’s high, 40.00. A close above the low is no sign (almost any next close is), and 39.50 stays under the high. Even then it is a clue, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-hammer-star' },
    },
    {
      question:
        'On Bybit a candle opens where the last one closed. After a fall, a red candle goes from 70 down to 66, and the next candle opens at 66 and is green. Which close makes it a bullish engulfing?',
      options: ['71', '69', '67', '66.50'],
      correct: 0,
      explain:
        'To cover the red body, the green close must pass the red open, 70. Only 71 does; at 69, 67 or 66.50 part of the red body still shows. Green alone is not enough.',
      taughtIn: { kind: 'lesson', id: 'lesson-engulfing' },
    },
    {
      question:
        'A trader accepts a $20 loss. Her stop sits 5% under her entry, just under an engulfing pair’s low. About how many dollars of coin should she buy, before fees?',
      options: ['$1', '$4', '$400', '$4,000'],
      correct: 2,
      explain:
        'Size is the loss you accept divided by the stop distance: 20 ÷ 0.05 = 400, and 5% of $400 is the $20 (Lesson 17). $1 multiplies instead, $4 divides by 5, $4,000 slips a decimal. The farther the stop, the smaller the size.',
      taughtIn: { kind: 'lesson', id: 'lesson-engulfing' },
    },
    {
      question:
        'A day’s volume is 6,000 coins. The five days before traded 1,800, 2,200, 1,600, 2,400 and 2,000. How many times its usual volume was the day?',
      options: ['0.6 times', '2 times', '4 times', '3 times'],
      correct: 3,
      explain:
        'The five days add to 10,000, so their usual is 10,000 ÷ 5 = 2,000, and 6,000 ÷ 2,000 = 3. 0.6 forgets to divide by five, and 2 is not a ratio: the usual is 2,000 coins.',
      taughtIn: { kind: 'lesson', id: 'lesson-volume-check' },
    },
    {
      question:
        'On a chart that colours volume bars like its candles, one bar is red. What does that tell you?',
      options: [
        'More coins were sold than bought that day',
        'The candle closed below its open, and nothing more',
        'Price will keep falling tomorrow',
        'The day’s volume was under its usual',
      ],
      correct: 1,
      explain:
        'The colour copies the candle: red when it closed below its open. Every deal has a buyer and a seller, so as many coins were bought as sold; the height shows how much traded, and no bar says what comes next.',
      taughtIn: { kind: 'lesson', id: 'lesson-volume-check' },
    },
  ],
};

// Chapter 11's checkpoint (owner 2026-12-21, note 164 of the topic notes, fact checked against the
// built Lessons 37 to 40): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers.
const checkpointCh11: Checkpoint = {
  id: 'checkpoint-ch11',
  title: 'Checkpoint: floors and ceilings',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'Made-up SunCoin turned down near 30.00 on 3 March, 17 March and 2 April, closing under it each time. What do traders call 30.00?',
      options: ['Support', 'A breakout', 'Resistance', 'A retest'],
      correct: 2,
      explain:
        'A price where it has turned down before is resistance, a ceiling. Support is a price where it has turned up. A breakout is a close beyond a level, and a retest is a return to a level after a break. It is a tendency, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-floors-ceilings' },
    },
    {
      question:
        'Which reason is the most likely for a price to turn at the same place more than once?',
      options: [
        'Many traders remember it, and some leave orders waiting there',
        'The exchange blocks trades beyond it',
        'The coin remembers its old prices',
        'A line drawn on a chart stops trades',
      ],
      correct: 0,
      explain:
        'Many traders look at the same charts and remember the same prices, and some leave orders waiting near them. Studies of currency and stock markets found orders bunch near such levels. It is a tendency, and not shown for crypto here. A drawn line has no power over trades.',
      taughtIn: { kind: 'lesson', id: 'lesson-floors-ceilings' },
    },
    {
      question:
        'A made-up coin turned down at 40.00, 40.60 and 41.00. You draw the ceiling as a band from the lowest touch to the highest. How wide is it, as a share of the lowest touch?',
      options: ['2.4%', '1.0%', '1.5%', '2.5%'],
      correct: 3,
      explain:
        'The band runs from 40.00 to 41.00, so it is 1.00 wide. 1.00 ÷ 40.00 = 0.025, which is 2.5% of the lowest touch. 2.4% divides by the top instead, 1.0% reads the width as a percent, and 1.5% uses only the first two touches.',
      taughtIn: { kind: 'lesson', id: 'lesson-level-bands' },
    },
    {
      question:
        'A made-up floor zone had its bottom at 20.00. Price closed under it and stayed under for a week, then rose to 19.80 and turned down. What is the most useful reading?',
      options: [
        'The floor must still hold, since floors never fail',
        'The old floor may now act as a ceiling, for a while',
        'Price will now fall without end',
        'The price 20.00 no longer matters to anyone',
      ],
      correct: 1,
      explain:
        'A broken floor can switch jobs and act as a ceiling for a while: a flip. It can also fade. “Never fail” and “without end” turn a tendency into a law, and traders still look at an old price.',
      taughtIn: { kind: 'lesson', id: 'lesson-level-bands' },
    },
    {
      question:
        'A trader says price will bounce at 500.00 because it is a round number. Which reply is the fairest?',
      options: [
        'It is certain to bounce, so no stop is needed',
        'Round numbers never matter, so ignore it',
        'Our count showed round numbers hold far more often than luck gives',
        'People do watch round prices, so it is a place to look, not a promise',
      ],
      correct: 3,
      explain:
        'Round prices get watched, so a level there is worth a look. In our count, swing points near round numbers showed up about as often as luck gives, so it is no rule. “Never matter” throws away that people do watch them.',
      taughtIn: { kind: 'lesson', id: 'lesson-level-bands' },
    },
    {
      question:
        'Made-up SunCoin closes 1% above the top of its ceiling zone on Monday, then closes back inside the zone on Tuesday. On our rule, what is this called?',
      options: ['A false breakout', 'A retest', 'A flip', 'A breakdown'],
      correct: 0,
      explain:
        'A close beyond the zone is a break, and a close back inside within three days makes it a false breakout in our rule. A retest is a return to the old level, a flip is a broken level changing jobs, and a breakdown is a close under a floor zone.',
      taughtIn: { kind: 'lesson', id: 'lesson-breakouts' },
    },
    {
      question:
        'A day has just closed above a ceiling zone. Which is the better sign that the break may hold?',
      options: [
        'A wick went higher during the day',
        'Later closes stay beyond the zone, and a return to the old level holds',
        'A friend is sure it will run',
        'It happened on a quiet Sunday',
      ],
      correct: 1,
      explain:
        'Later closes that stay beyond the zone, and a return to the old level that holds, can both be read on the chart. A wick is not a close, a friend’s certainty is not evidence, and a quiet day with fewer traders makes a break thinner. It is still a clue, not proof.',
      taughtIn: { kind: 'lesson', id: 'lesson-breakouts' },
    },
    {
      question:
        'Made-up SunCoin closes at 33.00 above a ceiling zone whose top is 31.00. Two days later it dips to 31.10, then closes at 34.00. What is the dip to 31.10?',
      options: ['A false breakout', 'A breakdown', 'A retest', 'A new ceiling'],
      correct: 2,
      explain:
        'A retest is a return to the old level to see if it holds. The dip came back near 31.00 and the day closed higher, so this one held. It never closed back inside the zone, so it is not a false breakout. Another retest can fail.',
      taughtIn: { kind: 'lesson', id: 'lesson-breakouts' },
    },
    {
      question:
        'A made-up plan: limit buy at 62.00, stop at 59.00 just under the floor zone, target at 71.00 just under the ceiling zone. Before fees, what is reward ÷ risk?',
      options: ['0.33 to 1', '4 to 1', '9 to 1', '3 to 1'],
      correct: 3,
      explain:
        'Risk is 62.00 − 59.00 = 3.00 and reward is 71.00 − 62.00 = 9.00, so 9.00 ÷ 3.00 = 3, or 3 to 1. 0.33 turns the division over, 4 measures the reward from the stop, and 9 is the reward alone.',
      taughtIn: { kind: 'lesson', id: 'lesson-level-plan' },
    },
    {
      question:
        'Made-up SunCoin has a floor zone of 20.00 to 21.00 and a ceiling zone of 30.00 to 31.00. Your plan has a stop at 19.00 and a target at 29.00, and price is now 25.50. What does the plan say?',
      options: [
        'Buy now with a bigger size, to make up for the weak ratio',
        'Wait for a price nearer the floor, or skip this one',
        'Buy now and move the stop to 25.00',
        'Buy now, because price sits between the zones',
      ],
      correct: 1,
      explain:
        'At 25.50 the risk is 6.50 for a reward of 3.50, about 0.54 to 1. At 21.00 it would be 2.00 for 8.00, 4 to 1. A bigger size adds risk, a stop at 25.00 sits only 0.50 from the entry, and between the zones is no safe place. Skipping is a choice, not a failure.',
      taughtIn: { kind: 'lesson', id: 'lesson-level-plan' },
    },
  ],
};

// Chapter 12's checkpoint (owner 2026-12-21, note 165 of the topic notes, fact checked against the
// built Lessons 41 to 44): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers.
const checkpointCh12: Checkpoint = {
  id: 'checkpoint-ch12',
  title: 'Checkpoint: dips, bounces and cycles',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A coin has been climbing, and its last swing low is 80.00. After a high of 100.00 it dips to 94.00 and turns up again, never closing under 80.00. What is the best name for that dip?',
      options: ['A relief rally', 'A turn in the trend', 'A pullback', 'A false breakout'],
      correct: 2,
      explain:
        'A dip inside a climb that stays above the last swing low is a pullback. A relief rally is a rise inside a fall, and a turn needs a close beyond the last swing low. A false breakout is a different thing: a break that closes back under the top.',
      taughtIn: { kind: 'lesson', id: 'lesson-dip-bounce' },
    },
    {
      question:
        'After a big fall, a coin bounces 15% and stops under its last lower high. What is the fairest reading?',
      options: [
        'A bounce inside the fall: a turn is not shown yet',
        'The fall is over, because 15% is a lot',
        'A pullback, so a new climb has started',
        'A sure sign that the fall will go on',
      ],
      correct: 0,
      explain:
        'The last swing point decides, not the size: a rise that stops under the last lower high is a relief rally. A close above that high would be a first sign of a change. A bounce is no all clear and no sure failure either: in our count about half of the big bounces fell again.',
      taughtIn: { kind: 'lesson', id: 'lesson-dip-bounce' },
    },
    {
      question:
        'Made-up SunCoin climbs from 30.00 to 50.00, then dips to 44.00. What share of the climb did the dip give back?',
      options: ['12%', '14%', '20%', '30%'],
      correct: 3,
      explain:
        'The climb is 50.00 − 30.00 = 20.00 and the dip 50.00 − 44.00 = 6.00, so 6.00 ÷ 20.00 = 0.30, or 30%. 12% divides by the high, 14% by the dip’s low, and 20% by the start.',
      taughtIn: { kind: 'lesson', id: 'lesson-dip-bounce' },
    },
    {
      question:
        'A coin fell for weeks, then moved sideways for six weeks. Today it closes above the top of that sideways stretch for the first time. By the four-part map, which part is likely starting?',
      options: ['A fall', 'A climb', 'A stall', 'A base'],
      correct: 1,
      explain:
        'Sideways after a fall is a base, and the first close above its top starts a climb. A stall follows a climb, and a fall follows a stall. It is the usual order, not a promise: real markets can skip a part.',
      taughtIn: { kind: 'lesson', id: 'lesson-market-cycle' },
    },
    {
      question:
        'A coin climbed for weeks and has since moved sideways between two prices. What can the chart honestly say today?',
      options: [
        'It is a base, because it is sideways',
        'It is a stall, so a fall will come',
        'It is a pause, so the climb will resume',
        'It is a stall or a pause, and only a close beyond an edge shows which',
      ],
      correct: 3,
      explain:
        'A stall and a pause look the same inside the sideways stretch, so until a close breaks an edge a label is a guess. A base follows a fall, and this stretch follows a climb.',
      taughtIn: { kind: 'lesson', id: 'lesson-market-cycle' },
    },
    {
      question:
        'A coin’s last three swing highs are 90, 86 and 82, and its last three swing lows are 70, 66 and 62. Which lean fits?',
      options: ['Down', 'Up', 'Neutral', 'The chart cannot say'],
      correct: 0,
      explain:
        'Each swing high and each swing low is under the one before, a downtrend (Lesson 31), so the lean is down. Neutral is for mixed or level swing points. A lean is a way of looking, not a forecast.',
      taughtIn: { kind: 'lesson', id: 'lesson-lean' },
    },
    {
      question:
        'You have been leaning up in a climb, and its last swing low is 46.00. Today it closes at 45.50. By the lesson’s rule, what is your lean now?',
      options: ['Up', 'Down', 'Neutral, and look again', 'No lean can be named'],
      correct: 2,
      explain:
        'A first close under the last swing low turns a climb neutral, not down: down needs a lower high and a lower low as well. Up no longer fits, because the staircase just stepped down.',
      taughtIn: { kind: 'lesson', id: 'lesson-lean' },
    },
    {
      question:
        'Your flip price is 80.00 (made up). A day closes at 78.40. How far under the flip price is that close, as a share of 80.00?',
      options: ['1.6%', '2%', '0.2%', '20%'],
      correct: 1,
      explain:
        'The gap is 80.00 − 78.40 = 1.60, and 1.60 ÷ 80.00 = 0.02, or 2%. 1.6% reads the gap in price as a percent, and 0.2% and 20% slip the decimal point.',
      taughtIn: { kind: 'lesson', id: 'lesson-lean' },
    },
    {
      question: 'Lesson 44 adds three questions to the chart read. Which of these is one of them?',
      options: [
        'Who is buying right now?',
        'Where will the price be in a week?',
        'How green was the last candle?',
        'Which part of the cycle is it in?',
      ],
      correct: 3,
      explain:
        'The three are the part (where price came from), dip or turn (the last swing point) and your lean. Who is buying, a price a week out and a candle’s colour are not on the chart, or say nothing about the swing points.',
      taughtIn: { kind: 'lesson', id: 'lesson-three-charts' },
    },
    {
      question:
        'In a climb, a first close under the last swing low is followed two weeks later by a new high. What does that show?',
      options: [
        'A rule can give a false alarm, so the lean goes neutral first',
        'Closes under a swing low never matter',
        'The close was a data mistake',
        'The lean should have been down at once',
      ],
      correct: 0,
      explain:
        'A rule can be wrong, so the plan is for that. Neutral first commits you to nothing, and the flip price says where you change your mind. A first break is close to half and half in our count, so neither “never” nor “down at once” fits.',
      taughtIn: { kind: 'lesson', id: 'lesson-three-charts' },
    },
  ],
};

// Chapter 13's checkpoint (owner 2026-12-21, note 190 of the topic notes, fact checked against the
// built Lessons 45 to 48): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh13: Checkpoint = {
  id: 'checkpoint-ch13',
  title: 'Checkpoint: chart patterns',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A made-up coin makes two tops at about the same height, with a dip between them. What is the neckline?',
      options: [
        'The line across the higher top',
        'The line across the lowest low of the whole chart',
        'The line across the right-hand top',
        'The line across the low of the dip between the tops',
      ],
      correct: 3,
      explain:
        'The neckline is drawn across the low of the dip between the two tops. A close under it is the signal our rule waits for. Until then it is only two bumps.',
      taughtIn: { kind: 'lesson', id: 'lesson-turn-shapes' },
    },
    {
      question:
        'Made-up case: a double top has both tops at 30.00 and a neckline at 25.00. A day closes at 24.00. Using Lesson 45’s rule, where is the measured target?',
      options: ['15.00', '20.00', '30.00', '35.00'],
      correct: 1,
      explain:
        'The height is 30.00 − 25.00 = 5.00. Measured again from the neckline, the way price broke, the target is 25.00 − 5.00 = 20.00. 15.00 takes the height off twice, 30.00 is the top, and 35.00 adds the height upward. It is a rule of thumb, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-turn-shapes' },
    },
    {
      question: 'Which is true of a head and shoulders top?',
      options: [
        'Its middle peak is the highest of the three',
        'Its first peak is the highest of the three',
        'Its three peaks are all the same height',
        'Its last peak is the highest of the three',
      ],
      correct: 0,
      explain:
        'A head and shoulders has three peaks in a row, and the middle one, the head, is the highest. The two shoulders are lower. Its neckline is drawn through the two lows between the peaks.',
      taughtIn: { kind: 'lesson', id: 'lesson-turn-shapes' },
    },
    {
      question:
        'A made-up coin’s highs and lows both rise on two lines, the lower line rising faster, so the gap between them closes. What is the shape called?',
      options: ['An ascending triangle', 'A rectangle', 'A rising wedge', 'A double top'],
      correct: 2,
      explain:
        'Both lines rise and squeeze together: a rising wedge. An ascending triangle has a flat top, a rectangle has two flat sides, and a double top is two peaks, not two lines.',
      taughtIn: { kind: 'lesson', id: 'lesson-pause-shapes' },
    },
    {
      question:
        'In Lesson 46’s count of pauses that came after a move of 10% or more, how often did the break go the same way as that move?',
      options: ['Almost always', 'Rarely', 'Never', 'About half the time'],
      correct: 3,
      explain:
        '22 of 42 pauses (52%) broke the same way, and after any such move the next big exit went the same way about half the time too. A pause did not carry the move on more than chance. It is our count, with overlapping days: not a rule.',
      taughtIn: { kind: 'lesson', id: 'lesson-pause-shapes' },
    },
    {
      question: 'Which description fits an ascending triangle?',
      options: [
        'A flat top and rising lows',
        'A flat floor and falling tops',
        'Two parallel rising lines',
        'Falling tops and rising lows',
      ],
      correct: 0,
      explain:
        'Ascending means a flat top with lows that climb. A flat floor with falling tops is descending, and falling tops with rising lows is symmetrical. Two parallel lines are a channel.',
      taughtIn: { kind: 'lesson', id: 'lesson-triangles' },
    },
    {
      question:
        'In a symmetrical triangle neither side is flat. What is the fairest thing to say about the way out?',
      options: [
        'It always breaks up, since both lines lean in',
        'It can break up or down, so wait for a close outside a line',
        'It always breaks down',
        'It never leaves the triangle',
      ],
      correct: 1,
      explain:
        'With both lines leaning in, neither side says which way. It can break up or down, and in our count a triangle’s name did not give the way out. A close outside a line is the sign you can check.',
      taughtIn: { kind: 'lesson', id: 'lesson-triangles' },
    },
    {
      question:
        'Made-up case: a coin’s triangle is 4.00 tall at its widest, its flat top is at 24.00, and a day closes at 25.00. Using Lesson 47’s rule, where is the measured target?',
      options: ['20.00', '25.00', '29.00', '28.00'],
      correct: 3,
      explain:
        'The widest height, 4.00, is added to the broken line, the top at 24.00: 24.00 + 4.00 = 28.00. 20.00 takes it away, 25.00 is only the close, and 29.00 adds it to the close instead of the line.',
      taughtIn: { kind: 'lesson', id: 'lesson-triangles' },
    },
    {
      question:
        'A made-up coin closes just under its neckline. Two days later it closes back over it. In Lesson 39’s rule, what is that called?',
      options: ['A retest', 'A double bottom', 'A false breakout', 'A confirmation'],
      correct: 2,
      explain:
        'A false breakout is a close beyond a line that comes back inside within a few days. A retest is a return to the old level to see if it holds, a double bottom is a shape, and a confirmation is a second sign, not a failure.',
      taughtIn: { kind: 'lesson', id: 'lesson-pattern-fails' },
    },
    {
      question: 'Before acting on a shape, which is a fair first step?',
      options: [
        'Write the price that proves it wrong, and size from that distance',
        'Buy before the break to get a better price',
        'Wait for a friend to agree',
        'Drop the plan if the break fails',
      ],
      correct: 0,
      explain:
        'The price that proves the shape wrong goes down before you look at the next candle (Lesson 28), and its distance sets the size (Lesson 17). Buying early treats a guess as a signal, a friend’s agreement is not on the chart, and the plan is the part that stays.',
      taughtIn: { kind: 'lesson', id: 'lesson-pattern-fails' },
    },
  ],
};

// Chapter 14's checkpoint (owner 2026-12-22, note 191 of the topic notes, fact checked against the
// built Lessons 49 to 51): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh14: Checkpoint = {
  id: 'checkpoint-ch14',
  title: 'Checkpoint: indicators in plain words',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Which description of an indicator is fairest?',
      options: [
        'A forecast of the next close, worked out from the news',
        'A sum worked out from past candles and drawn on the chart',
        'A message sent by the exchange when a move is coming',
        'A drawing that adds new information the candles did not hold',
      ],
      correct: 1,
      explain:
        'Give two people the same candles and settings and they get the same line. It re-shapes the record and adds nothing the candles did not already hold, so it is not a forecast and not a news feed.',
      taughtIn: { kind: 'lesson', id: 'lesson-indicators' },
    },
    {
      question:
        'Made-up coin SunCoin’s last four closes were 40, 44, 46 and 50. What is its 4-day line today?',
      options: ['180', '50', '43.33', '45'],
      correct: 3,
      explain:
        'Add the last four closes: 40 + 44 + 46 + 50 = 180, then divide by 4 = 45. 180 forgets to divide, 50 is only the newest close, and 43.33 drops the newest close and divides by 3.',
      taughtIn: { kind: 'lesson', id: 'lesson-indicators' },
    },
    {
      question:
        'A coin closes above its 20-day line for the first time in a week. A friend says it will now keep rising. What is the fairest reply?',
      options: [
        'It shows where the close sits against its recent average, not what comes next',
        'She is right: a line works like a promise',
        'It means the coin can no longer fall under the line',
        'It means the line was drawn wrongly',
      ],
      correct: 0,
      explain:
        'The line is the average of the last 20 closes, so a close above it says the price ended above its recent average. That is a fact about past days. Our count found a cross was no forecast.',
      taughtIn: { kind: 'lesson', id: 'lesson-indicators' },
    },
    {
      question: 'After a sudden fall, why does a 50-day line turn later than a 5-day line?',
      options: [
        'It only updates once a week',
        'It waits for news before it moves',
        'Each new close is a smaller share of it: one fiftieth, against one fifth',
        'It uses closes from the future',
      ],
      correct: 2,
      explain:
        'A line adds the last N closes and divides by N, so each close counts 1 ÷ N: 0.02 of the 50-day line and 0.2 of the 5-day line. One big fall moves the longer line less, so it reports the fall later.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-late' },
    },
    {
      question:
        'Made-up coin SunCoin’s newest close is 12 above the close that drops out of its 20-day line. By how much does the line move?',
      options: ['12', '240', 'About 1.67', '0.6'],
      correct: 3,
      explain:
        'The line moves by the jump divided by its length: 12 ÷ 20 = 0.6. Multiplying (12 × 20 = 240) and dividing the wrong way (20 ÷ 12) are the usual slips, and 12 would be the whole jump.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-late' },
    },
    {
      question:
        'Ana plans to hold a coin for about three months. Which line length fits her plan better?',
      options: [
        'A 3-day line, because shorter is always better',
        'A 50-day line, because a very short line is mostly noise',
        'Either one, because length changes nothing about what a line shows',
        'A 3-day line, because its early warnings cost nothing at all',
      ],
      correct: 1,
      explain:
        'As a rule of thumb the length comes from the clock of the plan. A line far shorter than her hold flips often and mostly shows noise. Early warnings do cost something: more false alarms.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-late' },
    },
    {
      question: 'What is the fairest meaning of “leading indicator”?',
      options: [
        'A line meant to turn sooner, though built from past prices',
        'A line that sees tomorrow’s price before the candle forms',
        'A line that shows news before it is out to everyone else',
        'A line that always turns first and is never wrong',
      ],
      correct: 0,
      explain:
        'Every line is worked out from past prices. A leading line is only meant to turn sooner, and turning sooner tends to mean more false alarms. It does not forecast.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-late' },
    },
    {
      question:
        'A made-up coin closes up on 6,000 coins of volume, down on 2,500, up on 1,500 and level on 900. By how much did on-balance volume change over the four days?',
      options: ['+7,500', '+10,900', '+5,000', '+4,100'],
      correct: 2,
      explain:
        'An up close adds the day’s volume, a down close takes it off and a level close changes nothing: 6,000 − 2,500 + 1,500 = 5,000. 7,500 forgets the down day, 10,900 adds every day and 4,100 takes the level day off.',
      taughtIn: { kind: 'lesson', id: 'lesson-price-volume' },
    },
    {
      question:
        'Made-up coin SunCoin closes at its highest in 20 days, yet its on-balance volume sits well under its own recent high. Which reading is fairest?',
      options: [
        'The price must fall tomorrow',
        'The crowd agrees, so it is safe to size up',
        'On-balance volume is broken whenever the price rises',
        'Less crowd is behind the climb, a reason to look again and not a verdict',
      ],
      correct: 3,
      explain:
        'When price and the crowd split, take more care: the move has less crowd behind it. Our counts found only a tilt, and the two real days in the lesson ended in opposite ways.',
      taughtIn: { kind: 'lesson', id: 'lesson-price-volume' },
    },
    {
      question: 'Which line in the Indicators menu also uses the amount traded?',
      options: [
        'A simple moving average',
        'VWAP',
        'An exponential moving average',
        'None: no line there uses volume',
      ],
      correct: 1,
      explain:
        'VWAP averages price, but a candle that traded more counts for more. The simple and exponential lines use only prices (by default the close). The menu has no on-balance volume line and the chart draws no volume bars.',
      taughtIn: { kind: 'lesson', id: 'lesson-price-volume' },
    },
  ],
};

// Chapter 15's checkpoint (owner 2026-12-22, note 208 of the topic notes, fact checked against the
// built Lessons 52 to 54): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh15: Checkpoint = {
  id: 'checkpoint-ch15',
  title: 'Checkpoint: Fibonacci levels',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A coin climbed from a swing low of 100.00 to a swing high of 140.00. Where is the 61.8% retracement line, counted down from the high?',
      options: ['120.00', '100.00', '115.28', '124.72'],
      correct: 2,
      explain:
        'The climb is 40.00. Of that, 61.8% is 24.72. Count down from the high: 140.00 − 24.72 = 115.28. 124.72 counts the same share up from the low, and 120.00 is the 50% line.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-retracement' },
    },
    {
      question: 'What does a 61.8% retracement level mark?',
      options: [
        'The price where a dip has given back 61.8% of the climb',
        'The price where the coin must bounce',
        'A price 61.8% under the high, as a percent of the price',
        'A signal to sell',
      ],
      correct: 0,
      explain:
        'The level is measured on the climb, not on the price: the high minus 61.8% of the move. It is a mark, not a force, and not a signal.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-retracement' },
    },
    {
      question:
        'In our count of dips that stayed above the climb’s low in Bitcoin, Solana and Chainlink, how did the depths of the dips look?',
      options: [
        'Nearly all of them stopped at the 61.8% mark',
        'Most of them stopped at the 50% mark',
        'None of them went deeper than the 38.2% mark',
        'Spread out, with no sign of bunching at the marks',
      ],
      correct: 3,
      explain:
        'In the 282 dips that held the low, depths ran from shallow to deep, and a ladder moved a few points caught as many as the real one (33% to 38% against 37%). The count found no sign that dips favour the marks.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-retracement' },
    },
    {
      question: 'Why might orders bunch at a Fibonacci line?',
      options: [
        'The exchange defends every line it lists',
        'Many watch the same prices: an idea, not a rule',
        'The line numbers are held in the order book',
        'Regulators set the levels for every coin',
      ],
      correct: 1,
      explain:
        'If many traders mark the same prices, orders may gather there. That is an idea (a level is a band, Lesson 38), and our count of dip depths found no sign that dips favour the marks. No exchange or regulator sets the lines.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-retracement' },
    },
    {
      question: 'A Fibonacci line sits inside an old floor. What is the fairest reading?',
      options: [
        'A reason to look: wait for your sign, stop beyond both',
        'The floor must hold, so buy at once and in full',
        'Two lines agree, so the size can double for it',
        'The level is strong enough to skip the stop here',
      ],
      correct: 0,
      explain:
        'A line-up is two reasons at one price. In our count lined-up levels turned a little more often (20.4% against 14.7%) and most still did not turn, so it is a place to look, with a plan, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-lineup' },
    },
    {
      question:
        'Two traders draw a ladder to the same high of 140.00, one from a swing low of 80.00 and one from 90.00. Their 61.8% lines are 102.92 and 109.10. What follows?',
      options: [
        'One misread the chart, and the higher line is the right one',
        'The lower line is right, because it comes from the bigger climb',
        'Both starts are fair: a level is a band, so write the points first',
        'The gap proves that Fibonacci levels never work at all',
      ],
      correct: 2,
      explain:
        'Both lows can be swing lows, so both ladders are fair: from 80.00 the 61.8% line is 140.00 − 0.618 × 60.00 = 102.92, from 90.00 it is 109.10. Pick the points first, because choosing after the result is hindsight. “Never work” claims more than our counts show.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-lineup' },
    },
    {
      question:
        'A trader draws a ladder of five lines from one climb. How many separate reasons to act is that?',
      options: ['Five', 'Three', 'Four', 'One: all five come from the same two prices'],
      correct: 3,
      explain:
        'The lines are different shares of one move, so they say the same thing five times. A different kind of reason, like an old floor or a moving average, adds a different view.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-lineup' },
    },
    {
      question:
        'A coin climbed from 50.00 to 80.00, then dipped to 68.00. Where is the 1.0 target, one copy of the first move up from the dip low?',
      options: ['80.00', '98.00', '106.16', '110.00'],
      correct: 1,
      explain:
        'The first move is 80.00 − 50.00 = 30.00. One copy from the dip low: 68.00 + 30.00 = 98.00. 80.00 is the old high, 110.00 starts the copy at the old high, and 106.16 is the 1.272 line.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-targets' },
    },
    {
      question:
        'You sell half your coins at the first target and keep half for the second. What are you trading?',
      options: [
        'Nothing: it always earns more than selling everything at the first target',
        'The stop: it is no longer needed',
        'Part of the biggest gain, for a gain you already hold',
        'The risk of the stop, which is gone for both halves',
      ],
      correct: 2,
      explain:
        'The sold half is held even if price falls to the stop. The kept half may reach the far target or be stopped, and if price runs on, the plan gives up part of that gain. The stop stays.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-targets' },
    },
    {
      question:
        'In our count of 282 dips, how often did a target one first move above the dip low come before a close under the dip low?',
      options: [
        'A little under half the time',
        'Almost always',
        'Almost never',
        'Only after a dip as deep as 61.8%',
      ],
      correct: 0,
      explain:
        'The 1.0 line came first 135 times in 282 (48%), and 42% if a touch fires the stop. The farther lines did so less often (41% and 32% for 1.272 and 1.618). It is how often a line was reached, not a win rate.',
      taughtIn: { kind: 'lesson', id: 'lesson-fib-targets' },
    },
  ],
};

// Chapter 16's checkpoint (owner 2026-12-22, note 209 of the topic notes, fact checked against the
// built Lessons 55 to 57): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh16: Checkpoint = {
  id: 'checkpoint-ch16',
  title: 'Checkpoint: how fast is price moving?',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'SunCoin is made up. It closes at 54 today and closed at 46 ten candles ago. What does its Momentum line with Length 10 read today?',
      options: ['54', '100', '8', '−8'],
      correct: 2,
      explain:
        'Momentum is today’s close minus the close N candles ago: 54 − 46 = 8. 54 is only today’s close, 100 adds the two closes, and −8 turns the subtraction round.',
      taughtIn: { kind: 'lesson', id: 'lesson-momentum-rsi' },
    },
    {
      question: 'A coin’s RSI reads 70. What does that say about the last 14 days?',
      options: [
        'A large share of the movement was up',
        'The price will fall next',
        'The price has risen 70% in 14 days',
        'A lot of coins were traded',
      ],
      correct: 0,
      explain:
        'RSI is about the share of the last 14 days’ movement that went up, from 0 to 100. A reading of 70 says most of the movement was up. It is not a forecast, not a gain in percent, and no volume figure enters it.',
      taughtIn: { kind: 'lesson', id: 'lesson-momentum-rsi' },
    },
    {
      question:
        'In 14 made-up days the up moves add up to 30 and the down moves add up to 10. Worked out as in the lesson’s sum, about what does RSI read?',
      options: ['25', '30', '50', '75'],
      correct: 3,
      explain:
        'Take the up share of all the movement: 30 + 10 = 40, 30 ÷ 40 = 0.75, times 100 = 75. 25 is the down share, 30 is only the up total, and 50 would be an even split.',
      taughtIn: { kind: 'lesson', id: 'lesson-momentum-rsi' },
    },
    {
      question:
        'In our Lesson 55 count of Bitcoin, Solana and LINK, how did the close 10 days after a day with RSI over 70 compare with the close 10 days after any day?',
      options: [
        'Lower far more often, so a reading over 70 was a sell',
        'Higher more often on all three coins, as a tendency',
        'Exactly as often, to the day, on every coin',
        'Nobody counted it, so the lesson gave no figures',
      ],
      correct: 1,
      explain:
        'Higher 10 days later: Bitcoin 110 of 162 (68%) against 51% on any day, Solana 58% against 48%, LINK 57% against 47%. Days overlap, so it is a tendency, not a rule, and overbought is no sell order.',
      taughtIn: { kind: 'lesson', id: 'lesson-momentum-rsi' },
    },
    {
      question: 'A coin falls hard and its RSI reads 22. Which statement is fairest?',
      options: [
        'It has hit the floor and must bounce back soon',
        'It will fall by the same amount again from here',
        'RSI is broken below 30, so the reading is void',
        'Mostly down lately; that does not say the fall is over',
      ],
      correct: 3,
      explain:
        'RSI under 30 says the recent movement was very one-sided down. It marks no bottom: Bitcoin’s RSI stayed under 30 for 27 days and went on to fall, and our counts after readings under 30 were mixed.',
      taughtIn: { kind: 'lesson', id: 'lesson-momentum-rsi' },
    },
    {
      question: 'With the usual settings, what is the MACD line?',
      options: [
        'A 12-day EMA minus a 26-day EMA',
        'A 26-day EMA minus a 12-day EMA',
        'A 9-day EMA minus a 12-day EMA',
        'A 12-day EMA plus a 26-day EMA',
      ],
      correct: 0,
      explain:
        'MACD is the fast average minus the slow one, so above zero the fast line is over the slow. The 9-day EMA is the signal line, taken of the MACD line, not a part of it.',
      taughtIn: { kind: 'lesson', id: 'lesson-macd' },
    },
    {
      question: 'What do the gap bars under the MACD line show?',
      options: [
        'The coins traded that day',
        'The price minus its 26-day EMA',
        'The MACD line minus its signal line',
        'The RSI minus 50',
      ],
      correct: 2,
      explain:
        'The bars are the MACD line minus the signal line, so they sit at zero where the two cross, and above zero when the MACD line is over its signal. They hold no volume.',
      taughtIn: { kind: 'lesson', id: 'lesson-macd' },
    },
    {
      question:
        'In our count on Bitcoin since December 2021, how often was the close higher 10 days after a MACD cross up, against after a cross down?',
      options: [
        'Far more often after a cross up, so a cross forecasts',
        'About as often: 52% and 55%',
        'Far less often after a cross up, so a cross misleads',
        'Never after a cross down, in all those years',
      ],
      correct: 1,
      explain:
        'It was higher after 36 of 69 crosses up (52%) and 38 of 69 crosses down (55%), against 51% on any day. Solana and LINK did not turn it round. A cross says two averages changed sides, it is no forecast.',
      taughtIn: { kind: 'lesson', id: 'lesson-macd' },
    },
    {
      question:
        'SunCoin is made up. Its RSI reads 41 while its MACD line sits over its signal line. What is the fairest move?',
      options: [
        'Trust RSI, it is a number from 0 to 100',
        'Trust MACD, a cross is the real signal',
        'Buy double, since one line is up',
        'A clash: go back to your plan and your stop',
      ],
      correct: 3,
      explain:
        'RSI under 50 leans down and MACD over its signal leans up, a clash in Lesson 57’s words. Neither settles it, since both are made of the same closes. Reading your plan and stop is a plan choice, not a finding of ours.',
      taughtIn: { kind: 'lesson', id: 'lesson-speed-together' },
    },
    {
      question:
        'SunCoin is made up. It trades at 50.00, your stop is at 45.00 and you accept losing 30.00. Both speed lines lean up. How many coins does the stop-based sum give?',
      options: ['0.6', '6', '9', '12'],
      correct: 1,
      explain:
        'The size is the loss you accept divided by the distance to the stop: 50.00 − 45.00 = 5.00, then 30.00 ÷ 5.00 = 6 coins. The lines never enter the sum. 0.6 divides by the price, 9 and 12 add coins because the lines agree.',
      taughtIn: { kind: 'lesson', id: 'lesson-speed-together' },
    },
  ],
};

// Chapter 17's checkpoint (owner 2026-12-22, note 230 of the topic notes, fact checked against the
// built Lessons 58 to 60): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh17: Checkpoint = {
  id: 'checkpoint-ch17',
  title: 'Checkpoint: how wide are the swings?',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'In the usual Bollinger Bands setting, what is the middle line?',
      options: [
        'The highest price of the last 20 days',
        'The close of the latest candle',
        'The simple average of the last 20 closes',
        'The lowest price of the last 20 days',
      ],
      correct: 2,
      explain:
        'The middle line is the 20-day simple average of closes, the same line as the app’s SMA at Length 20. The outer lines sit two usual gaps above and below it. Bollinger Bands themselves are not in the app.',
      taughtIn: { kind: 'lesson', id: 'lesson-bollinger-bands' },
    },
    {
      question:
        'SunCoin is made up. Four closes are 47, 53, 47 and 53, and they average 50. Worked as in the lesson, what is the usual gap?',
      options: ['3', '9', '36', '50'],
      correct: 0,
      explain:
        'Each close is 3 from 50. Square it: 9, and four of them add to 36. Divide by 4: 9. Square root: 3. 9 stops one step short, 36 is the sum of squares, and 50 is only the average.',
      taughtIn: { kind: 'lesson', id: 'lesson-bollinger-bands' },
    },
    {
      question: 'A coin closes above its upper Bollinger line. Which reading is fairest?',
      options: [
        'A sell signal, since price must fall back to the middle line',
        'A buy signal, since strong moves never fade',
        'The lines are broken and no longer work',
        'Far above its average; it may carry on or turn back',
      ],
      correct: 3,
      explain:
        'A close beyond a line says price is far from its 20-day average. In our count the price was back at the middle within 10 days 44.7% of the time, and Bitcoin rode the top line for five closes in August 2026. It is neither a sell nor a buy on its own: keep your plan and stop.',
      taughtIn: { kind: 'lesson', id: 'lesson-bollinger-bands' },
    },
    {
      question:
        'SunCoin is made up. Its bandwidth was 18% a month ago and reads 6% today. What does that say?',
      options: [
        'Its price has lost two thirds of its value',
        'Closes sit closer to their average, so swings were smaller',
        'The price will rise next',
        'The lines have stopped working',
      ],
      correct: 1,
      explain:
        'Bandwidth is the width of the lines as a share of the middle line, so 6% against 18% means the closes stayed much closer to their average: smaller swings lately. It is not a price change and it holds no direction (Lesson 58).',
      taughtIn: { kind: 'lesson', id: 'lesson-bollinger-bands' },
    },
    {
      question: 'In this course, what is a band squeeze?',
      options: [
        'A sign that a rise is coming',
        'A sign that a fall is coming',
        'A day of very busy trading',
        'The narrowest bands in about 125 days',
      ],
      correct: 3,
      explain:
        'A band squeeze is the bandwidth at its lowest in about 125 days: swings have been small for a long time. The 125 is our line, not a law. It has no direction in it.',
      taughtIn: { kind: 'lesson', id: 'lesson-squeeze' },
    },
    {
      question:
        'A coin’s bandwidth has just hit its lowest in 125 days. Which statement is fairest?',
      options: [
        'A calm like this usually gave way to wider swings',
        'It forecasts a rise',
        'Only after a squeeze did swings widen',
        'It forecasts a fall',
      ],
      correct: 0,
      explain:
        'After 35 of 47 squeezes (74.5%) the next 10 days were wider, against 48.5% after any day. But any very calm stretch did the same (341 of 424, 80.4%), so a squeeze is a way to spot a calm, not a special one. Which way it went was close to a coin toss: 26 above first, 19 below.',
      taughtIn: { kind: 'lesson', id: 'lesson-squeeze' },
    },
    {
      question:
        'SunCoin is made up. Its upper line is 80. Today its high was 82, but it closed at 79. Your plan counts only a close beyond a band. What does the plan say?',
      options: [
        'It counts, since the price went past the line',
        'It counts twice, since the poke was 2',
        'Nothing yet: it closed inside the line',
        'Sell at once, since a poke always turns back',
      ],
      correct: 2,
      explain:
        'The bands are made from closes, so count a close beyond one, not a wick poking out (Lesson 32). A close of 79 is inside the line of 80. A poke is not a reason to sell either: a plan decides, not a pattern.',
      taughtIn: { kind: 'lesson', id: 'lesson-squeeze' },
    },
    {
      question:
        'SunCoin is made up and its market shuts overnight. It closed at 30.00 yesterday. Today its high is 36.00 and its low is 33.00. What is today’s true range?',
      options: ['3.00', '6.00', '9.00', '33.00'],
      correct: 1,
      explain:
        'True range is the biggest of three distances: 36.00 − 33.00 = 3.00, 36.00 − 30.00 = 6.00 and 30.00 − 33.00 = −3.00, which is below zero and cannot win. So 6.00. 3.00 is the plain range, 9.00 only adds two distances, and 33.00 is a price.',
      taughtIn: { kind: 'lesson', id: 'lesson-atr' },
    },
    {
      question:
        'SunCoin is made up and trades at 80.00, with an ATR of 2.50. You put the stop 2 × ATR below the entry and accept losing 30.00. Before fees, how many coins?',
      options: ['0.375', '2.5', '12', '6'],
      correct: 3,
      explain:
        'The stop distance is 2 × 2.50 = 5.00. The size is the loss you accept divided by that distance: 30.00 ÷ 5.00 = 6 coins (Lesson 17). 12 uses one ATR, 0.375 divides by the price, and 2.5 is the ATR itself.',
      taughtIn: { kind: 'lesson', id: 'lesson-atr' },
    },
    {
      question:
        'A coin’s ATR, as a share of its price, climbs from 1.5% to 3% over three days. Which reading is fairest?',
      options: [
        'Days travel farther lately; no direction',
        'The price is about to rise',
        'The price has doubled',
        'Tighter stops are now safer',
      ],
      correct: 0,
      explain:
        'ATR adds up distances, never directions, so a doubling of ATR as a share of price says days travel about twice as far, not that the price moved. A wider usual swing calls for a wider stop and a smaller size (Lesson 60), and no stop is safe on every day.',
      taughtIn: { kind: 'lesson', id: 'lesson-atr' },
    },
  ],
};

// Chapter 18's checkpoint (owner 2026-12-22, note 231 of the topic notes, fact checked against the
// built Lessons 61 to 64): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh18: Checkpoint = {
  id: 'checkpoint-ch18',
  title: 'Checkpoint: choosing your entry',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'SunCoin is made up. Zoe writes her plan before the price moves. Which line names an entry trigger?',
      options: [
        'Buy when the chart looks ready',
        'Buy when price returns to 30.00',
        'Buy when it feels like the bottom',
        'Buy when a friend tells you to',
      ],
      correct: 1,
      explain:
        'A trigger is one event you can check on a chart, written before it happens: here a price. “Looks ready”, a feeling and a friend’s word are not prices or candles, so you could never point at them on the chart.',
      taughtIn: { kind: 'lesson', id: 'lesson-entry-styles' },
    },
    {
      question:
        'SunCoin is made up. Its price closed above an old ceiling at 90.00. Max rests a limit buy at 90.00 and waits for the price to come back. Which way of getting in is this?',
      options: ['Buying the break', 'Buying the floor', 'Buying the turn', 'Buying the return'],
      correct: 3,
      explain:
        'Buying the return waits for the price to come back to the old ceiling’s top after a close above it. The break buys after that close, the floor buys near a zone that held price up before, with no close beyond it first, and the turn waits for a close above a hammer’s high.',
      taughtIn: { kind: 'lesson', id: 'lesson-entry-styles' },
    },
    {
      question:
        'SunCoin is made up. A hammer has a low of 30.00 and a high of 34.00. The next candle closes at 34.50 and Zoe buys on that close. Where does her stop sit?',
      options: [
        'Just under 30.00, the low',
        'At 34.00, the hammer’s high',
        'At 34.50, her own entry',
        'Nowhere, a hammer is a promise',
      ],
      correct: 0,
      explain:
        'The turn’s stop sits just under the hammer’s low, the price that proves the idea wrong. A stop at the entry or just under it fires on any dip, and a hammer is only a clue (Lesson 34), never a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-entry-styles' },
    },
    {
      question:
        'SunCoin is made up. Zoe accepts losing 16.00 with a stop at 70.00. She waits for the close and buys at 78.00. How many coins can she hold, before fees?',
      options: ['16', '4', '2', '0.5'],
      correct: 2,
      explain:
        'The size is the loss accepted divided by the distance to the stop (Lesson 17): 78.00 − 70.00 = 8.00, then 16.00 ÷ 8.00 = 2 coins. 4 is what a buyer at 74.00 could hold (distance 4.00), 16 is the loss itself, and 0.5 turns the division round. Waiting put the stop farther away, so fewer coins fit.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-or-proof' },
    },
    {
      question:
        'In our count of 167 pushes above a 20-day high on Bitcoin, Solana and LINK, how did buying early at the level compare with waiting for a close above?',
      options: [
        'About the same, a tiny gap',
        'Early won by a wide margin',
        'Waiting won by a wide margin',
        'Waiting never lost any money',
      ],
      correct: 0,
      explain:
        'Early earned about +1.5% a push, waiting about +1.4%, and a 0.1-point gap is smaller than the noise. Of the 43 pushes that never closed above in time, 39 stopped the early buyer, yet 50 of the 124 that did close above still hit the waiting buyer’s stop. No winner: your plan decides.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-or-proof' },
    },
    {
      question:
        'SunCoin is made up. Zoe buys 5 coins at 40.00, then 15 coins at 44.00. What is her average cost, before fees?',
      options: ['40.00', '42.00', '43.00', '44.00'],
      correct: 2,
      explain:
        '5 × 40.00 = 200.00 and 15 × 44.00 = 660.00; together 860.00 over 20 coins is 43.00. 42.00 is the plain middle of the two prices, which ignores that she bought three times as many at the higher one.',
      taughtIn: { kind: 'lesson', id: 'lesson-early-or-proof' },
    },
    {
      question:
        'SunCoin is made up and trades at 70.00 on Spot. Zoe wants to buy only if it rises to 74.00. What can she do?',
      options: [
        'Rest a limit buy at 74.00 and let it wait',
        'Open the Stop tab on Spot and set 74.00',
        'Put 74.00 in Exits as a stop loss',
        'Watch it, then press a market buy',
      ],
      correct: 3,
      explain:
        'Spot has a Market tab and a Limit tab and no Stop tab: a stop buy lives on Perpetual only (Lesson 21). A limit buy above the price fills at once at the market price (Lesson 13), and a stop loss in Exits is a sell. So she watches the price and presses the market buy herself.',
      taughtIn: { kind: 'lesson', id: 'lesson-style-to-order' },
    },
    {
      question:
        'SunCoin is made up. Max rests a limit buy at 50.00, the top of a zone. The day’s lowest price is 50.04. Where does the order stand that evening?',
      options: [
        'Filled at 50.04',
        'Waiting, not filled',
        'Half filled at 50.00',
        'Cancelled by itself',
      ],
      correct: 1,
      explain:
        'The price never reached 50.00 (0.04 short), so the order keeps waiting and its money stays reserved until she cancels it (Lesson 13). A limit buy never fills above its price, and it does not cancel itself. A limit a little higher, such as 50.10, would have filled.',
      taughtIn: { kind: 'lesson', id: 'lesson-style-to-order' },
    },
    {
      question:
        'In our count of days that closed 8% or more over the day before, how often was the close ten days later higher than after any day?',
      options: [
        'Far more often, so a jump is a buy sign',
        'Far less often, so a jump is a sell sign',
        'Exactly as often, to the day',
        'Not more often: no better day to buy',
      ],
      correct: 3,
      explain:
        '81 of 184 jumps (44.0%) were higher ten days later, against 48.4% after any day, and 5% and 10% jumps gave 47.4% and 44.9%. The gap is small enough to be luck, so a jump alone says little about the next ten days. Our count, not a rule.',
      taughtIn: { kind: 'lesson', id: 'lesson-entry-traps' },
    },
    {
      question:
        'A coin’s hourly chart breaks out of a small range, and its daily chart shows a ceiling 1.5% above. What does the daily chart add?',
      options: [
        'A map: little room above it',
        'A sign that the break will fail',
        'A sign that the break will run on',
        'Nothing, only the hourly chart counts',
      ],
      correct: 0,
      explain:
        'Read top-down, the bigger clock shows where the levels are: here a ceiling close above, so little room to a target. That is a reason to check the target and the stop again. It does not predict: in our count it tilted one measure and not the other, so it is a map, not a filter.',
      taughtIn: { kind: 'lesson', id: 'lesson-entry-traps' },
    },
  ],
};

// Chapter 19's checkpoint (owner 2026-12-22, note 252 of the topic notes, fact checked against the
// built Lessons 65 to 67): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh19: Checkpoint = {
  id: 'checkpoint-ch19',
  title: 'Checkpoint: choosing your exit',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Why does Zoe leave a buffer between a level and her stop?',
      options: [
        'So the stop can never be reached',
        'So the stop fires sooner than the level',
        'So a usual dip past the level does not sell her',
        'So she can buy many more coins for the same loss',
      ],
      correct: 2,
      explain:
        'A buffer is room past the level, so an ordinary wick through it does not sell her (Lesson 65). It cannot make a stop safe: in our count a stop two ranges under was still reached 26 times in 100. Room puts the stop farther away, so the same loss buys fewer coins, not more (Lesson 17).',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-room' },
    },
    {
      question:
        'SunCoin is made up. An old high sits at 60.00 and the average range is 4.00. Zoe wants one average range of room under the high. Where does her stop go?',
      options: ['56.00', '60.00', '58.00', '52.00'],
      correct: 0,
      explain:
        'One average range under 60.00 is 60.00 − 4.00 = 56.00. 60.00 is the level itself, with no room; 58.00 is only half a range; 52.00 is two ranges, more room than she asked for, and a smaller size (Lessons 24 and 65).',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-room' },
    },
    {
      question:
        'SunCoin is made up. Zoe accepts losing 30.00. She buys at 45.00 with a stop at 39.00. How many coins can she buy?',
      options: ['0.2', '6', '10', '5'],
      correct: 3,
      explain:
        'Size is the loss accepted divided by the distance to the stop (Lesson 17): 45.00 − 39.00 = 6.00, then 30.00 ÷ 6.00 = 5 coins. 6 is the distance itself, 10 is the size for a stop only 3.00 away, and 0.2 turns the division round.',
      taughtIn: { kind: 'lesson', id: 'lesson-stop-room' },
    },
    {
      question:
        'SunCoin is made up. Zoe writes her exit trigger before she buys. Which line is one?',
      options: [
        'Sell when the news starts to sound bad',
        'Sell on day 10 if nothing sold sooner',
        'Sell when I want my money back',
        'Sell when it feels too high for me',
      ],
      correct: 1,
      explain:
        'A trigger is one event you can check on a chart or a calendar, written before: a price, a close or a day (Lesson 66). Day 10 is a clock. News, a wish and a feeling change by the hour and name no price, close or day.',
      taughtIn: { kind: 'lesson', id: 'lesson-exit-plan' },
    },
    {
      question:
        'SunCoin is made up. Zoe’s plan: sell by hand on day 10 if nothing has sold her coins. On day 10 her stop and target are still waiting. What does she do?',
      options: [
        'Nothing: the exchange sells for her',
        'Sell by hand, leaving both orders waiting',
        'Cancel both waiting orders, then sell by hand',
        'Move the stop up and wait for a new day',
      ],
      correct: 2,
      explain:
        'A clock is not an order in this app, so she sells herself (Lesson 66). A waiting stop and target lock her coins (Lesson 22), so she cancels both first. The exchange never sells on a date, and moving the stop up changes the plan she wrote.',
      taughtIn: { kind: 'lesson', id: 'lesson-exit-plan' },
    },
    {
      question:
        'In our count of four ways out on the same breaks, one way had the best average and also the worst single trade. What does that show?',
      options: [
        'A good average can hide one very bad trade',
        'That way out is the safest one to pick',
        'A stop always costs more than it saves',
        'The best average is a promise of the next one',
      ],
      correct: 0,
      explain:
        'The clock-only way had the best average (about +1.7% a trade) and the worst trade (−33.5%), while a stop kept every trade near −4.0% at worst (Lesson 66). The averages sat close enough to be luck, so an average alone does not make a way safe, or a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-exit-plan' },
    },
    {
      question: 'Which line describes a trailing stop in this app?',
      options: [
        'Lowered when the price dips, for more room',
        'Moved for you by the exchange as price climbs',
        'Raised or lowered whenever a friend suggests it',
        'Raised by hand under new swing lows, never lowered',
      ],
      correct: 3,
      explain:
        'A trailing stop is raised under each new swing low and never lowered, and here you do it by hand: this app has no trailing order (Lesson 67). Lowering it would grow the loss you accepted (Lesson 17).',
      taughtIn: { kind: 'lesson', id: 'lesson-trailing-stop' },
    },
    {
      question:
        'SunCoin is made up. Zoe holds coins on Spot with a stop and a target waiting. How does she raise the stop here?',
      options: [
        'Drag the stop line on the chart and confirm',
        'Cancel both waiting sells, then place new exits from Assets',
        'Switch on a trailing option in the Stop tab',
        'Edit the stop price in place, leaving the target',
      ],
      correct: 1,
      explain:
        'On Spot, for coins you hold, she cancels both waiting sells in the Orders tab, then places new exits with TP/SL in her Assets list (Lessons 21 and 67). The Stop tab is Perpetual only, and the app has no trailing order.',
      taughtIn: { kind: 'lesson', id: 'lesson-trailing-stop' },
    },
    {
      question: 'SunCoin is made up. Zoe moves her stop to exactly her entry price. Which is true?',
      options: [
        'She can no longer lose any money on this trade',
        'The exchange pays the fees if the stop sells her',
        'She can still lose about both fees on it',
        'The gain she has so far is now made certain',
      ],
      correct: 2,
      explain:
        'A stop at the entry price is not free: both fees can still come out, about 0.2% on Spot (Lesson 26), and a fast fall can fill below the stop (Lesson 21). The fees are hers, and no gain is certain.',
      taughtIn: { kind: 'lesson', id: 'lesson-trailing-stop' },
    },
    {
      question:
        'In our count of 125 buys, take the five biggest climbers out of every way to exit. What happens to the averages?',
      options: [
        'All fall, and no way stands clearly out',
        'Only the trailing way falls',
        'All rise, and the trailing way leads',
        'None move: the five runs did not matter',
      ],
      correct: 0,
      explain:
        'Five runs of 54% to 97% lifted every average; without them every way sits between +0.4% and +1.1% (Lesson 67). A few big runs carried the count, and nobody can pick them in advance.',
      taughtIn: { kind: 'lesson', id: 'lesson-trailing-stop' },
    },
  ],
};

// Chapter 20's checkpoint (owner 2026-12-22, note 253 of the topic notes, fact checked against the
// built Lessons 68 to 71): ten multiple-choice questions; pass at eight, as the others. Each question
// stands alone, with made-up numbers (none repeats a lesson's sums).
const checkpointCh20: Checkpoint = {
  id: 'checkpoint-ch20',
  title: 'Checkpoint: when clues agree',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'A coin makes a higher high while its RSI makes a lower high. What is this called?',
      options: ['Hidden bullish', 'Regular bullish', 'Hidden bearish', 'Regular bearish'],
      correct: 3,
      explain:
        'A higher high in price with a lower high in the line is a regular bearish divergence: price makes a new extreme and the line does not follow (Lesson 68). The bullish kinds are about lows, and the hidden kinds turn the picture round inside a move already going on. It describes a weaker push, not a fall to come.',
      taughtIn: { kind: 'lesson', id: 'lesson-divergence' },
    },
    {
      question:
        'SunCoin is made up and is in a climb. Its lows are 40.00, then 42.00. The RSI reads 45 at the first low and 38 at the second. Which is this?',
      options: ['Regular bullish', 'Hidden bullish', 'Regular bearish', 'No divergence'],
      correct: 1,
      explain:
        'Price made a higher low (42.00 over 40.00) and the line a lower one (38 under 45), inside a climb: a hidden bullish divergence (Lesson 68). A regular bullish one needs a lower low in price, and regular bearish is about highs. Price and line disagree, so it is not "no divergence". It is a clue, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-divergence' },
    },
    {
      question:
        'One reader pairs Bitcoin’s two highs by their closes and finds an RSI divergence. Another pairs them by the swing highs and finds none, on the same chart. What does this teach?',
      options: [
        'Fix the pair’s rule before you look',
        'The RSI was wrong on one of the days',
        'The highs always beat the closes',
        'A divergence only shows on the MACD',
      ],
      correct: 0,
      explain:
        'A different pair of points can give a different answer, so the rule for the pair is written first, as part of the plan (Lessons 28 and 68). A pair picked after looking can be picked to fit. Neither the line nor "highs over closes" is wrong in general, and the same idea works on the MACD line too.',
      taughtIn: { kind: 'lesson', id: 'lesson-divergence' },
    },
    {
      question:
        'A bearish divergence shows at a three-touch ceiling. What does the ceiling add to Zoe’s plan?',
      options: [
        'Better odds, as our count showed',
        'Permission to buy before the close',
        'Proof, a place is a second voice',
        'A price to watch, not proof',
      ],
      correct: 3,
      explain:
        'The zone gives the plan a price to watch: a close beyond its top is a break and proves the bearish reading wrong (Lessons 28 and 39). It is not extra proof, it never lets you skip the close (Lesson 32), and our count found no better odds near an old high (Lesson 69).',
      taughtIn: { kind: 'lesson', id: 'lesson-divergence-places' },
    },
    {
      question:
        'Zoe counts regular bearish divergences on the RSI, three coins. Where the second high sat near an old high, 12 of 28 closed lower ten days later. On an ordinary day about half did. What does that say about the place?',
      options: [
        'It helped: a place makes it work',
        'No sign the place helped',
        'It proves divergence is useless',
        'Far sets work every time',
      ],
      correct: 1,
      explain:
        '12 of 28 is 43%, under half and under an ordinary day, so there is no sign the place helped. But the sets are small, and the far set (17 of 24) is not all of them: the MACD line’s far set was 12 of 20. The count cannot show "useless" or "every time" either (Lesson 69). A place is for the plan’s price, not for better odds.',
      taughtIn: { kind: 'lesson', id: 'lesson-divergence-places' },
    },
    {
      question:
        'SunCoin is made up. Zoe’s list has a low at its 60-day floor, a hammer, an RSI under 40 and a divergence on the MACD line. How many different kinds of clue is that?',
      options: ['1 kind', '2 kinds', '3 kinds', '4 kinds'],
      correct: 2,
      explain:
        'The floor is a place and the hammer is a candle. The RSI and the MACD divergence are both readings of a line made from the same closes: one kind. So three kinds, not four looks. Two clues that share their closes overlap (Lessons 57 and 70), so a count of four would be one opinion said twice.',
      taughtIn: { kind: 'lesson', id: 'lesson-confluence' },
    },
    {
      question:
        'On a rare day three bullish clues show on a coin. What did our count find for the next ten days?',
      options: [
        'No better than after an ordinary day',
        'Far more often higher, since it is rare',
        'Always higher, three clues never fail',
        'Always lower, clues cancel each other',
      ],
      correct: 0,
      explain:
        'Days with three or more clues were few (3.4% of days), and the close ten days later was higher about as often as after any day, or a little less (45.1% against 48.5%). More clues meant fewer days, not better odds. The sets are small and overlap, so "always" says more than we know. A stack is a clue, not a promise (Lesson 70).',
      taughtIn: { kind: 'lesson', id: 'lesson-confluence' },
    },
    {
      question:
        'Zoe’s list, written before the chart, says a clean stack is two clues of different kinds. Today shows two clues, both readings of a line. A friend says buy anyway. What does her list say?',
      options: [
        'Buy half now, to be safe',
        'Buy full size, since it is close enough',
        'Leave it alone: the list came first',
        'Count one kind twice to make two kinds',
      ],
      correct: 2,
      explain:
        'The list was fixed before the chart, so a day without a clean stack is left alone and she does not talk herself in afterwards (Lesson 70). Counting one kind twice is the slip of Lesson 51. Leaving a day alone may miss a move: our count does not show a stack wins, the rule only keeps her honest.',
      taughtIn: { kind: 'lesson', id: 'lesson-confluence' },
    },
    {
      question:
        'Zoe reads a chart in one fixed order. Which question comes first, before any shape or line?',
      options: [
        'Where do I put the stop and size?',
        'What does the bigger clock show?',
        'How many coins should I buy now?',
        'What does the RSI read today?',
      ],
      correct: 1,
      explain:
        'The order starts with the bigger clock (Lesson 64), then the place, a shape, the line’s pair, a candle, the trigger, the stop with room, and last the target and the size (Lesson 71). A fixed order means no clue hides another and no mood picks the order. The stop and the size come last: they are measured from the entry.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-setup' },
    },
    {
      question:
        'SunCoin is made up. Entry 20.00, stop 16.00, target 26.00, the nearest swing high above. What is reward ÷ risk?',
      options: ['1.5', '0.67', '4.00', '6.00'],
      correct: 0,
      explain:
        'Risk is 20.00 − 16.00 = 4.00. Reward is 26.00 − 20.00 = 6.00. 6.00 ÷ 4.00 = 1.5 (Lesson 22). 0.67 turns the division round, 4.00 is the risk alone and 6.00 the reward alone. It is counted before the click, so the plan passes a bar of 1.00 (Lesson 71); clues never change this sum.',
      taughtIn: { kind: 'lesson', id: 'lesson-read-setup' },
    },
  ],
};

// Chapter 21's checkpoint (owner 2026-12-22, note 272 of the topic notes, fact checked against the built
// Lessons 72 to 75): ten multiple-choice questions; pass at eight, as the others. Each question stands
// alone, with made-up numbers; the only dated facts are the halving of 20 April 2024 and the closes
// Lessons 72 and 73 print. No live figure and no price is asked, so nothing goes stale.
const checkpointCh21: Checkpoint = {
  id: 'checkpoint-ch21',
  title: 'Checkpoint: what sits behind the price',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A page last updated before 20 April 2024 says Bitcoin’s reward is 6.25 coins a block. What is the fair reading?',
      options: [
        'It is right: the reward is still 6.25 coins a block today',
        'It is right, because a page never goes out of date today',
        'It is out of date: the reward is 3.125 since April 2024',
        'It is out of date: the reward is 12.5 coins a block now',
      ],
      correct: 2,
      explain:
        'The halving of 20 April 2024 cut the reward from 6.25 to 3.125, so a page not updated since before it shows the old figure. Pages go out of date, which is why you write the date you read a fact (Lessons 72 and 73). 12.5 was the reward before the 6.25 step, not the one after.',
      taughtIn: { kind: 'lesson', id: 'lesson-behind-the-price' },
    },
    {
      question: 'Zoe writes a fact about a coin in her journal. Which three things go with it?',
      options: [
        'The fact, the date she read it, and where',
        'The fact, today’s price, and a price target',
        'The fact, how many people liked it, and a guess',
        'The fact, a chart pattern, and a rough size',
      ],
      correct: 0,
      explain:
        'A fact you cannot find again is hard to trust, so it carries the date you read it and where you read it, and a line on what would change your mind. A price target is a prediction, likes are a crowd (Lesson 18), and a pattern and a size belong to the plan (Lessons 17 and 28).',
      taughtIn: { kind: 'lesson', id: 'lesson-behind-the-price' },
    },
    {
      question:
        'The halving of 20 April 2024 was known for years. What is the fairest thing to say about it?',
      options: [
        'It showed that the price would rise right afterwards',
        'It showed that the price would fall in the weeks after',
        'It was certain, so the price had to stay still',
        'Certain, but it gave no sign of the price’s way',
      ],
      correct: 3,
      explain:
        'The fact was true and certain, yet after the 19 April close of 63,775 Bitcoin fell to 58,299 by 1 May and rose to 71,437 by 20 May: it did not tell which way the price would go. A date everyone can read may already be in the price (Lesson 29). This is not a prediction either way.',
      taughtIn: { kind: 'lesson', id: 'lesson-behind-the-price' },
    },
    {
      question:
        'A coin’s rules made 900 million coins at the start and will never make more. 600 million are out now. What is its max supply?',
      options: ['600 million', '900 million', '300 million', '1,500 million'],
      correct: 1,
      explain:
        'Max supply is the most that can ever exist. Nothing more will be made, so it is the 900 million made at the start. The 600 million is the circulating supply, the coins out now, and the other 300 million are made but not out yet.',
      taughtIn: { kind: 'lesson', id: 'lesson-supply-rules' },
    },
    {
      question:
        'A made-up coin costs 4.00 USDT. 250 million coins are out and 1,000 million can ever exist. What is its market cap?',
      options: [
        '1,000 million USDT',
        '4,000 million USDT',
        '250 million USDT',
        '62.5 million USDT',
      ],
      correct: 0,
      explain:
        'Market cap is the price times the coins out: 4.00 × 250 million = 1,000 million USDT. The 4,000 million is the fully diluted value, 4.00 × 1,000 million, which pretends every coin is out already. 250 million is the coin count, and 62.5 million divides where it should multiply.',
      taughtIn: { kind: 'lesson', id: 'lesson-supply-rules' },
    },
    {
      question: 'A friend says a coin with a fixed cap can only go up. What does a cap tell you?',
      options: [
        'That its price can only rise, since few coins can exist',
        'That its price has already reached its top',
        'How many coins can exist, not what buyers pay',
        'That each coin must be worth more each year',
      ],
      correct: 2,
      explain:
        'A cap says how many coins can exist, never how much people will pay: Bitcoin’s cap did not change while its price fell about 71% between the 10 November 2021 and 18 June 2022 closes (Lesson 1). A rare coin still needs buyers (Lesson 15). A cap is not a prediction.',
      taughtIn: { kind: 'lesson', id: 'lesson-supply-rules' },
    },
    {
      question:
        'A group holds 90 million locked coins, to open in 18 equal monthly pieces. How many coins does each piece open?',
      options: ['18 million', '72 million', '50 million', '5 million'],
      correct: 3,
      explain:
        'Each piece is the locked total divided by the number of pieces: 90 million ÷ 18 = 5 million. 18 million is the piece count read as coins, 72 million is 90 million less 18 million, and 50 million adds a zero.',
      taughtIn: { kind: 'lesson', id: 'lesson-token-unlocks' },
    },
    {
      question:
        '30 million coins open on one day. 150 million coins are out now. What share of the coins out is that piece?',
      options: ['15%', '20%', '25%', '30%'],
      correct: 1,
      explain:
        'The piece is measured against the coins already out: 30 million ÷ 150 million = 0.2, or 20%. 25% divides by 120 million, which is not a count the lesson uses. The same headline number is a smaller share on a coin with more out. The share says how big the piece is, not what holders will do.',
      taughtIn: { kind: 'lesson', id: 'lesson-token-unlocks' },
    },
    {
      question:
        'A coin’s transaction count doubles the week a free reward starts. What is the careful reading?',
      options: [
        'Use has truly doubled, and it will stay that way',
        'The count must be false, so it should be ignored entirely',
        'A reason to look closer: a reward can push a count',
        'The price will double as well',
      ],
      correct: 2,
      explain:
        'A free reward can fill a count with users who leave when it ends, and one program can send thousands of transactions, so a rising count is a reason to look closer, not proof of use. It is not proof of falsehood either, and no count predicts a price.',
      taughtIn: { kind: 'lesson', id: 'lesson-real-use' },
    },
    {
      question: 'Which line does not belong on a coin’s one-page fact sheet?',
      options: [
        'A price target for next month',
        'What the coin does',
        'Its supply counts, with a date',
        'The next unlock’s size and source',
      ],
      correct: 0,
      explain:
        'A fact sheet records facts, each with its date and source: what the coin does, how many exist, when locked coins open, one usage count, and what would change your mind. It does not rank coins and never says buy, so a price target, which is a prediction, has no place on it.',
      taughtIn: { kind: 'lesson', id: 'lesson-real-use' },
    },
  ],
};

// Chapter 22's checkpoint (owner 2026-12-22, note 273 of the topic notes, fact checked against the built Lessons 76 to 78):
// ten multiple-choice questions; pass at eight, as the others. Every figure is a made-up SunCoin sum, so no live
// number and no date is asked and nothing goes stale. The app has no on-chain feature and no question says it has.
const checkpointCh22: Checkpoint = {
  id: 'checkpoint-ch22',
  title: 'Checkpoint: what the chain shows',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'A friend opens a block explorer on one Bitcoin payment. Which of these can she read there?',
      options: [
        'The name of the person behind an address',
        'Why the sender sent it',
        'Its amount and its fee',
        'What the sender will do next',
      ],
      correct: 2,
      explain:
        'A chain records which coins moved, to which addresses, the amount, the fee (Lesson 8) and the block’s time stamp. It does not record who is behind an address, the reason for a payment, or what the sender does next. An explorer only shows what the chain holds.',
      taughtIn: { kind: 'lesson', id: 'lesson-public-ledger' },
    },
    {
      question:
        'A post says 5,000 coins just arrived at an address labelled as an exchange’s. Which reading fits what the chain shows?',
      options: [
        'Only that they arrived; why is unknown',
        'Their owner will sell them within the day',
        'The price will fall in the days after',
        'Buyers are queuing up to take them',
      ],
      correct: 0,
      explain:
        'The chain shows coins reaching a labelled address, nothing more. They may be sold, lent, traded or just moved, and trades inside an exchange never touch the chain (Lesson 12). A sale, a fall and a buyer are all guesses added to the fact.',
      taughtIn: { kind: 'lesson', id: 'lesson-public-ledger' },
    },
    {
      question:
        'SunCoin is made up. 350 of its 5,000 coins sit at addresses labelled as an exchange’s. What share of all its coins is that?',
      options: ['0.7%', '70%', '14.3%', '7%'],
      correct: 3,
      explain:
        '350 ÷ 5,000 = 0.07, and 0.07 × 100 = 7%. 0.7% slips the decimal point, 70% slips it the other way, and 14.3% turns the division round (5,000 ÷ 350). The share alone does not say where the price goes.',
      taughtIn: { kind: 'lesson', id: 'lesson-public-ledger' },
    },
    {
      question:
        'SunCoin is made up. Its market cap is 600 and its realized cap is 500. What is its MVRV?',
      options: ['0.83', '1.2', '100', '0.17'],
      correct: 1,
      explain:
        'MVRV is market cap divided by realized cap: 600 ÷ 500 = 1.2, so on average its coins are worth more than their stickers. 0.83 turns the division round, 100 is the gap between the two, and 0.17 is that gap over the market cap (100 ÷ 600), which is the NUPL.',
      taughtIn: { kind: 'lesson', id: 'lesson-holder-costs' },
    },
    {
      question: 'What does realized cap add up?',
      options: [
        'Each coin at the price when it last moved',
        'Every coin at today’s price',
        'Each coin at the price it was first created at',
        'Only the coins held on exchanges',
      ],
      correct: 0,
      explain:
        'Realized cap prices each coin at its sticker, the price on the day it last moved, and adds them up. Every coin at today’s price is market cap (Lesson 73). Neither the creation price nor exchange-held coins is what it counts.',
      taughtIn: { kind: 'lesson', id: 'lesson-holder-costs' },
    },
    {
      question:
        'SunCoin is made up. Its market cap is 800 and its realized cap is 1,000. What does its NUPL say?',
      options: [
        'Above zero: more paper profit than paper loss',
        'Zero: profit and loss cancel out',
        'Below zero: more paper loss than profit',
        'Below zero: every single holder is at a loss',
      ],
      correct: 2,
      explain:
        'NUPL is (market cap − realized cap) ÷ market cap: (800 − 1,000) ÷ 800 = −0.25. Below zero means more paper loss than paper profit on balance. It is an average for the whole market, so some holders can still be ahead, and it says nothing about what comes next.',
      taughtIn: { kind: 'lesson', id: 'lesson-holder-costs' },
    },
    {
      question: 'Why does one data firm count coins unmoved for about 155 days as their own group?',
      options: [
        'A financial law sets that number of days',
        'The blockchain locks the coins that long',
        'Exchanges must report coins at that age',
        'Past spending showed they rarely move',
      ],
      correct: 3,
      explain:
        'The firm saw in past spending that coins rarely move after resting that long, so it set a line there. It is the firm’s convention, not a law and not a rule of the chain, and its own measure works on groups of addresses, so the group is a simplification.',
      taughtIn: { kind: 'lesson', id: 'lesson-holder-costs' },
    },
    {
      question:
        'SunCoin is made up. Two coins moved today. One last moved at 10.00 and was spent at 11.00; the other last moved at 30.00 and was spent at 27.00. What is the day’s SOPR?',
      options: ['1.10', '0.95', '0.90', '1.05'],
      correct: 1,
      explain:
        'SOPR divides what the coins were worth when spent by what they were worth when they last moved: (11.00 + 27.00) ÷ (10.00 + 30.00) = 38.00 ÷ 40.00 = 0.95. 1.10 is the first coin alone, 0.90 the second alone, and 1.05 turns the division round. Under 1: spent, on average, for less than their last price.',
      taughtIn: { kind: 'lesson', id: 'lesson-coin-profit' },
    },
    {
      question: 'What is the best use of a chain reading such as SOPR or MVRV?',
      options: [
        'A signal to raise your position size',
        'A forecast to trade on at once',
        'One clue, dated, beside your plan',
        'Proof that the chart is wrong',
      ],
      correct: 2,
      explain:
        'A reading is one clue: write what it counts, what it cannot show, its date and its source, then set it beside your plan (Lesson 28) and the chart. The made-up counts in these lessons showed small tilts, one of which flipped, so it is not a forecast, not a size signal (Lesson 17) and not proof of anything.',
      taughtIn: { kind: 'lesson', id: 'lesson-coin-profit' },
    },
    {
      question:
        'SunCoin is made up. An app holds 500 coins, priced at 20.00. The price falls to 12.00 and nobody leaves. What happens to the app’s value locked, in dollars?',
      options: [
        'Falls from 10,000 to 6,000',
        'Stays at 10,000',
        'Rises from 10,000 to 16,000',
        'Falls from 10,000 to 500',
      ],
      correct: 0,
      explain:
        'Value locked counts dollars: 500 × 20.00 = 10,000 before and 500 × 12.00 = 6,000 after, down 40% with the same coins inside. So a falling value locked does not say whether people left or only the price fell. 500 is the coin count, not the value.',
      taughtIn: { kind: 'lesson', id: 'lesson-coin-profit' },
    },
  ],
};

// Chapter 23's checkpoint (owner 2026-12-22, note 324 of the topic notes, fact checked against the built Lessons 79 to 82):
// ten multiple-choice questions; pass at eight, as the others. Every figure is made up (Max, Ana, Zoe), so no live
// number and no date is asked and nothing goes stale. The app has no tag field, R or expectancy view and no question says it has.
const checkpointCh23: Checkpoint = {
  id: 'checkpoint-ch23',
  title: 'Checkpoint: learn from your own trades',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'Max remembers one +30.00 win and feels ahead. His six practice results, made up, after fees: +30.00, −10.00, −12.00, +8.00, −14.00, −9.00. Is he ahead?',
      options: ['Yes, by 30.00', 'No, he is 7.00 down', 'Yes, by 7.00', 'No, he is 45.00 down'],
      correct: 1,
      explain:
        'The wins add to 30.00 + 8.00 = 38.00 and the losses to 10.00 + 12.00 + 14.00 + 9.00 = 45.00, so 38.00 − 45.00 = −7.00. 30.00 is the one win he remembers, 45.00 counts only the losses, and +7.00 gets the sign wrong. A feeling is not a sum (Lesson 79): add every line.',
      taughtIn: { kind: 'lesson', id: 'lesson-why-journal' },
    },
    {
      question: 'Why write your reason before the click and a line right after the close?',
      options: [
        'The app only takes notes before a trade',
        'A longer note is always better',
        'A note at the time predicts the price',
        'Once you know the ending, memory bends',
      ],
      correct: 3,
      explain:
        'Hindsight (Lesson 15) makes an ending feel obvious: in 1975 experiments, people told how an event ended judged it more likely (Fischhoff). A line written at the time keeps what you meant. The app takes notes at any time, length does not make a note better, and a note predicts nothing.',
      taughtIn: { kind: 'lesson', id: 'lesson-why-journal' },
    },
    {
      question: 'Which of these can the app never write in your Journal for you?',
      options: [
        'Why you went in',
        'A stop you placed at 8.00',
        'The result of a close',
        'A fill price',
      ],
      correct: 0,
      explain:
        'The app writes what happened to your orders: fills, stops and targets placed or moved, and closes with the result (Lesson 80). It cannot know your reason, your feeling or whether you kept the plan. Only you write those.',
      taughtIn: { kind: 'lesson', id: 'lesson-what-to-write' },
    },
    {
      question:
        'After a close, Zoe’s plan check says yes to entry, size, target and exit, and no to the stop. The trade made 12.00. What does it say?',
      options: [
        'The plan was kept, because it paid',
        'It proves she is a bad trader',
        'The stop was missed, win or not',
        'There is nothing to learn here',
      ],
      correct: 2,
      explain:
        'A plan check gives each of the five a yes or no, and the plan is scored first, the result second (Lessons 28 and 80). One no names what to look at; the gain says what the price did, not what she did. It is no verdict on her: the next lines show whether the same no returns.',
      taughtIn: { kind: 'lesson', id: 'lesson-what-to-write' },
    },
    {
      question:
        'A trader tags some lines “bounce” and others “bouncing off the floor”, all for the same setup. What goes wrong?',
      options: [
        'Tags may only be a single short letter',
        'The app refuses any tag it has seen before',
        'A tag cannot name a setup at all',
        'Two words for one setup split the count',
      ],
      correct: 3,
      explain:
        'A tag is useful because lines can be counted: use the same word every time (Lesson 80). Two spellings give two small counts instead of one bigger one. The app has no tag field: a tag is just a word in your note, so it has no rules of its own.',
      taughtIn: { kind: 'lesson', id: 'lesson-what-to-write' },
    },
    {
      question:
        'Ana won 7 of 10 practice trades, made up. Each win made 10.00, each loss lost 30.00, after fees. Where does her account stand on these ten?',
      options: ['20.00 down', '70.00 up', '90.00 down', '20.00 up'],
      correct: 0,
      explain:
        'The wins add to 7 × 10.00 = 70.00 and the losses to 3 × 30.00 = 90.00, so 70.00 − 90.00 = −20.00. 70 in 100 is a high win rate, and it still loses: the win rate says how often, not how much (Lesson 81). Ten trades also show only the arithmetic, not who Ana is as a trader.',
      taughtIn: { kind: 'lesson', id: 'lesson-your-numbers' },
    },
    {
      question:
        'Zoe plans to lose 40.00 on a trade and it closes +30.00, after fees. What is the result in R?',
      options: ['+1.33R', '+0.75R', '−0.75R', '+0.25R'],
      correct: 1,
      explain:
        'R divides the result by the loss you planned (Lesson 81): 30.00 ÷ 40.00 = 0.75, so +0.75R. +1.33R turns the division round (40.00 ÷ 30.00), −0.75R gets the sign wrong, and +0.25R is the 10.00 gap over 40.00, not the result over the plan.',
      taughtIn: { kind: 'lesson', id: 'lesson-your-numbers' },
    },
    {
      question:
        'A list of trades shows 30% wins, an average win of 50.00 and an average loss of 15.00, made up, after fees. What did the average trade pay on that list?',
      options: ['35.00 up', '4.50 down', '4.50 up', '10.50 up'],
      correct: 2,
      explain:
        'Expectancy is the share of wins times the average win, minus the share of losses times the average loss: 0.30 × 50.00 = 15.00, 0.70 × 15.00 = 10.50, 15.00 − 10.50 = +4.50. 35.00 is the two averages subtracted, 10.50 the loss side alone, and 4.50 down the wrong sign. It describes that list, not the next trades (Lesson 81).',
      taughtIn: { kind: 'lesson', id: 'lesson-your-numbers' },
    },
    {
      question:
        'If trades were a fair flip, 400 trades would show 180 to 220 wins in at least 95 lists in 100. A list shows 230 wins. What does that say?',
      options: [
        'It proves real skill, for sure',
        'Luck rarely gives it; look closer',
        'It means nothing: any count would fit',
        'It shows the fair-flip model is wrong',
      ],
      correct: 1,
      explain:
        'Counting exact flips, 230 or more wins in 400 turns up in about 0.16 lists in 100 (0.31 in 100 for a gap that size either way), so luck alone rarely does it. That makes it a lead, not a proof: the model is only a model, trades may lean or depend on each other, and one list is one list (Lesson 82).',
      taughtIn: { kind: 'lesson', id: 'lesson-pattern-or-luck' },
    },
    {
      question: 'An account peaks at 800.00 and its next low is 600.00. Which pair is right?',
      options: [
        'A 25% fall needs the same 25% back',
        'A 33% fall needs only 25% back',
        'A 25% fall needs 50% back',
        'A 25% fall needs about 33% back',
      ],
      correct: 3,
      explain:
        'The fall is 800.00 − 600.00 = 200.00, and 200.00 ÷ 800.00 = 0.25, or 25% of the peak. The climb back is measured from the low: 200.00 ÷ 600.00 = 0.333, about 33%. A bigger fall needs a bigger climb (Lessons 15, 17 and 82).',
      taughtIn: { kind: 'lesson', id: 'lesson-pattern-or-luck' },
    },
  ],
};

// Chapter 24's checkpoint (owner 2026-12-22, note 325 of the topic notes, reconciled in note 349 and fact checked against the
// built Lessons 83 to 86): ten multiple-choice questions; pass at eight, as the others. Every figure is made up (SunCoin, Zoe, Mia),
// so no live number and no date is asked and nothing goes stale. The app has no backtest, R or profit-factor view and no question says it has.
const checkpointCh24: Checkpoint = {
  id: 'checkpoint-ch24',
  title: 'Checkpoint: your rules, tested',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question: 'Which line can two people follow and get the same trades from the same chart?',
      options: [
        'Buy when the coin looks ready to run, as most traders feel it',
        'Buy at the next open after a close over the 10-day high',
        'Buy after a strong day, once the mood in the chat turns upbeat',
        'Buy near what looks like a good low, if you feel sure about it',
      ],
      correct: 1,
      explain:
        'The second line is a yes or no on a closed candle (Lessons 32 and 39) and names a price to buy at. The 10-day high is a number the chart gives. “Ready to run”, “upbeat” and “a good low” change from person to person, so two people would not place the same trades (Lesson 83).',
      taughtIn: { kind: 'lesson', id: 'lesson-rule-sheet' },
    },
    {
      question:
        'SunCoin is made up. Ten trades: three wins of +3R and seven losses of −1R, before fees. What is the profit factor?',
      options: ['0.78', '0.30', '1.29', '2.00'],
      correct: 2,
      explain:
        'The profit factor is the R the wins brought divided by the R the losses cost: 9 ÷ 7 = 1.29, so the wins outweigh the losses (Lesson 83). 0.78 turns the division round (7 ÷ 9), 0.30 is the win rate (3 of 10), and 2.00 is the net R (9 − 7).',
      taughtIn: { kind: 'lesson', id: 'lesson-rule-sheet' },
    },
    {
      question:
        'A round trip on spot costs 0.2% and the stop sits 5% from the entry. What do costs take off each trade, in R?',
      options: ['0.04R', '0.4R', '0.02R', '25R'],
      correct: 0,
      explain:
        'Costs in R are the cost divided by the stop distance: 0.2 ÷ 5 = 0.04R a trade (Lesson 83, after the break-even of Lesson 26). 0.4R slips the decimal point, 0.02R counts one leg only (0.1%), and 25R turns the division round (5 ÷ 0.2).',
      taughtIn: { kind: 'lesson', id: 'lesson-rule-sheet' },
    },
    {
      question: 'In a backtest, what is look-ahead?',
      options: [
        'Looking at another coin’s chart before the test',
        'Waiting one extra day before every buy',
        'Reading the log only after the last trade',
        'Using a price the rule could not yet know',
      ],
      correct: 3,
      explain:
        'Look-ahead is using something the day had not yet shown, such as buying at the level before the close confirmed it. It makes a test look better than the rule could be (Lesson 84). Waiting a day or reading the log late is not look-ahead: the next open is the honest price.',
      taughtIn: { kind: 'lesson', id: 'lesson-backtest' },
    },
    {
      question:
        'SunCoin is made up. A log of 20 trades has 8 wins of +2R and 12 losses of −1R. The tester deletes 4 losses they “would not have taken”. What is the average per trade on what is left?',
      options: ['+0.20R', '+0.50R', '+0.25R', '+0.80R'],
      correct: 1,
      explain:
        'What is left: 16R from the wins, 8R lost, so +8R over 16 trades = +0.50R, against +0.20R for the full log (4 ÷ 20). The rule fires those trades, so deleting them flatters it; an honest log keeps every trade (Lesson 84). +0.25R is 4 ÷ 16, and +0.80R is the wins alone (16 ÷ 20).',
      taughtIn: { kind: 'lesson', id: 'lesson-backtest' },
    },
    {
      question:
        'Mia stopped reading a made-up log after trade 12, when it stood 4R under zero. It ended at +6R after 40 trades. What does this show?',
      options: [
        'The rule must have changed somewhere right after trade 12',
        'Twelve trades are plenty to judge any rule fairly, either way',
        'A short read can mislead: a dip can precede a rise',
        'A log can never fall under zero again once it has risen',
      ],
      correct: 2,
      explain:
        'A drawdown can sit inside a log that later recovered (Lesson 84), so a short read can judge a rule wrongly either way. The recovery says nothing about the next log. Twelve trades are too few to judge (Lesson 82).',
      taughtIn: { kind: 'lesson', id: 'lesson-backtest' },
    },
    {
      question: 'Why does the best of many tested settings look better than the rule really is?',
      options: [
        'It was picked for scoring best, so luck is in its score',
        'The rule stops working on any later stretch',
        'Old candles always show a higher result than new ones',
        'Fees are left out of the first stretch, never the second',
      ],
      correct: 0,
      explain:
        'The best of many was chosen for its score, so some of that score is luck: overfitting (Lesson 85). On a stretch kept aside, the best of 504 settings fell from +0.25R to +0.07R, and the later number is the fairer one. The other three are not what Lesson 85 shows.',
      taughtIn: { kind: 'lesson', id: 'lesson-hold-up' },
    },
    {
      question:
        'You change the look-back from 20 to 40 days and the stop from 4% to 6% at once, and the average per trade improves. What can you say?',
      options: [
        'The wider stop did it, not the look-back',
        'The longer look-back did it, not the stop',
        'Each helped by exactly the same amount',
        'You cannot tell which change did it',
      ],
      correct: 3,
      explain:
        'With two changes at once, the gain cannot be traced to either. Change one setting at a time (Lesson 82’s one change, applied in Lesson 85). The best of several tries is also flattered, so even a one-change gain wants a check on a stretch kept aside.',
      taughtIn: { kind: 'lesson', id: 'lesson-hold-up' },
    },
    {
      question:
        'SunCoin is made up. An account of 1,000 loses 10% of its current value on each stop and takes three stops in a row. What is left?',
      options: ['700', '729', '900', '271'],
      correct: 1,
      explain:
        'Each stop keeps 0.90 of what is left: 1,000 × 0.90 = 900, × 0.90 = 810, × 0.90 = 729. 700 takes a flat 100 each time, but each 10% comes off a smaller account. 900 is one stop, and 271 is the part lost. A bigger size shrinks an account faster (Lessons 17 and 85).',
      taughtIn: { kind: 'lesson', id: 'lesson-hold-up' },
    },
    {
      question:
        'Zoe’s made-up forward batch of 25 trades reads −0.03R a trade after fees; the backtest said +0.07R. Her journal shows she moved the stop against the sheet on 3 trades. What is the first reading?',
      options: [
        'The rule is broken, so change the stop on the next trade',
        'The backtest was a lie, so throw the whole thing out',
        'Your doing: those trades did not test the sheet',
        'Move the stop again next time to make up the gap',
      ],
      correct: 2,
      explain:
        'A trade that broke the sheet did not test the sheet, so the gap may be follow-through, not the rule (Lessons 28 and 86). Check what you did before you blame the rule, then run another batch with the sheet frozen. Moving the stop again mid-batch only ends the test.',
      taughtIn: { kind: 'lesson', id: 'lesson-forward-test' },
    },
  ],
};

// Chapter 25's checkpoint (owner 2026-12-22, note 326 of the topic notes, reconciled in note 349 and fact checked against the
// built Lessons 87 to 90): ten multiple-choice questions; pass at eight, as the others. Every figure is made up (SunCoin, Zoe, Lena),
// so no live number and no date is asked and nothing goes stale. No question says the app has an alert, a cooldown or a mood field.
const checkpointCh25: Checkpoint = {
  id: 'checkpoint-ch25',
  title: 'Checkpoint: your feelings and your trades',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'Twenty minutes after her stop is hit, Zoe opens a trade her plan never listed, at a bigger size, to get the money back. What is that habit called?',
      options: ['Loss aversion', 'Revenge trading', 'FOMO', 'Survivorship bias'],
      correct: 1,
      explain:
        'A trade placed to win a loss back, not because the plan says so, is revenge trading (Lesson 87): a habit that shows in your records, not a diagnosis. Loss aversion is a loss weighing more than an equal gain, FOMO is the rush to join a move under way, and survivorship bias is a list missing the ones that quit.',
      taughtIn: { kind: 'lesson', id: 'lesson-after-a-loss' },
    },
    {
      question:
        'Zoe’s account is 4,000 (made up). She risks 1%, which is 40, and doubles the risk after each loss. Every stop is hit. How much is gone after three losses?',
      options: ['160', '120', '320', '280'],
      correct: 3,
      explain:
        '40 + 80 + 160 = 280, which is 7% of 4,000. Three flat 1% losses cost 120 (3%). 160 is the third loss alone and 320 is the fourth bet, not yet lost. Doubling after losses lets the losses choose the size (Lessons 17 and 87). Fees left out. An example, not advice.',
      taughtIn: { kind: 'lesson', id: 'lesson-after-a-loss' },
    },
    {
      question:
        'A made-up bet: win 60 or lose 50, each half the time. In a round-number model where a loss weighs double, what is the net as felt?',
      options: ['−20', '+5', '+30', '−50'],
      correct: 0,
      explain:
        'Win, as felt: 60 × 0.5 = 30. Loss, as felt: 50 × 2 × 0.5 = 50. Net: 30 − 50 = −20, while the plain average is +5 (30 − 25). So a bet with a positive average can feel like a bad one. The “double” is a model, not a measure: studies disagree on the size (Lesson 87).',
      taughtIn: { kind: 'lesson', id: 'lesson-after-a-loss' },
    },
    {
      question:
        'Say each of Lena’s trades is a fair coin flip, a win half the time. For a set of four trades chosen in advance, how often are all four wins?',
      options: ['12.5%', '25%', '6.25%', '50%'],
      correct: 2,
      explain:
        '0.5 × 0.5 × 0.5 × 0.5 = 0.0625, which is 6.25%. 12.5% is three wins, 25% two, 50% one. Chance alone makes runs, so a short run proves little and the size still comes from the plan (Lessons 17 and 88). A model, not real traders.',
      taughtIn: { kind: 'lesson', id: 'lesson-too-sure-too-busy' },
    },
    {
      question:
        'SunCoin (made up) jumps 15% today. Lena’s plan has no entry at this price, yet she feels a rush to buy before it climbs more. What is that rush called?',
      options: ['FOMO', 'Sunk cost', 'House money', 'Overconfidence'],
      correct: 0,
      explain:
        'FOMO, fear of missing out, is the rush to join a move already under way (Lesson 88). Sunk cost counts what you already paid, house money is extra risk after a gain, and overconfidence is trusting yourself more than your record supports. A later rise would not make the rush right (hindsight, Lesson 15).',
      taughtIn: { kind: 'lesson', id: 'lesson-too-sure-too-busy' },
    },
    {
      question:
        'Zoe checks 20 days (made up): 6 agree with her theory, 11 go against it, 3 are neither. She copies out only the 6. What share of all 20 days went against it?',
      options: ['30%', '45%', '85%', '55%'],
      correct: 3,
      explain:
        '11 ÷ 20 = 0.55, which is 55%. The 6 she wrote are 30%; 45% is the days that do not go against her (9 of 20); 85% adds agree and disagree. She counted one group, which is confirmation bias (Lesson 89). Twenty days is still few (Lesson 82).',
      taughtIn: { kind: 'lesson', id: 'lesson-stories-we-tell' },
    },
    {
      question:
        'A page ranks trading groups by their ten-year record, but groups that closed are left off it. What is the risk in reading it?',
      options: [
        'Nothing, since closed groups do not matter',
        'The closed groups would have beaten them',
        'Survivors look better than the field',
        'Every group on it must be the most skilled',
      ],
      correct: 2,
      explain:
        'Leaving out the ones that quit makes the ones still here look better than the whole field: survivorship bias (Lesson 89, after a classic mutual-fund study). The missing groups matter because they are where the losers went, and a list of survivors cannot show who was skilled and who was lucky.',
      taughtIn: { kind: 'lesson', id: 'lesson-stories-we-tell' },
    },
    {
      question:
        'Lena paid 20.00 a coin for SunCoin (made up) and it is now 14.00. A friend says to wait until it is back at 20.00. Which question puts her plan in charge?',
      options: [
        'How far is it from my 20.00 price?',
        'Would I buy it now, by my plan?',
        'What price did my friend pay for it?',
        'How much have I already lost on it?',
      ],
      correct: 1,
      explain:
        'The 20.00 is spent either way. Asking “would I buy it now, by my plan?” lets the plan decide, not the price paid: that is the way out of sunk cost thinking (Lesson 89), a common fix, not a proven cure. The other three keep looking back at the price paid, the loss so far or someone else.',
      taughtIn: { kind: 'lesson', id: 'lesson-stories-we-tell' },
    },
    {
      question:
        'Lena’s account is 5,000 (made up). She risks 0.5% a trade and uses a day limit of 2% (Lesson 25’s example, not advice). How many stop-loss exits fit under the limit?',
      options: ['2', '8', '25', '4'],
      correct: 3,
      explain:
        'Risk per trade: 5,000 × 0.005 = 25. Day limit: 5,000 × 0.02 = 100. Stops that fit: 100 ÷ 25 = 4. Two would be a 1% risk, 8 a 4% line (the week of Lesson 25) and 25 is the risk itself. The app will not lock her out: the line is hers to keep (Lessons 25 and 90).',
      taughtIn: { kind: 'lesson', id: 'lesson-steady-hands' },
    },
    {
      question:
        'Lena stayed calm through a month of practice trades. Which statement fits what the course says about a real account?',
      options: [
        'Only the fees differ',
        'Nothing differs, so results carry over one to one',
        'Fills, fees, slippage and feelings can differ',
        'Only the price on the chart differs',
      ],
      correct: 2,
      explain:
        'Practice results do not carry over one to one (Lessons 81 and 90): fills, fees and slippage can differ, and so can your feelings when money is at stake, so the calm may not hold. The course never urges a real step.',
      taughtIn: { kind: 'lesson', id: 'lesson-steady-hands' },
    },
  ],
};

// Chapter 26's checkpoint (owner 2026-12-22, note 327 of the topic notes, reconciled in note 349 and fact checked against the
// built Lessons 91 to 94): ten multiple-choice questions; pass at eight, as the others. Every figure is made up (Zoe, Sam), so no live
// number and no date is asked and nothing goes stale. No question says the app has a backtest, an alert or a withdrawal, and none urges a
// real step: the micro-test question asks what one shows (note 349, C31).
const checkpointCh26: Checkpoint = {
  id: 'checkpoint-ch26',
  title: 'Checkpoint: before real money',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'In our practice market a limit buy for 10 coins waits at 100.00, and the last price reaches 100.00. What happens?',
      options: [
        '4 fill now and the other 6 keep waiting',
        'It keeps waiting behind other buyers’ orders',
        'All 10 fill at once, with no queue ahead',
        'It fills only if the price reaches 100.00 twice',
      ],
      correct: 2,
      explain:
        'Our practice market fills a waiting order all at once (Lesson 13) when the last price reaches it, with no line of orders ahead of yours (Lesson 91). A real exchange may fill in pieces or have orders ahead, so a paper fill can look kinder than a real one.',
      taughtIn: { kind: 'lesson', id: 'lesson-practice-vs-real' },
    },
    {
      question:
        'You hold 250.00 USDT of a coin that falls 20% in two days (made up). How much is lost, before fees?',
      options: ['50.00', '20.00', '200.00', '5.00'],
      correct: 0,
      explain:
        '250.00 × 0.20 = 50.00. 200.00 is what is left (250.00 × 0.80), 20.00 reads the percent as dollars, and 5.00 slips a decimal. The sum is the same on paper and for real (Lesson 91), though the weight may not be.',
      taughtIn: { kind: 'lesson', id: 'lesson-practice-vs-real' },
    },
    {
      question:
        'Zoe’s paper log is full of plan-kept lines. Which of these does it still not show?',
      options: [
        'Whether her size matched her written loss rule',
        'Whether she followed her own plan each week',
        'Whether our order forms held any surprises',
        'How it feels to watch real money fall',
      ],
      correct: 3,
      explain:
        'A paper month can show plan, size and forms, because those are things you do. It cannot show how a real fall feels, how a deep order book fills you or which fee tier you would pay (Lesson 91). Paper results do not carry over one to one (Lesson 81).',
      taughtIn: { kind: 'lesson', id: 'lesson-practice-vs-real' },
    },
    {
      question:
        'Two practice logs each cover twelve weeks (made up). In one, every week was quiet and every trade paid. The other includes a fast fall. Which log says more about how a plan holds in a fast market?',
      options: [
        'Both logs, since both lasted twelve weeks',
        'The one whose weeks held a fast fall',
        'The quiet one, since every trade paid',
        'Neither, since a log cannot show a market',
      ],
      correct: 1,
      explain:
        'Time is not the test: what the weeks held is (Lesson 92). A log from a quiet stretch never met a fast one, so it says nothing yet about it. A log with a fast fall shows whether the plan was kept when it hurt.',
      taughtIn: { kind: 'lesson', id: 'lesson-ready-check' },
    },
    {
      question:
        'In 10 closed trades (made up), 4 won 30.00 each and 6 lost 10.00 each. What is one trade worth on average?',
      options: ['60.00', '12.00', '6.00', '−6.00'],
      correct: 2,
      explain:
        '4 × 30.00 = 120.00 and 6 × 10.00 = 60.00, so 120.00 − 60.00 = 60.00, and 60.00 ÷ 10 = 6.00 (Lesson 81’s sum, as in Lesson 92). 60.00 is the total, not one trade; 12.00 forgets the losses; −6.00 swaps wins and losses. Ten trades are a small lean, not a promise.',
      taughtIn: { kind: 'lesson', id: 'lesson-ready-check' },
    },
    {
      question: 'A made-up account falls from 5,000.00 to 4,000.00. What is the drawdown?',
      options: ['20%', '25%', '10%', '80%'],
      correct: 0,
      explain:
        'A drawdown is the fall from the highest value so far to the next low (Lesson 82), taken over that high: 1,000.00 ÷ 5,000.00 = 0.20. 25% is the climb back (1,000.00 ÷ 4,000.00), 10% halves the fall and 80% is what is left.',
      taughtIn: { kind: 'lesson', id: 'lesson-ready-check' },
    },
    {
      question:
        'Sam has 2,000 on hand (made up): 1,200 is for rent and bills, 500 is a loan he took hoping to double it, and 300 he could lose without missing a bill or sleep. What could be his risk capital?',
      options: [
        'All 2,000, because it is all he has',
        'The 1,200, because it is the biggest part',
        'The 500 loan, because he hopes to double it',
        'The 300 that touches no bill or sleep',
      ],
      correct: 3,
      explain:
        'Risk capital is money whose loss would not touch your rent, food, bills or debts, or keep you awake (Lesson 93). Rent money and a loan have a job to do, and size or hope does not make money spare. No amount is right for everyone: the test is what a loss would touch.',
      taughtIn: { kind: 'lesson', id: 'lesson-money-rules' },
    },
    {
      question:
        'Account 800.00, a 1% risk rule, a stop 5% below the entry (made up). How big is the position?',
      options: ['8.00', '160.00', '40.00', '800.00'],
      correct: 1,
      explain:
        'The loss you accept is 800.00 × 0.01 = 8.00. Size is the loss you accept divided by the stop distance: 8.00 ÷ 0.05 = 160.00 (Lessons 17 and 93). 8.00 is the loss itself, 40.00 is 800.00 × 0.05 and 800.00 is the whole account. An example, not advice.',
      taughtIn: { kind: 'lesson', id: 'lesson-money-rules' },
    },
    {
      question: 'What does a micro-test show?',
      options: [
        'The fee, the fill and a stop on a tiny order',
        'That a tiny order earns a first small profit',
        'That a strategy works in every kind of market',
        'Which coin to buy before other people do',
      ],
      correct: 0,
      explain:
        'A micro-test is a very small order made only to watch a place: its fee line, the fill and a stop that waits and can be cancelled (Lesson 94). This course does not ask you to place one. It proves no strategy and earns nothing worth counting.',
      taughtIn: { kind: 'lesson', id: 'lesson-platform-check' },
    },
    {
      question:
        'A text says a withdrawal of 900.00 was made from your account and asks you to confirm through its link (made up). What do you do?',
      options: [
        'Click the link, to cancel the withdrawal fast',
        'Reply with your login code, so support can check',
        'Open the place yourself and look there',
        'Forward it to a friend and ask them to click',
      ],
      correct: 2,
      explain:
        'A link in a message can lead to a copied page, and hurry stops you from checking (Lesson 94, Lesson 10). Open the place yourself, from a bookmark, and look there. A login code is the second proof of two-step login, so it is not for sharing.',
      taughtIn: { kind: 'lesson', id: 'lesson-platform-check' },
    },
  ],
};

// Chapter 27's checkpoint, the path's last (owner 2026-12-23, note 328 of the topic notes, reconciled in note 349 and fact checked against the
// built Lessons 95 to 97): ten multiple-choice questions; pass at eight, as the others. Every figure is made up (Zoe, SunCoin), so no live
// number and no date is asked and nothing goes stale. No question says the app has a backtest, an alert, a follow score or a page checker, and none
// urges a real step. The body says "batch" for 25 trades, as Lessons 86 and 97 do (note 349, C20).
const checkpointCh27: Checkpoint = {
  id: 'checkpoint-ch27',
  title: 'Final challenge: your plan',
  pass: 8,
  version: 1,
  access: FREE,
  questions: [
    {
      question:
        'Zoe wants one note she reads before every trade she takes, not only the next one. What is it?',
      options: [
        'A trade plan: entry, stop and target of one trade',
        'A journal line written after a close',
        'A plan page: her rules for all her trades',
        'A weekly read of her last few trades',
      ],
      correct: 2,
      explain:
        'A trade plan (Lesson 28) is for one trade. A plan page is for all of them: your Lesson 83 rule sheet plus your clock, coins, limits and record, written once and read before each trade (Lesson 95). A journal line is written after a close, and a weekly read looks back.',
      taughtIn: { kind: 'lesson', id: 'lesson-plan-page' },
    },
    {
      question:
        'Which of these lines on a page can Zoe check afterwards without asking how she felt?',
      options: [
        'Stop for the day at a 2% loss',
        'Stay calm when the price drops',
        'Be patient with every entry',
        'Avoid coins that feel risky',
      ],
      correct: 0,
      explain:
        'A page holds what you do, written as prices, counts and candles, never feelings or guesses. A loss figure is something two people read the same way, and the line has one action. “Calm”, “patient” and “feel risky” cannot be checked. The 2% is an example, yours to choose.',
      taughtIn: { kind: 'lesson', id: 'lesson-plan-page' },
    },
    {
      question:
        'SunCoin is made up. Zoe’s page risks 1% of a 5,000.00 account. She buys at 40.00 with a stop at 38.00. Before fees, how many coins does the page give?',
      options: ['50 coins', '125 coins', '1.25 coins', '25 coins'],
      correct: 3,
      explain:
        'Risk in money: 5,000.00 × 0.01 = 50.00. Stop distance: 40.00 − 38.00 = 2.00. Size: 50.00 ÷ 2.00 = 25 coins (Lesson 17). 50 is the money at risk, 125 is the account over the price, and 1.25 is the risk over the price, each skipping the stop distance.',
      taughtIn: { kind: 'lesson', id: 'lesson-plan-page' },
    },
    {
      question:
        'Zoe wrote her page as one note in the Journal tab. Why does she also copy it into a notebook?',
      options: [
        'A saved note can never be edited again',
        'Only the newest 200 journal lines are kept',
        'The journal deletes every note after a week',
        'A note holds no more than about ten words',
      ],
      correct: 1,
      explain:
        'The journal keeps the newest 200 lines (Lesson 79), so an old note can scroll away, and a notebook copy keeps the page. A note you wrote can be edited, nothing deletes it after a week, and a note holds up to 500 characters (Lesson 83), enough for eight short lines.',
      taughtIn: { kind: 'lesson', id: 'lesson-plan-page' },
    },
    {
      question:
        'Zoe’s stop fires on a hard day, and she loses about the 1% her page accepted. What does that say about her page?',
      options: [
        'The page failed, because the trade ended in a loss',
        'The stop was a mistake and the page should drop it',
        'The page worked: a loss near the one accepted',
        'Her entry rule must be rewritten before tomorrow',
      ],
      correct: 2,
      explain:
        'A stop that fires is the plan doing what it says. Her size came from the stop (Lesson 17), so the loss lands near the one accepted, a worse fill aside (Lesson 96). Nobody could know the day in advance: hindsight (Lesson 15). A page changes at a review, not the evening after a loss.',
      taughtIn: { kind: 'lesson', id: 'lesson-bad-day' },
    },
    {
      question: 'What is a pressure test of a page?',
      options: [
        'Walking it through hard days and filling silent lines',
        'Forecasting which days will be hard, then trading them',
        'Adding a rule for every day that could ever come',
        'Taking a bigger trade than usual to test her nerves',
      ],
      correct: 0,
      explain:
        'You walk the page through hard days on a calm evening, ask what it says, and write a short line where it says nothing: something you can see and one action (Lesson 90). It forecasts nothing, cannot cover every day, and takes no larger trade.',
      taughtIn: { kind: 'lesson', id: 'lesson-bad-day' },
    },
    {
      question: 'When does Zoe add a line to her page, and how?',
      options: [
        'Midway through a hard day, as soon as the gap shows',
        'At a calm review, one dated line at a time',
        'Midway through a run, to fix the page quickly',
        'Rewriting all eight lines together after each loss',
      ],
      correct: 1,
      explain:
        'A line written mid-day is written under pressure, and a page changed mid-batch means the trades did not test one page (Lesson 86). One line at a time, with the date, shows what changed (Lesson 82: change one thing, then count again). Rewriting all eight throws away what the page already answers.',
      taughtIn: { kind: 'lesson', id: 'lesson-bad-day' },
    },
    {
      question:
        'One of Zoe’s closes won. Her entry, stop, target and exit were as written, but she doubled the written size. Out of the five boxes, what does she tick?',
      options: ['5 of 5, because it won', '1 of 5, because only size broke', '3 of 5', '4 of 5'],
      correct: 3,
      explain:
        'The plan check has five yes-or-no boxes: entry, stop, size, target, exit, each as written (Lesson 80). Only the size broke, so four are ticked. A profit ticks nothing, and one break unticks one box, not four.',
      taughtIn: { kind: 'lesson', id: 'lesson-first-run' },
    },
    {
      question:
        'Assume independent trades and a 50% win rate. How often does a stretch of five or more stops in a row turn up somewhere in a batch of 25 trades?',
      options: [
        'In about 31 of 100 such batches',
        'In fewer than 1 of 100 such batches',
        'Only in batches of a broken page',
        'In nearly every such batch',
      ],
      correct: 0,
      explain:
        'Exact sums give 31.2% at 50% (12.8% at 60%, 56.9% at 40%). So five stops do not say a page is broken, and a good batch does not say it works: both need more trades (Lesson 82). It is a model with independent trades, a first look and not proof.',
      taughtIn: { kind: 'lesson', id: 'lesson-first-run' },
    },
    {
      question:
        'A batch on a paper account ends with a 90% follow score and a profit. Which statement is fair?',
      options: [
        'The page has proven an edge, so she can raise her size',
        'Real fills and fees will match her paper ones exactly',
        'She followed it; a first look, and real fills differ',
        'The profit is what made the follow score so high',
      ],
      correct: 2,
      explain:
        'The score counts following, not profit, so it says she kept to the page. 25 trades are a first look (Lessons 82 and 86). Paper results do not carry over one to one (Lesson 81): fills, fees, slippage and nerves differ (Lesson 91). A size change waits for a review (Lesson 93).',
      taughtIn: { kind: 'lesson', id: 'lesson-first-run' },
    },
  ],
};

export const CHECKPOINTS: readonly Checkpoint[] = [
  checkpointCh1,
  checkpointCh2,
  checkpointCh3,
  checkpointCh4,
  checkpointCh5,
  checkpointCh6,
  checkpointCh7,
  checkpointCh8,
  checkpointCh9,
  checkpointCh10,
  checkpointCh11,
  checkpointCh12,
  checkpointCh13,
  checkpointCh14,
  checkpointCh15,
  checkpointCh16,
  checkpointCh17,
  checkpointCh18,
  checkpointCh19,
  checkpointCh20,
  checkpointCh21,
  checkpointCh22,
  checkpointCh23,
  checkpointCh24,
  checkpointCh25,
  checkpointCh26,
  checkpointCh27,
];

export function getCheckpoint(id: CheckpointId): Checkpoint {
  const checkpoint = CHECKPOINTS.find((c) => c.id === id);
  if (!checkpoint) throw new Error(`Unknown checkpoint ${id}`);
  return checkpoint;
}

/** Right answers in `answers` (indexed like the questions; a gap is an unanswered question) */
export function checkpointScore(checkpoint: Checkpoint, answers: readonly number[]): number {
  return checkpoint.questions.filter((q, i) => answers[i] === q.correct).length;
}
