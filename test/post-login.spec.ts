import { expect, test } from '../src/fixtures/baseTest';

test.describe('post-login inventory', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage, inventoryPage, loginSeed }) => {
    await loginPage.open();
    await loginPage.expectLoaded();
    await loginPage.login(loginSeed.username, loginSeed.password);
    await inventoryPage.expectLoaded();
  });

  test('TC-1 UI login pre-step reaches inventory', async ({ inventoryPage }) => {
    await inventoryPage.expectLoaded();
  });

  test('TC-2 add one product to cart updates cart badge', async ({
    inventoryPage,
    cartPage,
    postLoginInventory,
  }) => {
    const baselineCount = await inventoryPage.getCartBadgeCount();
    await inventoryPage.addProductToCart(postLoginInventory.addToCartTestId);
    await inventoryPage.expectCartBadgeCount(baselineCount + 1);

    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectProductListed(postLoginInventory.productName);
  });

  test('TC-3 sort inventory by price low to high', async ({
    inventoryPage,
    postLoginInventory,
  }) => {
    await inventoryPage.sortBy(postLoginInventory.sortOptionValue);
    expect(await inventoryPage.firstProductTitle()).toBe(postLoginInventory.firstProductTitle);
    await inventoryPage.expectLoaded();
  });
});