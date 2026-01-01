export const STANDARD_PENCE = 399;
export const EXPRESS_PENCE = 799;
/** Standard delivery is free from this order total, in pence. */
export const FREE_FROM_PENCE = 2000;

/** What delivery costs for an order of `orderPence`, by `method` (`standard` or `express`). */
export function deliveryCharge(orderPence, method = 'standard') {
  if (method === 'express') return EXPRESS_PENCE;
  if (method !== 'standard') throw new Error(`Unknown delivery method: ${method}`);
  return orderPence >= FREE_FROM_PENCE ? 0 : STANDARD_PENCE;
}

/** The order summary's delivery line. */
export function deliverySummary(chargePence) {
  return chargePence === 0 ? 'Free delivery' : `Delivery £${(chargePence / 100).toFixed(2)}`;
}
