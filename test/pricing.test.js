// GAPS-20261220-4062: TC6, TC7, TC8, TC9
import { describe, expect, it } from 'vitest';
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

  it('takes 10% off 10 or more items when that is more than the spend discount', () => {
    expect(discountFor(6000, 10)).toBe(600);
    expect(discountFor(3000, 10)).toBe(300);
  });

  it('gives no bulk discount for 9 items', () => {
    expect(discountFor(6000, 9)).toBe(300);
    expect(discountFor(3000, 9)).toBe(0);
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

  it('leaves the total at zero when TENOFF is more than the basket', () => {
    expect(priceBasket([{ unitPence: 400, quantity: 1 }], { coupon: 'TENOFF' })).toEqual({
      subtotal: 400,
      discount: 0,
      coupon: 400,
      total: 0,
      items: 1,
    });
  });
});
