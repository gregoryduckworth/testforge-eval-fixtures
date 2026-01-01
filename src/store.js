/** The catalogue database: each query is a round trip of about `latencyMs`. */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PRODUCTS = [
  { id: 'p1', name: 'Pallet jack', category: 'handling', priceCents: 34900, stock: 4 },
  { id: 'p2', name: 'Hand truck', category: 'handling', priceCents: 8900, stock: 12 },
  { id: 'p3', name: 'Shelf unit', category: 'storage', priceCents: 12900, stock: 0 },
  { id: 'p4', name: 'Bin, small', category: 'storage', priceCents: 450, stock: 220 },
  { id: 'p5', name: 'Bin, large', category: 'storage', priceCents: 990, stock: 75 },
  { id: 'p6', name: 'Label printer', category: 'office', priceCents: 15900, stock: 3 },
  { id: 'p7', name: 'Label roll', category: 'office', priceCents: 1290, stock: 140 },
  { id: 'p8', name: 'Safety gloves', category: 'safety', priceCents: 690, stock: 0 },
];

export function createStore({ latencyMs = 100 } = {}) {
  return {
    async allProducts() {
      await sleep(latencyMs);
      return PRODUCTS.map((p) => ({ ...p }));
    },
  };
}
