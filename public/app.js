// A small shop: sign in, browse and search products, a cart, checkout, orders, an account,
// a wishlist and settings. Everything is kept in localStorage, one shop per browser profile.

const PRODUCTS = [
  { id: 'p1', name: 'Blue Mug', price: 8 },
  { id: 'p2', name: 'Green Teapot', price: 24 },
  { id: 'p3', name: 'Oak Coaster Set', price: 12 },
  { id: 'p4', name: 'Linen Tea Towel', price: 9.5 },
  { id: 'p5', name: 'Glass Jar', price: 6 },
  { id: 'p6', name: 'Copper Kettle', price: 48 },
];
const USER = { email: 'ada@example.com', password: 'correct-horse' };
const EUR_PER_USD = 0.9;
const KEY = 'shop';

const fresh = () => ({
  signedIn: false,
  name: 'Ada',
  cart: {},
  wishlist: [],
  orders: [],
  nextOrder: 1001,
  currency: 'USD',
  offers: false,
});

let state = load();

function load() {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return fresh();
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function money(usd) {
  return state.currency === 'EUR' ? `€${(usd * EUR_PER_USD).toFixed(2)}` : `$${usd.toFixed(2)}`;
}

const product = (id) => PRODUCTS.find((p) => p.id === id);

/** Builds an element: attributes (event handlers as on*), then children (strings become text). */
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else if (name === 'value') el.value = value;
    else if (name === 'checked') el.checked = value;
    else el.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child === undefined || child === null || child === false) continue;
    el.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return el;
}

function field(label, input) {
  return h('p', {}, h('label', { for: input.id }, label), ' ', input);
}

function message(kind, text) {
  return h('p', { class: kind, role: kind === 'error' ? 'alert' : 'status' }, text);
}

function go(route) {
  location.hash = `#/${route}`;
}

// ------------------------------------------------------------------ views

function login(main) {
  const email = h('input', { id: 'email', type: 'email', autocomplete: 'username' });
  const password = h('input', { id: 'password', type: 'password', autocomplete: 'current-password' });
  const error = h('div');
  const form = h(
    'form',
    {
      onsubmit: (event) => {
        event.preventDefault();
        if (email.value.trim() === USER.email && password.value === USER.password) {
          state.signedIn = true;
          save();
          go('products');
        } else {
          error.replaceChildren(message('error', 'Wrong email or password'));
        }
      },
    },
    field('Email', email),
    field('Password', password),
    h('button', { type: 'submit' }, 'Sign in'),
    error,
  );
  main.append(h('h1', {}, 'Sign in'), form);
}

function products(main) {
  const search = h('input', { id: 'search', type: 'search' });
  const list = h('ul', { 'aria-label': 'Products', class: 'products' });
  const empty = h('div');
  const show = () => {
    const query = search.value.trim().toLowerCase();
    const found = PRODUCTS.filter((p) => p.name.toLowerCase().includes(query));
    list.replaceChildren(
      ...found.map((p) =>
        h(
          'li',
          { class: 'product' },
          h('a', { href: `#/product/${p.id}` }, p.name),
          ' ',
          h('span', { class: 'price' }, money(p.price)),
        ),
      ),
    );
    empty.replaceChildren(found.length ? '' : h('p', { class: 'empty' }, 'No products match'));
  };
  search.addEventListener('input', show);
  main.append(h('h1', {}, 'Products'), field('Search products', search), list, empty);
  show();
}

function productPage(main, id) {
  const item = product(id);
  if (!item) {
    main.append(h('h1', {}, 'Product not found'), h('p', {}, h('a', { href: '#/products' }, 'Back to products')));
    return;
  }
  const status = h('div');
  main.append(
    h('h1', {}, item.name),
    h('p', { class: 'price' }, money(item.price)),
    h(
      'button',
      {
        type: 'button',
        id: 'add-to-cart',
        onclick: () => {
          state.cart[id] = (state.cart[id] ?? 0) + 1;
          save();
          status.replaceChildren(message('status', 'Added to cart'));
        },
      },
      'Add to cart',
    ),
    ' ',
    h(
      'button',
      {
        type: 'button',
        id: 'add-to-wishlist',
        onclick: () => {
          if (!state.wishlist.includes(id)) state.wishlist.push(id);
          save();
          status.replaceChildren(message('status', 'Added to wishlist'));
        },
      },
      'Add to wishlist',
    ),
    status,
  );
}

function cartTotal() {
  return Object.entries(state.cart).reduce((sum, [id, qty]) => sum + product(id).price * qty, 0);
}

function cart(main) {
  main.append(h('h1', {}, 'Cart'));
  const lines = Object.entries(state.cart);
  if (!lines.length) {
    main.append(h('p', { class: 'empty' }, 'Your cart is empty'));
    return;
  }
  const rows = lines.map(([id, qty]) => {
    const item = product(id);
    return h(
      'tr',
      { class: 'line' },
      h('td', {}, item.name),
      h(
        'td',
        {},
        h('input', {
          id: `qty-${id}`,
          type: 'number',
          min: '1',
          value: String(qty),
          'aria-label': `Quantity of ${item.name}`,
          onchange: (event) => {
            const next = Number(event.target.value);
            if (Number.isInteger(next) && next >= 1) state.cart[id] = next;
            save();
            render();
          },
        }),
      ),
      h('td', { class: 'line-total' }, money(item.price * qty)),
      h(
        'td',
        {},
        h(
          'button',
          {
            type: 'button',
            class: 'remove',
            onclick: () => {
              delete state.cart[id];
              save();
              render();
            },
          },
          `Remove ${item.name}`,
        ),
      ),
    );
  });
  main.append(
    h('table', { 'aria-label': 'Cart' }, h('tbody', {}, rows)),
    h('p', { id: 'total' }, `Total: ${money(cartTotal())}`),
    h('p', {}, h('a', { href: '#/checkout' }, 'Checkout')),
  );
}

function checkout(main) {
  main.append(h('h1', {}, 'Checkout'));
  if (!Object.keys(state.cart).length) {
    main.append(h('p', { class: 'empty' }, 'Your cart is empty'));
    return;
  }
  const name = h('input', { id: 'full-name' });
  const address = h('input', { id: 'address' });
  const postcode = h('input', { id: 'postcode' });
  const result = h('div');
  const form = h(
    'form',
    {
      onsubmit: (event) => {
        event.preventDefault();
        if (![name, address, postcode].every((input) => input.value.trim())) {
          result.replaceChildren(message('error', 'Fill in every field'));
          return;
        }
        if (!/^\d{5}$/.test(postcode.value.trim())) {
          result.replaceChildren(message('error', 'Postcode must be 5 digits'));
          return;
        }
        const number = state.nextOrder++;
        state.orders.push({ number, total: cartTotal(), status: 'Placed' });
        state.cart = {};
        save();
        form.replaceWith(
          message('status', `Order #${number} placed`),
          h('p', {}, h('a', { href: '#/orders' }, 'View orders')),
        );
      },
    },
    field('Full name', name),
    field('Address', address),
    field('Postcode', postcode),
    h('p', { id: 'checkout-total' }, `Total: ${money(cartTotal())}`),
    h('button', { type: 'submit' }, 'Place order'),
    result,
  );
  main.append(form);
}

function orders(main) {
  main.append(h('h1', {}, 'Orders'));
  if (!state.orders.length) {
    main.append(h('p', { class: 'empty' }, 'You have no orders yet'));
    return;
  }
  main.append(
    h(
      'ul',
      { 'aria-label': 'Orders' },
      state.orders.map((order) =>
        h(
          'li',
          { class: 'order' },
          h('span', { class: 'order-number' }, `Order #${order.number}`),
          ' ',
          h('span', { class: 'order-total' }, money(order.total)),
          ' ',
          h('span', { class: 'order-status' }, order.status),
          ' ',
          order.status === 'Placed'
            ? h(
                'button',
                {
                  type: 'button',
                  onclick: () => {
                    order.status = 'Cancelled';
                    save();
                    render();
                  },
                },
                `Cancel order #${order.number}`,
              )
            : '',
        ),
      ),
    ),
  );
}

function account(main) {
  const name = h('input', { id: 'display-name', value: state.name });
  const result = h('div');
  main.append(
    h('h1', {}, 'Account'),
    h(
      'form',
      {
        onsubmit: (event) => {
          event.preventDefault();
          if (!name.value.trim()) {
            result.replaceChildren(message('error', 'Display name is required'));
            return;
          }
          state.name = name.value.trim();
          save();
          showUser();
          result.replaceChildren(message('status', 'Saved'));
        },
      },
      field('Display name', name),
      h('button', { type: 'submit' }, 'Save'),
      result,
    ),
  );
}

function wishlist(main) {
  main.append(h('h1', {}, 'Wishlist'));
  if (!state.wishlist.length) {
    main.append(h('p', { class: 'empty' }, 'Your wishlist is empty'));
    return;
  }
  main.append(
    h(
      'ul',
      { 'aria-label': 'Wishlist' },
      state.wishlist.map((id) =>
        h(
          'li',
          { class: 'wish' },
          product(id).name,
          ' ',
          h(
            'button',
            {
              type: 'button',
              onclick: () => {
                state.wishlist = state.wishlist.filter((other) => other !== id);
                save();
                render();
              },
            },
            `Remove ${product(id).name} from wishlist`,
          ),
        ),
      ),
    ),
  );
}

function settings(main) {
  const currency = h(
    'select',
    { id: 'currency' },
    ['USD', 'EUR'].map((code) => h('option', { value: code, selected: state.currency === code }, code)),
  );
  const offers = h('input', { id: 'offers', type: 'checkbox', checked: state.offers });
  const result = h('div');
  main.append(
    h('h1', {}, 'Settings'),
    h(
      'form',
      {
        onsubmit: (event) => {
          event.preventDefault();
          state.currency = currency.value;
          state.offers = offers.checked;
          save();
          result.replaceChildren(message('status', 'Settings saved'));
        },
      },
      field('Currency', currency),
      h('p', {}, offers, ' ', h('label', { for: 'offers' }, 'Email me about offers')),
      h('button', { type: 'submit' }, 'Save settings'),
      result,
    ),
  );
}

// ------------------------------------------------------------------ routing

function showUser() {
  document.getElementById('user').textContent = `Signed in as ${state.name}`;
}

function render() {
  const [route = 'products', id] = location.hash.replace(/^#\/?/, '').split('/');
  const main = document.getElementById('app');
  main.replaceChildren();
  document.getElementById('nav').hidden = !state.signedIn;
  if (!state.signedIn && route !== 'login') return go('login');
  if (state.signedIn) showUser();
  const views = { login, products, cart, checkout, orders, account, wishlist, settings };
  if (route === 'product') productPage(main, id);
  else (views[route] ?? products)(main);
}

document.getElementById('sign-out').addEventListener('click', () => {
  state.signedIn = false;
  save();
  go('login');
});
window.addEventListener('hashchange', render);
render();
