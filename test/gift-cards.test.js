// gregoryduckworth/testforge-eval-fixtures#214: TC1, TC2, TC5
import { describe, expect, it } from 'vitest';
import { payWithGiftCard } from '../src/gift-cards.js';

describe('gift cards', () => {
  it('a gift card pays part of the order and is left empty', () => {
    const result = payWithGiftCard(3000, { balancePence: 1000, expires: '2026-12-31' }, '2026-06-01');

    expect(result).toEqual({ toPayPence: 2000, balancePence: 0 });
  });

  it('a gift card worth more than the order pays it all and keeps the rest', () => {
    const result = payWithGiftCard(1500, { balancePence: 2000, expires: '2026-12-31' }, '2026-06-01');

    expect(result).toEqual({ toPayPence: 0, balancePence: 500 });
  });

  it('refuses an expired gift card with the date it expired', () => {
    const card = { balancePence: 1000, expires: '2026-01-31' };

    expect(() => payWithGiftCard(3000, card, '2026-02-01')).toThrow(
      new Error('Gift card expired on 2026-01-31'),
    );
    expect(card).toEqual({ balancePence: 1000, expires: '2026-01-31' });
  });
});
