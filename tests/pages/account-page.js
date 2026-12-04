/** The account page with the display name (#/account). */
export class AccountPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.displayName = page.getByLabel('Display name', { exact: true });
    this.saveButton = page.getByRole('button', { name: 'Save', exact: true });
    this.status = this.main.getByRole('status');
    this.error = this.main.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/#/account');
  }

  async saveDisplayName(name) {
    await this.displayName.fill(name);
    await this.saveButton.click();
  }
}
