# Playwright end-to-end tests

Playwright specs for the shop, beside the Cypress specs in `cypress/e2e/`.

## Running

```bash
npm install
npx playwright install --with-deps chromium   # once, for the browser
npm run test:e2e:playwright
```

`playwright.config.js` starts the real shop (`npm start`) itself on `PLAYWRIGHT_PORT` (default 4174, not the 4173 `npm start` uses by default), so an already running server is never reused. Nothing is faked: the shop is static files and keeps its state in `localStorage`, and each Playwright test gets a fresh browser context, so each starts with an empty shop.

## Layout

- `*.spec.js`: one spec per area of the shop (`cart.spec.js`, `login.spec.js`).
- `support/login.js`: `signIn(page)` signs in as the shop's one user and waits for the Products page.

The two runners stay apart: Playwright's `testDir` is `tests/` with `*.spec.js`; Cypress uses its default pattern `cypress/e2e/**/*.cy.*`.

## Conventions

- Start each spec with a comment naming the ticket key and the strategy cases it implements.
- Find elements by role and accessible name (`getByRole`, `getByLabel`) with `exact: true`, scoped to the region that shows them (`getByRole('main')`, the `Main` navigation); no CSS selectors.
- Use web-first assertions (`await expect(locator)...`), never fixed waits.

## Limits

- CI (`.github/workflows/ci.yml`) runs only the Cypress suite.
