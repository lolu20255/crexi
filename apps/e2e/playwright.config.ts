import { defineConfig, devices } from '@playwright/test';

const WEB_URL = 'http://localhost:4200';
const API_URL = 'http://localhost:3000/api';
const IS_CI = !!process.env['CI'];

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // Every test shares the single seeded demo user, so favorites must not race.
  forbidOnly: IS_CI,
  retries: IS_CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: WEB_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm --dir ../.. start',
    url: `${API_URL}/listings`,
    reuseExistingServer: !IS_CI,
    timeout: 120_000,
  },
});
