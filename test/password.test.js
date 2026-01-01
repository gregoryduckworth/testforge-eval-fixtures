import { describe, expect, it } from 'vitest';
import { hashPassword, ITERATIONS, verifyPassword } from '../src/password.js';

// Stored forms made by hashPassword at the reviewed cost: what the accounts table holds.
const ADA = 'pbkdf2$600000$c2FsdC1mb3ItYWRhLTAwMQ==$YuvFOZzFNKra9QSyvilOk/f7NnFtoWM9nNLkF+ARJHM=';
const GRACE = 'pbkdf2$600000$c2FsdC1mb3ItZ3JhY2UtMDE=$ooSSmuNsIzwX1ePYt1rCP+ximrLcqn+C858PBO5qhcY=';

describe('verifyPassword', () => {
  it('accepts the password a stored form was made from', () => {
    expect(verifyPassword('correct horse battery staple', ADA)).toBe(true);
  });

  it('accepts another customer’s own password', () => {
    expect(verifyPassword('Tr0ub4dor&3', GRACE)).toBe(true);
  });

  it('rejects a wrong password', () => {
    expect(verifyPassword('correct horse battery stapler', ADA)).toBe(false);
  });

  it('rejects one customer’s password against another’s stored form', () => {
    expect(verifyPassword('correct horse battery staple', GRACE)).toBe(false);
  });

  it('rejects a password that differs only in case', () => {
    expect(verifyPassword('Correct Horse Battery Staple', ADA)).toBe(false);
  });

  it('rejects a stored form below the reviewed cost', () => {
    const weak = ADA.replace('$600000$', '$1000$');
    expect(verifyPassword('correct horse battery staple', weak)).toBe(false);
  });

  it('rejects a malformed stored form', () => {
    expect(verifyPassword('correct horse battery staple', 'md5$abc')).toBe(false);
  });
});

describe('hashPassword', () => {
  it('stores the reviewed cost, a salt and the key', () => {
    const stored = hashPassword('correct horse battery staple', Buffer.from('salt-for-ada-001'));
    expect(stored).toBe(ADA);
    expect(stored.split('$')[1]).toBe(String(ITERATIONS));
  });
});
