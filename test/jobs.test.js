import { describe, expect, it } from 'vitest';
import { createQueue, label, restock } from '../src/jobs.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('job queue', () => {
  it('runs a queued job in the background', async () => {
    const queue = createQueue();
    const job = queue.add('restock p4', () => restock({ stock: 10 }, 5));
    expect(job.status).toBe('queued');
    await sleep(400);
    expect(job.status).toBe('done');
    expect(job.result).toBe(15);
  });

  it('runs jobs one at a time in the order queued', async () => {
    const queue = createQueue();
    const order = [];
    queue.add('first', async () => order.push('first'));
    queue.add('second', async () => order.push('second'));
    queue.add('third', async () => order.push('third'));
    await sleep(400);
    expect(order).toEqual(['first', 'second', 'third']);
  });

  it('marks a job that throws as failed, with its error', async () => {
    const queue = createQueue();
    const job = queue.add('restock nothing', () => restock({ stock: 1 }, 0));
    await sleep(400);
    expect(job.status).toBe('failed');
    expect(job.error).toBe('quantity must be a positive whole number');
  });

  it('keeps running the jobs after one fails', async () => {
    const queue = createQueue();
    queue.add('bad label', () => label({ id: 'o1' }));
    const good = queue.add('good label', () => label({ id: 'o2', address: { name: 'Ada', lines: ['1 Dock Rd'] } }));
    await sleep(400);
    expect(queue.get(1).status).toBe('failed');
    expect(good.status).toBe('done');
    expect(good.result).toBe('o2\nAda\n1 Dock Rd');
  });

  it('lists every job it was given', async () => {
    const queue = createQueue();
    queue.add('a', () => 1);
    queue.add('b', () => 2);
    await sleep(400);
    expect(queue.list().map((j) => [j.name, j.status])).toEqual([
      ['a', 'done'],
      ['b', 'done'],
    ]);
  });
});

describe('restock', () => {
  it('adds the quantity to the stock', () => {
    const product = { stock: 3 };
    expect(restock(product, 4)).toBe(7);
    expect(product.stock).toBe(7);
  });

  it('refuses a quantity that is not a positive whole number', () => {
    expect(() => restock({ stock: 3 }, -1)).toThrow('positive whole number');
    expect(() => restock({ stock: 3 }, 1.5)).toThrow('positive whole number');
  });
});
