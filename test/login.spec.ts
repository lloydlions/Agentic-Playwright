import { test } from '../src/fixtures/baseTest';

const invalidLoginError =
  'Epic sadface: Username and password do not match any user in this service';

test.describe('authenticated user', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('authenticated standard user reaches inventory', async ({
    loginPage,
    inventoryPage,
    loginSeed,
  }) => {
    await loginPage.open();
    await loginPage.expectLoaded();
    await loginPage.login(loginSeed.username, loginSeed.password);
    await inventoryPage.expectLoaded();
  });
});

test.describe('guest user', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('invalid credentials show the login error', async ({
    loginPage,
    invalidLoginSeed,
  }) => {
    await loginPage.open();
    await loginPage.expectLoaded();
    await loginPage.login(invalidLoginSeed.username, invalidLoginSeed.password);
    await loginPage.expectLoginError(invalidLoginError);
    await loginPage.expectNotOnInventoryPage();
  });
});
