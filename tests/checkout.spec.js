// SHOP-40: TC5
import { DELIVERY, expect, test } from './fixtures.js';

test.beforeEach(async ({ productPage }) => {
  await productPage.goto('p2');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
});

test('places an order and empties the cart', async ({ checkoutPage, cartPage }) => {
  await checkoutPage.goto();
  await checkoutPage.placeOrder(DELIVERY);
  await expect(checkoutPage.status).toHaveText('Order #1001 placed');
  await cartPage.goto();
  await expect(cartPage.empty).toHaveText('Your cart is empty');
});

test('refuses a postcode that is not 5 digits and places no order', async ({ checkoutPage, ordersPage }) => {
  await checkoutPage.goto();
  await checkoutPage.placeOrder({ ...DELIVERY, postcode: '1234' });
  await expect(checkoutPage.error).toHaveText('Postcode must be 5 digits');
  await expect(checkoutPage.placeOrderButton).toBeVisible();
  await ordersPage.goto();
  await expect(ordersPage.noOrders).toBeVisible();
});
