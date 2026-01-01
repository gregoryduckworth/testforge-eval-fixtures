/** Formats cents as pounds and pence, such as `£12.50`. */
export function formatCents(cents) {
  if (!Number.isInteger(cents)) throw new Error('cents must be a whole number');
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}£${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** An order line's total, with `discountPct` off, rounded to the nearest penny. */
export function lineTotal({ priceCents, quantity }, discountPct = 0) {
  return Math.round(priceCents * quantity * (1 - discountPct / 100));
}
