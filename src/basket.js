/** A basket: the lines a customer means to buy, each a product, its unit price in pence and a quantity. */
export function createBasket() {
  return { lines: [] };
}

/** Adds `quantity` of a product at `unitPence` each; a quantity of zero or less is refused. */
export function addItem(basket, { sku, unitPence, quantity }) {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new RangeError(`A quantity must be a whole number above zero, not ${quantity}.`);
  }
  const line = basket.lines.find((l) => l.sku === sku);
  if (line) line.quantity += quantity;
  else basket.lines.push({ sku, unitPence, quantity });
  return basket;
}

/** Takes a product out of the basket, whatever its quantity. */
export function removeItem(basket, sku) {
  basket.lines = basket.lines.filter((l) => l.sku !== sku);
  return basket;
}

/** What the basket's goods cost, in pence. */
export function subtotal(basket) {
  return basket.lines.reduce((sum, l) => sum + l.unitPence * l.quantity, 0);
}
