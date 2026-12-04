/** The order history (#/orders). */
export class OrdersPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.list = page.getByRole('list', { name: 'Orders', exact: true });
    this.items = this.list.getByRole('listitem');
    this.noOrders = this.main.getByText('You have no orders yet', { exact: true });
  }

  async goto() {
    await this.page.goto('/#/orders');
  }

  /** The order's number as shown, e.g. "Order #1001", within the list. */
  orderNumber(number) {
    return this.list.getByText(`Order #${number}`, { exact: true });
  }

  /** The list item of the order with this number. */
  order(number) {
    return this.items.filter({ has: this.page.getByText(`Order #${number}`, { exact: true }) });
  }

  /** The status text, exactly as given, within an order's list item. */
  status(number, text) {
    return this.order(number).getByText(text, { exact: true });
  }

  cancelButton(number) {
    return this.order(number).getByRole('button', { name: `Cancel order #${number}`, exact: true });
  }

  async cancel(number) {
    await this.cancelButton(number).click();
  }
}
