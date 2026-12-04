# Playwright end-to-end tests

Playwright specs for the shop, beside the Cypress suite in `cypress/e2e/`.

## Running

```bash
npm install
npx playwright install --with-deps chromium   # once
npm run test:e2e:playwright
```

`playwright.config.js` starts the shop itself (`npm start`) on `PLAYWRIGHT_PORT` (default 4174, not the 4173 `npm start` uses by default), so an already running server is never reused. Optional: `E2E_EMAIL` / `E2E_PASSWORD` override the sign-in user.

## Layout

- `*.spec.js` — one spec per area of the shop. Playwright runs only `e2e/**/*.spec.js`; Cypress runs only its default `cypress/e2e/**/*.cy.*`, so the two suites never pick up each other's files.
- `support/auth.js` — `signIn(page)` signs in through the login form and waits for the Products page.

Nothing is faked: the real static server runs, and each test gets a fresh browser context, so its `localStorage` (where the shop keeps everything) starts empty.

## Conventions

- Start each spec with a comment naming the work item key and the strategy cases it implements.
- Find elements by role and accessible name (`exact: true`) or label, scoped to the region that shows them; no CSS selectors.
- Assert full text (`toHaveText`), never a prefix.
