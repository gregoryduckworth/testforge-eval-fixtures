import { defineConfig, devices } from '@playwright/test';

// Playwright's own server, on a port none of the repo's scripts use (npm start serves 4173),
// so a running dev server is never reused. Set PLAYWRIGHT_PORT to run two copies side by side.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4174);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  // Only the Playwright specs; the Cypress specs live in cypress/e2e and stay with Cypress.
  testDir: './tests',
  testMatch: '**/*.spec.js',
  outputDir: 'test-results',
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node server.js',
    env: { PORT: String(port) },
    url: baseURL,
    reuseExistingServer: false,
  },
});
