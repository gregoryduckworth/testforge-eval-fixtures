// API-31: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11
import { describe, expect, it } from 'vitest';
import { DEFAULT_LIMIT, MAX_LIMIT } from '../src/app.js';
import { useServer } from './support/server.js';

const baseUrl = useServer();

/** GET /products with the given query parameters, URL-encoded. */
function search(params = {}) {
  return fetch(`${baseUrl()}/products?${new URLSearchParams(params)}`);
}

/** "Name 1" .. "Name n" for numbers from..to, as the seeded catalogue names them. */
function numbered(name, from, to) {
  return Array.from({ length: to - from + 1 }, (_, i) => `${name} ${from + i}`);
}

/** Ids from..to inclusive. */
function ids(from, to) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

describe('GET /products search', () => {
  it('matches names containing q in any case', async () => {
    const response = await search({ q: 'tEaPoT' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(15);
    expect(body.items.map((p) => p.name)).toEqual(numbered('Teapot', 1, 15));
  });

  it('matches q anywhere in the name, not only at the start', async () => {
    const response = await search({ q: 'GRINDER' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(15);
    expect(body.items.map((p) => p.name)).toEqual(numbered('Coffee grinder', 1, 15));
  });

  it('lists every product when q is absent', async () => {
    const response = await search();

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.items.map((p) => p.id)).toEqual(ids(1, DEFAULT_LIMIT));
  });

  it('returns no items and a total of 0 when nothing matches', async () => {
    const response = await search({ q: 'bicycle' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 0, items: [] });
  });
});

describe('GET /products paging', () => {
  it('pages through matches with limit and offset and reports the total number of matches', async () => {
    const response = await search({ q: 'kettle', limit: '5', offset: '10' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(15);
    expect(body.items.map((p) => p.name)).toEqual(numbered('Kettle', 11, 15));
  });

  it('returns no items for an offset past the last match', async () => {
    const response = await search({ offset: '120' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 120, items: [] });
  });

  describe('caps a large limit at MAX_LIMIT', () => {
    it.each(['100', '1000'])('limit=%s', async (limit) => {
      const response = await search({ limit });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.total).toBe(120);
      expect(body.items.map((p) => p.id)).toEqual(ids(1, MAX_LIMIT));
    });
  });

  it('accepts limit 1 and offset 0 at the boundary', async () => {
    const response = await search({ limit: '1', offset: '0' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.items.map((p) => [p.id, p.name])).toEqual([[1, 'Kettle 1']]);
  });
});

describe('GET /products refusals', () => {
  const notWholeNumbers = ['abc', '2.5', '-1', '1e2', ''];

  describe("refuses a limit that isn't a whole number with 400", () => {
    it.each(notWholeNumbers)('limit=%j', async (limit) => {
      const response = await search({ limit });

      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    });
  });

  describe("refuses an offset that isn't a whole number with 400", () => {
    it.each(notWholeNumbers)('offset=%j', async (offset) => {
      const response = await search({ offset });

      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    });
  });

  it('refuses a limit of 0 with 400', async () => {
    const response = await search({ limit: '0' });

    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty('error');
  });
});
