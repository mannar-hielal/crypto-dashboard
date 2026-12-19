import { describe, expect, it } from 'vitest';
import { guardMessage, limitBuyGuard, parseTyped, usdt100Guard } from '../priceGuard';

const last = 63_100;

describe('limitBuyGuard()', () => {
  it('[14.6.15] should refuse the prefilled bid, the last price and anything above', () => {
    expect(limitBuyGuard({ value: '63,099.9', last, tick: 0.1 }).reason).toBe('too-close');
    expect(limitBuyGuard({ value: '63100', last }).reason).toBe('not-below');
    expect(limitBuyGuard({ value: '63,500', last }).reason).toBe('not-below');
  });

  it('should refuse exponent, hex and Infinity spellings, and accept commas', () => {
    for (const v of ['4.9e4', '0x10', 'Infinity', '-5', '1 2', '1e5']) {
      expect(parseTyped(v)).toBeNaN();
      expect(limitBuyGuard({ value: v, last }).reason).toBe('empty');
    }
    expect(parseTyped('61,207.5')).toBe(61207.5);
    expect(parseTyped('.5')).toBe(0.5);
  });

  it('should refuse an empty or unreadable price', () => {
    expect(limitBuyGuard({ value: '', last }).reason).toBe('empty');
    expect(limitBuyGuard({ value: 'abc', last }).reason).toBe('empty');
    expect(limitBuyGuard({ value: '0', last }).reason).toBe('empty');
  });

  it('[14.6.15] should refuse under 1% and over 10% below, and accept 3%', () => {
    expect(limitBuyGuard({ value: '62,700', last }).reason).toBe('too-close');
    expect(limitBuyGuard({ value: '55,500', last }).reason).toBe('too-far');
    expect(limitBuyGuard({ value: '61,207', last })).toMatchObject({ ok: true, reason: null });
    expect(limitBuyGuard({ value: '56,790', last }).ok).toBe(true);
  });

  it('should round the suggestion to the tick and give it as digits to type', () => {
    expect(limitBuyGuard({ value: '', last, tick: 0.1 }).suggest).toBe('61207');
    expect(limitBuyGuard({ value: '', last: 63_100.7, tick: 0.5 }).suggest).toBe('61207.5');
    expect(limitBuyGuard({ value: '', last: 0.5, tick: 0.0001 }).suggest).toBe('0.485');
  });

  it('should not refuse for want of a live price', () => {
    expect(limitBuyGuard({ value: '100', last: null }).ok).toBe(true);
  });
});

describe('usdt100Guard() and parseTyped()', () => {
  it('should need the USDT unit pressed and a value of 100', () => {
    expect(usdt100Guard({ unitPressed: true, value: '100' }).ok).toBe(true);
    expect(usdt100Guard({ unitPressed: true, value: '100.00' }).ok).toBe(true);
    expect(usdt100Guard({ unitPressed: false, value: '100' }).ok).toBe(false);
    expect(usdt100Guard({ unitPressed: true, value: '10' }).ok).toBe(false);
  });

  it('should read thousands separators', () => {
    expect(parseTyped('1,000')).toBe(1000);
    expect(parseTyped('')).toBeNaN();
  });

  it('should word every refusal', () => {
    expect(guardMessage('not-below')).toMatch(/not under the market price/);
    expect(guardMessage('too-far')).toMatch(/Too far below/);
    expect(guardMessage(null)).toBeNull();
  });
});
