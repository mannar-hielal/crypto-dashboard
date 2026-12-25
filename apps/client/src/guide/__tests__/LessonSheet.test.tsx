import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

let desktop = true;
vi.mock('@/hooks/useMediaQuery', () => ({ useMediaQuery: () => desktop }));

const navigate = vi.fn();
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

// The history cards' mini charts: no network in tests (they fall back to the drawn picture)
const getCandles = vi.fn();
const getHabits = vi.fn();
const sendLessonFeedback = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  marketApi: { getCandles: (...a: unknown[]) => getCandles(...a) },
  learnApi: { getHabits: (...a: unknown[]) => getHabits(...a) },
  sendLessonFeedback: (...a: unknown[]) => sendLessonFeedback(...a),
}));

import { clearLessonChartCache } from '@/guide/lessonChartLoader';
import { LESSON_FEEDBACK_TAGS } from '@crypto-dashboard/sdk';
import { LessonSheet } from '@/guide/LessonSheet';
import { useLessonStore } from '@/guide/lessonStore';
import { getLesson, lessonScreens, type LessonId } from '@/guide/lessons';
import { useTourStore } from '@/guide/tourStore';
import { getTour, tourSteps } from '@/guide/tours';
import { useAuthStore } from '@/store/authStore';

const lesson = getLesson('lesson-02');
const sheet = () => document.querySelector('[data-guide="lesson.sheet"]');
const nextBtn = () => document.querySelector<HTMLButtonElement>('[data-guide="lesson.next"]');
/** The close's Finish (Lesson 3's close: its only button) */
const finishBtn = () => document.querySelector<HTMLButtonElement>('[data-guide="lesson.finish"]')!;
const option = (i: number) =>
  document.querySelector<HTMLButtonElement>(`[data-guide="lesson.option"][data-guide-key="${i}"]`)!;

const renderSheet = () =>
  render(
    <MemoryRouter>
      <LessonSheet />
    </MemoryRouter>
  );

const comment = () =>
  document.querySelector<HTMLTextAreaElement>('[data-guide="lesson.feedback"]')!;
const sendBtn = () =>
  document.querySelector<HTMLButtonElement>('[data-guide="lesson.feedback.send"]')!;
const tag = (key: string) =>
  document.querySelector<HTMLButtonElement>(
    `[data-guide="lesson.feedback.tag"][data-guide-key="${key}"]`
  )!;
const type = (value: string) => fireEvent.change(comment(), { target: { value } });
/** Feedback goes with the account's token, and a signed-in finish shows the streak first */
const signIn = () => {
  useAuthStore.setState({ accessToken: 'token' });
  getHabits.mockResolvedValue({
    badges: [],
    learningDays: 1,
    streakDays: 1,
    thisWeek: [true, false, false, false, false, false, false],
  });
};

/** Jump straight to a screen of a lesson (Lesson 3 by default) */
const at = (screen: number, id: LessonId = 'lesson-02') => {
  act(() => {
    useLessonStore.getState().start(id);
    useLessonStore.setState({ screen });
  });
};

describe('LessonSheet', () => {
  it('should bring "Send feedback" into view once a tag makes it usable', () => {
    const spy = vi.fn();
    HTMLElement.prototype.scrollIntoView = spy;
    renderSheet();
    at(lessonScreens(lesson).length - 1);
    spy.mockClear();

    fireEvent.click(tag(LESSON_FEEDBACK_TAGS[0]));

    expect(spy.mock.contexts).toContain(sendBtn());
    delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
  });

  beforeEach(() => {
    desktop = true;
    navigate.mockReset();
    sendLessonFeedback.mockReset();
    sendLessonFeedback.mockResolvedValue({});
    getCandles.mockReset();
    getCandles.mockRejectedValue(new Error('offline'));
    clearLessonChartCache();
    useLessonStore.getState().reset();
    useTourStore.getState().reset();
    useTourStore.setState({ loaded: true }); // the account's progress is in
    useAuthStore.setState({ accessToken: null });
    getHabits.mockReset();
  });
  afterEach(() => cleanup());

  it('should fade above the footer only while there is more to scroll to', () => {
    renderSheet();
    at(0);
    const sheet = document.querySelector<HTMLElement>('[data-guide="lesson.sheet"]')!;
    expect(sheet.hasAttribute('data-more')).toBe(false);

    Object.defineProperty(sheet, 'scrollHeight', { configurable: true, value: 900 });
    Object.defineProperty(sheet, 'clientHeight', { configurable: true, value: 600 });
    fireEvent.scroll(sheet);
    expect(sheet.hasAttribute('data-more')).toBe(true);

    sheet.scrollTop = 300;
    fireEvent.scroll(sheet);
    expect(sheet.hasAttribute('data-more')).toBe(false);
  });

  it('should ask for a guess before a card, then show the card and keep the answer', () => {
    const book = getLesson('lesson-order-book');
    const card = book.cards.findIndex((c) => c.title === 'The first cost of a trade');
    const index = lessonScreens(book).findIndex((s) => s.kind === 'card' && s.index === card);
    at(index, 'lesson-order-book');
    renderSheet();
    expect(screen.getByText('Guess first')).toBeTruthy();
    expect(screen.queryByText('The first cost of a trade')).toBeNull();
    expect(nextBtn()!.disabled).toBe(true);
    fireEvent.click(document.querySelector('[data-guide="lesson.guess"][data-guide-key="0"]')!);
    expect(screen.getByRole('heading', { name: 'The first cost of a trade' })).toBeTruthy();
    expect(
      screen.getByText(/You guessed: I get it all back\. Answer: I get a bit less/)
    ).toBeTruthy();
    expect(nextBtn()!.disabled).toBe(false);
    // Back and forth: the card, not the guess again
    fireEvent.click(nextBtn()!);
    fireEvent.click(document.querySelector('[data-guide="lesson.back"]')!);
    expect(screen.getByRole('heading', { name: 'The first cost of a trade' })).toBeTruthy();
  });

  it('should show the streak after the close for a signed-in learner, then finish on Continue', async () => {
    useAuthStore.setState({ accessToken: 'token' });
    getHabits.mockResolvedValue({
      badges: [],
      learningDays: 2,
      streakDays: 2,
      thisWeek: [true, true, false, false, false, false, false],
    });
    at(lessonScreens(lesson).length - 1);
    renderSheet();
    // A keyboard press: the focus sits on the button that is about to go
    act(() => finishBtn().focus());
    fireEvent.click(finishBtn());
    await waitFor(() => expect(screen.getByText('2-day streak')).toBeTruthy());
    // The lesson waits on the streak screen, already counted as finished: a closed tab loses nothing
    expect(useLessonStore.getState()).toMatchObject({
      activeId: 'lesson-02',
      completed: { 'lesson-02': true },
      finishes: 1,
    });
    // The pressed button is gone: the sheet takes the focus, so the streak is read out
    expect(document.activeElement).toBe(sheet());
    fireEvent.click(document.querySelector('[data-guide="lesson.streak.continue"]')!);
    await waitFor(() => expect(useLessonStore.getState().activeId).toBeNull());
    expect(useLessonStore.getState().completed['lesson-02']).toBe(true);
  });

  it('should never show the same finish’s streak twice after the learner left the close another way', async () => {
    useAuthStore.setState({ accessToken: 'token' });
    getHabits.mockResolvedValue({
      badges: [],
      learningDays: 2,
      streakDays: 2,
      thisWeek: [true, true, false, false, false, false, false],
    });
    const last = lessonScreens(lesson).length - 1;
    at(last);
    renderSheet();
    fireEvent.click(finishBtn());
    await waitFor(() => expect(screen.getByText('2-day streak')).toBeTruthy());
    // Opened again at a card from the map (the same run), then back to the close
    act(() => useLessonStore.setState({ screen: 0 }));
    act(() => useLessonStore.setState({ screen: last }));
    expect(screen.queryByText('2-day streak')).toBeNull();
    expect(finishBtn()).toBeTruthy();
  });

  it('should still show the streak when Finish is pressed again after the feedback failed to send', async () => {
    useAuthStore.setState({ accessToken: 'token' });
    getHabits.mockResolvedValue({
      badges: [],
      learningDays: 1,
      streakDays: 1,
      thisWeek: [true, false, false, false, false, false, false],
    });
    sendLessonFeedback.mockRejectedValueOnce(new Error('Network error'));
    at(lessonScreens(lesson).length - 1);
    renderSheet();
    type('A line');
    fireEvent.click(finishBtn());
    await waitFor(() => expect(sheet()!.textContent).toContain('Could not send'));
    // Pressed again: the finish goes through, and its streak shows
    fireEvent.click(finishBtn());
    await waitFor(() => expect(screen.getByText('1-day streak')).toBeTruthy());
  });

  it('should still finish when the streak screen is closed with ✕ or Esc', async () => {
    useAuthStore.setState({ accessToken: 'token' });
    getHabits.mockResolvedValue({
      badges: [],
      learningDays: 1,
      streakDays: 1,
      thisWeek: [true, false, false, false, false, false, false],
    });
    at(lessonScreens(lesson).length - 1);
    renderSheet();
    fireEvent.click(finishBtn());
    await waitFor(() => expect(screen.getByText('1-day streak')).toBeTruthy());
    fireEvent.click(screen.getByLabelText('Close the lesson'));
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-02']).toBe(true));
  });

  it('should only finish (never open the next lesson) when the streak screen is closed with ✕', async () => {
    useAuthStore.setState({ accessToken: 'token' });
    getHabits.mockResolvedValue({
      badges: [],
      learningDays: 1,
      streakDays: 1,
      thisWeek: [true, false, false, false, false, false, false],
    });
    at(lessonScreens(getLesson('lesson-01')).length - 1, 'lesson-01');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.next-lesson"]')!);
    await waitFor(() => expect(screen.getByText('1-day streak')).toBeTruthy());
    fireEvent.click(screen.getByLabelText('Close the lesson'));
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-01']).toBe(true));
    expect(useLessonStore.getState().activeId).toBeNull();
  });

  it('should finish straight away for a guest (no streak to show)', async () => {
    at(lessonScreens(lesson).length - 1);
    renderSheet();
    fireEvent.click(finishBtn());
    await waitFor(() => expect(useLessonStore.getState().activeId).toBeNull());
    expect(getHabits).not.toHaveBeenCalled();
  });

  it('should take a first Esc while typing feedback as leaving the field, the next as closing', async () => {
    signIn();
    at(lessonScreens(lesson).length - 1); // the close screen, with the feedback box
    renderSheet();
    comment().focus();
    type('Sized for the fall');
    fireEvent.keyDown(comment(), { key: 'Escape' });
    // Still open, the text kept, the field left
    expect(useLessonStore.getState().activeId).toBe('lesson-02');
    expect(comment().value).toBe('Sized for the fall');
    expect(document.activeElement).not.toBe(comment());
    // The next Esc closes at once, and what was typed is discarded (owner 2026-12-24)
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(useLessonStore.getState().activeId).toBeNull());
    expect(sendLessonFeedback).not.toHaveBeenCalled();
  });

  it('should only close, never finish, when an earlier screen is left with ✕', async () => {
    at(3);
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.close"]')!);
    await waitFor(() => expect(useLessonStore.getState().activeId).toBeNull());
    expect(useLessonStore.getState().completed['lesson-02']).toBeUndefined();
  });

  it('should not move on past Try when another tour took its tour’s place (review 2026-11-16)', () => {
    const tryAt = lessonScreens(getLesson('lesson-01')).findIndex((x) => x.kind === 'try');
    at(tryAt, 'lesson-01');
    renderSheet();
    act(() => {
      useLessonStore.getState().enterTour('buy-first-coin');
      useTourStore.getState().start('buy-first-coin');
    });
    // The primer starts straight over it: not the buy tour's next chapter, not handed over
    act(() => useTourStore.getState().start('primer'));
    act(() => useTourStore.getState().close());
    expect(useLessonStore.getState()).toMatchObject({ inTour: false, screen: tryAt });
  });

  it('should move on past Try after the tour’s own next chapter ends (the buy, then its look at the coin)', () => {
    const tryAt = lessonScreens(getLesson('lesson-01')).findIndex((x) => x.kind === 'try');
    at(tryAt, 'lesson-01');
    renderSheet();
    act(() => {
      useLessonStore.getState().enterTour('buy-first-coin');
      useTourStore.getState().start('buy-first-coin');
    });
    act(() => useTourStore.getState().start('review-first-coin'));
    act(() => useTourStore.getState().close());
    expect(useLessonStore.getState()).toMatchObject({ inTour: false, screen: tryAt + 1 });
  });

  it('should render nothing while no lesson runs', () => {
    renderSheet();
    expect(sheet()).toBeNull();
  });

  it('should open Lesson 3 on the flash crash drawn from our own candles, and step through the cards', () => {
    at(0);
    renderSheet();
    expect(sheet()!.textContent).toContain('One Bitcoin for $8,200');
    // No photo (owner 2026-11-12): Bybit's minute candles, with Binance.US's wick drawn
    expect(sheet()!.querySelector('[data-lesson-art="flashCrash"]')).not.toBeNull();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');

    fireEvent.keyDown(sheet()!, { key: 'Enter' }); // the beats in at once
    fireEvent.click(nextBtn()!);
    expect(useLessonStore.getState().screen).toBe(1);
    expect(sheet()!.textContent).toContain(lesson.cards[1].title);
    fireEvent.click(screen.getByText('← Back'));
    expect(useLessonStore.getState().screen).toBe(0);
  });

  it('should hold Next on a question until it is answered, then explain', () => {
    at(4); // the moment
    renderSheet();
    expect(nextBtn()!.disabled).toBe(true);

    fireEvent.click(option(1)); // "The price would go down": a guess, not the praised answer
    expect(sheet()!.textContent).toContain('Not quite.');
    // Right or not, then why: the choice isn't repeated (owner 2026-11-13)
    expect(sheet()!.textContent).not.toContain('You picked');
    // Tock reacts, calm: red is never the villain
    expect(sheet()!.querySelector('[data-mood="calm"]')?.getAttribute('data-guide-who')).toBe(
      'tock'
    );
    expect(sheet()!.textContent).toContain('hindsight');
    // Not quite: no way on yet, only another go (owner 2026-11-17)
    expect(nextBtn()!.disabled).toBe(true);
    expect(option(0).disabled).toBe(true);
    // Only the wrong pick is marked: the right option isn't pointed at, so the next go still asks
    expect(option(lesson.moment.correct).className).not.toMatch(/right/);
    expect(option(1).className).toMatch(/wrong/);
    fireEvent.click(document.querySelector('[data-guide="lesson.retry"]')!);
    expect(sheet()!.textContent).not.toContain('Not quite.');
    expect(option(0).disabled).toBe(false);
    expect(document.activeElement).toBe(sheet());
    fireEvent.click(option(lesson.moment.correct));
    expect(sheet()!.textContent).toContain('Right.');
    expect(document.querySelector('[data-guide="lesson.retry"]')).toBeNull();
    expect(nextBtn()!.disabled).toBe(false);
  });

  it('should clear a wrong answer on Back, so the board starts afresh on the way forward', () => {
    at(4); // the moment
    renderSheet();
    fireEvent.click(option(1));
    fireEvent.click(screen.getByText('← Back'));
    fireEvent.click(nextBtn()!);
    expect(useLessonStore.getState().screen).toBe(4);
    expect(sheet()!.textContent).not.toContain('Not quite.');
    expect(nextBtn()!.disabled).toBe(true);
  });

  it('should praise the honest answer', () => {
    at(4);
    renderSheet();
    expect(sheet()!.querySelector('[data-mood="thinking"]')).not.toBeNull();
    fireEvent.click(option(lesson.moment.correct));
    expect(sheet()!.textContent).toContain('Right.');
    // Berwyn asked, so Berwyn grins: the guide stays through the answer (owner 2026-11-08)
    expect(sheet()!.querySelector('[data-mood="grin"]')?.getAttribute('data-guide-who')).toBe(
      'tock'
    );
    expect(sheet()!.querySelector('[data-guide-who="tick"]')).toBeNull();
  });

  it('should step aside for the tour, then come back on the questions when it ends', () => {
    at(14); // try it (the moment and the cards come before it)
    renderSheet();
    fireEvent.click(screen.getByText('Show me'));

    expect(navigate).toHaveBeenCalledWith('/dashboard/spot/BTC/USDT');
    expect(useTourStore.getState().activeId).toBe('primer');
    expect(sheet()).toBeNull();

    act(() => useTourStore.getState().close()); // skipped, closed or finished: the same
    expect(useLessonStore.getState().inTour).toBe(false);
    // The quizzes sit between the cards (2026-11-16): straight on to the summary
    expect(useLessonStore.getState().screen).toBe(15);
    expect(sheet()!.textContent).toContain('What moves a price');
  });

  it('should offer no tour on a phone, only a way on', () => {
    // The primer's hover steps need a pointer: no phone path (2026-11-16)
    desktop = false;
    at(14);
    renderSheet();
    expect(screen.queryByText('Show me')).toBeNull();
    expect(sheet()!.textContent).toContain('larger screen');
    fireEvent.click(screen.getByText('Continue'));
    expect(useLessonStore.getState().screen).toBe(15);
  });

  it('should toggle the tags, and offer Send only once there is something to send', () => {
    at(16);
    renderSheet();
    expect(sendBtn().disabled).toBe(true);
    fireEvent.click(tag('confusing'));
    expect(tag('confusing').getAttribute('aria-pressed')).toBe('true');
    expect(tag('mistake').getAttribute('aria-pressed')).toBe('false');
    expect(sendBtn().disabled).toBe(false);
    fireEvent.click(tag('confusing'));
    expect(tag('confusing').getAttribute('aria-pressed')).toBe('false');
    expect(sendBtn().disabled).toBe(true);
    type('   ');
    expect(sendBtn().disabled).toBe(true);
  });

  it('should send the feedback with the tags and the rating, say so, and lock it', async () => {
    signIn();
    at(16);
    renderSheet();
    fireEvent.click(screen.getByLabelText('4 of 5'));
    fireEvent.click(tag('too_long'));
    fireEvent.click(tag('mistake'));
    type('  How fees work  ');
    fireEvent.click(sendBtn());
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe('✓ Thank you, feedback sent')
    );
    expect(sendLessonFeedback).toHaveBeenCalledWith(
      {
        lessonId: 'lesson-02',
        lessonNumber: lesson.number,
        text: 'How fees work',
        tags: ['too_long', 'mistake'],
        rating: 4,
      },
      'token'
    );
    expect(comment().readOnly).toBe(true);
    expect(tag('too_long').disabled).toBe(true);
    // The lesson stays on its last screen: the way on is the learner's choice
    expect(useLessonStore.getState().screen).toBe(16);
    // Sent once: Finish doesn't send it again
    fireEvent.click(finishBtn());
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-02']).toBe(true));
    expect(sendLessonFeedback).toHaveBeenCalledTimes(1);
  });

  it('should say so when the feedback cannot be sent, and still let the learner go on', async () => {
    signIn();
    sendLessonFeedback.mockRejectedValue(new Error('Network error'));
    at(16);
    renderSheet();
    type('x');
    fireEvent.click(sendBtn());
    await waitFor(() => expect(sheet()!.textContent).toContain('Could not send'));
    fireEvent.click(finishBtn());
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-02']).toBe(true));
    // the failed feedback isn't sent again on the way out
    expect(sendLessonFeedback).toHaveBeenCalledTimes(1);
  });

  it('should send unsent feedback on Finish', async () => {
    signIn();
    at(16);
    renderSheet();
    fireEvent.click(tag('confusing'));
    fireEvent.click(finishBtn());
    expect(sendLessonFeedback).toHaveBeenCalledWith(
      { lessonId: 'lesson-02', lessonNumber: lesson.number, text: '', tags: ['confusing'] },
      'token'
    );
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-02']).toBe(true));
  });

  it('should send unsent feedback on the way to the next lesson', async () => {
    signIn();
    at(lessonScreens(getLesson('lesson-01')).length - 1, 'lesson-01');
    renderSheet();
    type('Good');
    fireEvent.click(document.querySelector('[data-guide="lesson.next-lesson"]')!);
    expect(sendLessonFeedback).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(useLessonStore.getState().completed['lesson-01']).toBe(true));
  });

  it('should discard unsent feedback when the last screen is closed with ✕', async () => {
    signIn();
    at(16);
    renderSheet();
    fireEvent.click(tag('mistake'));
    type('Never mind');
    fireEvent.click(document.querySelector('[data-guide="lesson.close"]')!);
    await waitFor(() => expect(useLessonStore.getState().activeId).toBeNull());
    expect(sendLessonFeedback).not.toHaveBeenCalled();
  });

  it('should end on the ribbon, an optional rating and feedback, and finish', () => {
    at(16);
    renderSheet();
    expect(document.querySelector('[data-guide="lesson.finish-line"]')).not.toBeNull();
    expect(document.querySelector('[data-guide="lesson.feedback"]')).not.toBeNull();
    // Lesson 3 offers no way on: one Finish lesson (the one label set, owner 2026-11-17), and the
    // path shows what comes next
    expect(finishBtn().textContent).toBe('Done');
    expect(document.querySelector('[data-guide="lesson.next-lesson"]')).toBeNull();
    expect(document.querySelector('[data-guide="lesson.teaser"]')).toBeNull();

    fireEvent.click(screen.getByLabelText('4 of 5'));
    expect(useLessonStore.getState().rating).toBe(4);
    expect(screen.getByLabelText('4 of 5').getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(finishBtn());
    expect(useLessonStore.getState().completed['lesson-02']).toBe(true);
    expect(sheet()).toBeNull();
  });

  it('should close with the ✕ and with Esc, without finishing', () => {
    at(3);
    renderSheet();
    fireEvent.click(screen.getByLabelText('Close the lesson'));
    expect(useLessonStore.getState().activeId).toBeNull();

    at(3);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useLessonStore.getState().activeId).toBeNull();
    expect(useLessonStore.getState().completed).toEqual({});
  });

  // ── Knowledge base (owner 2026-10-23) ──────────────────────────────────────

  it('should open a term’s peek inside the card, and close it again', () => {
    at(4, 'lesson-ownership'); // One record, many copies: [[ledger]], [[nodes|node]]
    renderSheet();
    const term = document.querySelector<HTMLButtonElement>(
      '[data-guide="lesson.term"][data-guide-key="node"]'
    )!;
    expect(term.textContent).toBe('nodes');
    expect(term.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(term);
    const peek = document.querySelector('[data-guide="lesson.peek"]')!;
    expect(peek.textContent).toContain('keeps a full copy of the blockchain');
    expect(peek.textContent).toContain('Think of it as');
    expect(term.getAttribute('aria-expanded')).toBe('true');

    // Another term swaps the peek; the ✕ closes it
    fireEvent.click(document.querySelector('[data-guide="lesson.term"][data-guide-key="ledger"]')!);
    expect(document.querySelector('[data-guide="lesson.peek"]')!.textContent).toContain('Ledger');
    fireEvent.click(document.querySelector('[data-guide="lesson.peek.close"]')!);
    expect(document.querySelector('[data-guide="lesson.peek"]')).toBeNull();
  });

  it('should close a peek when the learner moves to another card', () => {
    at(4, 'lesson-ownership');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.term"]')!);
    fireEvent.click(nextBtn()!);
    fireEvent.click(screen.getByText('← Back'));
    expect(document.querySelector('[data-guide="lesson.peek"]')).toBeNull();
  });

  it('should show a peek with its definition and no Read more, and keep the lesson open (owner 2026-11-18)', () => {
    at(10); // Thin or deep: [[liquidity]]
    renderSheet();
    fireEvent.click(
      document.querySelector('[data-guide="lesson.term"][data-guide-key="liquidity"]')!
    );
    const peek = document.querySelector('[data-guide="lesson.peek"]')!;
    expect(peek.textContent).toContain('Think of it as');
    // The Blog's articles are separate: nothing in the peek opens one
    expect(peek.textContent).not.toContain('Read more');
    expect(document.querySelector('[data-guide="lesson.peek.more"]')).toBeNull();
    expect(sheet()!.textContent).toContain('Thin or deep');
    expect(useLessonStore.getState().activeId).toBe('lesson-02');
  });

  it('should keep a history card’s drawn picture when the chart can’t load', async () => {
    at(3); // News moves it, either way: the halving
    renderSheet();
    await waitFor(() => expect(getCandles).toHaveBeenCalled());
    expect(getCandles.mock.calls[0]).toEqual([
      'BTCUSDT',
      '1d',
      61,
      'linear',
      Date.UTC(2024, 4, 31),
    ]);
    await waitFor(() =>
      expect(sheet()!.querySelector('[data-lesson-art="swings"]')).not.toBeNull()
    );
    // The presenter stands beside the chart slot
    expect(sheet()!.querySelector('[data-mood="thinking"]')).not.toBeNull();
  });

  it('should sum Lesson 3 up in four plain lines, with no Read more', () => {
    at(15); // the summary
    renderSheet();
    expect(document.querySelector('#lesson-heading')!.textContent).toBe('What moves a price');
    expect(sheet()!.textContent).not.toContain('You can now');
    expect(document.querySelectorAll('[data-guide="lesson.recap"]')).toHaveLength(4);
    expect(document.querySelector('[data-guide="lesson.highlight"]')!.textContent).toContain(
      'Your plan decides, not the headline.'
    );
    expect(sheet()!.textContent).not.toContain('Read more');
    expect(sheet()!.querySelectorAll('button[data-guide^="lesson.recap"]')).toHaveLength(0);
  });

  it('should put the moment after the halving card and go on teaching after it', () => {
    at(4);
    renderSheet();
    expect(sheet()!.textContent).toContain('Your call');
    fireEvent.click(option(getLesson('lesson-02').moment.correct));
    fireEvent.click(nextBtn()!);
    expect(useLessonStore.getState().screen).toBe(5);
    expect(sheet()!.textContent).toContain('The power of hype');
  });

  // ── The inline markup (owner 2026-11-17: **word** showed its asterisks) ──────────

  it('should set **bold** and *italic* apart on every card of every lesson, never showing a *', () => {
    for (const id of ['lesson-01', 'lesson-ownership', 'lesson-02'] as const) {
      const screens = lessonScreens(getLesson(id));
      screens.forEach((s, i) => {
        if (s.kind !== 'card') return;
        at(i, id);
        const { unmount } = renderSheet();
        fireEvent.keyDown(sheet()!, { key: 'Enter' }); // a cold open's lines in at once
        expect(sheet()!.textContent, `${id} screen ${i}`).not.toMatch(/\*|\[\[/);
        unmount();
      });
    }
    at(2, 'lesson-01'); // Buy and Sell
    renderSheet();
    const bold = [...sheet()!.querySelectorAll('p strong')].map((b) => b.textContent);
    expect(bold).toEqual(['Buy', 'Sell']);
  });

  it('should make a term in a guide’s line a button that opens its peek', () => {
    const l1 = getLesson('lesson-01');
    const screenIndex = lessonScreens(l1).findIndex(
      (s) => s.kind === 'card' && l1.cards[s.index].title === 'The market never sleeps'
    );
    at(screenIndex, 'lesson-01');
    renderSheet();
    const term = document.querySelector<HTMLButtonElement>(
      '[data-guide="lesson.term"][data-guide-key="slippage"]'
    )!;
    expect(term.textContent).toBe('slippage');
    fireEvent.click(term);
    expect(document.querySelector('[data-guide="lesson.peek"]')).not.toBeNull();
  });

  // ── The math, the analogy and pictures on top (owner 2026-11-17) ─────────────────

  /** The screen of a lesson's card, by its title */
  const cardScreen = (id: LessonId, title: string) => {
    const l = getLesson(id);
    return lessonScreens(l).findIndex((x) => x.kind === 'card' && l.cards[x.index].title === title);
  };

  it('should work the result out in numbered steps under the text, by Pulin in glasses', () => {
    at(cardScreen('lesson-01', 'A real long'), 'lesson-01');
    renderSheet();
    const math = document.querySelector('[data-guide="lesson.math"]')!;
    expect(math.textContent).toContain('Let’s do the math.');
    expect(math.querySelector('[data-guide-who="tick"] [data-glasses]')).not.toBeNull();
    const steps = [...math.querySelectorAll('ol li')].map((li) => li.textContent);
    expect(steps).toHaveLength(6);
    expect(steps[0]).toBe('1.Price rise73,079 − 27,500 = 45,579');
    const answer = document.querySelector('[data-guide="lesson.math.answer"]')!;
    expect(answer.querySelectorAll('strong')).toHaveLength(2);
    expect(answer.textContent).toContain('$2,652');
    // The text first, then the math; no hindsight line, no chit-chat
    const text = sheet()!.querySelector('p')!;
    expect(text.compareDocumentPosition(math) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(sheet()!.textContent).not.toMatch(/hindsight|Easy!/i);
  });

  it('should explain going short with the borrowing analogy, by Berwyn in glasses, before the practice', () => {
    at(cardScreen('lesson-01', 'Going short'), 'lesson-01');
    renderSheet();
    const analogy = document.querySelector('[data-guide="lesson.analogy"]')!;
    expect(analogy.querySelector('[data-guide-who="tock"] [data-glasses]')).not.toBeNull();
    expect(analogy.textContent).toMatch(/^Berwyn Think of it as borrowing\./);
    const practice = document.querySelector('[data-guide="lesson.practice"]')!;
    expect(
      analogy.compareDocumentPosition(practice) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(sheet()!.textContent).not.toContain('feels illegal');
  });

  it('should put every card’s picture above its text (owner 2026-11-17)', () => {
    for (const id of ['lesson-01', 'lesson-ownership', 'lesson-02'] as const) {
      const l = getLesson(id);
      lessonScreens(l).forEach((x, i) => {
        if (x.kind !== 'card') return;
        const card = l.cards[x.index];
        if (!card.text || !(card.art || card.chart || card.photo)) return;
        at(i, id);
        const { unmount } = renderSheet();
        const picture = sheet()!.querySelector(
          '[data-lesson-art], [data-guide="lesson.chart"], [data-guide="lesson.photo"]'
        )!;
        const text = [...sheet()!.querySelectorAll('p')].find((p) =>
          p.textContent?.startsWith(card.text!.replace(/\*|\[\[|\]\]/g, '').slice(0, 12))
        )!;
        expect(picture, `${id}: ${card.title}`).not.toBeNull();
        expect(
          picture.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING,
          `${id}: ${card.title}`
        ).toBeTruthy();
        unmount();
      });
    }
  });

  // ── Lesson 1's cold open and the Next button (owner's visual Q&A 2026-10-25) ───

  it('should hold Next until the cold open’s lines are in, then name what comes next', () => {
    at(0, 'lesson-01');
    renderSheet();
    expect(nextBtn()!.dataset.ready).toBe('false');
    expect(nextBtn()!.getAttribute('aria-hidden')).toBe('true');
    // Enter first shows the lines, it doesn't skip the card
    fireEvent.keyDown(sheet()!, { key: 'Enter' });
    expect(useLessonStore.getState().screen).toBe(0);
    expect(nextBtn()!.dataset.ready).toBe('true');
    // One label set (owner 2026-11-17): Continue, never a card's own words
    expect(nextBtn()!.textContent).toBe('Continue →');

    fireEvent.keyDown(sheet()!, { key: 'ArrowRight' });
    expect(useLessonStore.getState().screen).toBe(1);
    expect(sheet()!.textContent).toContain('I’m Pulin.');
    expect(sheet()!.textContent).toContain('how you can win when a price goes up or down');
    expect(nextBtn()!.textContent).toBe('Continue →');

    // Back to the cold open: it doesn't play again
    fireEvent.click(screen.getByText('← Back'));
    expect(nextBtn()!.dataset.ready).toBe('true');
  });

  it('should hold Next while the guides meet, show it all on Enter, then move on', () => {
    at(1, 'lesson-01');
    renderSheet();
    expect(document.querySelector('[data-guide="lesson.meet"]')!.textContent).toContain(
      'I’m Berwyn.'
    );
    expect(nextBtn()!.dataset.ready).toBe('false');
    fireEvent.keyDown(sheet()!, { key: 'Enter' });
    expect(useLessonStore.getState().screen).toBe(1);
    expect(nextBtn()!.dataset.ready).toBe('true');
    fireEvent.keyDown(sheet()!, { key: 'Enter' });
    expect(useLessonStore.getState().screen).toBe(2);
  });

  it('should open on the real photo, credited, with no guide beside it', () => {
    at(0, 'lesson-01');
    renderSheet();
    const photo = document.querySelector('[data-guide="lesson.photo"]')!;
    expect(photo.querySelector('img')!.getAttribute('alt')).toMatch(/Laszlo Hanyecz/);
    expect(photo.textContent).toBe('Photo: Laszlo Hanyecz');
    expect(sheet()!.querySelector('[data-guide-who]')).toBeNull();
  });

  it('should open Lesson 2 on its drawn cold open, with no photo and no guide', () => {
    at(0, 'lesson-ownership');
    renderSheet();
    expect(document.querySelector('[data-guide="lesson.photo"]')).toBeNull();
    expect(sheet()!.querySelector('[data-lesson-art="bitcoin"]')).not.toBeNull();
    expect(sheet()!.querySelector('[data-guide-who]')).toBeNull();
    expect(sheet()!.textContent).toContain('3 January 2009');
  });

  it('should show the cold open’s lines at a tap on them', () => {
    at(0, 'lesson-01');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.beats"]')!);
    expect(nextBtn()!.dataset.ready).toBe('true');
    expect(useLessonStore.getState().screen).toBe(0);
  });

  it('should open Lesson 5 on the sneak peek: a picture, then the numbered lines, no guide (owner 2026-11-22)', () => {
    at(0, 'lesson-coins');
    renderSheet();
    const peek = getLesson('lesson-coins').cards[0];
    expect(sheet()!.textContent).toContain('What you will learn');
    const items = Array.from(sheet()!.querySelectorAll('ol li')).map((li) => li.textContent);
    expect(items).toEqual(peek.preview);
    expect(sheet()!.querySelector('[data-lesson-art]')).not.toBeNull();
    // Its own graphic, with a guide pointing at it
    expect(sheet()!.querySelector('[data-lesson-art="peekCoins"] [data-mood]')).not.toBeNull();
  });

  it('should show a guide’s chat line by the avatar alone, the name kept for screen readers only', () => {
    // Lesson 2's "One record, many copies": a card with chat lines (the lessons no longer open with one, owner 2026-11-22)
    at(cardScreen('lesson-ownership', 'One record, many copies'), 'lesson-ownership');
    renderSheet();
    const chat = getLesson('lesson-ownership').cards.find(
      (c) => c.title === 'One record, many copies'
    )!.lines!;
    const lines = Array.from(sheet()!.querySelectorAll('p')).filter((p) =>
      /^(Pulin|Berwyn): /.test(p.textContent ?? '')
    );
    expect(lines).toHaveLength(chat.length);
    for (const line of lines) {
      expect(line.querySelector('strong')).toBeNull();
      expect(line.querySelector('[data-guide-who]')).not.toBeNull();
    }
  });

  it('should not move on from an unanswered question', () => {
    at(4, 'lesson-ownership'); // One record, many copies
    renderSheet();
    expect(nextBtn()!.textContent).toBe('Continue →');
    fireEvent.keyDown(sheet()!, { key: 'ArrowRight' });
    expect(useLessonStore.getState().screen).toBe(5); // the moment
    fireEvent.keyDown(sheet()!, { key: 'Enter' });
    expect(useLessonStore.getState().screen).toBe(5);
  });

  // ── Lesson 1 (rewritten 2026-11-16): practice trades, a "Try it" on the chart, then Lesson 2 ──

  it('should hand a card’s practice trade to the tour, then carry on at the next screen', () => {
    at(2, 'lesson-01'); // Buy and Sell
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.practice"]')!);
    expect(navigate).toHaveBeenCalledWith('/dashboard/spot/BTC/USDT');
    expect(useTourStore.getState().activeId).toBe('practice-buy');
    expect(useLessonStore.getState().inTour).toBe(true);
    // The tour ends (finished, skipped or closed): back to the lesson, one screen on
    act(() => useTourStore.getState().close());
    expect(useLessonStore.getState()).toMatchObject({ inTour: false, screen: 3 });
  });

  it('should wait through the look at what just happened after a practice trade, then carry on', () => {
    // Owner 2026-11-17: the trade's last step hands over to its review in the account panel
    at(2, 'lesson-01'); // Buy and Sell
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.practice"]')!);
    act(() => useTourStore.setState({ stepIndex: 4 })); // its last step: place the order
    act(() => useTourStore.getState().next()); // the order placed: on to the review
    expect(useTourStore.getState().activeId).toBe('review-buy');
    expect(useLessonStore.getState()).toMatchObject({ inTour: true, screen: 2 });
    expect(sheet()).toBeNull();
    // Its last step's button, Back to the lesson: the lesson carries on one screen on
    act(() => useTourStore.setState({ stepIndex: 2 }));
    act(() => useTourStore.getState().next());
    expect(useTourStore.getState().activeId).toBeNull();
    expect(useLessonStore.getState()).toMatchObject({ inTour: false, screen: 3 });
  });

  it('should offer Lesson 1’s “Try it” on a phone too, wait through the buy and its look, never the Sell lesson', () => {
    desktop = false;
    at(14, 'lesson-01');
    renderSheet();
    expect(sheet()!.textContent).not.toContain('needs a larger screen');
    fireEvent.click(document.querySelector('[data-guide="lesson.try"]')!);
    expect(useTourStore.getState().activeId).toBe('buy-first-coin');
    // The order placed: the buy hands over to its look at the coin (owner 2026-11-17: never to the
    // Sell lesson, a map stop of its own); the lesson keeps waiting
    act(() =>
      useTourStore.setState({
        stepIndex: tourSteps(getTour('buy-first-coin'), useTourStore.getState().wide).length - 1,
      })
    );
    act(() => useTourStore.getState().next());
    expect(useTourStore.getState().activeId).toBe('review-first-coin');
    expect(useLessonStore.getState()).toMatchObject({ inTour: true, screen: 14 });
    // Its last step: the chain ends, the lesson carries on
    act(() =>
      useTourStore.setState({
        stepIndex: tourSteps(getTour('review-first-coin'), useTourStore.getState().wide).length - 1,
      })
    );
    act(() => useTourStore.getState().next());
    expect(useTourStore.getState().activeId).toBeNull();
    expect(useLessonStore.getState()).toMatchObject({ inTour: false, screen: 15 });
  });

  it('should open the learning path again after Finish for now, but not after Next lesson', () => {
    at(lessonScreens(getLesson('lesson-01')).length - 1, 'lesson-01');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.next-lesson"]')!);
    expect(useTourStore.getState().panelOpen).toBe(false);
    at(lessonScreens(getLesson('lesson-01')).length - 1, 'lesson-01');
    fireEvent.click(finishBtn());
    expect(useLessonStore.getState().activeId).toBeNull();
    expect(useTourStore.getState().panelOpen).toBe(true);
  });

  it('should finish Lesson 1 and open Lesson 2 from its close, on any screen', () => {
    desktop = false;
    at(16, 'lesson-01');
    renderSheet();
    const nextLesson = document.querySelector('[data-guide="lesson.next-lesson"]')!;
    expect(nextLesson.textContent).toBe('Lesson 2: Money nobody controls');
    // With a way on, finishing stays the link under it (only a close with no way on says Finish lesson)
    expect(finishBtn().textContent).toBe('Finish for now');
    fireEvent.click(nextLesson);
    expect(useLessonStore.getState().completed['lesson-01']).toBe(true);
    expect(useLessonStore.getState()).toMatchObject({ activeId: 'lesson-ownership', screen: 0 });
    expect(sheet()!.textContent).toContain('A headline in the first block');
  });

  it('should sum Lesson 1 up in five plain lines and a highlight, with no Read more', () => {
    at(15, 'lesson-01');
    renderSheet();
    expect(document.querySelector('#lesson-heading')!.textContent).toBe('What you learned');
    expect(document.querySelectorAll('[data-guide="lesson.recap"]')).toHaveLength(5);
    expect(sheet()!.textContent).not.toContain('Read more');
    const highlight = document.querySelector('[data-guide="lesson.highlight"]')!;
    expect(highlight.textContent).toContain('Decide when and why before you click.');
    expect(highlight.querySelector('button')).toBeNull();
    expect(nextBtn()!.dataset.ready).toBe('true');
    // The summary's button: the one finish label, in every lesson (owner 2026-11-17)
    expect(nextBtn()!.textContent).toBe('Finish lesson');
    expect(document.querySelector('[data-guide="lesson.back"]')!.textContent).toBe('← Back');
  });

  it('should tease the next lesson on the close, but not on a look back', () => {
    at(16, 'lesson-01');
    renderSheet();
    expect(document.querySelector('[data-guide="lesson.teaser"]')!.textContent).toBe(
      getLesson('lesson-01').teaser
    );
    act(() =>
      useLessonStore.setState({
        returnTo: { lesson: 'lesson-ownership', screen: 3, answers: {}, rating: null },
      })
    );
    expect(document.querySelector('[data-guide="lesson.teaser"]')).toBeNull();
  });

  it('should sum Lesson 2 up in plain points, the why first, with no birth story (owner 2026-11-17)', () => {
    at(15, 'lesson-ownership');
    renderSheet();
    expect(document.querySelector('#lesson-heading')!.textContent).toBe('Why Bitcoin exists');
    // Fact check 2026-11-17: the actual why leads, a fourth point on the same screen
    const points = sheet()!.querySelectorAll('ol li');
    expect(points).toHaveLength(4);
    expect(points[0].textContent).toContain(
      'Bitcoin was made so people can pay each other online without trusting a bank in the middle.'
    );
    expect(sheet()!.textContent).not.toMatch(/Satoshi|Lehman|birth/);
    // Shown at once, nothing staged: the button is ready
    expect(nextBtn()!.dataset.ready).toBe('true');
    expect(nextBtn()!.textContent).toBe('Finish lesson');
  });

  it('should end Lesson 1 on the ribbon, the rating, feedback and the way to Lesson 2', () => {
    at(15, 'lesson-01');
    renderSheet();
    fireEvent.click(nextBtn()!);
    expect(useLessonStore.getState().screen).toBe(16);
    expect(document.querySelector('[data-guide="lesson.finish-line"]')).not.toBeNull();
    expect(document.querySelector('[data-guide="lesson.feedback"]')).not.toBeNull();
    expect(document.querySelectorAll('[data-guide="lesson.rating"]')).toHaveLength(5);
    // The way on comes last on the screen, first in its stack; finishing for now under it
    const next = document.querySelector('[data-guide="lesson.next-lesson"]')!;
    const later = document.querySelector('[data-guide="lesson.finish"]')!;
    expect(next.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const stars = document.querySelector('[data-guide="lesson.rating"]')!;
    expect(stars.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  // ── Lesson 2 (owner 2026-11-08): split from Lesson 1, and it says where a term came from ──

  it('should run Lesson 2’s blockchain piece inside the sheet, and lead to Lesson 3', () => {
    desktop = false;
    at(14, 'lesson-ownership');
    renderSheet();
    expect(sheet()!.textContent).toContain('change a number in an old block');
    expect(screen.queryByText('Show me')).toBeNull();
    act(() => useLessonStore.getState().start('lesson-ownership', 16));
    expect(document.querySelector('[data-guide="lesson.next-lesson"]')!.textContent).toBe(
      'Lesson 3: News, swings and traps'
    );
  });

  it('should show where Lesson 1 taught a term, open that card, and come back', () => {
    at(2, 'lesson-02'); // Big swings, both ways
    renderSheet();
    fireEvent.click(
      document.querySelector('[data-guide="lesson.term"][data-guide-key="volatility"]')!
    );
    const from = document.querySelector('[data-guide="lesson.peek.from"]')!;
    expect(from.textContent).toBe('From Lesson 1: Smaller coins swing harder →');
    fireEvent.click(from);
    expect(useLessonStore.getState()).toMatchObject({ activeId: 'lesson-01', screen: 13 });
    const back = document.querySelector('[data-guide="lesson.return"]')!;
    expect(back.textContent).toBe('← Back to Lesson 3');
    fireEvent.click(back);
    expect(useLessonStore.getState()).toMatchObject({
      activeId: 'lesson-02',
      screen: 2,
      returnTo: null,
    });
    expect(document.querySelector('[data-guide="lesson.return"]')).toBeNull();
  });

  it('should say nothing of the kind for a term first taught on that card', () => {
    at(4, 'lesson-ownership'); // One record, many copies
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.term"][data-guide-key="ledger"]')!);
    expect(document.querySelector('[data-guide="lesson.peek.from"]')).toBeNull();
  });

  it('should discard feedback typed on a look back’s last screen when Esc leads back', async () => {
    signIn();
    at(3, 'lesson-ownership');
    renderSheet();
    act(() => {
      useLessonStore
        .getState()
        .visit('lesson-01', lessonScreens(getLesson('lesson-01')).length - 1);
    });
    type('One keeper');
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() =>
      expect(useLessonStore.getState()).toMatchObject({ activeId: 'lesson-ownership', screen: 3 })
    );
    expect(sendLessonFeedback).not.toHaveBeenCalled();
  });

  it('should close only a term’s peek on Esc, and the lesson on the next Esc', () => {
    at(4, 'lesson-ownership');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.term"][data-guide-key="ledger"]')!);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.querySelector('[data-guide="lesson.peek"]')).toBeNull();
    expect(useLessonStore.getState().activeId).toBe('lesson-ownership');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useLessonStore.getState().activeId).toBeNull();
  });

  it('should keep the feedback box on a last screen with no Back, terms or Read more', () => {
    // afterFeedback.ts relies on it: feedback is only written on a screen whose ways off all go through it
    for (const id of ['lesson-01', 'lesson-ownership', 'lesson-02'] as const) {
      cleanup();
      at(lessonScreens(getLesson(id)).length - 1, id);
      renderSheet();
      expect(document.querySelector('[data-guide="lesson.feedback"]')).not.toBeNull();
      for (const anchor of [
        'lesson.back',
        'lesson.term',
        'lesson.recap',
        'lesson.can-do',
        'lesson.highlight',
        'lesson.next',
      ]) {
        expect(document.querySelector(`[data-guide="${anchor}"]`)).toBeNull();
      }
    }
  });

  it('should hold every way out while feedback is on its way, then finish', async () => {
    signIn();
    let land: (v: object) => void = () => undefined;
    sendLessonFeedback.mockImplementation(() => new Promise((resolve) => (land = resolve)));
    at(16);
    renderSheet();
    type('Slow line');
    fireEvent.click(finishBtn());
    expect(useLessonStore.getState().feedbackStatus).toBe('sending');
    expect(sendBtn().textContent).toBe('Sending…');
    // Locked: what's sent is what the learner sees
    expect(comment().readOnly).toBe(true);
    expect(tag('confusing').disabled).toBe(true);
    // ✕ and Esc wait with it (enabled, so the focus never falls out), and don't undo the Finish
    fireEvent.click(document.querySelector('[data-guide="lesson.close"]')!);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useLessonStore.getState().activeId).toBe('lesson-02');

    await act(async () => land({}));
    expect(useLessonStore.getState().completed['lesson-02']).toBe(true);
    expect(sendLessonFeedback).toHaveBeenCalledTimes(1);
  });

  it('should keep Tab inside the sheet, and leave Esc to the map when it’s open over it', () => {
    at(16);
    renderSheet();
    const sheetEl = document.querySelector<HTMLElement>('[data-guide="lesson.sheet"]')!;
    const focusable = [
      ...sheetEl.querySelectorAll<HTMLElement>('button:not([disabled]), textarea'),
    ];
    focusable.at(-1)!.focus();
    fireEvent.keyDown(sheetEl, { key: 'Tab' });
    expect(document.activeElement).toBe(focusable[0]);
    fireEvent.keyDown(sheetEl, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(focusable.at(-1));

    act(() => useTourStore.setState({ panelOpen: true }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useLessonStore.getState().activeId).toBe('lesson-02');
    act(() => useTourStore.setState({ panelOpen: false }));
  });

  it('should wrap Tab past a Next still waiting for its cold open, and not move on under the map', () => {
    at(0, 'lesson-01');
    renderSheet();
    const sheetEl = document.querySelector<HTMLElement>('[data-guide="lesson.sheet"]')!;
    const x = document.querySelector<HTMLElement>('[data-guide="lesson.close"]')!;
    x.focus();
    // ✕ is the only control Tab can reach while the lines play: it wraps onto itself
    fireEvent.keyDown(sheetEl, { key: 'Tab' });
    expect(document.activeElement).toBe(x);

    act(() => useTourStore.setState({ panelOpen: true }));
    fireEvent.keyDown(window, { key: 'Enter' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(useLessonStore.getState().screen).toBe(0);
    act(() => useTourStore.setState({ panelOpen: false }));
    // The map closed: the sheet takes the focus back
    expect(document.activeElement).toBe(sheetEl);
  });

  it('should close a term’s peek when the lesson changes under it', () => {
    at(4, 'lesson-ownership');
    renderSheet();
    fireEvent.click(document.querySelector('[data-guide="lesson.term"][data-guide-key="ledger"]')!);
    expect(document.querySelector('[data-guide="lesson.peek"]')).not.toBeNull();
    act(() => useLessonStore.getState().visit('lesson-01', 1));
    act(() => useLessonStore.getState().returnBack());
    expect(useLessonStore.getState()).toMatchObject({ activeId: 'lesson-ownership', screen: 4 });
    expect(document.querySelector('[data-guide="lesson.peek"]')).toBeNull();
  });

  it('should keep Lesson 3’s answers through a look back, and offer the way back at its end', () => {
    at(2, 'lesson-02');
    act(() => {
      useLessonStore.setState({ answers: { 5: 0 } });
    });
    renderSheet();
    fireEvent.click(
      document.querySelector('[data-guide="lesson.term"][data-guide-key="volatility"]')!
    );
    fireEvent.click(document.querySelector('[data-guide="lesson.peek.from"]')!);

    // Lesson 1's last screen leads back to Lesson 3, not on to Lesson 2
    const last = lessonScreens(getLesson('lesson-01')).length - 1;
    act(() => useLessonStore.setState({ screen: last }));
    const way = document.querySelector('[data-guide="lesson.next-lesson"]')!;
    expect(way.textContent).toBe('Back to Lesson 3: News, swings and traps');
    expect(screen.queryByText('Finish for now')).toBeNull();
    fireEvent.click(way);
    expect(useLessonStore.getState()).toMatchObject({
      activeId: 'lesson-02',
      screen: 2,
      answers: { 5: 0 },
      finishes: 0,
    });
  });
});
