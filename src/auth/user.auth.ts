import { test as setup } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { resolveLoginSeed } from '../utils/loginSeeds';

setup('authenticate standard user', async ({ page }) => {
  const seed = resolveLoginSeed('standard-user');
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.open();
  await loginPage.expectLoaded();
  await loginPage.login(seed.username, seed.password);

  if (await loginPage.hasLoginError()) {
    throw new Error(`Standard user login failed: ${await loginPage.loginErrorText()}`);
  }

  const storageStatePath = path.resolve(process.cwd(), seed.storageStatePath);
  mkdirSync(path.dirname(storageStatePath), { recursive: true });
  await inventoryPage.expectLoaded();

  const origin = (process.env.BASE_URL ?? 'https://www.saucedemo.com/').replace(/\/$/, '');
  await page.context().addCookies([
    { name: 'session-username', value: seed.username, url: `${origin}/` },
  ]);

  await page.context().storageState({
    path: storageStatePath,
  });
});
