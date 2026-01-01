# shop

A small shop served as static files by `server.js` (port 4173, or `PORT`). Sign in as `ada@example.com` with the password `correct-horse`. Everything is kept in the browser's `localStorage`, so each test starts with an empty shop.

```bash
npm install
npm start          # http://localhost:4173
npm run test:e2e   # Cypress, against the running server
```

The end-to-end tests are Cypress specs in `cypress/e2e/`, one per area of the shop; `cy.login()` (in `cypress/support/commands.js`) signs in.
