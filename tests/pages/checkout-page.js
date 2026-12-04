/** Checkout (#/checkout). */
export class CheckoutPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.fullName = page.getByLabel('Full name', { exact: true });
    this.address = page.getByLabel('Address', { exact: true });
    this.postcode = page.getByLabel('Postcode', { exact: true });
    this.placeOrderButton = page.getByRole('button', { name: 'Place order', exact: true });
    this.status = this.main.getByRole('status');
    this.error = this.main.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/#/checkout');
  }

  /** Fills in the delivery details and submits; doesn't wait for the outcome. */
  async placeOrder({ fullName, address, postcode }) {
    await this.fullName.fill(fullName);
    await this.address.fill(address);
    await this.postcode.fill(postcode);
    await this.placeOrderButton.click();
  }
}
