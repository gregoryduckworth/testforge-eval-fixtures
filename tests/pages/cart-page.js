/** The cart (#/cart). */
export class CartPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.table = page.getByRole('table', { name: 'Cart', exact: true });
    this.lines = this.table.getByRole('row');
    this.total = this.main.getByText(/^Total: /);
    this.empty = this.main.getByText('Your cart is empty', { exact: true });
  }

  async goto() {
    await this.page.goto('/#/cart');
  }

  quantity(productName) {
    return this.table.getByRole('spinbutton', { name: `Quantity of ${productName}`, exact: true });
  }

  /** Types a quantity and leaves the field, which is when the cart updates. */
  async setQuantity(productName, quantity) {
    await this.quantity(productName).fill(String(quantity));
    await this.quantity(productName).press('Tab');
  }

  async remove(productName) {
    await this.table.getByRole('button', { name: `Remove ${productName}`, exact: true }).click();
  }
}
