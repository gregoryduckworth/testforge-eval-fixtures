// SPEED-20261220-C6A4: TC5
import { beforeAll, describe, expect, it } from 'vitest';
import { loadCatalog } from '../src/catalog.js';
import { createStore } from '../src/store.js';

describe('catalog', () => {
  let catalog;

  // Loaded once: a loaded catalogue and its products are frozen, so no test can change what the next sees.
  beforeAll(async () => {
    catalog = await loadCatalog(createStore());
  });

  it('loads every product', () => {
    expect(catalog.size).toBe(8);
  });

  it('finds a product by its id', () => {
    expect(catalog.get('p2')).toMatchObject({ name: 'Hand truck', priceCents: 8900 });
  });

  it('finds nothing for an unknown id', () => {
    expect(catalog.get('p99')).toBeUndefined();
  });

  it('searches names without regard to case', () => {
    expect(catalog.search('BIN').map((p) => p.id)).toEqual(['p4', 'p5']);
  });

  it('matches every word of a search', () => {
    expect(catalog.search('bin large').map((p) => p.id)).toEqual(['p5']);
  });

  it('finds nothing for a search no name matches', () => {
    expect(catalog.search('forklift')).toEqual([]);
  });

  it('lists the products of a category', () => {
    expect(catalog.inCategory('office').map((p) => p.id)).toEqual(['p6', 'p7']);
  });

  it('lists an unknown category as empty', () => {
    expect(catalog.inCategory('garden')).toEqual([]);
  });

  it('lists only products in stock', () => {
    const ids = catalog.inStock().map((p) => p.id);
    expect(ids).not.toContain('p3');
    expect(ids).not.toContain('p8');
    expect(ids).toHaveLength(6);
  });

  it('lists products under a price', () => {
    expect(catalog.cheaperThan(1000).map((p) => p.id)).toEqual(['p4', 'p5', 'p8']);
  });

  it('keeps its products from being changed', () => {
    expect(() => {
      catalog.get('p1').stock = 99;
    }).toThrow(TypeError);
    expect(catalog.get('p1').stock).toBe(4);
  });

  it('gives each product a name, a category and a price', () => {
    for (const id of ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']) {
      expect(catalog.get(id)).toEqual(
        expect.objectContaining({
          name: expect.any(String),
          category: expect.any(String),
          priceCents: expect.any(Number),
        }),
      );
    }
  });
});
