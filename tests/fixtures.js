import { test as base } from '@playwright/test';
import { AccountPage } from './pages/account-page.js';
import { CartPage } from './pages/cart-page.js';
import { CheckoutPage } from './pages/checkout-page.js';
import { LoginPage } from './pages/login-page.js';
import { NavBar } from './pages/nav-bar.js';
import { OrdersPage } from './pages/orders-page.js';
import { ProductPage } from './pages/product-page.js';
import { ProductsPage } from './pages/products-page.js';
import { SettingsPage } from './pages/settings-page.js';
import { WishlistPage } from './pages/wishlist-page.js';

/** The shop's test user (see README); override with SHOP_EMAIL / SHOP_PASSWORD. */
export const USER = {
  email: process.env.SHOP_EMAIL ?? 'ada@example.com',
  password: process.env.SHOP_PASSWORD ?? 'correct-horse',
};

/** A signed-out browser: use with test.use({ storageState: SIGNED_OUT }). */
export const SIGNED_OUT = { cookies: [], origins: [] };

/** Details that pass checkout's validation. */
export const DELIVERY = { fullName: 'Ada Lovelace', address: '12 St James Square', postcode: '10001' };

/**
 * Every test starts signed in: each worker signs in once through the sign-in page, keeps the
 * browser storage that results (the shop lives in localStorage), and each test's fresh context
 * starts from it, so tests don't share a cart, orders or settings.
 */
export const test = base.extend({
  signedInState: [
    async ({ browser }, use, workerInfo) => {
      const context = await browser.newContext({ baseURL: workerInfo.project.use.baseURL });
      try {
        const page = await context.newPage();
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.signIn(USER);
        await new ProductsPage(page).heading.filter({ hasText: /^Products$/ }).waitFor();
        await use(await context.storageState());
      } finally {
        await context.close();
      }
    },
    { scope: 'worker' },
  ],
  storageState: ({ signedInState }, use) => use(signedInState),
  loginPage: ({ page }, use) => use(new LoginPage(page)),
  navBar: ({ page }, use) => use(new NavBar(page)),
  productsPage: ({ page }, use) => use(new ProductsPage(page)),
  productPage: ({ page }, use) => use(new ProductPage(page)),
  cartPage: ({ page }, use) => use(new CartPage(page)),
  checkoutPage: ({ page }, use) => use(new CheckoutPage(page)),
  ordersPage: ({ page }, use) => use(new OrdersPage(page)),
  accountPage: ({ page }, use) => use(new AccountPage(page)),
  wishlistPage: ({ page }, use) => use(new WishlistPage(page)),
  settingsPage: ({ page }, use) => use(new SettingsPage(page)),
});

export { expect } from '@playwright/test';
