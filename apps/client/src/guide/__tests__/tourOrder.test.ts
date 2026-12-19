import { describe, expect, it } from 'vitest';
import { findNewOrder, orderFate } from '../tourOrder';
import type { HistoricalOrder, PendingOrder } from '@/store/paperStore';

const order = (id: string, over: Partial<PendingOrder> = {}): PendingOrder => ({
  id,
  category: 'spot',
  symbol: 'BTCUSDT',
  side: 'buy',
  type: 'limit',
  usdtAmount: 100,
  reserved: 100,
  triggerPrice: 61_200,
  qty: 0.001,
  leverage: 1,
  placedAt: 1,
  ...over,
});

describe('findNewOrder()', () => {
  it('should ignore every order that was there before Place', () => {
    expect(findNewOrder(['a'], [order('a')], 'BTCUSDT')).toBeNull();
  });

  it('should ignore other symbols, other markets and non-limit orders', () => {
    const now = [
      order('x', { symbol: 'ETHUSDT' }),
      order('y', { category: 'linear' }),
      order('z', { type: 'stop' }),
    ];
    expect(findNewOrder([], now, 'BTCUSDT')).toBeNull();
  });

  it('should pick the newest of the new ones, and leave an older run’s order out', () => {
    const now = [
      order('old', { placedAt: 1 }),
      order('n1', { placedAt: 5 }),
      order('n2', { placedAt: 9 }),
    ];
    expect(findNewOrder(['old'], now, 'BTCUSDT')?.id).toBe('n2');
  });

  it('should be null when nothing rests (it filled at once)', () => {
    expect(findNewOrder([], [], 'BTCUSDT')).toBeNull();
  });
});

describe('orderFate()', () => {
  const hist = (id: string, status: HistoricalOrder['status']) =>
    ({ id, status }) as HistoricalOrder;
  it('should tell a fill from any other way out', () => {
    expect(orderFate('a', [hist('a', 'filled')])).toBe('filled');
    expect(orderFate('a', [hist('o-a', 'filled')])).toBe('filled');
    expect(orderFate('a', [hist('a', 'cancelled')])).toBe('gone');
    expect(orderFate('a', [])).toBe('gone');
  });
});
