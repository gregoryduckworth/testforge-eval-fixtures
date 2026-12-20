// GAPS-20261220-3336: TC6, TC7, TC8, TC9, TC10
import { describe, expect, it } from 'vitest';
import { UnknownCouponError } from '../src/coupons.js';
import { discountFor, priceBasket } from '../src/pricing.js';

describe('pricing', () => {
  it('takes nothing off below £50', () => {
    expect(discountFor(4999)).toBe(0);
  });

  it('takes 5% off from £50', () => {
    expect(discountFor(5000)).toBe(250);
  });

  it('prices a basket with its discount', () => {
    expect(priceBasket([{ unitPence: 2500, quantity: 3 }])).toEqual({
      subtotal: 7500,
      discount: 375,
      total: 7125,
      items: 3,
    });
  });

  it('takes 10% off 10 or more items when that beats the spend discount', () => {
    expect(discountFor(6000, 10)).toBe(600);
    expect(discountFor(3000, 10)).toBe(300);
    expect(priceBasket([{ unitPence: 300, quantity: 10 }])).toEqual({
      subtotal: 3000,
      discount: 300,
      total: 2700,
      items: 10,
    });
  });

  it('gives no bulk discount for 9 items', () => {
    expect(discountFor(3000, 9)).toBe(0);
    expect(discountFor(6000, 9)).toBe(300);
  });

  it('takes a coupon off after the discount and reports it', () => {
    expect(priceBasket([{ unitPence: 2500, quantity: 4 }], { coupon: 'SAVE10' })).toEqual({
      subtotal: 10000,
      discount: 500,
      coupon: 950,
      total: 8550,
      items: 4,
    });
  });

  it('never prices a basket below zero with TENOFF', () => {
    expect(priceBasket([{ unitPence: 300, quantity: 2 }], { coupon: 'tenoff' })).toEqual({
      subtotal: 600,
      discount: 0,
      coupon: 600,
      total: 0,
      items: 2,
    });
  });

  it('refuses to price a basket with an unknown coupon', () => {
    expect(() => priceBasket([{ unitPence: 2500, quantity: 1 }], { coupon: 'NOPE' })).toThrow(
      UnknownCouponError,
    );
  });
});
