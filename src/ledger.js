/**
 * The stock ledger: movements in and out per product, written to the ledger database (a round trip
 * of about `latencyMs` each). The service uses one, `ledger`; `createLedger()` makes another.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createLedger({ latencyMs = 40 } = {}) {
  let movements = [];
  const balanceOf = (sku) => movements.filter((m) => m.sku === sku).reduce((n, m) => n + m.quantity, 0);
  return {
    async reset() {
      await sleep(latencyMs);
      movements = [];
    },
    async receive(sku, quantity) {
      if (quantity <= 0) throw new Error('quantity must be positive');
      await sleep(latencyMs);
      movements.push({ sku, quantity });
    },
    async ship(sku, quantity) {
      if (quantity <= 0) throw new Error('quantity must be positive');
      if (balanceOf(sku) < quantity) throw new Error(`not enough ${sku} in stock`);
      await sleep(latencyMs);
      movements.push({ sku, quantity: -quantity });
    },
    async balance(sku) {
      await sleep(latencyMs);
      return balanceOf(sku);
    },
    async movements(sku) {
      await sleep(latencyMs);
      return movements.filter((m) => m.sku === sku).map((m) => ({ ...m }));
    },
  };
}

export const ledger = createLedger();
