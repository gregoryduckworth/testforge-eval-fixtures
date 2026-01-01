import { pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

/** The cost the security review set; checking a password is meant to take this long. */
export const ITERATIONS = 600_000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

/** A password's stored form: `pbkdf2$<iterations>$<salt>$<key>`, salt and key in base64. */
export function hashPassword(password, salt = randomBytes(16)) {
  const key = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST);
  return `pbkdf2$${ITERATIONS}$${salt.toString('base64')}$${key.toString('base64')}`;
}

/** Whether `password` is the one `stored` was made from. A malformed stored form never matches. */
export function verifyPassword(password, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < ITERATIONS) return false;
  const salt = Buffer.from(parts[2], 'base64');
  const expected = Buffer.from(parts[3], 'base64');
  const key = pbkdf2Sync(password, salt, iterations, expected.length, DIGEST);
  return key.length === expected.length && timingSafeEqual(key, expected);
}
