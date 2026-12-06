import { defineConfig, devices } from '@playwright/test';

const PORT = 5199;
const URL = process.env.E2E_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: URL, locale: 'pt-BR', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.E2E_URL
    ? undefined
    : {
        command: `npm run dev -- --port ${PORT} --strictPort`,
        url: URL,
        reuseExistingServer: !process.env.CI,
      },
});
