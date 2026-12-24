import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

let wide = true;
vi.mock('@/hooks/useMediaQuery', () => ({ useMediaQuery: () => wide }));

const navigate = vi.fn();
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

import { useLessonStore } from '@/guide/lessonStore';
import { useTourStore } from '@/guide/tourStore';
import { guideSelector } from '@/lib/guideAnchors';
import { CheckpointSheet } from '@/learn/CheckpointSheet';
import { getCheckpoint } from '@/learn/checkpoints';
import { ART_LABELS, LESSONS } from '@/guide/lessons';
import { usePathStore } from '@/learn/pathStore';
import { useRewardStore } from '@/learn/rewardStore';

const checkpoint = getCheckpoint('checkpoint-ch1');

const renderSheet = () =>
  render(
    <MemoryRouter>
      <CheckpointSheet />
    </MemoryRouter>
  );

/** Answer each question through the screen: `pick(i)` is the option chosen for question i */
function answerAll(pick: (i: number) => number) {
  checkpoint.questions.forEach((_, i) => {
    fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick(i))))!);
    fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
  });
}

const wrongFor = (i: number) => (checkpoint.questions[i].correct === 0 ? 1 : 0);

describe('CheckpointSheet', () => {
  beforeEach(() => {
    wide = true;
    navigate.mockReset();
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  it('should show the new badge and the XP paid on a first pass only', () => {
    useRewardStore.getState().reset();
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => checkpoint.questions[i].correct);
    expect(screen.getByText('New badge')).toBeTruthy();
    expect(screen.getByRole('img', { name: /^Chapter 1 badge/ })).toBeTruthy();
    act(() => useRewardStore.getState().paid('checkpoint-ch1', 30));
    expect(screen.getByText('+30 XP')).toBeTruthy();
    act(() => usePathStore.getState().startCheckpoint('checkpoint-ch1'));
    answerAll((i) => checkpoint.questions[i].correct);
    expect(screen.queryByText('New badge')).toBeNull();
  });

  it('should render nothing when no checkpoint is being taken', () => {
    renderSheet();
    expect(document.querySelector(guideSelector('checkpoint.sheet'))).toBeNull();
  });

  it('should explain each answer and wait for one before moving on', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    const next = document.querySelector<HTMLButtonElement>(guideSelector('checkpoint.next'))!;
    expect(next.disabled).toBe(true);
    expect(screen.getByText('1 / 10')).toBeTruthy();

    fireEvent.click(
      document.querySelector(
        guideSelector('lesson.option', String(checkpoint.questions[0].correct))
      )!
    );
    expect(screen.getByText(/Right\./)).toBeTruthy();
    // The shared question view doesn't repeat the choice here either (owner 2026-11-13)
    expect(document.body.textContent).not.toContain('You picked');
    expect(next.disabled).toBe(false);
  });

  it('should pass at eight right, record it, and go back to the path', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => (i < 2 ? wrongFor(i) : checkpoint.questions[i].correct));

    expect(screen.getByText('Checkpoint passed')).toBeTruthy();
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    // Chapter 2 is written: the pass says it is open (review 2026-11-28)
    expect(screen.getByText(/and the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch1': true });
    expect(document.querySelector(guideSelector('checkpoint.retry'))).toBeNull();

    fireEvent.click(document.querySelector(guideSelector('checkpoint.done'))!);
    expect(usePathStore.getState().checkpointId).toBeNull();
    expect(useTourStore.getState().panelOpen).toBe(true);
  });

  it('should not pass at seven, point back to the lessons, and allow another try', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => (i < 3 ? wrongFor(i) : checkpoint.questions[i].correct));

    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
    // The three missed questions: the record's copies (Lesson 2), the plan's rule (Lesson 1) and
    // the price (Lesson 3)
    expect(
      document.querySelectorAll(guideSelector('checkpoint.review', 'lesson-ownership'))
    ).toHaveLength(1);
    expect(document.querySelectorAll(guideSelector('checkpoint.review', 'lesson-01'))).toHaveLength(
      1
    );

    fireEvent.click(document.querySelector(guideSelector('checkpoint.retry'))!);
    expect(screen.getByText('1 / 10')).toBeTruthy();
  });

  it('should open the lesson a missed question came from', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    fireEvent.click(document.querySelector(guideSelector('checkpoint.review', 'lesson-02'))!);
    expect(usePathStore.getState().checkpointId).toBeNull();
    expect(useLessonStore.getState().activeId).toBe('lesson-02');
  });

  it('should start the Buy lesson first when a missed question points at Sell before Buy is done', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    // The anchor names where it goes: the Buy lesson, while Sell is locked behind it
    fireEvent.click(document.querySelector(guideSelector('checkpoint.review', 'buy-first-coin'))!);
    // Sell sells what Buy bought: locked until Buy is done (NEEDS_DONE), here as on the map
    expect(useTourStore.getState().activeId).toBe('buy-first-coin');
  });

  it('should name the Buy lesson on the Review button while Sell is locked behind it', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    const review = document.querySelector(guideSelector('checkpoint.review', 'buy-first-coin'))!;
    expect(review.textContent).toContain('Buy your first coin');
    expect(review.textContent).not.toContain('Sell it');
  });

  it('should move the Review to Sell once Buy is done, while the result is open', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    const review = (id: string) => document.querySelector(guideSelector('checkpoint.review', id));
    expect(review('buy-first-coin')!.textContent).toContain('Buy your first coin');
    act(() => useTourStore.setState({ completed: { 'buy-first-coin': true } }));
    expect(review('sell-and-review')!.textContent).toContain('Sell it and read the result');
  });

  it('should show one Review per place to go, never twin links', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    // Buy not done: every missed tour question leads to Buy, and only one button says so
    expect(
      document.querySelectorAll(guideSelector('checkpoint.review', 'buy-first-coin')).length
    ).toBe(1);
  });

  it('should send a missed tour question to the tour, on a phone too when the tour is phone-ready', () => {
    useTourStore.setState({ completed: { 'buy-first-coin': true } });
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    fireEvent.click(document.querySelector(guideSelector('checkpoint.review', 'sell-and-review'))!);
    expect(navigate).toHaveBeenCalledWith('/dashboard/spot/BTC/USDT');
    expect(useTourStore.getState().activeId).toBe('sell-and-review');

    cleanup();
    wide = false;
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    answerAll((i) => wrongFor(i));
    // sell-and-review is phone-ready (2026-11-16): the phone gets the button as well
    expect(
      document.querySelector(guideSelector('checkpoint.review', 'sell-and-review'))
    ).not.toBeNull();
  });

  it('should close from ✕ or Esc back to the path', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    fireEvent.click(screen.getByLabelText('Close the checkpoint'));
    expect(usePathStore.getState().checkpointId).toBeNull();
    expect(useTourStore.getState().panelOpen).toBe(true);

    cleanup();
    useTourStore.getState().closePanel();
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    renderSheet();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(usePathStore.getState().checkpointId).toBeNull();
    expect(useTourStore.getState().panelOpen).toBe(true);
  });
});

describe('chapter 2’s checkpoint (owner 2026-11-28)', () => {
  const two = getCheckpoint('checkpoint-ch2');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerTwo = (wrong: number) => {
    two.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, from the chapter’s seven lessons, in version 1', () => {
    expect(two.title).toBe('Checkpoint: wallets, fees and the networks');
    expect([two.questions.length, two.pass, two.version]).toEqual([10, 8, 1]);
    const taught = two.questions.map((q) => q.taughtIn.id);
    const count = (id: string) => taught.filter((t) => t === id).length;
    expect([
      count('lesson-coins'),
      count('lesson-stablecoins'),
      count('lesson-wallets'),
      count('lesson-hot-cold'),
      count('lesson-fees'),
      count('lesson-dapp-safety'),
    ]).toEqual([3, 2, 1, 1, 1, 2]);
  });

  it('should give each question three different options, a why, and no one position for the answer', () => {
    for (const q of two.questions) {
      expect(new Set(q.options).size, q.question).toBe(3);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.correct, q.question).toBeLessThan(3);
    }
    for (const at of [0, 1, 2])
      expect(two.questions.filter((q) => q.correct === at).length).toBeGreaterThanOrEqual(3);
    // A missed question is listed on the result without its context, so none needs one
    for (const q of two.questions) expect(q.context, q.question).toBeUndefined();
    // New situations: no question repeats one a lesson of the chapter asks
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of two.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right and record it', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch2');
    renderSheet();
    answerTwo(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    // Chapter 3 opens (2026-11-30)
    expect(screen.getByText(/to revisit, and the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch2': true });
  });

  it('should not pass at seven, and point back to the lessons', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch2');
    renderSheet();
    answerTwo(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
    // The three missed: Lesson 5 (coins), Lesson 8 (who holds the key) and Lesson 6 (stablecoins)
    for (const id of ['lesson-coins', 'lesson-hot-cold', 'lesson-stablecoins'])
      expect(document.querySelector(guideSelector('checkpoint.review', id)), id).not.toBeNull();
  });
});

describe('chapter 3’s checkpoint (owner 2026-12-19)', () => {
  const three = getCheckpoint('checkpoint-ch3');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerThree = (wrong: number) => {
    three.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, two from each of Lessons 12 to 16, in version 1', () => {
    expect(three.title).toBe('Checkpoint: pairs, orders and prices');
    expect([three.questions.length, three.pass, three.version]).toEqual([10, 8, 1]);
    const taught = three.questions.map((q) => q.taughtIn.id);
    for (const id of [
      'lesson-first-buy',
      'lesson-pairs',
      'lesson-order-book',
      'lesson-orders',
      'lesson-slippage',
    ])
      expect(
        taught.filter((t) => t === id),
        id
      ).toHaveLength(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of three.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(three.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of three.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 4 (2026-12-19)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch3');
    renderSheet();
    answerThree(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch3': true });
  });

  it('should not pass at seven', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch3');
    renderSheet();
    answerThree(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 4’s checkpoint (owner 2026-12-19)', () => {
  const four = getCheckpoint('checkpoint-ch4');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerFour = (wrong: number) => {
    four.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 17 to 20', () => {
    expect(four.title).toBe('Checkpoint: beginner traps');
    expect([four.questions.length, four.pass, four.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => four.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-hype-trap')).toBe(3);
    expect(taught('lesson-too-many-coins')).toBe(2);
    expect(taught('lesson-position-size')).toBe(3);
    expect(taught('lesson-bigger-picture')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of four.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(four.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of four.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 5 (2026-12-19)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch4');
    renderSheet();
    answerFour(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch4': true });
  });

  it('should not pass at seven', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch4');
    renderSheet();
    answerFour(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 5’s checkpoint (owner 2026-12-19)', () => {
  const five = getCheckpoint('checkpoint-ch5');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerFive = (wrong: number) => {
    five.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 21 and 22', () => {
    expect(five.title).toBe('Checkpoint: quiet hours and chain reactions');
    expect([five.questions.length, five.pass, five.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => five.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-quiet-hours')).toBe(5);
    expect(taught('lesson-chain-reaction')).toBe(5);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of five.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(five.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of five.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 6 (2026-12-19)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch5');
    renderSheet();
    answerFive(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch5': true });
  });

  it('should not pass at seven', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch5');
    renderSheet();
    answerFive(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 6’s checkpoint (owner 2026-12-19)', () => {
  const six = getCheckpoint('checkpoint-ch6');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerSix = (wrong: number) => {
    six.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 23 and 24', () => {
    expect(six.title).toBe('Checkpoint: orders and plans');
    expect([six.questions.length, six.pass, six.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => six.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-stop-orders')).toBe(5);
    expect(taught('lesson-order-plan')).toBe(5);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of six.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(six.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of six.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 7 (2026-12-19)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch6');
    renderSheet();
    answerSix(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch6': true });
  });

  it('should not pass at seven', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch6');
    renderSheet();
    answerSix(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 7’s checkpoint (owner 2026-12-19)', () => {
  const seven = getCheckpoint('checkpoint-ch7');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerSeven = (wrong: number) => {
    seven.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 25 to 27', () => {
    expect(seven.title).toBe('Checkpoint: risk and your account');
    expect([seven.questions.length, seven.pass, seven.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => seven.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-total-exposure')).toBe(4);
    expect(taught('lesson-volatility-sizing')).toBe(3);
    expect(taught('lesson-spread-risk')).toBe(3);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of seven.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(seven.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of seven.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 8 (2026-12-19)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch7');
    renderSheet();
    answerSeven(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch7': true });
  });

  it('should not pass at seven', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch7');
    renderSheet();
    answerSeven(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 8’s checkpoint (owner 2026-12-19)', () => {
  const eight = getCheckpoint('checkpoint-ch8');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerEight = (wrong: number) => {
    eight.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 28 to 30', () => {
    expect(eight.title).toBe('Checkpoint: trading styles and planning');
    expect([eight.questions.length, eight.pass, eight.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => eight.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-trading-speeds')).toBe(4);
    expect(taught('lesson-style-fit')).toBe(3);
    expect(taught('lesson-trade-plan')).toBe(3);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of eight.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(eight.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of eight.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 9 (2026-12-21)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch8');
    renderSheet();
    answerEight(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch8': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch8');
    renderSheet();
    answerEight(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 9’s checkpoint (owner 2026-12-21)', () => {
  const nine = getCheckpoint('checkpoint-ch9');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerNine = (wrong: number) => {
    nine.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 31 to 34', () => {
    expect(nine.title).toBe('Checkpoint: reading the chart');
    expect([nine.questions.length, nine.pass, nine.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => nine.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-chart-ideas')).toBe(2);
    expect(taught('lesson-read-candle')).toBe(3);
    expect(taught('lesson-swings-trends')).toBe(3);
    expect(taught('lesson-read-chart')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of nine.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(nine.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of nine.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 10 (2026-12-21)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch9');
    renderSheet();
    answerNine(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/to revisit, and the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch9': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch9');
    renderSheet();
    answerNine(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 10’s checkpoint (owner 2026-12-21)', () => {
  const ten = getCheckpoint('checkpoint-ch10');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerTen = (wrong: number) => {
    ten.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 35 to 38', () => {
    expect(ten.title).toBe('Checkpoint: candle patterns');
    expect([ten.questions.length, ten.pass, ten.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => ten.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-doji-pause')).toBe(3);
    expect(taught('lesson-hammer-star')).toBe(3);
    expect(taught('lesson-engulfing')).toBe(2);
    expect(taught('lesson-volume-check')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of ten.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(ten.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of ten.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 11 (2026-12-21)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch10');
    renderSheet();
    answerTen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch10': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch10');
    renderSheet();
    answerTen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 11’s checkpoint (owner 2026-12-21)', () => {
  const eleven = getCheckpoint('checkpoint-ch11');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerEleven = (wrong: number) => {
    eleven.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 39 to 42', () => {
    expect(eleven.title).toBe('Checkpoint: floors and ceilings');
    expect([eleven.questions.length, eleven.pass, eleven.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => eleven.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-floors-ceilings')).toBe(2);
    expect(taught('lesson-level-bands')).toBe(3);
    expect(taught('lesson-breakouts')).toBe(3);
    expect(taught('lesson-level-plan')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of eleven.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(eleven.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(eleven.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 3, 0, 1, 2, 3, 1]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of eleven.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 12 (2026-12-21)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch11');
    renderSheet();
    answerEleven(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/to revisit, and the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch11': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch11');
    renderSheet();
    answerEleven(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 12’s checkpoint (owner 2026-12-21)', () => {
  const twelve = getCheckpoint('checkpoint-ch12');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerTwelve = (wrong: number) => {
    twelve.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 43 to 46', () => {
    expect(twelve.title).toBe('Checkpoint: dips, bounces and cycles');
    expect([twelve.questions.length, twelve.pass, twelve.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twelve.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-dip-bounce')).toBe(3);
    expect(taught('lesson-market-cycle')).toBe(2);
    expect(taught('lesson-lean')).toBe(3);
    expect(taught('lesson-three-charts')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of twelve.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(twelve.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twelve.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 3, 0, 2, 1, 3, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twelve.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 13 (2026-12-21)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch12');
    renderSheet();
    answerTwelve(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/to revisit, and the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch12': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch12');
    renderSheet();
    answerTwelve(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 13’s checkpoint (owner 2026-12-21)', () => {
  const thirteen = getCheckpoint('checkpoint-ch13');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerThirteen = (wrong: number) => {
    thirteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 47 to 50', () => {
    expect(thirteen.title).toBe('Checkpoint: chart patterns');
    expect([thirteen.questions.length, thirteen.pass, thirteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => thirteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-turn-shapes')).toBe(3);
    expect(taught('lesson-pause-shapes')).toBe(2);
    expect(taught('lesson-triangles')).toBe(3);
    expect(taught('lesson-pattern-fails')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of thirteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(thirteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(thirteen.questions.map((q) => q.correct)).toEqual([3, 1, 0, 2, 3, 0, 1, 3, 2, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of thirteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 14 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch13');
    renderSheet();
    answerThirteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch13': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch13');
    renderSheet();
    answerThirteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 14’s checkpoint (owner 2026-12-22)', () => {
  const fourteen = getCheckpoint('checkpoint-ch14');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerFourteen = (wrong: number) => {
    fourteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 51 to 53', () => {
    expect(fourteen.title).toBe('Checkpoint: indicators in plain words');
    expect([fourteen.questions.length, fourteen.pass, fourteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => fourteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-indicators')).toBe(3);
    expect(taught('lesson-early-late')).toBe(4);
    expect(taught('lesson-price-volume')).toBe(3);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of fourteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(fourteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(fourteen.questions.map((q) => q.correct)).toEqual([1, 3, 0, 2, 3, 1, 0, 2, 3, 1]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of fourteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 15 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch14');
    renderSheet();
    answerFourteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch14': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch14');
    renderSheet();
    answerFourteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 15’s checkpoint (owner 2026-12-22)', () => {
  const fifteen = getCheckpoint('checkpoint-ch15');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerFifteen = (wrong: number) => {
    fifteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 54 to 56', () => {
    expect(fifteen.title).toBe('Checkpoint: Fibonacci levels');
    expect([fifteen.questions.length, fifteen.pass, fifteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => fifteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-fib-retracement')).toBe(4);
    expect(taught('lesson-fib-lineup')).toBe(3);
    expect(taught('lesson-fib-targets')).toBe(3);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of fifteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(fifteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(fifteen.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 0, 2, 3, 1, 2, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of fifteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should pass at eight right, and open chapter 16 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch15');
    renderSheet();
    answerFifteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch15': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch15');
    renderSheet();
    answerFifteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 16’s checkpoint (owner 2026-12-22)', () => {
  const sixteen = getCheckpoint('checkpoint-ch16');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerSixteen = (wrong: number) => {
    sixteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 57 to 59', () => {
    expect(sixteen.title).toBe('Checkpoint: how fast is price moving?');
    expect([sixteen.questions.length, sixteen.pass, sixteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => sixteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-momentum-rsi')).toBe(5);
    expect(taught('lesson-macd')).toBe(3);
    expect(taught('lesson-speed-together')).toBe(2);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of sixteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(sixteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(sixteen.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 3, 0, 2, 1, 3, 1]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of sixteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and counts true to the data and to the built lessons (2026-12-22)', () => {
    const q = sixteen.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([54 - 46, (30 / (30 + 10)) * 100, 30 / (50 - 45)]).toEqual([8, 75, 6]);
    expect([right(0), right(2), right(9)]).toEqual(['8', '75', '6']);
    expect(q[3].explain).toMatch(/110 of 162 \(68%\).*51%.*Solana 58%.*LINK 57%/);
    expect([(110 / 162) * 100, (36 / 69) * 100, (38 / 69) * 100].map((n) => Math.round(n))).toEqual(
      [68, 52, 55]
    );
    expect(q[7].explain).toMatch(/36 of 69 crosses up \(52%\).*38 of 69 crosses down \(55%\).*51%/);
    // The lessons say the same counts, and name the lesson ids the questions point to
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-momentum-rsi')).toMatch(
      /162 Bitcoin days with RSI over 70\. Ten days later, the close was higher about 7 in 10 times/
    );
    expect(Math.round((110 / 162) * 10)).toBe(7);
    expect(text('lesson-momentum-rsi')).toMatch(/27 days in a row/);
    expect(text('lesson-macd')).toMatch(
      /close was higher 52% of the time\. After a cross down: 55%/
    );
    expect(text('lesson-speed-together')).toMatch(/RSI 45, MACD over its signal/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 17 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch16');
    renderSheet();
    answerSixteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch16': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch16');
    renderSheet();
    answerSixteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 17’s checkpoint (owner 2026-12-22)', () => {
  const seventeen = getCheckpoint('checkpoint-ch17');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerSeventeen = (wrong: number) => {
    seventeen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 60 to 62', () => {
    expect(seventeen.title).toBe('Checkpoint: how wide are the swings?');
    expect([seventeen.questions.length, seventeen.pass, seventeen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => seventeen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-bollinger-bands')).toBe(4);
    expect(taught('lesson-squeeze')).toBe(3);
    expect(taught('lesson-atr')).toBe(3);
  });

  it('should give each question four different options, a why, and no position over three', () => {
    for (const q of seventeen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().length, q.question).toBeGreaterThan(0);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(seventeen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(seventeen.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 3, 0, 2, 1, 3, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of seventeen.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and counts true to the data and to the built lessons (2026-12-22)', () => {
    const q = seventeen.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    const gaps = [47, 53, 47, 53].map((c) => (c - 50) ** 2);
    expect(Math.sqrt(gaps.reduce((a, b) => a + b, 0) / 4)).toBe(3);
    expect([36 - 33, 36 - 30, 30 - 33, 30 / (2 * 2.5)]).toEqual([3, 6, -3, 6]);
    expect([right(1), right(7), right(8)]).toEqual(['3', '6.00', '6']);
    expect([Math.round((35 / 47) * 1000) / 10, Math.round((341 / 424) * 1000) / 10]).toEqual([
      74.5, 80.4,
    ]);
    expect(q[2].explain).toMatch(/44\.7%.*five closes in August 2026/);
    expect(q[5].explain).toMatch(
      /35 of 47 squeezes \(74\.5%\).*48\.5%.*341 of 424, 80\.4%.*26 above first, 19 below/
    );
    // The lessons say the same counts
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-bollinger-bands')).toMatch(/\(44\.7%\)/);
    expect(text('lesson-bollinger-bands')).toMatch(/SMA at Length 20 draws the middle line/);
    expect(text('lesson-squeeze')).toMatch(
      /47 band squeezes on three coins\. In 35,.*very calm stretch, the quietest 8% of days, did even better: about 8 in 10/
    );
    expect(Math.round((341 / 424) * 10)).toBe(8);
    expect(text('lesson-squeeze')).toMatch(/26 went above first and 19 below/);
    expect(text('lesson-squeeze')).toMatch(/125 days/);
    expect(text('lesson-atr')).toMatch(/biggest of three distances/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 18 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch17');
    renderSheet();
    answerSeventeen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch17': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch17');
    renderSheet();
    answerSeventeen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 18’s checkpoint (owner 2026-12-22)', () => {
  const eighteen = getCheckpoint('checkpoint-ch18');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerEighteen = (wrong: number) => {
    eighteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 63 to 66', () => {
    expect(eighteen.title).toBe('Checkpoint: choosing your entry');
    expect([eighteen.questions.length, eighteen.pass, eighteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => eighteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-entry-styles')).toBe(3);
    expect(taught('lesson-early-or-proof')).toBe(3);
    expect(taught('lesson-style-to-order')).toBe(2);
    expect(taught('lesson-entry-traps')).toBe(2);
  });

  it('should give each question four different options, a why of at most 80 words, and no position over three', () => {
    for (const q of eighteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(eighteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(eighteen.questions.map((q) => q.correct)).toEqual([1, 3, 0, 2, 0, 2, 3, 1, 3, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of eighteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and counts true to the built lessons (2026-12-22)', () => {
    const q = eighteen.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([78 - 70, 16 / (78 - 70), 16 / (74 - 70), 8 / 16]).toEqual([8, 2, 4, 0.5]);
    expect(right(3)).toBe('2');
    expect((5 * 40 + 15 * 44) / 20).toBe(43);
    expect(right(5)).toBe('43.00');
    expect(Math.round((81 / 184) * 1000) / 10).toBe(44);
    expect(Math.round((2706 / 5588) * 1000) / 10).toBe(48.4);
    // The lessons say the same counts
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-early-or-proof')).toMatch(
      /167 pushes.*\+1\.5%.*\+1\.4%.*43 of 167.*50 of the 124/
    );
    expect(text('lesson-entry-traps')).toMatch(
      /184 days that jumped 8%.*about 44 times in 100\. After any day, about 48\. Jumps of 5% or 10% did no better/
    );
    expect(text('lesson-style-to-order')).toMatch(
      /Spot has a Market tab and a Limit tab, and no Stop tab/
    );
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 19 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch18');
    renderSheet();
    answerEighteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch18': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch18');
    renderSheet();
    answerEighteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 19’s checkpoint (owner 2026-12-22)', () => {
  const nineteen = getCheckpoint('checkpoint-ch19');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerNineteen = (wrong: number) => {
    nineteen.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 67 to 69', () => {
    expect(nineteen.title).toBe('Checkpoint: choosing your exit');
    expect([nineteen.questions.length, nineteen.pass, nineteen.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => nineteen.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-stop-room')).toBe(3);
    expect(taught('lesson-exit-plan')).toBe(3);
    expect(taught('lesson-trailing-stop')).toBe(4);
  });

  it('should give each question four different options, a why of at most 80 words, and no position over three', () => {
    for (const q of nineteen.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
    }
    for (const at of [0, 1, 2, 3])
      expect(nineteen.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(nineteen.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 2, 0, 3, 1, 2, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of nineteen.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and counts true to the built lessons (2026-12-22)', () => {
    const q = nineteen.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect(60 - 4).toBe(56);
    expect(right(1)).toBe('56.00');
    expect([45 - 39, 30 / (45 - 39), 30 / 3, 6 / 30]).toEqual([6, 5, 10, 0.2]);
    expect(right(2)).toBe('5');
    // The lessons say the same counts
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-stop-room')).toMatch(/74%, 61%, 44%, 26%|two ranges under 26 times in 100/);
    expect(text('lesson-exit-plan')).toMatch(/\+1\.7%.*33\.5%/);
    expect(text('lesson-trailing-stop')).toMatch(/54% to 97%.*\+0\.4% and \+1\.1%/);
    expect(text('lesson-trailing-stop')).toMatch(/the fees are still lost \(Lesson 28\)/);
    expect(text('lesson-trailing-stop')).toMatch(
      /place new exits with TP\/SL \(take profit and stop loss\) in your Assets list/
    );
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 20 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch19');
    renderSheet();
    answerNineteen(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch19': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch19');
    renderSheet();
    answerNineteen(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 20’s checkpoint (owner 2026-12-22)', () => {
  const twenty = getCheckpoint('checkpoint-ch20');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerTwenty = (wrong: number) => {
    twenty.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 70 to 73', () => {
    expect(twenty.title).toBe('Checkpoint: when clues agree');
    expect([twenty.questions.length, twenty.pass, twenty.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twenty.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-divergence')).toBe(3);
    expect(taught('lesson-divergence-places')).toBe(2);
    expect(taught('lesson-confluence')).toBe(3);
    expect(taught('lesson-read-setup')).toBe(2);
  });

  it('should give each question four different options, a why of at most 80 words, and no position over three', () => {
    for (const q of twenty.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twenty.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twenty.questions.map((q) => q.correct)).toEqual([3, 1, 0, 3, 1, 2, 0, 2, 1, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twenty.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and counts true to the built lessons (2026-12-22)', () => {
    const q = twenty.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([20 - 16, 26 - 20, (26 - 20) / (20 - 16), (20 - 16) / (26 - 20)]).toEqual([
      4, 6, 1.5, 0.6666666666666666,
    ]);
    expect(right(9)).toBe('1.5');
    expect([12 / 28 < 0.5, Math.round((12 / 28) * 100)]).toEqual([true, 43]);
    expect(right(5)).toBe('3 kinds');
    // The lessons say the same counts
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-divergence-places')).toMatch(/12 of 28 closed lower.*17 of 24.*12 of 20/);
    expect(text('lesson-confluence')).toMatch(
      /With three or more, slightly fewer did\. Such days were rare: 3\.4%/
    );
    // The exact counts the why quotes are on the card's picture
    expect(ART_LABELS.countBarsStack).toMatch(/83 of 184.*any day, 48\.5%/);
    expect(text('lesson-read-setup')).toMatch(/the bigger clock, the place, a shape/);
    expect(text('lesson-read-setup')).toMatch(/under 1\.00/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 21 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch20');
    renderSheet();
    answerTwenty(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch20': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch20');
    renderSheet();
    answerTwenty(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 21’s checkpoint (owner 2026-12-22)', () => {
  const twentyOne = getCheckpoint('checkpoint-ch21');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentyOne.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 74 to 77', () => {
    expect(twentyOne.title).toBe('Checkpoint: what sits behind the price');
    expect([twentyOne.questions.length, twentyOne.pass, twentyOne.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twentyOne.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-behind-the-price')).toBe(3);
    expect(taught('lesson-supply-rules')).toBe(3);
    expect(taught('lesson-token-unlocks')).toBe(2);
    expect(taught('lesson-real-use')).toBe(2);
  });

  it('should give each question four different options, a why of at most 80 words, and no position over three', () => {
    for (const q of twentyOne.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentyOne.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentyOne.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 0, 2, 3, 1, 2, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentyOne.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and dated facts true to the built lessons (2026-12-22)', () => {
    const q = twentyOne.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([4.0 * 250, 4.0 * 1000, 90 / 18, 30 / 150, 30 / 120]).toEqual([
      1000, 4000, 5, 0.2, 0.25,
    ]);
    expect(right(4)).toBe('1,000 million USDT');
    expect(right(3)).toBe('900 million');
    expect(right(6)).toBe('5 million');
    expect(right(7)).toBe('20%');
    expect(Math.round((1 - 18965 / 64894) * 100)).toBe(71);
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-behind-the-price')).toMatch(/63,775.*58,299.*71,437/);
    expect(text('lesson-behind-the-price')).toMatch(/6\.25 coins, not 3\.125/);
    expect(text('lesson-supply-rules')).toMatch(/64,894.*18,965.*about 71%/);
    expect(text('lesson-token-unlocks')).toMatch(/equal monthly pieces/);
    expect(text('lesson-real-use')).toMatch(/reason to look closer/);
    expect(text('lesson-real-use')).toMatch(/never says buy/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 22 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch21');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch21': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch21');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 22’s checkpoint (owner 2026-12-22)', () => {
  const twentyTwo = getCheckpoint('checkpoint-ch22');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentyTwo.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 78 to 80', () => {
    expect(twentyTwo.title).toBe('Checkpoint: what the chain shows');
    expect([twentyTwo.questions.length, twentyTwo.pass, twentyTwo.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twentyTwo.questions.filter((q) => q.taughtIn.id === id).length;
    expect(taught('lesson-public-ledger')).toBe(3);
    expect(taught('lesson-holder-costs')).toBe(4);
    expect(taught('lesson-coin-profit')).toBe(3);
  });

  it('should give each question four different options, a why of at most 80 words, and no position over three', () => {
    for (const q of twentyTwo.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentyTwo.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentyTwo.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 0, 2, 3, 1, 2, 0]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentyTwo.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-22)', () => {
    const q = twentyTwo.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([Math.round((350 / 5000) * 100), 600 / 500, 500 / 600, 100 / 600]).toEqual([
      7,
      1.2,
      500 / 600,
      100 / 600,
    ]);
    expect((800 - 1000) / 800).toBe(-0.25);
    expect((11 + 27) / (10 + 30)).toBe(0.95);
    expect([500 * 20, 500 * 12, 500 * 32]).toEqual([10000, 6000, 16000]);
    expect(right(2)).toBe('7%');
    expect(right(3)).toBe('1.2');
    expect(right(7)).toBe('0.95');
    expect(right(9)).toBe('Falls from 10,000 to 6,000');
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-public-ledger')).toMatch(/the fee \(Lesson 9\)/);
    expect(text('lesson-public-ledger')).toMatch(/does not show who owns them/);
    expect(text('lesson-holder-costs')).toMatch(/market cap divided by realized cap/);
    expect(text('lesson-holder-costs')).toMatch(/price the last time it was sent on the chain/);
    expect(text('lesson-holder-costs')).toMatch(
      /market cap minus realized cap, divided by market cap/
    );
    expect(text('lesson-holder-costs')).toMatch(/about 155 days/);
    expect(text('lesson-holder-costs')).toMatch(/one firm’s line, not a law/);
    expect(text('lesson-coin-profit')).toMatch(
      /what was it worth when spent.*divides the first by the second/
    );
    expect(text('lesson-coin-profit')).toMatch(/TVL/);
    expect(text('lesson-coin-profit')).toMatch(/a clue, not a call/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 23 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch22');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch22': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch22');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 23’s checkpoint (owner 2026-12-22)', () => {
  const twentyThree = getCheckpoint('checkpoint-ch23');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentyThree.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 81 to 85', () => {
    expect(twentyThree.title).toBe('Checkpoint: learn from your own trades');
    expect([twentyThree.questions.length, twentyThree.pass, twentyThree.version]).toEqual([
      10, 8, 1,
    ]);
    const taught = (id: string) => twentyThree.questions.filter((q) => q.taughtIn.id === id).length;
    expect([
      taught('lesson-why-journal'),
      taught('lesson-what-to-write'),
      taught('lesson-your-numbers'),
      taught('lesson-break-even'),
      taught('lesson-pattern-or-luck'),
    ]).toEqual([2, 3, 2, 1, 2]);
  });

  it('should give each question four different options, a why of at most 80 words, and the right answer in at least three places', () => {
    for (const q of twentyThree.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentyThree.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentyThree.questions.map((q) => q.correct)).toEqual([1, 3, 0, 2, 3, 0, 1, 2, 1, 3]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentyThree.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-22)', () => {
    const q = twentyThree.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([30 + 8 - (10 + 12 + 14 + 9), 7 * 10 - 3 * 30, 30 / 40, 0.3 * 50 - 0.7 * 15]).toEqual([
      -7, -20, 0.75, 4.5,
    ]);
    expect(right(0)).toBe('No, he is 7.00 down');
    expect(right(5)).toBe('20.00 down');
    expect(right(6)).toBe('+0.75R');
    expect(right(7)).toBe('4.50 up');
    expect([200 / 800, Math.round((200 / 600) * 100)]).toEqual([0.25, 33]);
    // Exact binomial: 180 to 220 of 400 fair flips holds at least 95 lists in 100; 230 or more is rare
    const binom = (n: number, k: number) => {
      let r = 1;
      for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
      return r;
    };
    const share = (lo: number, hi: number) => {
      let s = 0;
      for (let k = lo; k <= hi; k++) s += binom(400, k) / 2 ** 400;
      return s;
    };
    expect(share(180, 220)).toBeGreaterThan(0.95);
    expect(Math.round(share(230, 400) * 10000) / 100).toBe(0.16);
    expect(Math.round(share(230, 400) * 20000) / 100).toBe(0.31);
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-why-journal')).toMatch(/In 1975 experiments.*Fischhoff/);
    expect(text('lesson-what-to-write')).toMatch(/never writes your reason, your feeling/);
    expect(text('lesson-what-to-write')).toMatch(/gives each of the five a yes or a no/);
    expect(text('lesson-what-to-write')).toMatch(/Use the same word every time/);
    expect(text('lesson-what-to-write')).toMatch(/The app has no tag field/);
    expect(text('lesson-your-numbers')).toMatch(
      /divided by the loss you planned|units of the loss you planned/
    );
    expect(text('lesson-break-even')).toMatch(/share of wins times the average win/);
    expect(text('lesson-pattern-or-luck')).toMatch(
      /With 400 trades, at least 95 would win 180 to 220/
    );
    expect(text('lesson-pattern-or-luck')).toMatch(/fall from the highest account value/);
    // Made up people, from the built cast only
    expect(JSON.stringify(q)).not.toMatch(/Ivo|Kai|Tomas|Eva/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 24 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch23');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch23': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch23');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 24’s checkpoint (owner 2026-12-22)', () => {
  const twentyFour = getCheckpoint('checkpoint-ch24');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentyFour.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 86 to 89', () => {
    expect(twentyFour.title).toBe('Checkpoint: your rules, tested');
    expect([twentyFour.questions.length, twentyFour.pass, twentyFour.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twentyFour.questions.filter((q) => q.taughtIn.id === id).length;
    expect([
      taught('lesson-rule-sheet'),
      taught('lesson-backtest'),
      taught('lesson-hold-up'),
      taught('lesson-forward-test'),
    ]).toEqual([3, 3, 3, 1]);
  });

  it('should give each question four different options, a why of at most 80 words, and the right answer in at least three places', () => {
    for (const q of twentyFour.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentyFour.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentyFour.questions.map((q) => q.correct)).toEqual([1, 2, 0, 3, 1, 2, 0, 3, 1, 2]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentyFour.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-22)', () => {
    const q = twentyFour.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    const round = (n: number) => Math.round(n * 100) / 100;
    expect([
      round((3 * 3) / 7),
      round(0.2 / 5),
      round((8 * 2 - 8) / 16),
      round((8 * 2 - 12) / 20),
      Math.round(1000 * 0.9 ** 3),
    ]).toEqual([1.29, 0.04, 0.5, 0.2, 729]);
    expect(right(1)).toBe('1.29');
    expect(right(2)).toBe('0.04R');
    expect(right(4)).toBe('+0.50R');
    expect(right(8)).toBe('729');
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-rule-sheet')).toMatch(
      /profit factor\|profit-factor\]\] is the R your wins brought divided by/
    );
    expect(text('lesson-rule-sheet')).toMatch(/the 20-day high/);
    expect(text('lesson-backtest')).toMatch(/look-ahead/);
    expect(text('lesson-backtest')).toMatch(/Lessons 34 and 41/);
    expect(text('lesson-hold-up')).toMatch(/504 settings/);
    expect(text('lesson-hold-up')).toMatch(/\+0\.25R/);
    expect(text('lesson-hold-up')).toMatch(/Change one setting at a time/);
    expect(text('lesson-forward-test')).toMatch(/Your doing: a rule you broke/);
    // Made up people, from the built cast only
    expect(JSON.stringify(q)).not.toMatch(/Ivo|Kai|Tomas|Eva|Leo/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 25 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch24');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch24': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch24');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 25’s checkpoint (owner 2026-12-22)', () => {
  const twentyFive = getCheckpoint('checkpoint-ch25');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentyFive.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 90 to 93', () => {
    expect(twentyFive.title).toBe('Checkpoint: your feelings and your trades');
    expect([twentyFive.questions.length, twentyFive.pass, twentyFive.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twentyFive.questions.filter((q) => q.taughtIn.id === id).length;
    expect([
      taught('lesson-after-a-loss'),
      taught('lesson-too-sure-too-busy'),
      taught('lesson-stories-we-tell'),
      taught('lesson-steady-hands'),
    ]).toEqual([3, 2, 3, 2]);
  });

  it('should give each question four different options, a why of at most 80 words, and the right answer in at least three places', () => {
    for (const q of twentyFive.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentyFive.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentyFive.questions.map((q) => q.correct)).toEqual([1, 3, 0, 2, 0, 3, 2, 1, 3, 2]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentyFive.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-22)', () => {
    const q = twentyFive.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([
      40 + 80 + 160,
      60 * 0.5 - 50 * 2 * 0.5,
      0.5 ** 4,
      Math.round((11 / 20) * 100),
      (5000 * 0.02) / (5000 * 0.005),
    ]).toEqual([280, -20, 0.0625, 55, 4]);
    expect(right(1)).toBe('280');
    expect(right(2)).toBe('−20');
    expect(right(3)).toBe('6.25%');
    expect(right(5)).toBe('55%');
    expect(right(8)).toBe('4');
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-after-a-loss')).toMatch(
      /revenge-trading\]\] is a trade placed to win a loss back/
    );
    expect(text('lesson-too-sure-too-busy')).toMatch(/fear of missing out/);
    expect(text('lesson-stories-we-tell')).toMatch(/would I buy it now, at this price, by my plan/);
    expect(text('lesson-stories-we-tell')).toMatch(/Brown and others, 1992/);
    expect(text('lesson-steady-hands')).toMatch(/2% a day as an example/);
    expect(text('lesson-steady-hands')).toMatch(/Lesson 84/);
    // Made up people, from the built cast only
    expect(JSON.stringify(q)).not.toMatch(/Ivo|Kai|Tomas|Eva|Leo/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 26 (2026-12-22)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch25');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch25': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch25');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 26’s checkpoint (owner 2026-12-22)', () => {
  const twentySix = getCheckpoint('checkpoint-ch26');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentySix.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 94 to 97', () => {
    expect(twentySix.title).toBe('Checkpoint: before real money');
    expect([twentySix.questions.length, twentySix.pass, twentySix.version]).toEqual([10, 8, 1]);
    const taught = (id: string) => twentySix.questions.filter((q) => q.taughtIn.id === id).length;
    expect([
      taught('lesson-practice-vs-real'),
      taught('lesson-ready-check'),
      taught('lesson-money-rules'),
      taught('lesson-platform-check'),
    ]).toEqual([3, 3, 2, 2]);
  });

  it('should give each question four different options, a why of at most 80 words, and the right answer in at least three places', () => {
    for (const q of twentySix.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four (the one-figure answers tie)
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentySix.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentySix.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 2, 0, 3, 1, 0, 2]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentySix.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-22)', () => {
    const q = twentySix.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    expect([
      250 * 0.2,
      (4 * 30 - 6 * 10) / 10,
      (5000 - 4000) / 5000,
      (800 * 0.01) / 0.05,
      1200 + 500 + 300,
    ]).toEqual([50, 6, 0.2, 160, 2000]);
    expect(right(1)).toBe('50.00');
    expect(right(4)).toBe('6.00');
    expect(right(5)).toBe('20%');
    expect(right(7)).toBe('160.00');
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-practice-vs-real')).toMatch(
      /A waiting order fills all at once, as if nobody were ahead of you \(Lesson 15\)/
    );
    expect(text('lesson-practice-vs-real')).toMatch(/as if nobody were ahead of you/);
    expect(text('lesson-ready-check')).toMatch(/What counts is what the weeks held/);
    expect(text('lesson-money-rules')).toMatch(/or keep you awake/);
    expect(text('lesson-platform-check')).toMatch(/This course does not ask you to place one/);
    // The built cast only, and no push toward a real step
    expect(JSON.stringify(q)).not.toMatch(/Ivo|Kai|Tomas|Eva|Leo|guaranteed|broker/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, and open chapter 27 (2026-12-23)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch26');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.getByText(/the next chapter is open\./)).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch26': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch26');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});

describe('chapter 27’s checkpoint, the final challenge (owner 2026-12-23)', () => {
  const twentySeven = getCheckpoint('checkpoint-ch27');

  beforeEach(() => {
    usePathStore.getState().reset();
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
  });
  afterEach(() => cleanup());

  const answerAll = (wrong: number) => {
    twentySeven.questions.forEach((q, i) => {
      const pick = i < wrong ? (q.correct + 1) % q.options.length : q.correct;
      fireEvent.click(document.querySelector(guideSelector('lesson.option', String(pick)))!);
      fireEvent.click(document.querySelector(guideSelector('checkpoint.next'))!);
    });
  };

  it('should ask ten questions, pass at eight, in version 1, from Lessons 98 to 100', () => {
    expect(twentySeven.title).toBe('Final challenge: your plan');
    expect([twentySeven.questions.length, twentySeven.pass, twentySeven.version]).toEqual([
      10, 8, 1,
    ]);
    const taught = (id: string) => twentySeven.questions.filter((q) => q.taughtIn.id === id).length;
    expect([
      taught('lesson-plan-page'),
      taught('lesson-bad-day'),
      taught('lesson-first-run'),
    ]).toEqual([4, 3, 3]);
  });

  it('should give each question four different options, a why of at most 80 words, and the right answer in all four places', () => {
    for (const q of twentySeven.questions) {
      expect(q.options, q.question).toHaveLength(4);
      expect(new Set(q.options).size, q.question).toBe(4);
      expect(q.explain.trim().split(/\s+/).length, q.question).toBeLessThanOrEqual(80);
      expect(q.context, q.question).toBeUndefined();
      // The right option is never the single longest of its four (the one-figure answers tie)
      const longest = Math.max(...q.options.map((o) => o.length));
      const atTop = q.options.filter((o) => o.length === longest);
      expect(atTop.length > 1 || atTop[0] !== q.options[q.correct], q.question).toBe(true);
    }
    for (const at of [0, 1, 2, 3])
      expect(twentySeven.questions.filter((q) => q.correct === at).length).toBeLessThanOrEqual(3);
    expect(twentySeven.questions.map((q) => q.correct)).toEqual([2, 0, 3, 1, 2, 0, 1, 3, 0, 2]);
    const asked = LESSONS.flatMap((l) => [
      l.moment,
      ...l.checks,
      ...l.cards.flatMap((c) => (c.quiz ? [c.quiz] : [])),
    ]).map((q) => q.question);
    for (const q of twentySeven.questions) expect(asked).not.toContain(q.question);
  });

  it('should keep its sums and its definitions true to the built lessons (2026-12-23)', () => {
    const q = twentySeven.questions;
    const right = (i: number) => q[i].options[q[i].correct];
    // 5,000.00 × 0.01 = 50.00; 40.00 − 38.00 = 2.00; 50.00 ÷ 2.00 = 25; and the chance of five stops in a row in 25 trades
    const stopsInARow = (win: number) => {
      // P(no run of 5 or more losses in 25 trades), by a state walk over the current run of losses
      let state = [1, 0, 0, 0, 0];
      for (let t = 0; t < 25; t++) {
        const next = [0, 0, 0, 0, 0];
        for (let r = 0; r < 5; r++) {
          next[0] += state[r] * win;
          if (r + 1 < 5) next[r + 1] += state[r] * (1 - win);
        }
        state = next;
      }
      return 1 - state.reduce((a, b) => a + b, 0);
    };
    expect((5000 * 0.01) / (40 - 38)).toBe(25);
    expect(5 - 1).toBe(4); // five boxes, one broken
    expect([0.6, 0.5, 0.4].map((w) => Math.round(stopsInARow(w) * 1000) / 10)).toEqual([
      12.8, 31.2, 56.9,
    ]);
    expect(right(2)).toBe('25 coins');
    expect(right(7)).toBe('4 of 5');
    expect(right(8)).toBe('In about 31 of 100 such batches');
    const text = (id: string) =>
      JSON.stringify(LESSONS.find((l) => l.id === id)).replace(/\\u2019|\u2019/g, '’');
    expect(text('lesson-plan-page')).toMatch(/Risk 1% a trade, 5% in all, day limit 2%/);
    expect(text('lesson-plan-page')).toMatch(
      /The journal keeps only the newest 200 lines \(Lesson 81\)/
    );
    expect(text('lesson-plan-page')).toMatch(/A note holds 500 characters \(Lesson 86\)/);
    expect(text('lesson-bad-day')).toMatch(
      /Walking your page through a hard day on a calm evening/
    );
    expect(text('lesson-bad-day')).toMatch(/one line at a time, at a review/);
    expect(text('lesson-first-run')).toMatch(/five boxes of Lesson 82’s plan check/);
    expect(text('lesson-first-run')).toMatch(/A profit never ticks a box/);
    expect(text('lesson-first-run')).toMatch(
      /About 3 in 10 batches of 25 have five losses in a row/
    );
    expect(text('lesson-first-run')).toMatch(/about 31 of 100 batches of 25 at a 50% win rate/);
    expect(text('lesson-first-run')).toMatch(
      /paper results do not carry over one to one \(Lesson 84\)/
    );
    // The built cast only, and no push toward a real step
    expect(JSON.stringify(q)).not.toMatch(/Ivo|Kai|Tomas|Eva|Leo|guaranteed|broker/);
    for (const k of q) expect(LESSONS.some((l) => l.id === k.taughtIn.id)).toBe(true);
  });

  it('should pass at eight right, with no further chapter to open yet (2026-12-23)', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch27');
    renderSheet();
    answerAll(2);
    expect(screen.getByText('8 of 10 right')).toBeTruthy();
    expect(screen.queryByText(/the next chapter is open\./)).toBeNull();
    expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch27': true });
  });

  it('should not pass at eight', () => {
    usePathStore.getState().startCheckpoint('checkpoint-ch27');
    renderSheet();
    answerAll(3);
    expect(screen.getByText('Not yet')).toBeTruthy();
    expect(usePathStore.getState().checkpoints).toEqual({});
  });
});
