// API-31: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_LIMIT, MAX_LIMIT } from '../src/app.js';
import { PRODUCTS } from '../src/catalogue.js';
import { startApp } from './helpers/server.js';

let app;
let base;

beforeAll(async () => {
  app = await startApp();
  base = app.base;
});

afterAll(() => app?.close());

/** GET /products with the given query parameters, URL-encoded. */
function list(params = {}) {
  return fetch(`${base}/products?${new URLSearchParams(params)}`);
}

/** The catalogue products whose name is one of `baseNames` followed by its number, in id order. */
function productsNamed(...baseNames) {
  return PRODUCTS.filter((p) => baseNames.some((name) => new RegExp(`^${name} \\d+$`).test(p.name)));
}

describe('GET /products search', () => {
  it('matches q against product names in any case', async () => {
    const teapots = productsNamed('Teapot');

    const response = await list({ q: 'TEAPOT' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(15);
    expect(body.items).toEqual(teapots);
  });

  it('matches q anywhere in the name across several products', async () => {
    const teaProducts = productsNamed('Teapot', 'Tea strainer');

    // 'ea' sits inside 'Teapot' and 'Tea strainer', never at the start of a name.
    const response = await list({ q: 'ea', limit: '50' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(30);
    expect(body.items).toEqual(teaProducts);

    // 'strainer' ends the base name 'Tea strainer'.
    const strainers = await list({ q: 'strainer' });
    expect(strainers.status).toBe(200);
    const strainerBody = await strainers.json();
    expect(strainerBody.total).toBe(15);
    expect(strainerBody.items).toEqual(productsNamed('Tea strainer'));
  });

  it('lists every product when q is absent', async () => {
    const response = await fetch(`${base}/products`);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.total).toBe(PRODUCTS.length);
    expect(body.items).toEqual(PRODUCTS.slice(0, DEFAULT_LIMIT));
  });

  it('returns no items and a total of 0 when nothing matches', async () => {
    const response = await list({ q: 'zzz-no-such-product' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 0, items: [] });
  });
});

describe('GET /products paging', () => {
  it('returns the page at offset with limit items and the total of all matches', async () => {
    const all = await list({ limit: '5', offset: '10' });
    expect(all.status).toBe(200);
    const allBody = await all.json();
    expect(allBody.total).toBe(120);
    expect(allBody.items.map((p) => p.id)).toEqual([11, 12, 13, 14, 15]);

    const kettles = await list({ q: 'kettle', limit: '4', offset: '4' });
    expect(kettles.status).toBe(200);
    const kettleBody = await kettles.json();
    expect(kettleBody.total).toBe(15);
    expect(kettleBody.items.map((p) => p.name)).toEqual(['Kettle 5', 'Kettle 6', 'Kettle 7', 'Kettle 8']);
  });

  it('caps a large limit at MAX_LIMIT items', async () => {
    expect(MAX_LIMIT).toBe(50);

    const response = await list({ limit: '1000' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.items).toEqual(PRODUCTS.slice(0, MAX_LIMIT));
  });

  it('returns an empty page with the full total when offset is past the last match', async () => {
    const response = await list({ offset: '120' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ total: 120, items: [] });
  });

  it('accepts limit=1 and offset=0 as the smallest valid values', async () => {
    const response = await list({ limit: '1', offset: '0' });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.total).toBe(120);
    expect(body.items).toEqual([PRODUCTS[0]]);
  });
});

describe('GET /products validation', () => {
  /**
   * Asserts a 400 refusal with an error and no page of products. Soft assertions,
   * labelled with the query, so every value in a test is checked and reported.
   */
  async function expectRefused(params) {
    const label = new URLSearchParams(params).toString();
    const response = await list(params);
    expect.soft(response.status, label).toBe(400);
    const body = await response.json();
    expect.soft(typeof body.error, label).toBe('string');
    expect.soft(body, label).not.toHaveProperty('items');
  }

  it('refuses a limit that isn\'t a whole number with 400', async () => {
    for (const limit of ['abc', '2.5', '-1', '']) {
      await expectRefused({ limit });
    }
  });

  it('refuses a limit of 0 with 400', async () => {
    await expectRefused({ limit: '0' });
  });

  it('refuses an offset that isn\'t a whole number with 400', async () => {
    for (const offset of ['abc', '1.5', '-1']) {
      await expectRefused({ offset });
    }
  });
});
