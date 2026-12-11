import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './test',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    
    /* 1. ENABLE VIDEO RECORDING FOR ALL TESTS HERE */
    video: 'on', 
  },
  projects: [
    {
      name: 'setup:user',
      testDir: '.',
      testMatch: 'src/auth/user.auth.ts',
      /* 2. EXCLUDE SETUP FROM VIDEO RECORDING (OPTIONAL) */
      use: {
        video: 'off', // Prevents recording the login/setup state to save disk space
      }
    },
    {
      name: 'SauceDemo Functional Tests',
      dependencies: ['setup:user'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: path.resolve(__dirname, '.auth/standard_user.json'),
        video: 'on',
      },
      testMatch: 'test/**/*.spec.ts',
    },
  ],
});
