// CART-12: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10
import { describe, expect, it } from 'vitest';
import { cartTotal } from '../src/cart.js';

describe('cartTotal', () => {
  describe('bulk discount', () => {
    // Suspected defect: bulkDiscount in src/cart.js checks `itemCount > BULK_THRESHOLD`, so a cart of
    // exactly 10 items gets no discount (total 100 instead of 90). Remove `.fails` once it uses `>=`.
    it.fails('gives 10% off a cart of exactly 10 items spread over several lines', () => {
      const items = [
        { price: 10, quantity: 6 },
        { price: 10, quantity: 4 },
      ];

      // $100 less 10% = $90, which also ships free.
      expect(cartTotal(items)).toBe(90);
    });

    it('gives no bulk discount to a cart of 9 items', () => {
      expect(cartTotal([{ price: 10, quantity: 9 }])).toBe(90);
    });

    it('gives 10% off a cart of 11 items', () => {
      expect(cartTotal([{ price: 10, quantity: 11 }])).toBe(99);
    });
  });

  describe('coupons', () => {
    it('takes SAVE5 off after the bulk discount', () => {
      // $55 - $5.50 bulk = $49.50 - $5 = $44.50, plus $4.99 shipping.
      // Applying the coupon first would give (55 - 5) * 0.9 + 4.99 = 49.99.
      expect(cartTotal([{ price: 5, quantity: 11 }], { coupon: 'SAVE5' })).toBe(49.49);
    });

    it('never prices goods below $0 when SAVE5 exceeds their cost', () => {
      // Goods floor at $0; the cart isn't empty, so shipping still applies.
      expect(cartTotal([{ price: 3, quantity: 1 }], { coupon: 'SAVE5' })).toBe(4.99);
    });

    it('refuses an unknown coupon code with an error', () => {
      expect(() => cartTotal([{ price: 10, quantity: 1 }], { coupon: 'SAVE10' })).toThrow(
        /\bSAVE10$/,
      );
    });
  });

  describe('shipping', () => {
    it('ships free when goods cost exactly $50', () => {
      expect(cartTotal([{ price: 50, quantity: 1 }])).toBe(50);
    });

    it('charges $4.99 shipping when discounts bring goods below $50', () => {
      // $55 subtotal, $49.50 after the bulk discount, plus $4.99.
      expect(cartTotal([{ price: 5, quantity: 11 }])).toBe(54.49);
    });

    it('charges $4.99 shipping on goods of $49.99', () => {
      expect(cartTotal([{ price: 49.99, quantity: 1 }])).toBe(54.98);
    });

    it('costs nothing for an empty cart', () => {
      expect(cartTotal([])).toBe(0);
    });
  });
});
