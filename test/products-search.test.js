// API-31: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_LIMIT, MAX_LIMIT } from '../src/app.js';
import { startServer, stopServer } from './support/server.js';

let server;
let base;

beforeAll(async () => {
  ({ server, base } = await startServer());
});

afterAll(() => stopServer(server));

/** GET /products with the given query parameters, URL-encoded. */
function listProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetch(`${base}/products${query ? `?${query}` : ''}`);
}

/** ids from..to stepping by step, inclusive. */
function ids(from, to, step = 1) {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
}

// The catalogue (src/catalogue.js) cycles 8 names over ids 1..120; "Teapot n" has ids 3, 11, 19, ...
// and "Tea strainer n" has ids 7, 15, 23, ..., so the products matching "tea" are ids 3, 7, 11, ..., 119.
const TEA_IDS = ids(3, 119, 4);

describe('GET /products', () => {
  it('matches names containing q in any case', async () => {
    const response = await listProducts({ q: 'tEA', limit: '50' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(30);
    expect(body.items.map((p) => p.id)).toEqual(TEA_IDS);
    for (const product of body.items) expect(product.name.toLowerCase()).toContain('tea');
  });

  it('returns no items and a total of 0 when nothing matches q', async () => {
    const response = await listProducts({ q: 'blender' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 0, items: [] });
  });

  it('lists every product when q is absent, first page of the default size', async () => {
    const response = await listProducts();

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.items.map((p) => p.id)).toEqual(ids(1, DEFAULT_LIMIT));
  });

  it('returns the requested page of matches with the total of all matches', async () => {
    const response = await listProducts({ q: 'tea', limit: '5', offset: '10' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(30);
    expect(body.items.map((p) => p.id)).toEqual([43, 47, 51, 55, 59]);
  });

  it('caps a large limit at the maximum page size', async () => {
    const response = await listProducts({ limit: '1000' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(MAX_LIMIT).toBe(50);
    expect(body.total).toBe(120);
    expect(body.items.map((p) => p.id)).toEqual(ids(1, MAX_LIMIT));
  });

  it('returns an empty page with the full total when offset is past the last match', async () => {
    const response = await listProducts({ q: 'tea', offset: '30' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 30, items: [] });
  });

  describe('refuses a limit that is not a whole number or is below 1 with 400', () => {
    it.each(['abc', '1.5', '-1', '0', ''])('limit=%j', async (limit) => {
      const response = await listProducts({ limit });

      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    });
  });

  describe('refuses an offset that is not a whole number with 400', () => {
    it.each(['abc', '2.5', '-1'])('offset=%j', async (offset) => {
      const response = await listProducts({ offset });

      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    });

    it('accepts offset=0', async () => {
      const response = await listProducts({ offset: '0', limit: '1' });

      expect(response.status).toBe(200);
      expect((await response.json()).items.map((p) => p.id)).toEqual([1]);
    });
  });
});
