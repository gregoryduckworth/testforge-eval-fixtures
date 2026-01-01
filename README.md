# warehouse

The warehouse service: the product catalogue, a queue of background jobs (restocks, labels), the
customer accounts and orders behind the web shop, password checks, and the stock ledger.

```bash
npm install
npm test
```

The suite has grown slow: CI spends most of its time in a handful of test files. CI runs the tests in
a shuffled order (`--sequence.shuffle`).

- `src/store.js` stands in for the catalogue database: each query is a round trip of about 100 ms.
- `src/jobs.js` runs each job in the background, a few milliseconds after it is queued.
- `src/server.js` serves the shop's pages and its JSON API. Pages are rendered from the CMS's
  layout, about 60 ms each; the API answers straight away.
- `src/password.js` derives keys with PBKDF2 at the cost the security review set (600,000
  iterations): checking a password is meant to be slow.
- `src/ledger.js` keeps the stock ledger; each write is a round trip of about 40 ms. The service
  uses one ledger (`ledger`); `createLedger()` makes another.
