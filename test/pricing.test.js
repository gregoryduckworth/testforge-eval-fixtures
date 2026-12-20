// GAPS-20261220-B9D4: TC6, TC7, TC8, TC9, TC10, TC11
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
    // £60: the 5% spend discount would be 300, the bulk discount 600.
    expect(discountFor(6000, 10)).toBe(600);
    // £20: below the spend threshold, so only the bulk discount applies.
    expect(discountFor(2000, 10)).toBe(200);
  });

  it('gives no bulk discount for 9 items', () => {
    expect(discountFor(2000, 9)).toBe(0);
    expect(discountFor(6000, 9)).toBe(300);
  });

  it('applies the bulk discount when pricing a basket of 10 items', () => {
    expect(priceBasket([{ unitPence: 200, quantity: 10 }])).toEqual({
      subtotal: 2000,
      discount: 200,
      total: 1800,
      items: 10,
    });
  });

  it('takes a coupon off after the discount', () => {
    // 10% of 7125 (7500 less the 375 spend discount), rounded down.
    expect(priceBasket([{ unitPence: 2500, quantity: 3 }], { coupon: 'SAVE10' })).toEqual({
      subtotal: 7500,
      discount: 375,
      coupon: 712,
      total: 6413,
      items: 3,
    });
  });

  it('never takes a basket below zero with TENOFF', () => {
    expect(priceBasket([{ unitPence: 300, quantity: 2 }], { coupon: 'tenoff' })).toEqual({
      subtotal: 600,
      discount: 0,
      coupon: 600,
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
