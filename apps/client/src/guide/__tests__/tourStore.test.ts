import { beforeEach, describe, expect, it } from 'vitest';
import { useLayoutStore } from '@/store/layoutStore';
import { useTourStore } from '@/guide/tourStore';
import { getTour, tourSteps } from '@/guide/tours';

const s = () => useTourStore.getState();

describe('tourStore', () => {
  beforeEach(() => s().reset());

  it('should start at the first step and walk forward and back', () => {
    s().start('primer');
    expect(s().activeId).toBe('primer');
    expect(s().stepIndex).toBe(0);
    s().next();
    s().next();
    expect(s().stepIndex).toBe(2);
    s().back();
    expect(s().stepIndex).toBe(1);
    s().back();
    s().back();
    expect(s().stepIndex).toBe(0);
  });

  it('should hand over to the next chapter and mark the finished one completed', () => {
    s().start('buy-first-coin');
    const last = tourSteps(getTour('buy-first-coin'), true).length;
    for (let i = 0; i < last; i++) s().next();
    expect(s().completed['buy-first-coin']).toBe(true);
    // Its look at the coin bought, never the Sell lesson (owner 2026-11-17)
    expect(s().activeId).toBe('review-first-coin');
    expect(s().stepIndex).toBe(0);
  });

  it('should end the Buy lesson after its look at the coin, with only Buy completed', () => {
    s().start('buy-first-coin');
    for (let i = 0; i < tourSteps(getTour('buy-first-coin'), true).length; i++) s().next();
    for (let i = 0; i < tourSteps(getTour('review-first-coin'), true).length; i++) s().next();
    expect(s().activeId).toBeNull();
    expect(s().completed).toEqual({ 'buy-first-coin': true });
    // The look itself is never saved or counted: one finish, the Buy lesson's
    expect(s().finishes).toBe(1);
  });

  it('should end the primer without handing over (Lesson 1 offers the next step)', () => {
    s().start('primer');
    const last = getTour('primer').steps.length;
    for (let i = 0; i < last; i++) s().next();
    expect(s().completed.primer).toBe(true);
    expect(s().activeId).toBeNull();
  });

  it('should end after the last chapter', () => {
    s().start('sell-and-review');
    // The sell, then its two chapters on what it changed
    for (const id of ['sell-and-review', 'review-sell', 'review-sell-result'] as const) {
      expect(s().activeId).toBe(id);
      for (let i = 0; i < tourSteps(getTour(id), true).length; i++) s().next();
    }
    expect(s().completed['sell-and-review']).toBe(true);
    expect(s().finishes).toBe(1);
    expect(s().activeId).toBeNull();
  });

  it('should close without marking anything completed', () => {
    s().start('buy-first-coin');
    s().next();
    s().close();
    expect(s().activeId).toBeNull();
    expect(s().completed).toEqual({});
  });

  it('should clear a quiz answer when the step changes', () => {
    s().start('sell-and-review');
    s().answerQuiz(1);
    expect(s().quizAnswer).toBe(1);
    s().next();
    expect(s().quizAnswer).toBeNull();
  });

  it('should replace the completed set from the server', () => {
    s().setCompleted(['primer', 'buy-first-coin']);
    expect(s().completed).toEqual({ primer: true, 'buy-first-coin': true });
  });

  it('should run only a phone’s steps when the tour starts on a narrow screen', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    try {
      s().start('practice-buy');
      expect(s().wide).toBe(false);
      const phone = tourSteps(getTour('practice-buy'), false).length;
      for (let i = 0; i < phone - 1; i++) s().next();
      expect(s().activeId).toBe('practice-buy');
      s().next();
      // On to its look at what just happened (2026-11-17), its phone steps too
      expect(s().activeId).toBe('review-buy');
      expect(s().wide).toBe(false);
      for (let i = 0; i < tourSteps(getTour('review-buy'), false).length; i++) s().next();
      expect(s().activeId).toBeNull();
      // A practice trade and its review are no tours of the path: never marked finished or counted
      expect(s().completed).toEqual({});
      expect(s().finishes).toBe(0);
    } finally {
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should keep the step when the screen widens mid-tour, and open the form first when it narrows', () => {
    s().start('buy-first-coin'); // desktop: the side button first
    s().next(); // Market
    const market = tourSteps(getTour('buy-first-coin'), true)[1].id;
    // Rotated to a phone: its form is closed, so back to tapping Buy / Long (review 2026-11-16)
    s().setWide(false);
    expect(tourSteps(getTour('buy-first-coin'), false)[s().stepIndex].anchor).toBe(
      'trade.mobile.buy'
    );
    s().next(); // the form open on the phone: Market
    expect(tourSteps(getTour('buy-first-coin'), false)[s().stepIndex].id).toBe(market);
    // Widened again: the form is docked, so the same step
    s().setWide(true);
    expect(tourSteps(getTour('buy-first-coin'), true)[s().stepIndex].id).toBe(market);
  });

  it('should not skip the phone’s open-the-form step when rotated on a desktop-only step', () => {
    s().start('practice-buy'); // desktop: the side button first (a desktop-only step)
    s().setWide(false);
    expect(tourSteps(getTour('practice-buy'), false)[s().stepIndex].anchor).toBe(
      'trade.mobile.buy'
    );
  });

  it('should run the phone’s own form step when rotated to a phone on a shared step', () => {
    // Desktop: the side button, then a step both sizes share (the form docked, open)
    s().start('practice-buy');
    s().next();
    expect(
      getTour('practice-buy').steps.find(
        (st) => st.id === tourSteps(getTour('practice-buy'), true)[1].id
      )?.screen
    ).toBeUndefined();
    // On a phone that form is closed: back to tapping Buy / Long
    s().setWide(false);
    expect(tourSteps(getTour('practice-buy'), false)[s().stepIndex].anchor).toBe(
      'trade.mobile.buy'
    );
  });

  it('should not replay the phone’s form step when it was already done in this run', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    try {
      s().start('practice-buy'); // a phone: Tap Buy / Long first
      s().next(); // the form open: Market
      const market = tourSteps(getTour('practice-buy'), false)[s().stepIndex].id;
      s().setWide(true); // rotated to landscape
      s().setWide(false); // and back: the form step was done, so the same step
      expect(tourSteps(getTour('practice-buy'), false)[s().stepIndex].id).toBe(market);
    } finally {
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should stay put when rotated with a step its list does not hold', () => {
    s().start('practice-buy');
    useTourStore.setState({ stepIndex: 40 }); // a stale index
    s().setWide(false);
    expect(s().stepIndex).toBe(tourSteps(getTour('practice-buy'), false).length - 1);
  });

  it('should not replay the phone’s form step after Back to a desktop-only step', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    try {
      s().start('buy-first-coin'); // portrait: Tap Buy / Long
      s().next(); // the form open: Market
      s().setWide(true); // landscape: Market
      s().back(); // the desktop-only side-button step
      s().setWide(false); // portrait again: not Tap Buy / Long a second time
      expect(tourSteps(getTour('buy-first-coin'), false)[s().stepIndex].anchor).not.toBe(
        'trade.mobile.buy'
      );
    } finally {
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should not go back onto the phone’s form step once it was done', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    try {
      s().start('practice-buy'); // a phone: Tap Buy / Long
      s().next(); // the form open: Market
      s().back(); // nothing earlier to go back to but the form step: stays
      expect(tourSteps(getTour('practice-buy'), false)[s().stepIndex].anchor).not.toBe(
        'trade.mobile.buy'
      );
      s().next();
      const third = s().stepIndex;
      s().back(); // an ordinary step back still works
      expect(s().stepIndex).toBe(third - 1);
    } finally {
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should close a tour that has no step for the screen size it is rotated to', () => {
    s().start('practice-buy');
    // A tour with desktop steps only (none today: every tour shares steps)
    const tour = getTour('practice-buy');
    const saved = tour.steps;
    (tour as { steps: typeof saved }).steps = saved.filter((st) => st.screen === 'desktop');
    try {
      s().setWide(false);
      expect(s().activeId).toBeNull();
    } finally {
      (tour as { steps: typeof saved }).steps = saved;
    }
  });

  it('should close a tour that needs a larger screen when the screen narrows to a phone', () => {
    s().setWide(true);
    s().start('primer'); // not phone-ready
    s().setWide(false);
    expect(s().activeId).toBeNull();
    // Closed by the app, which the lesson tells apart from the learner's own close
    expect(s().closedForSize).toBe(true);
    s().start('primer');
    expect(s().closedForSize).toBe(false);
  });

  it('should never hand over to a next chapter that needs a larger screen on a phone', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    const tour = getTour('buy-first-coin');
    const saved = tour.next;
    (tour as { next?: typeof saved }).next = 'primer' as never; // a chain to a desktop-only tour
    try {
      s().setWide(false);
      s().start('buy-first-coin');
      useTourStore.setState({ stepIndex: tourSteps(tour, false).length - 1 });
      s().next();
      expect(s().activeId).toBeNull();
      expect(s().completed['buy-first-coin']).toBe(true);
    } finally {
      (tour as { next?: typeof saved }).next = saved;
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should bring back an untapped Buy / Long step after a rotation and back', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
    try {
      s().start('practice-buy');
      const at = () => tourSteps(getTour('practice-buy'), s().wide)[s().stepIndex];
      const first = at();
      expect(first.screen).toBe('phone'); // tap Buy / Long, not tapped yet
      s().setWide(true);
      s().setWide(false);
      expect(at().id).toBe(first.id);
    } finally {
      // @ts-expect-error -- jsdom has no matchMedia: back to that
      delete window.matchMedia;
    }
  });

  it('should clear a quiz answer when a rotation moves the tour to another step', () => {
    s().setWide(true);
    s().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 2, quizAnswer: 1 });
    s().setWide(false);
    expect(s().quizAnswer).toBeNull();
  });

  it('should keep a quiz answer when a rotation leaves the tour on the same step', () => {
    s().setWide(true);
    s().start('review-sell-result');
    // The quiz is shared by both sizes: answered, then rotated
    const quizAt = tourSteps(getTour('review-sell-result'), true).findIndex(
      (st) => st.kind === 'quiz'
    );
    expect(quizAt).toBeGreaterThan(-1);
    useTourStore.setState({ stepIndex: quizAt, quizAnswer: 1 });
    s().setWide(false);
    expect(s().quizAnswer).toBe(1);
  });

  describe('Name your price (UX spec 2026-12-19)', () => {
    const setInterval = (interval: string) =>
      useLayoutStore.setState((st) => ({
        panes: st.panes.map((p, i) => (i === st.activePane ? { ...p, interval } : p)) as never,
      }));

    it('should keep the tour’s order in memory only, and forget it on start and on close', () => {
      s().start('name-your-price');
      s().setTourOrder({ id: 'o1', price: 61_200 });
      expect(s().tourOrder).toEqual({ id: 'o1', price: 61_200 });
      s().start('name-your-price');
      expect(s().tourOrder).toBeNull();
      s().setTourOrder({ id: 'o2', price: 1 });
      s().close();
      expect(s().tourOrder).toBeNull();
    });

    it('should chain the four chapters, keep the order across them and forget it at the end', () => {
      setInterval('1m');
      s().start('name-your-price');
      s().setTourOrder({ id: 'o1', price: 61_200 });
      const run = (id: Parameters<typeof getTour>[0]) => {
        for (let i = 0; i < tourSteps(getTour(id), true).length; i++) s().next();
      };
      run('name-your-price');
      expect(s().activeId).toBe('name-your-price-see');
      expect(s().completed['name-your-price']).toBe(true);
      expect(s().tourOrder?.id).toBe('o1');
      run('name-your-price-see');
      run('name-your-price-move');
      expect(s().activeId).toBe('name-your-price-cancel');
      run('name-your-price-cancel');
      expect(s().activeId).toBeNull();
      expect(s().tourOrder).toBeNull();
      // Only the first chapter is saved and counted
      expect(s().completed).toEqual({ 'name-your-price': true });
      expect(s().finishes).toBe(1);
    });

    it('should not show a skipped step after a rotation', () => {
      setInterval('1d');
      s().start('name-your-price-see');
      const first = tourSteps(getTour('name-your-price-see'), true)[s().stepIndex];
      expect(first.skipIf).toBeUndefined();
      s().setWide(false);
      const steps = tourSteps(getTour('name-your-price-see'), false);
      expect(steps[s().stepIndex].skipIf).toBeUndefined();
    });

    it('should skip the time menu steps when the chart is already on 1d, and not otherwise', () => {
      setInterval('1d');
      s().start('name-your-price-see');
      expect(s().stepIndex).toBe(2);
      setInterval('1h');
      s().start('name-your-price-see');
      expect(s().stepIndex).toBe(0);
      s().next();
      expect(s().stepIndex).toBe(1);
      // The skip also applies when handed over from chapter 1
      setInterval('1d');
      s().start('name-your-price');
      for (let i = 0; i < tourSteps(getTour('name-your-price'), true).length; i++) s().next();
      expect(s().activeId).toBe('name-your-price-see');
      expect(s().stepIndex).toBe(2);
      // Back never lands on a skipped step
      s().back();
      expect(s().stepIndex).toBe(2);
    });

    it('should show a card for an order that filled, left, or filled at once', () => {
      s().start('name-your-price-move');
      s().setInterrupt('filled');
      expect(s().interrupt).toBe('filled');
      s().close();
      expect(s().interrupt).toBeNull();
      s().start('name-your-price');
      s().finishWith('filled-at-once');
      // The order was placed, so the stop counts as done, and the card shows
      expect(s().interrupt).toBe('filled-at-once');
      expect(s().completed['name-your-price']).toBe(true);
      expect(s().finishes).toBe(1);
      // Start again clears the card
      s().start('name-your-price');
      expect(s().interrupt).toBeNull();
    });
  });
});
