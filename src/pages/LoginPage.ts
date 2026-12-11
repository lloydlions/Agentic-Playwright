import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorBanner: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorBanner = page.locator('[data-test="error"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async login(username: string, password: string, typingDelay = 100): Promise<void> {
    if (!username || !password) {
      throw new Error('Username and password are required for login');
    }

    await this.usernameInput.pressSequentially(username, { delay: typingDelay });
    await this.passwordInput.pressSequentially(password, { delay: typingDelay });
    await this.loginButton.click();
  }

  async expectLoginError(message: string): Promise<void> {
    await expect(this.errorBanner).toBeVisible();
    await expect(this.errorBanner).toHaveText(message);
  }

  async hasLoginError(): Promise<boolean> {
    return this.errorBanner.isVisible();
  }

  async loginErrorText(): Promise<string> {
    return (await this.errorBanner.textContent()) ?? '';
  }

  async expectNotOnInventoryPage(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/inventory\.html$/);
  }

  async expectLoginFormNotVisible(): Promise<void> {
    await expect(this.usernameInput).not.toBeVisible();
    await expect(this.passwordInput).not.toBeVisible();
    await expect(this.loginButton).not.toBeVisible();
  }
}
