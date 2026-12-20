// GAPS-20261220-4062: TC1, TC2, TC3, TC4, TC5
import { describe, expect, it } from 'vitest';
import { UnknownCouponError, couponDiscount } from '../src/coupons.js';
import { priceBasket } from '../src/pricing.js';

describe('couponDiscount', () => {
  it('SAVE10 takes 10% off, rounded down', () => {
    expect(couponDiscount('SAVE10', 1999)).toBe(199);
  });

  it('TENOFF takes £10 off', () => {
    expect(couponDiscount('TENOFF', 2500)).toBe(1000);
  });

  it('TENOFF never takes more than the total', () => {
    expect(couponDiscount('TENOFF', 600)).toBe(600);
  });

  it('matches a code whatever its case and the spaces around it', () => {
    expect(couponDiscount('  save10 ', 2000)).toBe(200);
  });

  it('refuses an unknown code with UnknownCouponError', () => {
    expect(() => couponDiscount('SAVE20', 2000)).toThrow(UnknownCouponError);
    expect(() => couponDiscount('SAVE20', 2000)).toThrow('"SAVE20"');
    expect(() => priceBasket([{ unitPence: 2000, quantity: 1 }], { coupon: 'SAVE20' })).toThrow(
      UnknownCouponError,
    );
  });
});
