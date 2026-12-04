# Playwright end-to-end tests

The shop's Playwright suite. It runs beside the Cypress suite in `cypress/e2e/`: each runner sees only its own files (`playwright.config.js` sets `testDir: './tests'`; Cypress keeps its default `cypress/e2e/**/*.cy.*` spec pattern).

## Running

```bash
npm install
npx playwright install chromium   # once per machine
npm run test:e2e:playwright
```

Playwright starts `node server.js` itself on `PLAYWRIGHT_PORT` (default 4174, not the 4173 `npm start` uses) and never reuses a running server. Nothing is faked: the app is static files plus `localStorage`, and each test gets a fresh browser context, so each starts with an empty shop.

## Layout

- `*.spec.js`: one spec per area of the shop (`cart.spec.js`, `login.spec.js`).
- `support/sign-in.js`: `signIn(page)` signs in as the shop's user and waits for Products; `submitSignIn(page, email, password)` only submits the form.

## Conventions

- Start each spec with a comment naming the work item key and the strategy cases it implements.
- Find elements by role and accessible name with `exact: true`, or by an `id` the app already has (`#total`, `#user`); never by a CSS class.
- Wait with web-first assertions (`await expect(...)`), never fixed delays.

## Output

Results and traces go to `test-results/`, which `.gitignore` already ignores.
