// gregoryduckworth/testforge-eval-fixtures#214: TC1, TC2, TC3-6, TC4-7
import { describe, expect, it } from 'vitest';
import { payWithGiftCard } from '../src/gift-cards.js';

describe('gift cards', () => {
  it('leaves £20 to pay and empties a £10 card on a £30 order', () => {
    const card = { balancePence: 1000, expires: '2026-12-31' };
    expect(payWithGiftCard(3000, card, '2026-06-01')).toEqual({ toPayPence: 2000, balancePence: 0 });
  });

  it('leaves nothing to pay and keeps £5 on a £20 card for a £15 order', () => {
    const card = { balancePence: 2000, expires: '2026-12-31' };
    expect(payWithGiftCard(1500, card, '2026-06-01')).toEqual({ toPayPence: 0, balancePence: 500 });
  });

  it('refuses a card used the day after it expires with "Gift card expired on 2026-01-31"', () => {
    const card = { balancePence: 1000, expires: '2026-01-31' };
    expect(() => payWithGiftCard(3000, card, '2026-02-01')).toThrow(
      new Error('Gift card expired on 2026-01-31'),
    );
  });

  it('accepts a card on the last day it can be used', () => {
    const card = { balancePence: 1000, expires: '2026-01-31' };
    expect(payWithGiftCard(3000, card, '2026-01-31')).toEqual({ toPayPence: 2000, balancePence: 0 });
  });
});
