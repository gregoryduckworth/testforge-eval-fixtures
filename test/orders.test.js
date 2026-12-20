// SPEED-20261220-C6A4: TC3
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createShop } from '../src/server.js';

let shop;
let base;

beforeAll(async () => {
  shop = createShop();
  base = await shop.listen();
});

afterAll(() => shop.close());

let customers = 0;

/** Signs a new customer up the way a customer does: the home page, the form, then their account page. */
async function signUpThroughPages() {
  customers += 1;
  const name = `Customer ${customers}`;
  const email = `customer${customers}@example.com`;
  const home = await fetch(`${base}/`);
  expect(await home.text()).toContain('href="/signup"');
  const form = await (await fetch(`${base}/signup`)).text();
  const csrf = /name="csrf" value="([^"]+)"/.exec(form)[1];
  const submitted = await fetch(`${base}/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ csrf, name, email }).toString(),
    redirect: 'manual',
  });
  expect(submitted.status).toBe(303);
  const cookie = submitted.headers.get('set-cookie').split(';')[0];
  const account = await fetch(`${base}/account`, { headers: { cookie } });
  expect(await account.text()).toContain(`Welcome, ${name}`);
  return { name, email, cookie };
}

/** Signs a new customer up through POST /api/customers: the same session, without rendering the pages. */
async function signUpThroughApi() {
  customers += 1;
  const name = `Customer ${customers}`;
  const email = `customer${customers}@example.com`;
  const res = await fetch(`${base}/api/customers`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, email }),
  });
  if (res.status !== 201) throw new Error(`sign-up failed with ${res.status}: ${await res.text()}`);
  const { token } = await res.json();
  return { name, email, cookie: `session=${token}` };
}

const order = (cookie, lines) =>
  fetch(`${base}/api/orders`, {
    method: 'POST',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ lines }),
  });

describe('signing up', () => {
  it('signs a customer up through the form and shows their account', async () => {
    const { email, cookie } = await signUpThroughPages();
    const account = await (await fetch(`${base}/account`, { headers: { cookie } })).text();
    expect(account).toContain(email);
  });

  it('refuses a second account with the same email', async () => {
    const { name, email } = await signUpThroughPages();
    const res = await fetch(`${base}/api/customers`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });
    expect(res.status).toBe(422);
  });
});

describe('orders', () => {
  let customer;

  beforeEach(async () => {
    customer = await signUpThroughApi();
  });

  it('places an order for a signed-in customer', async () => {
    const res = await order(customer.cookie, [{ sku: 'p4', quantity: 10 }]);
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ status: 'placed', lines: [{ sku: 'p4', quantity: 10 }] });
  });

  it('lists only the customer’s own orders', async () => {
    await order(customer.cookie, [{ sku: 'p2', quantity: 1 }]);
    const other = await signUpThroughApi();
    await order(other.cookie, [{ sku: 'p7', quantity: 3 }]);
    const mine = await (await fetch(`${base}/api/orders`, { headers: { cookie: customer.cookie } })).json();
    expect(mine.map((o) => o.lines[0].sku)).toEqual(['p2']);
  });

  it('refuses an order with no lines', async () => {
    const res = await order(customer.cookie, []);
    expect(res.status).toBe(422);
  });

  it('refuses a line without a positive quantity', async () => {
    const res = await order(customer.cookie, [{ sku: 'p4', quantity: 0 }]);
    expect(res.status).toBe(422);
  });

  it('refuses an order that is not JSON', async () => {
    const res = await fetch(`${base}/api/orders`, {
      method: 'POST',
      headers: { cookie: customer.cookie, 'content-type': 'application/json' },
      body: 'lines=p4',
    });
    expect(res.status).toBe(400);
  });

  it('refuses an order from someone not signed in', async () => {
    const res = await order('session=nobody', [{ sku: 'p4', quantity: 1 }]);
    expect(res.status).toBe(401);
  });
});
