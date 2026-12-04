import { defineConfig, devices } from '@playwright/test';

// The suite serves the shop itself (server.js) on a port no repo script uses, so a running
// `npm start` on 4173 is never reused. Override with PLAYWRIGHT_PORT.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4174);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  // Playwright's specs live in tests/; Cypress keeps its default cypress/e2e/**/*.cy.* pattern.
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  // test-results/ is already in .gitignore.
  outputDir: 'test-results',
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm start',
    url: baseURL,
    env: { PORT: String(port) },
    reuseExistingServer: false,
  },
});
