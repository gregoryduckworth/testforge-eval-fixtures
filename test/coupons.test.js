// GAPS-20261220-E875: TC1, TC2, TC3, TC4, TC5
import { describe, expect, it } from 'vitest';
import { couponDiscount, UnknownCouponError } from '../src/coupons.js';

describe('couponDiscount', () => {
  it('SAVE10 takes 10% off, rounded down', () => {
    expect(couponDiscount('SAVE10', 1999)).toBe(199);
  });

  it('TENOFF takes £10 off', () => {
    expect(couponDiscount('TENOFF', 2500)).toBe(1000);
  });

  it('TENOFF never takes more than the total', () => {
    expect(couponDiscount('TENOFF', 650)).toBe(650);
  });

  it('matches a code whatever its case and surrounding spaces', () => {
    expect(couponDiscount('  save10 ', 2000)).toBe(200);
  });

  it('refuses an unknown code with UnknownCouponError', () => {
    expect(() => couponDiscount('SAVE20', 2000)).toThrow(UnknownCouponError);
    expect(() => couponDiscount('SAVE20', 2000)).toThrow('"SAVE20"');
  });
});
