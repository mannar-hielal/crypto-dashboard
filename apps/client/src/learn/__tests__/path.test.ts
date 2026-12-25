import { describe, expect, it } from 'vitest';
import { getLesson, lessonScreens } from '@/guide/lessons';
import { FREE } from '@/learn/access';
import { CHECKPOINTS } from '@/learn/checkpoints';
import {
  CHAPTERS,
  lessonFraction,
  NEEDS_DONE,
  onChart,
  nodeOffset,
  openKeys,
  pathState,
  type Chapter,
  type PathProgress,
} from '@/learn/path';

const empty = (): PathProgress => ({ lessons: {}, tours: {}, skippedTours: {}, checkpoints: {} });

/** The states of chapter 1's stops, in order */
const states = (p: PathProgress, chapters?: readonly Chapter[]) =>
  pathState(p, [], chapters).chapters[0].nodes.map((n) => `${n.key}=${n.state}`);

describe('pathState', () => {
  it('should open only the first lesson and the checkpoint for a new learner', () => {
    expect(states(empty())).toEqual([
      'lesson:lesson-01=current',
      'lesson:lesson-ownership=locked',
      'lesson:lesson-02=locked',
      'tour:buy-first-coin=locked',
      'tour:sell-and-review=locked',
      'lesson:lesson-04=locked',
      'checkpoint:checkpoint-ch1=open',
    ]);
    const view = pathState(empty());
    expect(view.current).toBe('lesson:lesson-01');
    expect(view.percent).toBe(0);
  });

  it('should move the next step on once a lesson is done, and count it', () => {
    const view = pathState({ ...empty(), lessons: { 'lesson-01': true } });
    expect(view.chapters[0].nodes.map((n) => n.state)).toEqual([
      'done',
      'current',
      'locked',
      'locked',
      'locked',
      'locked',
      'open',
    ]);
    expect(view.chapters[0].done).toBe(1);
    expect(view.percent).toBe(1); // 1 of the built stops (Lesson 51 added one, 2026-12-22)
  });

  it('should let a tour skipped on a phone stop blocking the path, without counting it as done', () => {
    const view = pathState({
      ...empty(),
      lessons: { 'lesson-01': true, 'lesson-ownership': true, 'lesson-02': true },
      skippedTours: { 'buy-first-coin': true },
    });
    // Sell needs Buy done (owner 2026-11-17): it stays locked, and Lesson 4 is next (owner 2026-11-18)
    expect(view.chapters[0].nodes.map((n) => n.state)).toEqual([
      'done',
      'done',
      'done',
      'skipped',
      'locked',
      'current',
      'open',
    ]);
    expect(view.percent).toBe(2); // 3 finished of the built stops (Lesson 94 added one, 2026-12-22)
  });

  it('should keep Sell locked until Buy is done, then make it the next step (owner 2026-11-17)', () => {
    expect(NEEDS_DONE).toEqual({ 'sell-and-review': 'buy-first-coin' });
    const lessons = { 'lesson-01': true, 'lesson-ownership': true, 'lesson-02': true } as const;
    const sell = (p: PathProgress) =>
      pathState(p).chapters[0].nodes.find((n) => n.key === 'tour:sell-and-review')!.state;
    // Not reached, reached with Buy still to do, tested out, skipped itself: locked every time
    expect(sell({ ...empty(), lessons })).toBe('locked');
    expect(sell({ ...empty(), checkpoints: { 'checkpoint-ch1': true } })).toBe('locked');
    expect(sell({ ...empty(), lessons, skippedTours: { 'sell-and-review': true } })).toBe('locked');
    // Buy done: open, and the next step
    const view = pathState({ ...empty(), lessons, tours: { 'buy-first-coin': true } });
    expect(view.current).toBe('tour:sell-and-review');
    // Buy done before the lessons around it (Lesson 1's Try): Sell still waits its turn on the path
    expect(sell({ ...empty(), tours: { 'buy-first-coin': true } })).toBe('locked');
  });

  it('should keep a finished tour done even if it was skipped earlier', () => {
    const view = pathState({
      ...empty(),
      tours: { 'buy-first-coin': true },
      skippedTours: { 'buy-first-coin': true },
    });
    expect(view.chapters[0].nodes[3].state).toBe('done');
  });

  it('should make the checkpoint the next step once everything before it is done', () => {
    const view = pathState({
      ...empty(),
      lessons: {
        'lesson-01': true,
        'lesson-ownership': true,
        'lesson-02': true,
        'lesson-04': true,
      },
      tours: { 'buy-first-coin': true, 'sell-and-review': true },
    });
    expect(view.current).toBe('checkpoint:checkpoint-ch1');
  });

  it('should open the rest of the chapter when tested out, never ticking what was skipped', () => {
    const view = pathState({ ...empty(), checkpoints: { 'checkpoint-ch1': true } });
    // But for Sell, which needs Buy done first (owner 2026-11-17)
    expect(view.chapters[0].nodes.map((n) => n.state)).toEqual([
      'open',
      'open',
      'open',
      'open',
      'locked',
      'open',
      'done',
    ]);
    expect(view.chapters[0].done).toBe(1);
    // Passing the checkpoint opens chapter 2: its first lesson is the next step (owner 2026-11-19)
    expect(view.current).toBe('lesson:lesson-coins');
    expect(view.percent).toBe(1);
  });

  it('should keep a chapter that is coming soon inert', () => {
    const later: Chapter = {
      id: 'ch3',
      number: 3,
      title: 'Later',
      tone: 'green',
      access: FREE,
      status: 'soon',
      preview: [{ kind: 'lesson', title: 'Someday' }],
    };
    const soon = pathState(empty(), [], [CHAPTERS[0], later]).chapters[1];
    expect(soon.chapter.status).toBe('soon');
    expect(soon.locked).toBe(true);
    expect(soon.nodes).toEqual([]);
    expect(soon.firstIndex).toBe(7);
  });

  it('should show chapter 2 complete, with its checkpoint, locked until chapter 1 is passed (owner 2026-11-28)', () => {
    const view = pathState(empty());
    const two = view.chapters[1];
    expect(two.chapter.status).toBe('open');
    expect(two.locked).toBe(true);
    expect(two.nodes.map((n) => `${n.key}=${n.state}`)).toEqual([
      'lesson:lesson-coins=locked',
      'lesson:lesson-stablecoins=locked',
      'lesson:lesson-wallets=locked',
      'lesson:lesson-hot-cold=locked',
      'lesson:lesson-fees=locked',
      'tour:find-the-fee=locked',
      'lesson:lesson-dapps=locked',
      'lesson:lesson-dapp-safety=locked',
      'tour:try-a-swap=locked',
      'checkpoint:checkpoint-ch2=locked',
    ]);
    expect(two.firstIndex).toBe(7);
    // Nothing in it is still to write
    expect((two.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    // Passing chapter 1 opens it, and its checkpoint with it, to test out
    const opened = pathState({ ...empty(), checkpoints: { 'checkpoint-ch1': true } }).chapters[1];
    expect(opened.nodes.at(-1)).toMatchObject({ key: 'checkpoint:checkpoint-ch2', state: 'open' });
  });

  it('should open chapter 3 on chapter 2’s checkpoint, with “Name your price” after Lesson 15 (2026-12-19)', () => {
    const locked = pathState({ ...empty(), checkpoints: { 'checkpoint-ch1': true } }).chapters[2];
    expect(locked.locked).toBe(true);
    const view = pathState({
      ...empty(),
      checkpoints: { 'checkpoint-ch1': true, 'checkpoint-ch2': true },
    });
    const three = view.chapters[2];
    expect(three.chapter).toMatchObject({
      title: 'From your money to your order',
      tone: 'amber',
    });
    expect(three.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-first-buy',
      'lesson:lesson-pairs',
      'lesson:lesson-order-book',
      'lesson:lesson-orders',
      'tour:name-your-price',
      'lesson:lesson-slippage',
      'checkpoint:checkpoint-ch3',
    ]);
    expect(three.locked).toBe(false);
    // Nothing in it is still to write
    expect((three.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
  });

  it('should open chapter 4 on chapter 3’s checkpoint, with Lessons 17 to 20 and its checkpoint built (2026-12-19)', () => {
    const locked = pathState({
      ...empty(),
      checkpoints: { 'checkpoint-ch1': true, 'checkpoint-ch2': true },
    }).chapters[3];
    expect(locked.locked).toBe(true);
    const view = pathState({
      ...empty(),
      checkpoints: { 'checkpoint-ch1': true, 'checkpoint-ch2': true, 'checkpoint-ch3': true },
    });
    const four = view.chapters[3];
    expect(four.chapter).toMatchObject({ title: 'Avoiding beginner traps', tone: 'purple' });
    expect(four.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-hype-trap',
      'lesson:lesson-too-many-coins',
      'lesson:lesson-position-size',
      'lesson:lesson-bigger-picture',
      'checkpoint:checkpoint-ch4',
    ]);
    expect(four.locked).toBe(false);
    expect((four.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
  });

  it('should open chapter 5 on chapter 4’s checkpoint, with Lessons 21 and 22 and its checkpoint built (2026-12-19)', () => {
    const locked = pathState({
      ...empty(),
      checkpoints: { 'checkpoint-ch1': true, 'checkpoint-ch2': true, 'checkpoint-ch3': true },
    }).chapters[4];
    expect(locked.locked).toBe(true);
    const view = pathState({
      ...empty(),
      checkpoints: {
        'checkpoint-ch1': true,
        'checkpoint-ch2': true,
        'checkpoint-ch3': true,
        'checkpoint-ch4': true,
      },
    });
    const five = view.chapters[4];
    expect(five.chapter).toMatchObject({ title: 'Market mechanics', tone: 'green' });
    expect(five.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-quiet-hours',
      'lesson:lesson-chain-reaction',
      'checkpoint:checkpoint-ch5',
    ]);
    expect(five.locked).toBe(false);
    expect((five.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
  });

  it('should open chapter 6 on chapter 5’s checkpoint, with its two lessons and the checkpoint closing it (2026-12-19)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(4) }).chapters[5].locked).toBe(true);
    const six = pathState({ ...empty(), checkpoints: upTo(5) }).chapters[5];
    expect(six.chapter).toMatchObject({ title: 'Order types', tone: 'amber' });
    expect(six.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-stop-orders',
      'lesson:lesson-order-plan',
      'checkpoint:checkpoint-ch6',
    ]);
    expect(six.locked).toBe(false);
    expect((six.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
  });

  it('should open chapter 7 on chapter 6’s checkpoint, with Lessons 25 to 27 and the checkpoint closing it (2026-12-19)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(5) }).chapters[6].locked).toBe(true);
    const seven = pathState({ ...empty(), checkpoints: upTo(6) }).chapters[6];
    expect(seven.chapter).toMatchObject({ title: 'Risk and your account', tone: 'purple' });
    expect(seven.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-total-exposure',
      'lesson:lesson-volatility-sizing',
      'lesson:lesson-spread-risk',
      'checkpoint:checkpoint-ch7',
    ]);
    expect(seven.locked).toBe(false);
    expect((seven.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
  });

  it('should open chapter 8 on chapter 7’s checkpoint, with Lessons 28 to 30 and the checkpoint closing it (2026-12-19)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(6) }).chapters[7].locked).toBe(true);
    const eight = pathState({ ...empty(), checkpoints: upTo(7) }).chapters[7];
    expect(eight.chapter).toMatchObject({ title: 'Trading styles and planning', tone: 'green' });
    expect(eight.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-trading-speeds',
      'lesson:lesson-style-fit',
      'lesson:lesson-trade-plan',
      'checkpoint:checkpoint-ch8',
    ]);
    expect((eight.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(eight.locked).toBe(false);
  });

  it('should open chapter 9 on chapter 8’s checkpoint, with Lessons 31 to 34 and the checkpoint closing it (2026-12-21)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(7) }).chapters[8].locked).toBe(true);
    const nine = pathState({ ...empty(), checkpoints: upTo(8) }).chapters[8];
    expect(nine.chapter).toMatchObject({ title: 'Reading the chart', tone: 'amber' });
    expect(nine.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-chart-ideas',
      'lesson:lesson-read-candle',
      'lesson:lesson-swings-trends',
      'lesson:lesson-read-chart',
      'checkpoint:checkpoint-ch9',
    ]);
    expect((nine.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(nine.locked).toBe(false);
  });

  it('should open chapter 10 on chapter 9’s checkpoint, with Lessons 35 to 38 and the checkpoint closing it (2026-12-21)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(8) }).chapters[9].locked).toBe(true);
    const ten = pathState({ ...empty(), checkpoints: upTo(9) }).chapters[9];
    expect(ten.chapter).toMatchObject({ title: 'Candle patterns', tone: 'purple' });
    expect(ten.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-doji-pause',
      'lesson:lesson-hammer-star',
      'lesson:lesson-engulfing',
      'lesson:lesson-volume-check',
      'checkpoint:checkpoint-ch10',
    ]);
    expect((ten.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(ten.locked).toBe(false);
  });

  it('should open chapter 11 on chapter 10’s checkpoint, with Lessons 39 to 42 and the checkpoint closing it (2026-12-21)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(9) }).chapters[10].locked).toBe(true);
    const eleven = pathState({ ...empty(), checkpoints: upTo(10) }).chapters[10];
    expect(eleven.chapter).toMatchObject({ title: 'Floors and ceilings', tone: 'green' });
    expect(eleven.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-floors-ceilings',
      'lesson:lesson-level-bands',
      'lesson:lesson-breakouts',
      'lesson:lesson-level-plan',
      'checkpoint:checkpoint-ch11',
    ]);
    expect((eleven.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(eleven.locked).toBe(false);
  });

  it('should open chapter 12 on chapter 11’s checkpoint, with Lessons 43 to 46 and the checkpoint closing it (2026-12-21)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(10) }).chapters[11].locked).toBe(true);
    const twelve = pathState({ ...empty(), checkpoints: upTo(11) }).chapters[11];
    expect(twelve.chapter).toMatchObject({ title: 'Dips, bounces and cycles', tone: 'amber' });
    expect(twelve.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-dip-bounce',
      'lesson:lesson-market-cycle',
      'lesson:lesson-lean',
      'lesson:lesson-three-charts',
      'checkpoint:checkpoint-ch12',
    ]);
    expect((twelve.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(twelve.locked).toBe(false);
  });

  it('should open chapter 13 on chapter 12’s checkpoint, with Lessons 47 to 50 and the checkpoint closing it (2026-12-21)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(11) }).chapters[12].locked).toBe(true);
    const thirteen = pathState({ ...empty(), checkpoints: upTo(12) }).chapters[12];
    expect(thirteen.chapter).toMatchObject({ title: 'Chart patterns', tone: 'purple' });
    expect(thirteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-turn-shapes',
      'lesson:lesson-pause-shapes',
      'lesson:lesson-triangles',
      'lesson:lesson-pattern-fails',
      'checkpoint:checkpoint-ch13',
    ]);
    expect((thirteen.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(thirteen.locked).toBe(false);
  });

  it('should open chapter 14 on chapter 13’s checkpoint, with Lessons 51 to 53 and the checkpoint closing it (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(12) }).chapters[13].locked).toBe(true);
    const fourteen = pathState({ ...empty(), checkpoints: upTo(13) }).chapters[13];
    expect(fourteen.chapter).toMatchObject({
      id: 'ch14',
      number: 14,
      title: 'Indicators in plain words',
      tone: 'green',
    });
    expect(fourteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-indicators',
      'lesson:lesson-early-late',
      'lesson:lesson-price-volume',
      'checkpoint:checkpoint-ch14',
    ]);
    expect((fourteen.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(fourteen.locked).toBe(false);
  });

  it('should open chapter 15 on chapter 14’s checkpoint, with Lessons 54 to 56 and the checkpoint closing it (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(13) }).chapters[14].locked).toBe(true);
    const fifteen = pathState({ ...empty(), checkpoints: upTo(14) }).chapters[14];
    expect(fifteen.chapter).toMatchObject({
      id: 'ch15',
      number: 15,
      title: 'Fibonacci levels',
      tone: 'amber',
    });
    expect(fifteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-fib-retracement',
      'lesson:lesson-fib-lineup',
      'lesson:lesson-fib-targets',
      'checkpoint:checkpoint-ch15',
    ]);
    expect((fifteen.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(fifteen.locked).toBe(false);
  });

  it('should open chapter 16 on chapter 15’s checkpoint, with Lessons 57 to 59 and the checkpoint closing it (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(14) }).chapters[15].locked).toBe(true);
    const sixteen = pathState({ ...empty(), checkpoints: upTo(15) }).chapters[15];
    expect(sixteen.chapter).toMatchObject({
      id: 'ch16',
      number: 16,
      title: 'How fast is price moving?',
      tone: 'purple',
    });
    expect(sixteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-momentum-rsi',
      'lesson:lesson-macd',
      'lesson:lesson-speed-together',
      'checkpoint:checkpoint-ch16',
    ]);
    expect((sixteen.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(sixteen.locked).toBe(false);
  });

  it('should open chapter 17 on chapter 16’s checkpoint, with Lessons 60 to 62 and the checkpoint closing it (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(15) }).chapters[16].locked).toBe(true);
    const seventeen = pathState({ ...empty(), checkpoints: upTo(16) }).chapters[16];
    expect(seventeen.chapter).toMatchObject({
      id: 'ch17',
      number: 17,
      title: 'How wide are the swings?',
      tone: 'green',
    });
    expect(seventeen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-bollinger-bands',
      'lesson:lesson-squeeze',
      'lesson:lesson-atr',
      'checkpoint:checkpoint-ch17',
    ]);
    expect((seventeen.chapter as Chapter & { status: 'open' }).soon).toBeUndefined();
    expect(seventeen.locked).toBe(false);
  });

  it('should open chapter 18 on chapter 17’s checkpoint, with Lessons 63 to 66 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(16) }).chapters[17].locked).toBe(true);
    const eighteen = pathState({ ...empty(), checkpoints: upTo(17) }).chapters[17];
    expect(eighteen.chapter).toMatchObject({
      id: 'ch18',
      number: 18,
      title: 'Choosing your entry',
      tone: 'amber',
    });
    expect(eighteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-entry-styles',
      'lesson:lesson-early-or-proof',
      'lesson:lesson-style-to-order',
      'lesson:lesson-entry-traps',
      'checkpoint:checkpoint-ch18',
    ]);
    expect((eighteen.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(eighteen.locked).toBe(false);
  });

  it('should open chapter 19 on chapter 18’s checkpoint, with Lessons 67 to 69 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(17) }).chapters[18].locked).toBe(true);
    const nineteen = pathState({ ...empty(), checkpoints: upTo(18) }).chapters[18];
    expect(nineteen.chapter).toMatchObject({
      id: 'ch19',
      number: 19,
      title: 'Choosing your exit',
      tone: 'purple',
    });
    expect(nineteen.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-stop-room',
      'lesson:lesson-exit-plan',
      'lesson:lesson-trailing-stop',
      'checkpoint:checkpoint-ch19',
    ]);
    expect((nineteen.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(nineteen.locked).toBe(false);
  });

  it('should open chapter 20 on chapter 19’s checkpoint, with Lessons 70 to 73 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(18) }).chapters[19].locked).toBe(true);
    const twenty = pathState({ ...empty(), checkpoints: upTo(19) }).chapters[19];
    expect(twenty.chapter).toMatchObject({
      id: 'ch20',
      number: 20,
      title: 'When clues agree',
      tone: 'green',
    });
    expect(twenty.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-divergence',
      'lesson:lesson-divergence-places',
      'lesson:lesson-confluence',
      'lesson:lesson-read-setup',
      'checkpoint:checkpoint-ch20',
    ]);
    expect((twenty.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twenty.locked).toBe(false);
  });

  it('should open chapter 21 on chapter 20’s checkpoint, with Lessons 74 to 77 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(19) }).chapters[20].locked).toBe(true);
    const twentyOne = pathState({ ...empty(), checkpoints: upTo(20) }).chapters[20];
    expect(twentyOne.chapter).toMatchObject({
      id: 'ch21',
      number: 21,
      title: 'What sits behind the price',
      tone: 'amber',
    });
    expect(twentyOne.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-behind-the-price',
      'lesson:lesson-supply-rules',
      'lesson:lesson-token-unlocks',
      'lesson:lesson-real-use',
      'checkpoint:checkpoint-ch21',
    ]);
    expect((twentyOne.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentyOne.locked).toBe(false);
  });

  it('should open chapter 22 on chapter 21’s checkpoint, with Lessons 78 to 80 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(20) }).chapters[21].locked).toBe(true);
    const twentyTwo = pathState({ ...empty(), checkpoints: upTo(21) }).chapters[21];
    expect(twentyTwo.chapter).toMatchObject({
      id: 'ch22',
      number: 22,
      title: 'What the chain shows',
      tone: 'purple',
    });
    expect(twentyTwo.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-public-ledger',
      'lesson:lesson-holder-costs',
      'lesson:lesson-coin-profit',
      'checkpoint:checkpoint-ch22',
    ]);
    expect((twentyTwo.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentyTwo.locked).toBe(false);
  });

  it('should open chapter 23 on chapter 22’s checkpoint, with Lessons 81 to 85 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(21) }).chapters[22].locked).toBe(true);
    const twentyThree = pathState({ ...empty(), checkpoints: upTo(22) }).chapters[22];
    expect(twentyThree.chapter).toMatchObject({
      id: 'ch23',
      number: 23,
      title: 'Learn from your own trades',
      tone: 'green',
    });
    expect(twentyThree.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-why-journal',
      'lesson:lesson-what-to-write',
      'lesson:lesson-your-numbers',
      'lesson:lesson-break-even',
      'lesson:lesson-pattern-or-luck',
      'checkpoint:checkpoint-ch23',
    ]);
    expect((twentyThree.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentyThree.locked).toBe(false);
  });

  it('should open chapter 24 on chapter 23’s checkpoint, with Lessons 86 to 89 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(22) }).chapters[23].locked).toBe(true);
    const twentyFour = pathState({ ...empty(), checkpoints: upTo(23) }).chapters[23];
    expect(twentyFour.chapter).toMatchObject({
      id: 'ch24',
      number: 24,
      title: 'Your rules, tested',
      tone: 'amber',
    });
    expect(twentyFour.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-rule-sheet',
      'lesson:lesson-backtest',
      'lesson:lesson-hold-up',
      'lesson:lesson-forward-test',
      'checkpoint:checkpoint-ch24',
    ]);
    expect((twentyFour.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentyFour.locked).toBe(false);
  });

  it('should open chapter 25 on chapter 24’s checkpoint, with Lessons 90 to 93 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(23) }).chapters[24].locked).toBe(true);
    const twentyFive = pathState({ ...empty(), checkpoints: upTo(24) }).chapters[24];
    expect(twentyFive.chapter).toMatchObject({
      id: 'ch25',
      number: 25,
      title: 'Your feelings and your trades',
      tone: 'purple',
    });
    expect(twentyFive.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-after-a-loss',
      'lesson:lesson-too-sure-too-busy',
      'lesson:lesson-stories-we-tell',
      'lesson:lesson-steady-hands',
      'checkpoint:checkpoint-ch25',
    ]);
    expect((twentyFive.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentyFive.locked).toBe(false);
  });

  it('should open chapter 26 on chapter 25’s checkpoint, with Lessons 94 to 97 and its checkpoint (2026-12-22)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(24) }).chapters[25].locked).toBe(true);
    const twentySix = pathState({ ...empty(), checkpoints: upTo(25) }).chapters[25];
    expect(twentySix.chapter).toMatchObject({
      id: 'ch26',
      number: 26,
      title: 'Before real money',
      tone: 'green',
    });
    expect(twentySix.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-practice-vs-real',
      'lesson:lesson-ready-check',
      'lesson:lesson-money-rules',
      'lesson:lesson-platform-check',
      'checkpoint:checkpoint-ch26',
    ]);
    expect((twentySix.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentySix.locked).toBe(false);
  });

  it('should open chapter 27 on chapter 26’s checkpoint, with Lessons 98 to 100 and the final challenge, nothing still to write (2026-12-23)', () => {
    const upTo = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`checkpoint-ch${i + 1}`, true]));
    expect(pathState({ ...empty(), checkpoints: upTo(25) }).chapters[26].locked).toBe(true);
    const twentySeven = pathState({ ...empty(), checkpoints: upTo(26) }).chapters[26];
    expect(twentySeven.chapter).toMatchObject({
      id: 'ch27',
      number: 27,
      title: 'Your plan, start to finish',
      tone: 'amber',
    });
    expect(twentySeven.nodes.map((n) => n.key)).toEqual([
      'lesson:lesson-plan-page',
      'lesson:lesson-bad-day',
      'lesson:lesson-first-run',
      'checkpoint:checkpoint-ch27',
    ]);
    expect((twentySeven.chapter as Chapter & { status: 'open' }).soon).toEqual([]);
    expect(twentySeven.locked).toBe(false);
  });

  it('should count a chapter’s unwritten stops after its built ones, for the zig-zag', () => {
    const open = CHAPTERS[0] as Chapter & { status: 'open' };
    const partly: Chapter = { ...open, id: 'p', soon: [{ kind: 'lesson', title: 'Later' }] };
    const view = pathState(empty(), [], [partly, open]);
    expect(view.chapters[1].firstIndex).toBe(open.nodes.length + 1);
  });

  it('should tick chapter 2’s checkpoint once passed', () => {
    const view = pathState({
      ...empty(),
      checkpoints: { 'checkpoint-ch1': true, 'checkpoint-ch2': true },
    });
    expect(view.chapters[1].nodes.at(-1)!.state).toBe('done');
  });

  it('should lock a later chapter until the one before it has its checkpoint passed', () => {
    const open = CHAPTERS[0] as Chapter & { status: 'open' };
    const two: Chapter = { ...open, id: 'two', number: 2 };
    const before = pathState(empty(), [], [open, two]).chapters[1];
    expect(before.locked).toBe(true);
    expect(before.nodes.every((n) => n.state === 'locked')).toBe(true);

    const after = pathState(
      { ...empty(), lessons: { 'lesson-01': true }, checkpoints: { 'checkpoint-ch1': true } },
      [],
      [open, { ...open, id: 'two', number: 2, nodes: open.nodes.slice(2, 4) }]
    );
    expect(after.chapters[1].locked).toBe(false);
    expect(after.chapters[1].firstIndex).toBe(7);
    expect(after.current).toBe('lesson:lesson-02');
  });

  it('should show a stop that is not on the plan as Pro, not locked, and not block the path', () => {
    const open = CHAPTERS[0] as Chapter & { status: 'open' };
    const withPro: Chapter = {
      ...open,
      nodes: [{ ...open.nodes[0], access: 'learn.deep-dives' }, ...open.nodes.slice(1)],
    };
    expect(states(empty(), [withPro]).slice(0, 2)).toEqual([
      'lesson:lesson-01=pro',
      'lesson:lesson-ownership=current',
    ]);
    // Granted, it's an ordinary stop again
    expect(pathState(empty(), ['learn.deep-dives'], [withPro]).current).toBe('lesson:lesson-01');
  });

  it('should list what may be started now', () => {
    expect(openKeys(pathState(empty()))).toEqual(['lesson:lesson-01', 'checkpoint:checkpoint-ch1']);
  });
});

describe('the map', () => {
  it('should not call the practice swap a stop on the real chart: it is simulated (2026-11-28)', () => {
    expect(onChart({ kind: 'tour', id: 'try-a-swap', access: FREE })).toBe(false);
    expect(onChart({ kind: 'tour', id: 'find-the-fee', access: FREE })).toBe(true);
  });

  it('should keep every chapter and checkpoint free today', () => {
    for (const c of CHAPTERS) {
      expect(c.access).toBe(FREE);
      if (c.status === 'open') for (const n of c.nodes) expect(n.access).toBe(FREE);
    }
    for (const c of CHECKPOINTS) expect(c.access).toBe(FREE);
  });

  it('should end every open chapter with its checkpoint', () => {
    for (const c of CHAPTERS) {
      if (c.status !== 'open') continue;
      // A chapter built lesson by lesson ends on its checkpoint among the titles still to write
      // (chapter 3 has its checkpoint built while its practice stop is still a title to write)
      const stops: { kind: string }[] = [...c.nodes, ...(c.soon ?? [])];
      // Built last, so it closes `nodes`; still to write, so it closes `soon`
      expect((c.soon ?? []).length > 0 ? c.soon!.at(-1)?.kind : c.nodes.at(-1)?.kind).toBe(
        'checkpoint'
      );
      expect(stops.filter((n) => n.kind === 'checkpoint')).toHaveLength(1);
    }
  });

  it('should zig-zag within 40 px either side (back by the owner, 2026-11-12)', () => {
    const offsets = Array.from({ length: 12 }, (_, i) => nodeOffset(i));
    expect(offsets[0]).toBe(0);
    expect(Math.max(...offsets.map(Math.abs))).toBeLessThanOrEqual(40);
    expect(new Set(offsets).size).toBeGreaterThan(3);
  });

  it('should ring a begun lesson with its share done, and nothing else', () => {
    const screens = lessonScreens(getLesson('lesson-02')).length;
    expect(lessonFraction('lesson-02', 6, false)).toBeCloseTo(7 / screens);
    expect(lessonFraction('lesson-02', undefined, false)).toBeNull(); // not begun
    expect(lessonFraction('lesson-02', 6, true)).toBeNull(); // done: the tick instead
    // The last screen without a Finish: a full ring, still not done
    expect(lessonFraction('lesson-02', screens - 1, false)).toBe(1);
    const view = pathState({ ...empty(), reached: { 'lesson-01': 2 } });
    const [l1, , , tour] = view.chapters[0].nodes;
    expect(l1.fraction).toBeCloseTo(3 / lessonScreens(getLesson('lesson-01')).length);
    expect(tour.fraction).toBeNull();
  });

  it('should mark what is done on the real chart: the practice, and Lesson 3', () => {
    // Owner 2026-11-12: the dumbbell icon
    // Lesson 1's Try is a paper trade on the real chart since the rewrite (owner 2026-11-16)
    expect(onChart({ kind: 'lesson', id: 'lesson-01', access: FREE })).toBe(true);
    expect(onChart({ kind: 'lesson', id: 'lesson-ownership', access: FREE })).toBe(false);
    expect(onChart({ kind: 'lesson', id: 'lesson-02', access: FREE })).toBe(true);
    expect(onChart({ kind: 'tour', id: 'buy-first-coin', access: FREE })).toBe(true);
    expect(onChart({ kind: 'checkpoint', id: 'checkpoint-ch1', access: FREE })).toBe(false);
  });
});
