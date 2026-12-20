// GAPS-20261220-E875: TC6, TC7, TC8, TC9, TC10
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

  it('takes 10% off from 10 items but not at 9', () => {
    expect(discountFor(4000, 10)).toBe(400);
    expect(discountFor(4000, 9)).toBe(0);
  });

  it('gives the bulk discount when it is more than the spend discount', () => {
    expect(discountFor(6000, 10)).toBe(600);
    expect(discountFor(6000, 9)).toBe(300);
  });

  it('takes a coupon off after the discount', () => {
    expect(priceBasket([{ unitPence: 2500, quantity: 3 }], { coupon: 'SAVE10' })).toEqual({
      subtotal: 7500,
      discount: 375,
      coupon: 712,
      total: 6413,
      items: 3,
    });
  });

  it('never prices a basket below zero with TENOFF', () => {
    expect(priceBasket([{ unitPence: 400, quantity: 2 }], { coupon: 'TENOFF' })).toEqual({
      subtotal: 800,
      discount: 0,
      coupon: 800,
      total: 0,
      items: 2,
    });
  });

  it('refuses a basket with an unknown coupon', () => {
    expect(() => priceBasket([{ unitPence: 2500, quantity: 1 }], { coupon: 'NOPE' })).toThrow(
      UnknownCouponError,
    );
  });
});
