import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  outputDir:process.env.E2E_OUTPUT_DIR||'test-results',
  timeout: 35_000,
  fullyParallel: false,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:3101',
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: 'npm start -- --hostname 127.0.0.1 --port 3101',
    url: 'http://127.0.0.1:3101', reuseExistingServer: !process.env.CI, timeout: 30_000,
  },
});
