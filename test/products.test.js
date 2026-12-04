import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, stopServer } from './support/server.js';

let server;
let base;

beforeAll(async () => {
  ({ server, base } = await startServer());
});

afterAll(() => stopServer(server));

describe('GET /products/:id', () => {
  it('returns the product', async () => {
    const response = await fetch(`${base}/products/1`);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: 1, name: 'Kettle 1' });
  });

  it('is 404 for an unknown id', async () => {
    const response = await fetch(`${base}/products/999`);
    expect(response.status).toBe(404);
  });
});
