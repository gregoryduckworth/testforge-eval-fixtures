/** An amount in pence as the shop shows it: £12.50. */
export function formatPence(pence) {
  const pounds = Math.trunc(pence / 100);
  const rest = String(Math.abs(pence % 100)).padStart(2, '0');
  return `£${pounds}.${rest}`;
}
