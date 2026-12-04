import { defineConfig, devices } from '@playwright/test';

// The suite starts its own copy of the shop on a port no repo script uses (npm start uses 4173),
// so an already running dev server is never reused. Override with PLAYWRIGHT_PORT.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4174);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  // Only the Playwright specs; the Cypress specs (cypress/e2e/*.cy.js) stay with Cypress.
  testDir: './e2e',
  testMatch: '**/*.spec.js',
  outputDir: 'test-results',
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm start',
    env: { PORT: String(port) },
    url: baseURL,
    reuseExistingServer: false,
  },
});
