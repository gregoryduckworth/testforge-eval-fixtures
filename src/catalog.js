/**
 * The product catalogue, loaded once from the store: lookups, search and the filters the shop's
 * category pages use. A loaded catalogue is read-only.
 */
export async function loadCatalog(store) {
  const products = await store.allProducts();
  const byId = new Map(products.map((p) => [p.id, Object.freeze(p)]));
  return Object.freeze({
    size: byId.size,
    get: (id) => byId.get(id),
    search: (text) => {
      const words = text.toLowerCase().split(/\s+/).filter(Boolean);
      return [...byId.values()].filter((p) => words.every((w) => p.name.toLowerCase().includes(w)));
    },
    inCategory: (category) => [...byId.values()].filter((p) => p.category === category),
    inStock: () => [...byId.values()].filter((p) => p.stock > 0),
    cheaperThan: (cents) => [...byId.values()].filter((p) => p.priceCents < cents),
  });
}
