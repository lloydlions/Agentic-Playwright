import { test as base } from '@playwright/test';

import { CartPage } from '../pages/CartPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { resolveLoginSeed, type LoginSeed } from '../utils/loginSeeds';
import {
  resolvePostLoginInventory,
  type PostLoginInventoryData,
} from '../utils/postLoginInventory';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  loginSeed: LoginSeed;
  invalidLoginSeed: LoginSeed;
  postLoginInventory: PostLoginInventoryData;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginSeed: async ({}, use) => {
    await use(resolveLoginSeed('standard-user'));
  },
  invalidLoginSeed: async ({}, use) => {
    await use(resolveLoginSeed('invalid-user'));
  },
  postLoginInventory: async ({}, use) => {
    await use(resolvePostLoginInventory());
  },
});

export { expect } from '@playwright/test';