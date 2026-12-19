/**
 * "Name your price" — test plan cases 14.6.11 to 14.6.13 (UX spec 2026-12-19): a Spot limit buy of
 * $100 at 3% under the ask, seen waiting, moved and cancelled. The guided tour is hand-written
 * (guide/tours.ts, it follows the learner's own eyes), so no `tour` field. Numbers at the fake
 * feed's ask 50,000. The tour asks for about 3% under, but the fake feed's daily candles span only
 * about 49,880 to 50,120, so a line at 48,500 is off the chart: the run uses 49,900, on the chart.
 */

import { defineScenario } from '../scenario';
import { chooseSide, chooseType, enterAmount, openMarket, openTab, submit } from '../steps';

export const spotLimitName = defineScenario({
  id: 'spot-limit-name-your-price',
  title: 'Name your price: a limit order that waits',
  caseIds: ['14.6.11', '14.6.12', '14.6.13'],
  startUrl: '/dashboard/spot/BTC/USDT',
  preconditions: [
    { kind: 'signedIn' },
    { kind: 'freshAccount' },
    { kind: 'quote', category: 'spot', symbol: 'BTCUSDT', bid: 49_999.9, ask: 50_000 },
  ],
  tags: ['@full'],
  steps: [
    openMarket('spot'),
    chooseSide('buy'),
    chooseType('limit'),
    {
      action: 'type',
      anchor: 'trade.price',
      value: '49900',
      explain: 'Type a price about 3% under today’s price. The market has to fall to it.',
      liveNote: 'About 3% under the Buy price.',
    },
    enterAmount('100', 'usdt', {
      explain: 'Pick USDT, then type 100: $100 of practice money, held until your price comes.',
    }),
    submit({
      explain: 'Place the order. It waits for your price: it does not buy yet.',
      expect: [{ anchor: 'trade.amount', value: '' }],
    }),
    openTab('assets', {
      explain: 'The USDT row shows about $100 as Locked: held for your order, not spent.',
      expect: [{ anchor: 'assets.row.locked', key: 'USDT', text: /^(99\.9\d|100\.00)$/ }],
    }),
    openTab('orders', {
      explain: 'Orders lists the order that is still waiting.',
      expect: [{ anchor: 'orders.row.cancel', visible: true }],
    }),
    {
      action: 'click',
      anchor: 'symbolbar.interval-picker',
      explain: 'Open the time menu: a short time frame can hide the order’s line.',
    },
    {
      action: 'click',
      anchor: 'symbolbar.interval',
      key: '1d',
      explain: 'Pick 1d, zoomed out far enough to show the line.',
    },
    {
      action: 'drag',
      anchor: 'chart.order-line',
      value: '40',
      explain: 'Drag the order’s line down a little and let go. A lower price is cheaper.',
      expect: [{ anchor: 'chart.amend', visible: true }],
    },
    {
      action: 'click',
      anchor: 'chart.amend.confirm',
      explain: 'Confirm the new price. Nothing changes until you do.',
      expect: [{ anchor: 'chart.amend', visible: false }],
    },
    {
      action: 'click',
      anchor: 'orders.row.cancel',
      explain: 'Cancel the order: nothing was spent, nothing bought.',
      expect: [{ anchor: 'orders.row.cancel', visible: false }],
    },
    openTab('assets', {
      explain: 'The money is back under Available.',
      expect: [{ anchor: 'assets.row.locked', key: 'USDT', visible: false }],
    }),
  ],
});
