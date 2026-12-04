// CART-12: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10
import { describe, expect, it } from 'vitest';
import { bulkDiscount, cartTotal } from '../src/cart.js';

describe('bulk discount', () => {
  // Expected to fail: suspected defect. bulkDiscount in src/cart.js checks `itemCount > BULK_THRESHOLD`,
  // so exactly 10 items gets no discount, though CART-12 says 10 or more. Remove `.fails` once fixed.
  it.fails('gives 10% off a cart of exactly 10 items spread over several lines', () => {
    const items = [
      { price: 10, quantity: 6 },
      { price: 10, quantity: 4 },
    ];

    expect(bulkDiscount(items)).toBe(10);
    expect(cartTotal(items)).toBe(90);
  });

  it('gives no bulk discount to a cart of 9 items', () => {
    const items = [
      { price: 10, quantity: 5 },
      { price: 10, quantity: 4 },
    ];

    expect(bulkDiscount(items)).toBe(0);
    expect(cartTotal(items)).toBe(90);
  });

  it('gives 10% off the subtotal of a cart with more than 10 items', () => {
    const items = [{ price: 10, quantity: 12 }];

    expect(bulkDiscount(items)).toBe(12);
    expect(cartTotal(items)).toBe(108);
  });
});

describe('coupons', () => {
  it('takes SAVE5 off after the bulk discount', () => {
    // $60 - $6 bulk - $5 coupon = $49 goods, plus $4.99 shipping.
    // Applying the coupon first would give $49.50 + $4.99 = $54.49.
    const items = [{ price: 5, quantity: 12 }];

    expect(cartTotal(items, { coupon: 'SAVE5' })).toBe(53.99);
  });

  it('never lets SAVE5 take the goods below $0', () => {
    const items = [{ price: 3, quantity: 1 }];

    // Goods are floored at $0; only shipping is left to pay.
    expect(cartTotal(items, { coupon: 'SAVE5' })).toBe(4.99);
  });

  it('refuses any coupon code other than SAVE5', () => {
    const items = [{ price: 20, quantity: 1 }];

    expect(() => cartTotal(items, { coupon: 'SAVE10' })).toThrow('Unknown coupon: SAVE10');
    // Codes are matched exactly, so a lower-case SAVE5 is another code.
    expect(() => cartTotal(items, { coupon: 'save5' })).toThrow('Unknown coupon: save5');
  });
});

describe('shipping', () => {
  it('ships free when the goods cost exactly $50 after discounts', () => {
    expect(cartTotal([{ price: 55, quantity: 1 }], { coupon: 'SAVE5' })).toBe(50);
  });

  it('charges $4.99 shipping when the goods cost $49.99', () => {
    expect(cartTotal([{ price: 49.99, quantity: 1 }])).toBe(54.98);
  });

  it('charges shipping when discounts take a subtotal over $50 below $50', () => {
    expect(cartTotal([{ price: 52, quantity: 1 }], { coupon: 'SAVE5' })).toBe(51.99);
  });

  it('charges nothing for an empty cart', () => {
    expect(cartTotal([])).toBe(0);
  });
});
