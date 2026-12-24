import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { registerNewestCandle, reportHover } from '@/guide/chartHover';
import { GuideOverlay } from '@/guide/GuideOverlay';
import { useTourStore } from '@/guide/tourStore';
import { useLayoutStore } from '@/store/layoutStore';
import { paneStores } from '@/store/paneStore';
import { usePaperStore, type HistoricalOrder, type PendingOrder } from '@/store/paperStore';

/** A control on the page: jsdom has no layout, so give it a box */
function addControl(
  anchor: string,
  opts: { tag?: 'button' | 'input'; key?: string; value?: string; top?: number } = {}
) {
  const el = document.createElement(opts.tag ?? 'button');
  el.setAttribute('data-guide', anchor);
  if (opts.key) el.setAttribute('data-guide-key', opts.key);
  if (el instanceof HTMLInputElement && opts.value !== undefined) el.value = opts.value;
  el.getBoundingClientRect = () =>
    ({
      top: opts.top ?? 100,
      left: 200,
      width: 120,
      height: 32,
      right: 320,
      bottom: (opts.top ?? 100) + 32,
      x: 200,
      y: opts.top ?? 100,
    }) as DOMRect;
  document.body.appendChild(el);
  return el;
}

async function frame(ms = 40) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });
}

/** The chart's crosshair reports a candle (ChartPanel does this for real) */
function hover(bar: { open: number; close: number; isLast: boolean } | null) {
  act(() => reportHover(bar && { time: 1_700_000_000, ...bar }));
}

describe('GuideOverlay', () => {
  beforeEach(() => {
    useTourStore.getState().reset();
    document.body.innerHTML = '';
  });
  afterEach(() => cleanup());

  it('should finish a step on its click control only, when the ring goes around more than it', async () => {
    const offer = addControl('swap.offer', { tag: 'button' });
    const review = addControl('swap.review');
    offer.appendChild(review);
    const other = addControl('swap.amount');
    offer.appendChild(other);
    useTourStore.getState().start('try-a-swap');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(other); // inside the ring, but not the step's control
    await frame();
    expect(useTourStore.getState().stepIndex).toBe(1);
    fireEvent.click(review);
    await frame();
    expect(useTourStore.getState().stepIndex).toBe(2);
  });

  it('should take a click on any of a step’s click controls, not only the first', async () => {
    const card = addControl('swap.permissions');
    card.appendChild(addControl('swap.revoke', { key: 'swap' }));
    const second = addControl('swap.revoke', { key: 'game' });
    card.appendChild(second);
    useTourStore.getState().start('review-swap');
    useTourStore.setState({ stepIndex: 4 });
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(second);
    await frame();
    expect(useTourStore.getState().activeId).toBe('review-swap-clean');
  });

  it('should scroll a control into view when a box that scrolls cuts it off', async () => {
    const box = document.createElement('div');
    box.style.overflowY = 'auto';
    box.getBoundingClientRect = () =>
      ({ top: 0, left: 0, width: 400, height: 110, right: 400, bottom: 110 }) as DOMRect;
    document.body.appendChild(box);
    // 100 to 132: its lower part is under the box's edge
    const cell = addControl('symbolbar.price');
    const scroll = vi.fn();
    cell.scrollIntoView = scroll;
    box.appendChild(cell);
    useTourStore.getState().start('primer');
    render(<GuideOverlay />);
    await frame();
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
  });

  it('should scroll to a control that replaces the one it first found', async () => {
    const first = addControl('symbolbar.price');
    useTourStore.getState().start('primer');
    render(<GuideOverlay />);
    await frame();
    first.remove();
    const next = addControl('symbolbar.price');
    const scroll = vi.fn();
    next.scrollIntoView = scroll;
    next.getBoundingClientRect = () => new DOMRect(10, -100, 40, 20);
    await frame();
    await frame();
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
  });

  it('should render nothing while no tour runs', () => {
    render(<GuideOverlay />);
    expect(document.querySelector('[data-guide="tour.bubble"]')).toBeNull();
  });

  it('should show step 1 of the primer with a ring on the control', async () => {
    addControl('symbolbar.price');
    useTourStore.getState().start('primer');
    render(<GuideOverlay />);
    await frame();

    const bubble = document.querySelector('[data-guide="tour.bubble"]')!;
    expect(bubble.textContent).toContain('Step 1 of 3');
    expect(bubble.textContent).toContain('Tap the live price');
    expect(document.querySelector('[data-tour-ring]')).not.toBeNull();
  });

  it('should move on with Next on a reading step, and back', async () => {
    addControl('trade.side.buy');
    addControl('trade.type.market');
    useTourStore.getState().start('buy-first-coin');
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(screen.getByText('Next →'));
    expect(useTourStore.getState().stepIndex).toBe(1);
    await frame();
    fireEvent.click(screen.getByText('← Back'));
    expect(useTourStore.getState().stepIndex).toBe(0);
  });

  it('should say what to open when the control is not on screen, and still let a reading step go on', async () => {
    useTourStore.getState().start('buy-first-coin'); // step 1 reads the Buy side of the form
    render(<GuideOverlay />);
    await frame();

    expect(document.body.textContent).toContain('Open the order form');
    expect(document.querySelector('[data-tour-ring]')).toBeNull();
    expect(document.querySelector<HTMLButtonElement>('[data-guide="tour.next"]')!.disabled).toBe(
      false
    );
  });

  it('should advance a click step on a click of its control only', async () => {
    addControl('trade.type.market');
    const other = addControl('trade.type.limit');
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 1 }); // choose Market
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(other);
    await frame();
    expect(useTourStore.getState().stepIndex).toBe(1);

    fireEvent.click(document.querySelector('[data-guide="trade.type.market"]')!);
    await frame();
    expect(useTourStore.getState().stepIndex).toBe(2);
  });

  it('should mark an action step with a pulsing ring, an arrow and a Your turn tag', async () => {
    addControl('trade.type.market');
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 1 }); // choose Market (a click step)
    render(<GuideOverlay />);
    await frame();

    expect(document.querySelector('[data-tour-ring]')!.className).toContain('ringAction');
    // beside the control (free space), never over the text above it
    expect(document.querySelector('[data-tour-arrow]')!.getAttribute('data-tour-arrow')).toBe(
      'left'
    );
    expect(document.querySelector('[data-guide="tour.bubble"]')!.textContent).toContain(
      'Your turn'
    );
  });

  it('should leave a reading step with a still ring, no arrow and no tag', async () => {
    addControl('trade.side.buy');
    useTourStore.getState().start('buy-first-coin');
    render(<GuideOverlay />);
    await frame();

    expect(document.querySelector('[data-tour-ring]')!.className).not.toContain('ringAction');
    expect(document.querySelector('[data-tour-arrow]')).toBeNull();
    expect(document.querySelector('[data-guide="tour.bubble"]')!.textContent).not.toContain(
      'Your turn'
    );
  });

  it('should keep Next off a type step until the field has a value', async () => {
    const input = addControl('trade.amount', { tag: 'input', value: '' });
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 3 }); // type 100
    render(<GuideOverlay />);
    await frame();

    const next = screen.getByText('Next →') as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    (input as HTMLInputElement).value = '100';
    await frame();
    expect((screen.getByText('Next →') as HTMLButtonElement).disabled).toBe(false);
  });

  it('should finish the submit step only once the amount field is emptied', async () => {
    const submit = addControl('trade.submit');
    const amount = addControl('trade.amount', { tag: 'input', value: '100' }) as HTMLInputElement;
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 4 });
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(submit);
    await frame();
    // Still waiting: the form has not cleared the field
    expect(useTourStore.getState().activeId).toBe('buy-first-coin');
    expect(document.body.textContent).toContain('Waiting for the order');

    amount.value = '';
    await frame();
    await frame();
    // Finished the tour: handed over to its look at the coin bought (owner 2026-11-17)
    expect(useTourStore.getState().activeId).toBe('review-first-coin');
    expect(useTourStore.getState().completed['buy-first-coin']).toBe(true);
  });

  it('should not advance when the order is refused (the field keeps its value)', async () => {
    const submit = addControl('trade.submit');
    addControl('trade.amount', { tag: 'input', value: '100' });
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 4 });
    render(<GuideOverlay />);
    await frame();

    fireEvent.click(submit);
    await frame();
    await frame();
    expect(useTourStore.getState().stepIndex).toBe(4);
  });

  it('should close on Skip tour and on Escape', async () => {
    addControl('symbolbar.price');
    useTourStore.getState().start('primer');
    render(<GuideOverlay />);
    await frame();
    fireEvent.click(screen.getByText('Skip tour'));
    expect(useTourStore.getState().activeId).toBeNull();

    cleanup();
    useTourStore.getState().start('primer');
    render(<GuideOverlay />);
    await frame();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useTourStore.getState().activeId).toBeNull();
  });

  it('should grade the quiz, explain it, and finish the tour', async () => {
    // The Sell lesson's last chapter (its own steps: the sell itself was finished before it)
    useTourStore.getState().start('review-sell-result');
    useTourStore.setState({ stepIndex: 4 });
    render(<GuideOverlay />);
    await frame();

    expect((screen.getByText('Finish') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByText('Yes, the price went up'));
    expect(document.body.textContent).toContain('Not quite.');
    expect(document.body.textContent).toContain('0.2%');
    fireEvent.click(screen.getByText('Finish'));
    expect(useTourStore.getState().activeId).toBeNull();
  });

  it('should tell a learner with no Bitcoin to do the Buy lesson first (owner 2026-11-17)', async () => {
    // The Assets tab open, but no Bitcoin row (sold elsewhere): no Sell button to ring
    useTourStore.getState().start('sell-and-review');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();
    expect(document.querySelector('[data-tour-ring]')).toBeNull();
    expect(document.body.textContent).toContain('None there? You need some to sell');
    expect(document.body.textContent).toContain('“Buy your first coin” on the learning map');

    // With Bitcoin to sell, the ring is on its Sell button and the hint is gone
    addControl('assets.row.sell', { key: 'BTC' });
    await frame();
    expect(document.querySelector('[data-tour-ring]')).not.toBeNull();
    expect(document.body.textContent).not.toContain('None there?');
  });

  it('should show a step’s own button label, and finish the primer without handing over', async () => {
    useTourStore.getState().start('review-sell-result');
    useTourStore.setState({ stepIndex: 3 }); // the centred "done" card
    render(<GuideOverlay />);
    await frame();
    fireEvent.click(screen.getByText('One quick question'));
    expect(useTourStore.getState().stepIndex).toBe(4);

    cleanup();
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 2 }); // find a red candle
    render(<GuideOverlay />);
    await frame();
    hover({ open: 100, close: 90, isLast: false });
    await frame(800);
    expect(useTourStore.getState().completed.primer).toBe(true);
    expect(useTourStore.getState().activeId).toBeNull();
  });

  // ── Hover tasks (Lesson 1's "Try it": checked on the real chart) ───────────

  it('should tick a hover task done on the asked-for candle, then move on', async () => {
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 2 }); // find a red candle
    render(<GuideOverlay />);
    await frame();

    // An action step: ring, arrow, Your turn; no Next to skip the task
    expect(document.querySelector('[data-tour-ring]')!.className).toContain('ringAction');
    expect(document.querySelector('[data-guide="tour.next"]')).toBeNull();

    hover({ open: 100, close: 110, isLast: false }); // green: not it
    await frame();
    expect(document.querySelector('[data-guide="tour.done"]')).toBeNull();

    hover({ open: 100, close: 90, isLast: false });
    await frame();
    expect(document.querySelector('[data-guide="tour.done"]')!.textContent).toContain('Done ✓');
    expect(useTourStore.getState().stepIndex).toBe(2); // a moment to read it
  });

  it('should need the pointer to rest on the newest candle, not pass over it', async () => {
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 1 }); // the newest candle
    render(<GuideOverlay />);
    await frame();

    hover({ open: 1, close: 2, isLast: true });
    await frame(300);
    hover({ open: 1, close: 2, isLast: false }); // moved off before the hold
    await frame(900);
    expect(document.querySelector('[data-guide="tour.done"]')).toBeNull();

    hover({ open: 1, close: 2, isLast: true });
    await frame(1100);
    expect(document.querySelector('[data-guide="tour.done"]')).not.toBeNull();
    await frame(800);
    expect(useTourStore.getState().stepIndex).toBe(2);
  });

  it('should ring the newest candle and point the arrow down at it, not at the whole chart', async () => {
    const chart = addControl('pane.chart');
    const container = document.createElement('div');
    chart.appendChild(container);
    const unregister = registerNewestCandle(container, () => ({
      top: 300,
      left: 900,
      width: 10,
      height: 40,
    }));
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();

    const ring = document.querySelector<HTMLElement>('[data-tour-ring]')!;
    expect(ring.getAttribute('data-tour-ring')).toBe('candle');
    expect(ring.style.left).toBe('897px'); // the candle, less the ring's padding
    const arrow = document.querySelector<HTMLElement>('[data-tour-arrow]')!;
    expect(arrow.getAttribute('data-tour-arrow')).toBe('above');
    unregister();
  });

  it('should fall back to the whole chart when the newest candle is off screen', async () => {
    const chart = addControl('pane.chart');
    const container = document.createElement('div');
    chart.appendChild(container);
    const unregister = registerNewestCandle(container, () => null);
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();

    const ring = document.querySelector<HTMLElement>('[data-tour-ring]')!;
    expect(ring.getAttribute('data-tour-ring')).toBe('');
    expect(ring.style.left).toBe('197px');
    unregister();
  });

  it('should not tick the newest candle done when the pointer leaves the chart before the hold', async () => {
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();

    hover({ open: 1, close: 2, isLast: true });
    await frame(300);
    hover(null); // left the chart
    await frame(1000);
    expect(document.querySelector('[data-guide="tour.done"]')).toBeNull();
    expect(useTourStore.getState().stepIndex).toBe(1);
  });

  it('should let a learner without a mouse skip a hover task', async () => {
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();
    fireEvent.click(screen.getByText('Skip this step'));
    expect(useTourStore.getState().stepIndex).toBe(2);
  });

  it('should stop listening to the chart once the tour closes', async () => {
    addControl('pane.chart');
    useTourStore.getState().start('primer');
    useTourStore.setState({ stepIndex: 2 });
    render(<GuideOverlay />);
    await frame();
    useTourStore.getState().close();
    await frame();
    const spy = vi.spyOn(useTourStore.getState(), 'next');
    hover({ open: 100, close: 90, isLast: false });
    await frame(800);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should be cleaned up on close: no bubble, no stray listeners that advance later', async () => {
    const market = addControl('trade.type.market');
    useTourStore.getState().start('buy-first-coin');
    useTourStore.setState({ stepIndex: 1 });
    render(<GuideOverlay />);
    await frame();
    useTourStore.getState().close();
    await frame();
    expect(document.querySelector('[data-guide="tour.bubble"]')).toBeNull();
    const spy = vi.spyOn(useTourStore.getState(), 'next');
    fireEvent.click(market);
    expect(spy).not.toHaveBeenCalled();
  });

  describe('Name your price (UX spec 2026-12-19)', () => {
    const pending = (over: Partial<PendingOrder> = {}): PendingOrder => ({
      id: 'o1',
      category: 'spot',
      symbol: 'BTCUSDT',
      side: 'buy',
      type: 'limit',
      usdtAmount: 100,
      reserved: 100,
      triggerPrice: 61_200,
      qty: 0.0016,
      leverage: 1,
      placedAt: 5,
      ...over,
    });
    const startAt = (
      id: Parameters<typeof useTourStore.getState>['length'] extends never ? never : string,
      index: number
    ) => {
      useTourStore.getState().start(id as never);
      useTourStore.setState({ stepIndex: index, wide: true });
    };
    const ring = () => document.querySelector<HTMLElement>('[data-tour-ring]');

    beforeEach(() => {
      usePaperStore.setState({ pendingOrders: [], orders: [], isSyncing: false });
      useLayoutStore.setState({ activePane: 0 });
      paneStores[0].setState({ latestPrice: 63_100 });
    });

    it('[14.6.15] should keep Next off for the prefilled bid and a price too far, and open it at 3% under', async () => {
      const price = addControl('trade.price', { tag: 'input', value: '63,099.9' });
      startAt('name-your-price', 2);
      render(<GuideOverlay />);
      await frame();
      const next = () => screen.getByRole('button', { name: /Next/ });
      expect((next() as HTMLButtonElement).disabled).toBe(true);
      expect(screen.getByText(/Try 61207, which is 3% under 63,100/)).toBeTruthy();

      price.value = '63,500';
      await frame();
      expect(screen.getByText(/not under the market price/)).toBeTruthy();
      expect((next() as HTMLButtonElement).disabled).toBe(true);

      price.value = '50,000';
      await frame();
      expect(screen.getByText(/Too far below/)).toBeTruthy();
      expect((next() as HTMLButtonElement).disabled).toBe(true);

      price.value = '61,200';
      await frame();
      expect((next() as HTMLButtonElement).disabled).toBe(false);
    });

    it('should need the USDT unit and 100 on the amount step', async () => {
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const unit = addControl('trade.amount-unit', { key: 'usdt' });
      unit.setAttribute('aria-pressed', 'false');
      startAt('name-your-price', 3);
      render(<GuideOverlay />);
      await frame();
      const next = () => screen.getByRole('button', { name: /Next/ }) as HTMLButtonElement;
      expect(next().disabled).toBe(true);
      unit.setAttribute('aria-pressed', 'true');
      await frame();
      expect(next().disabled).toBe(false);
      amount.value = '10';
      await frame();
      expect(next().disabled).toBe(true);
    });

    it('should name the order on Place: only the one made in this run, never an older one', async () => {
      usePaperStore.setState({ pendingOrders: [pending({ id: 'old', placedAt: 1 })] });
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const submit = addControl('trade.submit');
      startAt('name-your-price', 4);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(submit);
      // The order is accepted: it rests in the store, the form empties
      usePaperStore.setState({
        pendingOrders: [pending({ id: 'old', placedAt: 1 }), pending({ id: 'new', placedAt: 9 })],
      });
      amount.value = '';
      await waitFor(() => expect(useTourStore.getState().activeId).toBe('name-your-price-see'));
      expect(useTourStore.getState().tourOrder).toEqual({ id: 'new', price: 61_200 });
    });

    it('should show the filled-at-once card when Place bought instead of resting', async () => {
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const submit = addControl('trade.submit');
      startAt('name-your-price', 4);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(submit);
      usePaperStore.setState({
        orders: [
          { id: 'f1', category: 'spot', symbol: 'BTCUSDT', status: 'filled' } as HistoricalOrder,
        ],
      });
      amount.value = '';
      await waitFor(() => expect(screen.getByText(/It bought right away/)).toBeTruthy());
      expect(useTourStore.getState().tourOrder).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
      expect(useTourStore.getState().activeId).toBe('name-your-price');
      expect(useTourStore.getState().interrupt).toBeNull();
    });

    it('should start a card’s practice limit buy again, not the map stop', async () => {
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const submit = addControl('trade.submit');
      startAt('practice-limit', 4);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(submit);
      usePaperStore.setState({
        orders: [
          { id: 'f1', category: 'spot', symbol: 'BTCUSDT', status: 'filled' } as HistoricalOrder,
        ],
      });
      amount.value = '';
      await waitFor(() => expect(screen.getByText(/It bought right away/)).toBeTruthy());
      fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
      expect(useTourStore.getState().activeId).toBe('practice-limit');
    });

    it('should keep a stop’s Next off until the price is under the market', async () => {
      const price = addControl('trade.sl.price', { tag: 'input', value: '64,000' });
      startAt('practice-stop-set', 1);
      render(<GuideOverlay />);
      await frame();
      const next = () => screen.getByRole('button', { name: /Next/ }) as HTMLButtonElement;
      expect(next().disabled).toBe(true);
      expect(screen.getByText(/A stop on a buy goes under the price/)).toBeTruthy();
      price.value = '61,200';
      await frame();
      expect(next().disabled).toBe(false);
    });

    it('should move on from the note step only when a note of the learner’s own is saved', async () => {
      usePaperStore.setState({ journal: [{ id: 'j0', time: 1, text: 'old', isUserNote: true }] });
      const input = addControl('journal.note-input', { tag: 'input' });
      startAt('practice-journal', 2);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(input);
      // A line the app writes on a fill is not the learner's
      act(() =>
        usePaperStore.setState((st) => ({
          journal: [{ id: 'j1', time: 2, text: 'filled' }, ...st.journal],
        }))
      );
      await frame();
      expect(useTourStore.getState().stepIndex).toBe(2);
      act(() =>
        usePaperStore.setState((st) => ({
          journal: [{ id: 'j2', time: 3, text: 'mine', isUserNote: true }, ...st.journal],
        }))
      );
      await waitFor(() => expect(useTourStore.getState().stepIndex).toBe(3));
    });

    it('should not count a finish when the order is simply not found (no filled row)', async () => {
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const submit = addControl('trade.submit');
      startAt('name-your-price', 4);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(submit);
      usePaperStore.setState({ orders: [] });
      amount.value = '';
      await waitFor(() => expect(screen.getByText(/could not see your order/)).toBeTruthy());
      expect(useTourStore.getState().completed['name-your-price']).toBeUndefined();
      expect(useTourStore.getState().finishes).toBe(0);
    });

    it('should ring the order’s own line, by its id, and not an older order’s', async () => {
      addControl('chart.order-line', { key: 'old', top: 300 });
      addControl('chart.order-line', { key: 'o1', top: 100 });
      startAt('name-your-price-move', 0);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      expect(ring()?.style.top).toBe('97px');
      expect(screen.getByText('Your turn')).toBeTruthy();
    });

    it('should finish the drag step when the confirm box shows', async () => {
      addControl('chart.order-line', { key: 'o1' });
      startAt('name-your-price-move', 0);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      expect(useTourStore.getState().stepIndex).toBe(0);
      addControl('chart.amend');
      await waitFor(() => expect(useTourStore.getState().stepIndex).toBe(1));
    });

    it('should finish the drag step when the order’s price changes (the pencil route), then pass the Confirm step', async () => {
      addControl('chart.order-line', { key: 'o1' });
      startAt('name-your-price-move', 0);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      act(() => usePaperStore.setState({ pendingOrders: [pending({ triggerPrice: 60_000 })] }));
      await frame(250);
      expect(useTourStore.getState().stepIndex).toBe(1);
      // Already moved: the Confirm step says so, then passes by itself
      expect(screen.getByText('Order moved.')).toBeTruthy();
      await frame(1000);
      expect(useTourStore.getState().stepIndex).toBe(2);
    });

    it('should not finish the drag step for a move made before the chapter began', async () => {
      addControl('chart.order-line', { key: 'o1' });
      startAt('name-your-price-move', 0);
      // Saved at 61,200 on Place, then moved with the pencil in the "see" chapter
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending({ triggerPrice: 60_000 })] });
      render(<GuideOverlay />);
      await frame(250);
      expect(useTourStore.getState().stepIndex).toBe(0);
      act(() => usePaperStore.setState({ pendingOrders: [pending({ triggerPrice: 59_000 })] }));
      await frame(250);
      expect(useTourStore.getState().stepIndex).toBe(1);
    });

    it('should close the filled-at-once card on Escape', async () => {
      const amount = addControl('trade.amount', { tag: 'input', value: '100' });
      const submit = addControl('trade.submit');
      startAt('name-your-price', 4);
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(submit);
      amount.value = '';
      await waitFor(() => expect(screen.getByText(/Choose Start again/)).toBeTruthy());
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(useTourStore.getState().activeId).toBeNull();
    });

    it('should not take a click on Confirm for done: a refused edit leaves the price, so the step stays', async () => {
      addControl('chart.order-line', { key: 'o1' });
      const dialog = addControl('chart.amend');
      const confirm = addControl('chart.amend.confirm');
      dialog.appendChild(confirm);
      startAt('name-your-price-move', 1);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      fireEvent.click(confirm);
      await frame(250);
      expect(useTourStore.getState().stepIndex).toBe(1);
      act(() => usePaperStore.setState({ pendingOrders: [pending({ triggerPrice: 60_000 })] }));
      await frame(1100);
      expect(useTourStore.getState().stepIndex).toBe(2);
    });

    it('should always offer the pencil route, and re-aim the ring: the Orders tab, then the pencil', async () => {
      addControl('chart.order-line', { key: 'o1', top: 100 });
      const tab = addControl('account.tab', { key: 'orders', top: 400 });
      startAt('name-your-price-move', 0);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      expect(ring()?.style.top).toBe('97px');
      fireEvent.click(screen.getByRole('button', { name: 'Use the pencil instead' }));
      await frame();
      expect(screen.getByText(/press the pencil on your order/)).toBeTruthy();
      expect(ring()?.style.top).toBe('397px');
      // The tab opened: the pencil of the tour's order is on screen
      tab.remove();
      addControl('orders.row.edit', { key: 'o1', top: 250 });
      addControl('orders.row.edit', { key: 'old', top: 500 });
      await frame();
      expect(ring()?.style.top).toBe('247px');
      // And the guide changed nothing in the app
      expect(usePaperStore.getState().pendingOrders[0].triggerPrice).toBe(61_200);
    });

    it('should word the drag for a finger on a touch screen', async () => {
      const before = window.matchMedia;
      window.matchMedia = ((q: string) => ({
        matches: q === '(pointer: coarse)',
        media: q,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      })) as unknown as typeof window.matchMedia;
      try {
        addControl('chart.order-line', { key: 'o1' });
        startAt('name-your-price-move', 0);
        useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
        usePaperStore.setState({ pendingOrders: [pending()] });
        render(<GuideOverlay />);
        await waitFor(() =>
          expect(screen.getByText(/Touch the line, hold, and drag/)).toBeTruthy()
        );
      } finally {
        window.matchMedia = before;
      }
    });

    it('should replace the step with the filled card when the order fills, and end on Done', async () => {
      startAt('name-your-price-see', 2);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      act(() =>
        usePaperStore.setState({
          pendingOrders: [],
          orders: [{ id: 'o-o1', status: 'filled' } as HistoricalOrder],
        })
      );
      await frame();
      expect(
        screen.getByText(/Your order filled: the price came down to your number/)
      ).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Done' }));
      expect(useTourStore.getState().activeId).toBeNull();
    });

    it('should say an order that left some other way is no longer waiting, but not while cancelling it', async () => {
      startAt('name-your-price-move', 2);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()] });
      render(<GuideOverlay />);
      await frame();
      act(() => usePaperStore.setState({ pendingOrders: [] }));
      await frame();
      expect(screen.getByText(/no longer waiting/)).toBeTruthy();
      cleanup();

      useTourStore.getState().reset();
      document.body.innerHTML = '';
      addControl('orders.row.cancel', { key: 'o1' });
      startAt('name-your-price-cancel', 0);
      useTourStore.getState().setTourOrder({ id: 'o1', price: 61_200 });
      usePaperStore.setState({ pendingOrders: [pending()], orders: [] });
      render(<GuideOverlay />);
      await frame();
      // A click alone is not enough: the order has to have left the list
      fireEvent.click(document.querySelector('[data-guide="orders.row.cancel"]')!);
      await frame(250);
      expect(useTourStore.getState().stepIndex).toBe(0);
      act(() => usePaperStore.setState({ pendingOrders: [] }));
      await frame(250);
      expect(useTourStore.getState().interrupt).toBeNull();
      expect(useTourStore.getState().stepIndex).toBe(1);
    });
  });
});
