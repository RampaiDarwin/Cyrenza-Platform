import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.CYRENZA_E2E_BASE_URL ?? 'http://localhost:3001';
const target = new URL(baseURL);
const useLocalDevAuth = process.env.CYRENZA_E2E_LOCAL_AUTH === '1';

if (!['localhost', '127.0.0.1', '::1'].includes(target.hostname)) {
  throw new Error('Authenticated Cyrenza acceptance tests may run only against a local app.');
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: process.env.CYRENZA_E2E_CAPTURE_AUTH === '1' ? 660_000 : 60_000,
  expect: { timeout: 10_000 },
  outputDir: 'test-results',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'preparer-auth-setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'approver-auth-setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'authenticated-webkit',
      testIgnore: /auth\.setup\.ts/,
      use: {
        ...devices['Desktop Safari'],
        storageState: useLocalDevAuth ? undefined : '.auth/cyrenza-user.json',
      },
    },
  ],
});
