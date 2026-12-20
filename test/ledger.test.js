// SPEED-20261220-211A: TC3
import { beforeEach, describe, expect, it } from 'vitest';
import { createLedger } from '../src/ledger.js';

describe('stock ledger', () => {
  // The service's `ledger` is createLedger(); each test gets its own, without the simulated
  // database round trip, so no movement carries over from another test.
  let ledger;

  beforeEach(() => {
    ledger = createLedger({ latencyMs: 0 });
  });

  it('starts a product at nothing in stock', async () => {
    expect(await ledger.balance('p1')).toBe(0);
  });

  it('adds what is received to the balance', async () => {
    await ledger.receive('p4', 120);
    await ledger.receive('p4', 100);
    expect(await ledger.balance('p4')).toBe(220);
  });

  it('takes what is shipped off the balance', async () => {
    await ledger.receive('p5', 80);
    await ledger.ship('p5', 5);
    expect(await ledger.balance('p5')).toBe(75);
  });

  it('refuses to ship more than is in stock', async () => {
    await ledger.receive('p6', 3);
    await expect(ledger.ship('p6', 4)).rejects.toThrow('not enough p6 in stock');
    expect(await ledger.balance('p6')).toBe(3);
  });

  it('keeps each product’s balance apart', async () => {
    await ledger.receive('p2', 12);
    await ledger.receive('p7', 140);
    await ledger.ship('p7', 40);
    expect(await ledger.balance('p2')).toBe(12);
    expect(await ledger.balance('p7')).toBe(100);
  });

  it('lists a product’s movements in the order they happened', async () => {
    await ledger.receive('p8', 10);
    await ledger.ship('p8', 4);
    await ledger.receive('p8', 2);
    expect(await ledger.movements('p8')).toEqual([
      { sku: 'p8', quantity: 10 },
      { sku: 'p8', quantity: -4 },
      { sku: 'p8', quantity: 2 },
    ]);
  });

  it('forgets every movement when reset', async () => {
    await ledger.receive('p3', 9);
    await ledger.reset();
    expect(await ledger.balance('p3')).toBe(0);
    expect(await ledger.movements('p3')).toEqual([]);
  });

  it('refuses a movement that is not positive', async () => {
    await expect(ledger.receive('p1', 0)).rejects.toThrow('quantity must be positive');
    await expect(ledger.ship('p1', -2)).rejects.toThrow('quantity must be positive');
  });
});
