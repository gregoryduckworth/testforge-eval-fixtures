// SHOP-40: TC6
import { DELIVERY, expect, test } from './fixtures.js';

test.beforeEach(async ({ productPage, checkoutPage }) => {
  await productPage.goto('p6');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
  await checkoutPage.goto();
  await checkoutPage.placeOrder(DELIVERY);
  await expect(checkoutPage.status).toHaveText('Order #1001 placed');
});

test('lists a placed order', async ({ ordersPage }) => {
  await ordersPage.goto();
  await expect(ordersPage.items).toHaveCount(1);
  await expect(ordersPage.orderNumber(1001)).toBeVisible();
  await expect(ordersPage.status(1001, 'Placed')).toBeVisible();
});

test('cancels a placed order and offers no second cancel', async ({ page, ordersPage }) => {
  await ordersPage.goto();
  await ordersPage.cancel(1001);
  await expect(ordersPage.status(1001, 'Cancelled')).toBeVisible();
  await expect(ordersPage.cancelButton(1001)).toHaveCount(0);

  await page.reload();
  await expect(ordersPage.status(1001, 'Cancelled')).toBeVisible();
  await expect(ordersPage.cancelButton(1001)).toHaveCount(0);
});
