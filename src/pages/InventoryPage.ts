import { expect, type Locator, type Page } from '@playwright/test';

export class InventoryPage {
  private readonly inventoryContainer: Locator;
  private readonly shoppingCartLink: Locator;
  private readonly cartBadge: Locator;
  private readonly productSortSelect: Locator;
  private readonly inventoryItems: Locator;

  constructor(private readonly page: Page) {
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
    this.shoppingCartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.productSortSelect = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.inventoryContainer).toBeVisible();
  }

  async getCartBadgeCount(): Promise<number> {
    const visible = await this.cartBadge.isVisible();
    if (!visible) {
      return 0;
    }
    const text = (await this.cartBadge.textContent()) ?? '';
    const count = Number.parseInt(text.trim(), 10);
    return Number.isNaN(count) ? 0 : count;
  }

  async expectCartBadgeCount(expected: number): Promise<void> {
    if (expected === 0) {
      await expect(this.cartBadge).not.toBeVisible();
      return;
    }
    await expect(this.cartBadge).toBeVisible();
    await expect(this.cartBadge).toHaveText(String(expected));
  }

  async addProductToCart(addToCartTestId: string): Promise<void> {
    await this.page.locator(`[data-test="${addToCartTestId}"]`).click();
  }

  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  async sortBy(optionValue: string): Promise<void> {
    await this.productSortSelect.selectOption(optionValue);
  }

  async firstProductTitle(): Promise<string> {
    const title = this.inventoryItems.first().locator('[data-test="inventory-item-name"]');
    return (await title.textContent()) ?? '';
  }
}