import { expect, type Locator, type Page } from '@playwright/test';

export class CartPage {
  private readonly cartContents: Locator;
  private readonly lineItemNames: Locator;

  constructor(private readonly page: Page) {
    this.cartContents = page.locator('[data-test="cart-list"]');
    this.lineItemNames = page.locator('[data-test="inventory-item-name"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/cart\.html$/);
    await expect(this.cartContents).toBeVisible();
  }

  async expectProductListed(productName: string): Promise<void> {
    await expect(this.lineItemNames.getByText(productName, { exact: true })).toBeVisible();
  }
}