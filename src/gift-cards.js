/**
 * Pays what it can of an order of `orderPence` with a gift card (`balancePence`, and `expires`, the
 * last day it can be used, as `YYYY-MM-DD`) on `today`. Returns what is left to pay and what the card
 * keeps; an expired card is refused.
 */
export function payWithGiftCard(orderPence, card, today) {
  if (today > card.expires) throw new Error(`Gift card expired on ${card.expires}`);
  const used = Math.min(orderPence, card.balancePence);
  return { toPayPence: orderPence - used, balancePence: card.balancePence - used };
}
