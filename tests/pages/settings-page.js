/** Settings: currency and offers (#/settings). */
export class SettingsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.currency = page.getByLabel('Currency', { exact: true });
    this.offers = page.getByRole('checkbox', { name: 'Email me about offers', exact: true });
    this.saveButton = page.getByRole('button', { name: 'Save settings', exact: true });
    this.status = this.main.getByRole('status');
  }

  async goto() {
    await this.page.goto('/#/settings');
  }

  async save() {
    await this.saveButton.click();
  }
}
