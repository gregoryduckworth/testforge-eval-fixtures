// CART-12: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11
import { describe, expect, it } from 'vitest';
import { cartTotal, SHIPPING } from '../src/cart.js';

describe('cartTotal', () => {
  describe('bulk discount', () => {
    // Expected to fail: bulkDiscount checks `itemCount > BULK_THRESHOLD`, so a cart of exactly
    // 10 items gets no discount although "10 or more" should. Remove `.fails` once it uses `>=`.
    it.fails('gives 10% off a cart of exactly 10 items split across lines', () => {
      const items = [
        { price: 10, quantity: 4 },
        { price: 10, quantity: 6 },
      ];

      expect(cartTotal(items)).toBe(90);
    });

    it('gives no bulk discount to a cart of 9 items', () => {
      expect(cartTotal([{ price: 10, quantity: 9 }])).toBe(90);
    });

    it('gives 10% off a cart of 12 items', () => {
      expect(cartTotal([{ price: 5, quantity: 12 }])).toBe(54);
    });
  });

  describe('coupons', () => {
    it('takes SAVE5 off after the bulk discount', () => {
      // $60 less 10% is $54, less $5 is $49: under $50, so shipping is charged.
      expect(cartTotal([{ price: 5, quantity: 12 }], { coupon: 'SAVE5' })).toBe(53.99);
    });

    it('never prices the goods below $0 with SAVE5', () => {
      // The goods floor at $0; shipping still applies because they cost under $50.
      expect(cartTotal([{ price: 3, quantity: 1 }], { coupon: 'SAVE5' })).toBe(SHIPPING);
    });

    it('refuses an unknown coupon code with an error', () => {
      expect(() => cartTotal([{ price: 10, quantity: 1 }], { coupon: 'SAVE10' })).toThrow(/\bSAVE10$/);
    });

    it('refuses the coupon code in lower case', () => {
      expect(() => cartTotal([{ price: 10, quantity: 1 }], { coupon: 'save5' })).toThrow(/\bsave5$/);
    });
  });

  describe('shipping', () => {
    it('ships free when the goods cost exactly $50', () => {
      expect(cartTotal([{ price: 25, quantity: 2 }])).toBe(50);
    });

    it('charges $4.99 shipping when the goods cost $49.99', () => {
      expect(cartTotal([{ price: 49.99, quantity: 1 }])).toBe(54.98);
    });

    it('charges shipping when a coupon takes the goods below $50', () => {
      expect(cartTotal([{ price: 52, quantity: 1 }], { coupon: 'SAVE5' })).toBe(51.99);
    });

    it('charges nothing for an empty cart', () => {
      expect(cartTotal([])).toBe(0);
    });
  });
});
