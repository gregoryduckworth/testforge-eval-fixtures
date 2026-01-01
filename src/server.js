import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

/**
 * The shop's server: pages for customers (rendered from the CMS's layout, about `renderMs` each)
 * and the JSON API the shop's scripts call. A customer signs up with the form at /signup or with
 * POST /api/customers; either way they get a session, as a cookie or as a bearer token.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function body(req) {
  let text = '';
  for await (const chunk of req) text += chunk;
  return text;
}

export function createShop({ renderMs = 60 } = {}) {
  const customers = new Map();
  const sessions = new Map();
  const orders = [];
  const csrfTokens = new Set();

  const signUp = (name, email) => {
    if (!name || !/^[^@\s]+@[^@\s]+$/.test(email ?? '')) return undefined;
    if ([...customers.values()].some((c) => c.email === email)) return undefined;
    const customer = { id: randomUUID(), name, email };
    customers.set(customer.id, customer);
    const token = randomUUID();
    sessions.set(token, customer.id);
    return { customer, token };
  };

  const page = async (res, title, html, status = 200) => {
    await sleep(renderMs);
    res.writeHead(status, { 'content-type': 'text/html' });
    res.end(`<!doctype html><title>${title}</title><main>${html}</main>`);
  };
  const json = (res, status, value) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(value));
  };
  const sessionOf = (req) => {
    const bearer = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    const cookie = /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
    const id = sessions.get(bearer ?? cookie ?? '');
    return id ? customers.get(id) : undefined;
  };

  async function handle(req, res) {
    const url = new URL(req.url, 'http://shop');
    const route = `${req.method} ${url.pathname}`;
    if (route === 'GET /') return page(res, 'Warehouse shop', '<a href="/signup">Create an account</a>');
    if (route === 'GET /signup') {
      const csrf = randomUUID();
      csrfTokens.add(csrf);
      return page(
        res,
        'Create an account',
        `<form method="post" action="/signup"><input type="hidden" name="csrf" value="${csrf}"><input name="name"><input name="email"><button>Create account</button></form>`,
      );
    }
    if (route === 'POST /signup') {
      const form = new URLSearchParams(await body(req));
      if (!csrfTokens.delete(form.get('csrf') ?? '')) return page(res, 'Expired', 'The form expired.', 403);
      const made = signUp(form.get('name'), form.get('email'));
      if (!made) return page(res, 'Create an account', '<p class="error">Check your name and email.</p>', 422);
      res.writeHead(303, { location: '/account', 'set-cookie': `session=${made.token}; HttpOnly; Path=/` });
      return res.end();
    }
    if (route === 'GET /account') {
      const customer = sessionOf(req);
      if (!customer) {
        res.writeHead(303, { location: '/signup' });
        return res.end();
      }
      return page(res, 'Your account', `<h1>Welcome, ${customer.name}</h1><p>${customer.email}</p>`);
    }
    if (route === 'POST /api/customers') {
      let input;
      try {
        input = JSON.parse(await body(req));
      } catch {
        return json(res, 400, { error: 'invalid JSON' });
      }
      const made = signUp(input.name, input.email);
      if (!made) return json(res, 422, { error: 'check the name and email' });
      return json(res, 201, { customer: made.customer, token: made.token });
    }
    if (url.pathname === '/api/orders') {
      const customer = sessionOf(req);
      if (!customer) return json(res, 401, { error: 'sign in first' });
      if (req.method === 'GET')
        return json(
          res,
          200,
          orders.filter((o) => o.customerId === customer.id),
        );
      if (req.method === 'POST') {
        let input;
        try {
          input = JSON.parse(await body(req));
        } catch {
          return json(res, 400, { error: 'invalid JSON' });
        }
        const lines = Array.isArray(input.lines) ? input.lines : [];
        if (!lines.length || !lines.every((l) => l.sku && Number.isInteger(l.quantity) && l.quantity > 0))
          return json(res, 422, { error: 'an order needs lines, each a sku and a positive quantity' });
        const order = { id: `o${orders.length + 1}`, customerId: customer.id, lines, status: 'placed' };
        orders.push(order);
        return json(res, 201, order);
      }
    }
    json(res, 404, { error: 'not found' });
  }

  const server = createServer((req, res) => {
    handle(req, res).catch((error) => json(res, 500, { error: error.message }));
  });
  return {
    async listen() {
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
      return `http://127.0.0.1:${server.address().port}`;
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
