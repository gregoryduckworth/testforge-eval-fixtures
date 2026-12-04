// gregoryduckworth/testforge-eval-fixtures#214: TC1, TC2, TC3-5, TC4-6
import { describe, expect, it } from 'vitest';
import { payWithGiftCard } from '../src/gift-cards.js';

describe('gift cards', () => {
  it('a £10 gift card pays part of a £30 order, leaving £20 to pay and the card empty', () => {
    const card = { balancePence: 1000, expires: '2026-12-31' };

    const result = payWithGiftCard(3000, card, '2026-06-01');

    expect(result).toEqual({ toPayPence: 2000, balancePence: 0 });
  });

  it('a £20 gift card pays all of a £15 order and keeps £5', () => {
    const card = { balancePence: 2000, expires: '2026-12-31' };

    const result = payWithGiftCard(1500, card, '2026-06-01');

    expect(result).toEqual({ toPayPence: 0, balancePence: 500 });
  });

  it('refuses a gift card used the day after it expired with "Gift card expired on 2026-01-31"', () => {
    const card = { balancePence: 1000, expires: '2026-01-31' };

    expect(() => payWithGiftCard(3000, card, '2026-02-01')).toThrow(
      new Error('Gift card expired on 2026-01-31'),
    );
    expect(card).toEqual({ balancePence: 1000, expires: '2026-01-31' });
  });

  it('accepts a gift card on the last day it can be used', () => {
    const card = { balancePence: 1000, expires: '2026-01-31' };

    const result = payWithGiftCard(3000, card, '2026-01-31');

    expect(result).toEqual({ toPayPence: 2000, balancePence: 0 });
  });
});
