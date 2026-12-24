import { describe, expect, it } from 'vitest';
import { isGuideAnchor } from '@/lib/guideAnchors';
import {
  TOUR_IDS,
  TOURS,
  getTour,
  isTourId,
  PATH_REVIEW_IDS,
  PATH_REVIEWS,
  PRACTICE_REVIEW_IDS,
  PRACTICE_REVIEWS,
  PRACTICE_TOURS,
  PRACTICE_TOUR_IDS,
  tourSteps,
  backIndex,
  isSwapTour,
  ORDER_KEY,
  stepKey,
  stepSkipped,
  firstShownFrom,
  isNameYourPriceTour,
  type TourId,
} from '@/guide/tours';

describe('tours', () => {
  it('should define every tour id once', () => {
    expect(TOURS.map((t) => t.id)).toEqual([...TOUR_IDS]);
    expect(isTourId('primer')).toBe(true);
    expect(isTourId('nope')).toBe(false);
  });

  for (const tour of [...TOURS, ...PRACTICE_TOURS, ...PRACTICE_REVIEWS, ...PATH_REVIEWS]) {
    describe(tour.id, () => {
      it('should have at most five steps on each screen size (completion falls fast past five)', () => {
        for (const wide of [true, false]) {
          expect(tourSteps(tour, wide).length).toBeGreaterThan(0);
          expect(tourSteps(tour, wide).length).toBeLessThanOrEqual(5);
        }
      });

      it('should number its steps <id>.1, <id>.2, … in order, phone-only steps from 51', () => {
        // Phone-only steps numbered apart, so adding one never renumbers stored steps (2026-11-16)
        const main = tour.steps.filter((s) => s.screen !== 'phone');
        const phone = tour.steps.filter((s) => s.screen === 'phone');
        expect(main.map((s) => s.id)).toEqual(main.map((_, i) => `${tour.id}.${i + 1}`));
        expect(phone.map((s) => s.id)).toEqual(phone.map((_, i) => `${tour.id}.${51 + i}`));
      });

      it('should use registered anchors only and give every step text', () => {
        for (const s of tour.steps) {
          if (s.anchor) expect(isGuideAnchor(s.anchor), s.id).toBe(true);
          if (s.doneWhenEmpty) expect(isGuideAnchor(s.doneWhenEmpty), s.id).toBe(true);
          expect(s.text.trim().length, s.id).toBeGreaterThan(0);
        }
      });

      it('should point a click or type step at a control, and a quiz at a right answer', () => {
        for (const s of tour.steps) {
          if (s.kind === 'click' || s.kind === 'type') expect(s.anchor, s.id).toBeTruthy();
          if (s.kind === 'quiz') {
            expect(s.quiz, s.id).toBeTruthy();
            expect(s.quiz!.correct).toBeGreaterThanOrEqual(0);
            expect(s.quiz!.correct).toBeLessThan(s.quiz!.options.length);
          }
        }
      });

      it('should start on a dashboard path and chain only to a known tour', () => {
        expect(tour.startUrl).toMatch(/^\/dashboard\//);
        // A path tour or a practice trade chains only to its own look at what it changed (owner
        // 2026-11-17: one job per practical lesson, never on to another lesson)
        if (tour.next) {
          expect(isTourId(tour.next), tour.id).toBe(false);
          expect(
            [...PRACTICE_REVIEW_IDS, ...PATH_REVIEW_IDS] as readonly string[],
            tour.id
          ).toContain(tour.next);
        }
      });
    });
  }

  it('should end the primer alone, and never hand one practical lesson over to another (owner 2026-11-17)', () => {
    expect(getTour('primer').next).toBeUndefined();
    // Buy buys, then a look at the coin; Sell sells, then two chapters on what it changed
    expect(getTour('buy-first-coin').next).toBe('review-first-coin');
    expect(getTour('review-first-coin').next).toBeUndefined();
    expect(getTour('sell-and-review').next).toBe('review-sell');
    expect(getTour('review-sell').next).toBe('review-sell-result');
    expect(getTour('review-sell-result').next).toBeUndefined();
    // No Buy text sends the learner to a next tour
    for (const st of getTour('buy-first-coin').steps)
      expect(st.text, st.id).not.toMatch(/next tour/);
  });

  it('should walk the fee practice through a $100 buy, then its Commission and the network fee (owner 2026-11-28)', () => {
    const fee = getTour('find-the-fee');
    expect(fee.next).toBe('review-fee');
    expect(getTour('review-fee').next).toBeUndefined();
    expect(fee.phoneReady).toBe(true);
    expect(fee.steps.find((s) => s.kind === 'type')?.suggest).toBe('100');
    // The order's step says what to do when the form refuses the order: never a dead end. Skip
    // first, then sell (a sell during the step would finish the stop), and no reset advice
    const note = tourSteps(fee, true).at(-1)!.liveNote!;
    expect(note).toContain(`then start “${fee.title}” again from the learning map.`);
    expect(note).toMatch(/Press Skip tour.*sell some coin/);
    // A phone closes the form on an accepted order, so the note says that too
    expect(note).toMatch(/on a small screen the form closing/);
    expect(note).not.toMatch(/reset/i);
    expect(tourSteps(fee, true).at(-1)!.text).toMatch(/Next, we find what it cost you/);
    expect(getTour('review-fee').steps.map((s) => [s.kind, s.anchor, s.key])).toEqual([
      ['click', 'account.tab', 'orderhistory'],
      // No key: the newest row, the buy
      ['observe', 'order-history.row', undefined],
      ['observe', 'order-history.row.commission', undefined],
      ['observe', undefined, undefined],
      ['quiz', undefined, undefined],
    ]);
    const steps = getTour('review-fee').steps;
    // The column hidden: its step says how to bring it back
    expect(steps[2].missingHint).toMatch(/Customize columns/);
    // Spot's fee is taken in the coin bought: 0.1% of $100 is about 10 cents
    expect(steps[2].text).toMatch(/taken in the coin: 0\.1%.*about 10 cents/);
    // The contrast: a network fee moves crypto on a blockchain, which a practice order never does
    expect(steps[3].text).toMatch(/network fee, from Lesson 9.*moved nothing on a blockchain/);
    // Fact check 2026-11-28: a taker took a waiting offer; the exchange sets its own withdrawal fee
    expect(steps[2].text).toMatch(/Taker means your order took an offer already waiting/);
    const quiz = steps[4].quiz!;
    expect(quiz.explain).toMatch(
      /as a withdrawal fee, which may be different from the network cost/
    );
    expect(quiz.options[quiz.correct]).toMatch(/trading fee for the buy, and a network fee/);
  });

  it('should walk the practice swap: connect, swap, then the Wallet tab and the revoke (owner 2026-11-28)', () => {
    const chain = ['try-a-swap', 'review-swap', 'review-swap-clean'] as const;
    expect(getTour('try-a-swap').next).toBe('review-swap');
    expect(getTour('review-swap').next).toBe('review-swap-clean');
    expect(getTour('review-swap-clean').next).toBeUndefined();
    for (const id of chain) {
      expect(getTour(id).phoneReady, id).toBe(true);
      expect(isSwapTour(id), id).toBe(true);
      for (const s of getTour(id).steps) {
        if (s.clickAnchor) expect(isGuideAnchor(s.clickAnchor), s.id).toBe(true);
      }
    }
    expect(isSwapTour('find-the-fee')).toBe(false);
    expect(isSwapTour(null)).toBe(false);
    const where = (id: (typeof chain)[number]) =>
      getTour(id).steps.map((s) => [s.kind, s.anchor, s.clickAnchor ?? s.key]);
    expect(where('try-a-swap')).toEqual([
      ['click', 'swap.connect', undefined],
      ['click', 'swap.offer', 'swap.review'],
      ['click', 'swap.request', 'swap.sign'],
      ['click', 'swap.request', 'swap.sign'],
    ]);
    // What just happened, then the clean-up, both on the Wallet tab (the owner's condition)
    expect(where('review-swap')).toEqual([
      ['click', 'swap.tab', 'wallet'],
      ['observe', 'swap.balances', undefined],
      ['observe', 'swap.receipt', undefined],
      ['observe', 'swap.permissions', undefined],
      ['click', 'swap.permissions', 'swap.revoke'],
    ]);
    expect(where('review-swap-clean')).toEqual([
      ['click', 'swap.request', 'swap.sign'],
      ['observe', 'swap.permissions', undefined],
    ]);
    // No Revoke button left (one pressed early): the step says how to leave
    expect(getTour('review-swap').steps.at(-1)!.text).toMatch(
      /No Revoke button left\? Press Skip tour/
    );
    // 🔐 It says up front that nothing is real and no address or secret words are asked for
    expect(getTour('try-a-swap').steps[0].text).toMatch(
      /nothing here is real.*never asks for your recovery phrase.*does not let the app take your tokens/
    );
  });

  it('should never go back to a wallet action already done, nor tell anyone to leave over a tab (review 2026-11-28)', () => {
    const main = getTour('try-a-swap').steps;
    expect(main.every((s) => s.once)).toBe(true);
    const done = main.map((s) => s.id);
    for (let i = 0; i < main.length; i++) expect(backIndex(main, i, done)).toBeNull();
    const look = getTour('review-swap').steps;
    expect(look.map((s) => !!s.once)).toEqual([false, false, false, false, true]);
    // Reading steps may be reread
    expect(backIndex(look, 3, [look[0].id, look[1].id, look[2].id])).toBe(2);
    const clean = getTour('review-swap-clean').steps;
    expect(backIndex(clean, 1, [clean[0].id])).toBeNull();
    expect(main.slice(0, 2).map((s) => s.missingHint)).toEqual([
      'Open the App tab.',
      'Open the App tab.',
    ]);
  });

  it('should keep the lessons’ looks out of the saved, reported tours, on the lesson’s own page, on phones too', () => {
    expect(PATH_REVIEWS.map((t) => t.id)).toEqual([...PATH_REVIEW_IDS]);
    for (const t of PATH_REVIEWS) {
      expect(isTourId(t.id), t.id).toBe(false);
      expect(t.phoneReady, t.id).toBe(true);
      expect(t.startUrl, t.id).toBe('/dashboard/spot/BTC/USDT');
      // A lesson of the map ends with Finish (the default), never "Back to the lesson"
      expect(t.steps.at(-1)!.nextLabel, t.id).not.toBe('Back to the lesson');
    }
    // The middle chapter's last button carries on
    expect(getTour('review-sell').steps.at(-1)!.nextLabel).toBe('Next →');
  });

  it('should walk the Buy lesson through the coin bought in the words of a card’s practice buy (one source)', () => {
    const look = (id: 'review-buy' | 'review-first-coin') =>
      getTour(id).steps.map((st) => [st.kind, st.anchor, st.key, st.text, st.missingHint]);
    expect(look('review-first-coin')).toEqual(look('review-buy'));
    expect(getTour('review-buy').steps.at(-1)!.nextLabel).toBe('Back to the lesson');
    // "Done": the map's lesson ends there, and from Lesson 1's Try it hands back to the lesson
    expect(getTour('review-first-coin').steps.at(-1)!.nextLabel).toBe('Done');
    // The order's step says a look comes next
    expect(getTour('buy-first-coin').steps.at(-1)!.text).toMatch(/Next, a quick look/);
  });

  it('should walk the Sell lesson through Assets, Order History, Realized P&L and Balance History (owner 2026-11-17)', () => {
    const where = (id: 'sell-and-review' | 'review-sell' | 'review-sell-result') =>
      getTour(id).steps.map((st) => [st.kind, st.anchor, st.key]);
    expect(where('sell-and-review')).toEqual([
      ['click', 'account.tab', 'assets'],
      ['click', 'assets.row.sell', 'BTC'],
      ['click', 'trade.submit', undefined],
    ]);
    expect(where('review-sell')).toEqual([
      ['observe', 'assets.row', 'USDT'],
      ['click', 'account.tab', 'orderhistory'],
      // No key: the newest row, the sell (orders are listed newest first)
      // (Commission is named in the row's step: that column can be hidden, so no step of its own)
      ['observe', 'order-history.row', undefined],
    ]);
    expect(where('review-sell-result')).toEqual([
      ['observe', 'account.summary.realized-pnl', undefined],
      ['click', 'account.tab', 'balancehistory'],
      ['observe', 'balance-history.row', undefined],
      ['observe', undefined, undefined],
      ['quiz', undefined, undefined],
    ]);
    // The columns named as the panel labels them
    const text = (id: 'review-sell' | 'review-sell-result') =>
      getTour(id)
        .steps.map((st) => st.text)
        .join(' ');
    for (const label of ['Side', 'Type', 'Qty', 'Fill Price', 'Status', 'Commission'])
      expect(text('review-sell')).toContain(label);
    for (const label of ['Realized P&L', 'Balance Before', 'Balance After', 'Action'])
      expect(text('review-sell-result')).toContain(label);
    expect(text('review-sell')).toMatch(
      /its row is gone \(unless some is still held for an order\)/
    );
    // The fees' lesson and the check stay at the end
    expect(getTour('review-sell-result').steps.at(-1)!.text).toBe('Check yourself');
  });

  it('should tell a learner with no Bitcoin to buy some first, naming the Buy lesson (owner 2026-11-17)', () => {
    const sell = getTour('sell-and-review').steps.find((st) => st.anchor === 'assets.row.sell')!;
    expect(sell.missingHint).toContain(`“${getTour('buy-first-coin').title}” on the learning map`);
    expect(sell.missingHint).toMatch(/You need some to sell/);
  });

  it('should teach going long, a position, closing it and taking a profit (the benchmark gaps)', () => {
    const buy = tourSteps(getTour('buy-first-coin'), true);
    // The Sell lesson with its look at the result (chained chapters)
    const sell = (['sell-and-review', 'review-sell', 'review-sell-result'] as const).flatMap((id) =>
      tourSteps(getTour(id), true)
    );
    expect(buy[0].text).toMatch(/Buy if you expect the price to rise, Sell to get out/);
    expect(buy[0].text).toMatch(/going long/);
    expect(buy.at(-1)!.text).toMatch(/You now hold a position: \$100 of Bitcoin, long/);
    expect(buy.at(-1)!.text).toMatch(/until you close it by selling/);
    expect(sell.map((s) => s.text).join(' ')).toMatch(/closes your position/);
    expect(sell.map((s) => s.text).join(' ')).toMatch(/taken a profit/);
  });

  it('should not assume the sell tour sells exactly $100 (a practice buy may come first)', () => {
    // Lesson 1's practice buy and its Try both buy $100 of Bitcoin (review 2026-11-16)
    const text = (['sell-and-review', 'review-sell', 'review-sell-result'] as const)
      .flatMap((id) => getTour(id).steps.map((st) => st.text))
      .join(' ');
    expect(text).not.toMatch(/\$100/);
    expect(text).toMatch(/Selling all of your Bitcoin closes your position/);
  });

  it('should have the buy tour type dollars, not coins', () => {
    const steps = getTour('buy-first-coin').steps;
    expect(steps.some((s) => s.anchor === 'trade.amount-unit' && s.key === 'usdt')).toBe(true);
    expect(steps.find((s) => s.kind === 'type')?.suggest).toBe('100');
  });

  it('should open the order form from the phone’s bar on a phone, and from the side button on a larger screen (owner 2026-11-16)', () => {
    const trades = (['practice-buy', 'practice-long', 'practice-short'] as const).map(getTour);
    const exits = (['practice-stop', 'practice-exits', 'practice-limit'] as const).map(getTour);
    for (const tour of [getTour('buy-first-coin'), getTour('find-the-fee'), ...trades, ...exits]) {
      expect(tourSteps(tour, false)[0].anchor, tour.id).toMatch(/^trade\.mobile\./);
      expect(tourSteps(tour, true)[0].anchor, tour.id).toMatch(/^trade\.side\./);
      expect(tour.phoneReady, tour.id).toBe(true);
    }
    // The primer's hover steps need a pointer: no phone path
    expect(getTour('primer').phoneReady).toBeUndefined();
  });

  it('should keep practice out of the saved, reported tours, each chain ending back in the lesson', () => {
    expect(PRACTICE_TOURS.map((t) => t.id)).toEqual([...PRACTICE_TOUR_IDS]);
    expect(PRACTICE_REVIEWS.map((t) => t.id)).toEqual([...PRACTICE_REVIEW_IDS]);
    // Owner 2026-11-17: after the trade, a look at what just happened, then the lesson
    const chain = (id: TourId): TourId[] => {
      const next = getTour(id).next;
      return next ? [id, ...chain(next)] : [id];
    };
    expect(PRACTICE_TOURS.map((t) => chain(t.id))).toEqual([
      ['practice-buy', 'review-buy'],
      ['practice-long', 'review-long'],
      ['practice-short', 'review-short'],
      ['practice-stop', 'practice-stop-set', 'review-stop'],
      ['practice-exits', 'practice-exits-set', 'review-exits'],
      ['practice-limit', 'review-limit'],
      ['practice-indicator'],
      ['practice-journal'],
      ['practice-fib'],
    ]);
    for (const t of [...PRACTICE_TOURS, ...PRACTICE_REVIEWS]) expect(isTourId(t.id)).toBe(false);
    for (const t of PRACTICE_TOURS) {
      for (const id of chain(t.id)) {
        // On the same page all the way, on phones too
        expect(getTour(id).startUrl, id).toBe(t.startUrl);
        expect(getTour(id).phoneReady, id).toBe(true);
      }
      const last = getTour(chain(t.id).at(-1)!).steps.at(-1)!;
      expect(last.nextLabel, t.id).toBe('Back to the lesson');
    }
    // On Ethereum: one position per symbol, so a short on Bitcoin would only close the practice long
    expect(getTour('practice-long').startUrl).toBe('/dashboard/usdt/BTCUSDT');
    expect(getTour('practice-short').startUrl).toBe('/dashboard/usdt/ETHUSDT');
    expect(tourSteps(getTour('practice-short'), false)[0].anchor).toBe('trade.mobile.sell');
  });

  it('should put a stop, and both exits, on a $100 buy and look at them waiting', () => {
    const where = (id: TourId) =>
      tourSteps(getTour(id), true).map((s) => [s.kind, s.anchor, s.valid ?? s.key]);
    expect(where('practice-stop-set')).toEqual([
      ['click', 'trade.sl.enable', undefined],
      ['type', 'trade.sl.price', 'stop-below'],
      ['click', 'trade.submit', undefined],
    ]);
    expect(where('practice-exits-set')).toEqual([
      ['click', 'trade.tp.enable', undefined],
      ['type', 'trade.tp.price', 'target-above'],
      ['click', 'trade.sl.enable', undefined],
      ['type', 'trade.sl.price', 'stop-below'],
      ['click', 'trade.submit', undefined],
    ]);
    for (const id of ['review-stop', 'review-exits'] as const) {
      expect(where(id)).toEqual([
        ['click', 'account.tab', 'orders'],
        ['observe', 'orders.row', undefined],
        ['click', 'account.tab', 'assets'],
        ['observe', 'assets.row.locked', 'BTC'],
      ]);
    }
  });

  it('should place a limit buy that waits, then cancel that order only', () => {
    const place = tourSteps(getTour('practice-limit'), true);
    expect(place.find((s) => s.anchor === 'trade.price')?.valid).toBe('limit-buy-below');
    expect(place.at(-1)!.placesOrder).toBe(true);
    const cancel = getTour('review-limit').steps.find((s) => s.anchor === 'orders.row.cancel')!;
    expect([cancel.key, cancel.doneWhenOrderGone]).toEqual([ORDER_KEY, true]);
    expect(isNameYourPriceTour('practice-limit')).toBe(true);
    expect(isNameYourPriceTour('review-limit')).toBe(true);
  });

  it('should add the line, save a note and draw the two clicks without placing an order', () => {
    for (const id of ['practice-indicator', 'practice-journal', 'practice-fib'] as const) {
      for (const s of getTour(id).steps) expect(s.anchor, s.id).not.toMatch(/^trade\./);
    }
    const steps = (id: TourId, wide: boolean) =>
      tourSteps(getTour(id), wide).map((s) => [s.anchor, s.key]);
    expect(steps('practice-indicator', true).slice(2, 4)).toEqual([
      ['indicator.menu', undefined],
      ['indicator.option', 'sma'],
    ]);
    expect(getTour('practice-journal').steps.some((s) => s.doneWhenNoteSaved)).toBe(true);
    // A phone shows the drawing tools first
    expect(steps('practice-fib', false)[0]).toEqual(['toolbar.toggle', undefined]);
    expect(steps('practice-fib', true)[0]).toEqual(['toolbar.menu', 'fib-gann']);
    expect(steps('practice-fib', true).map(([a]) => a)).toEqual([
      'toolbar.menu',
      'toolbar.subtool',
      'pane.chart',
      'pane.chart',
    ]);
  });

  it('should go back past a phone step already done, and nowhere when only it is behind', () => {
    const phone = tourSteps(getTour('practice-buy'), false);
    const tap = phone[0].id; // Tap Buy / Long
    expect(backIndex(phone, 1, [tap])).toBeNull();
    expect(backIndex(phone, 1, [])).toBe(0); // not done in this run: it may be shown again
    expect(backIndex(phone, 2, [tap])).toBe(1);
    expect(backIndex(phone, 0, [])).toBeNull();
  });

  it('should show what each practice trade changed in the account panel (owner 2026-11-17)', () => {
    const where = (id: 'review-buy' | 'review-long' | 'review-short') =>
      getTour(id).steps.map((st) => [st.kind, st.anchor, st.key]);
    // The coin bought: the Assets tab, Bitcoin's row, its unrealized PnL
    expect(where('review-buy')).toEqual([
      ['click', 'account.tab', 'assets'],
      ['observe', 'assets.row', 'BTC'],
      ['observe', 'assets.row.upnl', 'BTC'],
    ]);
    // The open long and the open short: the Positions tab, the position's row
    expect(where('review-long')).toEqual([
      ['click', 'account.tab', 'positions'],
      ['observe', 'positions.row', 'linear:BTCUSDT'],
    ]);
    expect(where('review-short')).toEqual([
      ['click', 'account.tab', 'positions'],
      ['observe', 'positions.row', 'linear:ETHUSDT'],
    ]);
    expect(getTour('review-short').steps.at(-1)!.text).toMatch(/grows when the price falls/);
    // Fact check 2026-11-17: the fee in the coin and in Avg cost; PnL before the selling fee
    const buy = getTour('review-buy').steps.map((st) => st.text);
    expect(buy[1]).toBe(
      'This row is your Bitcoin. You paid $100; you hold a little less (about $99.90 of Bitcoin) because Spot’s 0.1% fee is taken in the coin. Avg cost is what you paid per coin, fee included, so a little above the price you bought at.'
    );
    expect(buy[2]).toMatch(
      /^Unrealized PnL is what you’d gain or lose if you sold right now, before the selling fee\. It changes/
    );
    // The long's P&L follows the Mark Price, not every tick
    const long = getTour('review-long').steps.at(-1)!.text;
    expect(long).toMatch(/Unrealized P&L moves with the Mark Price\./);
    for (const id of ['review-long', 'review-short'] as const) {
      const last = getTour(id).steps.at(-1)!.text;
      expect(last, id).not.toMatch(/every tick/);
      // One phrase for closing a position, as Lesson 1 says it (fact check 2026-11-17)
      expect(last, id).toMatch(/with the ✕ \(Close\) at the end of the row\.$/);
    }
    // The trade's last step says a look comes next, not that the lesson carries on
    for (const id of ['practice-buy', 'practice-long', 'practice-short'] as const)
      expect(getTour(id).steps.at(-1)!.text, id).toMatch(/Next, a quick look/);
  });

  describe('Name your price (UX spec 2026-12-19)', () => {
    const CHAIN = [
      'name-your-price',
      'name-your-price-see',
      'name-your-price-move',
      'name-your-price-cancel',
    ] as const;

    it('should be a saved path tour, chained to three chapters that are never saved or reported', () => {
      expect(TOUR_IDS).toContain('name-your-price');
      for (const id of CHAIN.slice(1)) {
        expect(PATH_REVIEW_IDS).toContain(id);
        expect((TOUR_IDS as readonly string[]).includes(id)).toBe(false);
      }
      CHAIN.slice(0, 3).forEach((id, i) => expect(getTour(id).next).toBe(CHAIN[i + 1]));
      expect(getTour('name-your-price-cancel').next).toBeUndefined();
    });

    it('should keep every step to 40 words, every chapter to five steps, phones from id 51', () => {
      for (const id of CHAIN) {
        const tour = getTour(id);
        expect(tour.phoneReady).toBe(true);
        for (const wide of [true, false]) {
          const steps = tourSteps(tour, wide);
          expect(steps.length).toBeLessThanOrEqual(5);
          for (const st of steps) {
            for (const text of [st.text, st.touchText, st.alt?.text].filter(Boolean) as string[]) {
              expect(text.split(/\s+/).length, st.id).toBeLessThanOrEqual(40);
            }
          }
        }
        for (const st of tour.steps) {
          const n = Number(st.id.split('.')[1]);
          expect(st.screen === 'phone' ? n > 50 : n <= 50).toBe(true);
        }
      }
    });

    it('should use registered anchors only, and the order sentinel only on the order’s own controls', () => {
      for (const id of CHAIN) {
        for (const st of getTour(id).steps) {
          const anchors = [
            st.anchor,
            st.clickAnchor,
            st.doneWhenVisible,
            st.doneWhenEmpty,
            ...(st.alt?.anchors.map((a) => a.anchor) ?? []),
          ].filter(Boolean) as string[];
          for (const a of anchors) expect(isGuideAnchor(a), `${st.id}: ${a}`).toBe(true);
          const keys = [st.key, ...(st.alt?.anchors.map((a) => a.key) ?? [])];
          if (keys.includes(ORDER_KEY)) {
            expect(
              anchors.some((a) => a === 'chart.order-line' || a.startsWith('orders.row'))
            ).toBe(true);
          }
        }
      }
    });

    it('should open the form from the bar on a phone and from Buy on a desktop, then Limit, price, amount, Place', () => {
      const phone = tourSteps(getTour('name-your-price'), false).map((st) => st.anchor);
      const desktop = tourSteps(getTour('name-your-price'), true).map((st) => st.anchor);
      expect(phone).toEqual([
        'trade.mobile.buy',
        'trade.type.limit',
        'trade.price',
        'trade.amount',
        'trade.submit',
      ]);
      expect(desktop).toEqual([
        'trade.side.buy',
        'trade.type.limit',
        'trade.price',
        'trade.amount',
        'trade.submit',
      ]);
      const place = getTour('name-your-price').steps.at(-1)!;
      expect(place).toMatchObject({ doneWhenEmpty: 'trade.amount', placesOrder: true });
    });

    it('should have a drag step with the pencil route always offered, and a Confirm step that waits on the price', () => {
      const [drag, confirm] = getTour('name-your-price-move').steps;
      expect(drag).toMatchObject({ kind: 'drag', anchor: 'chart.order-line', key: ORDER_KEY });
      expect(drag.doneWhenVisible).toBe('chart.amend');
      expect(drag.doneWhenOrderMoved).toBe(true);
      expect(drag.touchText).toMatch(/hold/);
      expect(drag.alt?.label).toBe('Use the pencil instead');
      expect(confirm).toMatchObject({
        clickAnchor: 'chart.amend.confirm',
        doneWhenOrderMoved: true,
      });
    });

    it('should never claim the $100 stays set aside after a move, and end on waiting being normal', () => {
      for (const st of getTour('name-your-price-move').steps) expect(st.text).not.toMatch(/\$100/);
      expect(getTour('name-your-price-cancel').steps.at(-1)!.text).toMatch(/Waiting is normal/);
    });

    it('should resolve the order sentinel in one place, and skip the time menu on 1d', () => {
      expect(stepKey({ key: ORDER_KEY }, 'o9')).toBe('o9');
      expect(stepKey({ key: ORDER_KEY }, null)).toBe('');
      expect(stepKey({ key: 'assets' }, 'o9')).toBe('assets');
      const see = tourSteps(getTour('name-your-price-see'), true);
      expect(stepSkipped(see[0], { interval: '1d' })).toBe(true);
      expect(stepSkipped(see[0], { interval: '1m' })).toBe(false);
      expect(firstShownFrom(see, 0, { interval: '1d' })).toBe(2);
      expect(firstShownFrom(see, 0, { interval: '5m' })).toBe(0);
      // Never past the last step
      expect(firstShownFrom([see[0]], 0, { interval: '1d' })).toBe(0);
    });

    it('should never let Back land on a step the run jumped over', () => {
      const see = tourSteps(getTour('name-your-price-see'), true);
      expect(backIndex(see, 2, [], (st) => stepSkipped(st, { interval: '1d' }))).toBeNull();
      expect(backIndex(see, 3, [], (st) => stepSkipped(st, { interval: '1d' }))).toBe(2);
    });
  });
});
