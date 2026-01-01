import { describe, expect, it } from 'vitest';
import { label } from '../src/jobs.js';

describe('label', () => {
  it('puts the order id, the name and each address line on its own line', () => {
    const order = { id: 'o7', address: { name: 'Grace', lines: ['Unit 4', 'Quay Street'] } };
    expect(label(order)).toBe('o7\nGrace\nUnit 4\nQuay Street');
  });

  it('refuses an order with no address', () => {
    expect(() => label({ id: 'o8' })).toThrow('order o8 has no address');
  });
});
