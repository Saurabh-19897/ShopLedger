# Repository Guidelines

## Project Structure

ShopLedger is a Node.js and Express application. `server.js` configures the HTTP app and mounts API routes from `routes/`. Business logic is kept in `lib/` (inventory, orders, pricing, tax, ledger, and reporting); `config.js` holds runtime and shop settings. The browser interface is in `public/index.html`, the JSON database is `data/db.json`, and `docs/architecture.svg` illustrates the system. There is no separate test directory.

## Build, Test, and Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs the local server at `http://localhost:3000` (or the port in `PORT`).
- `npm test` is currently a placeholder and exits with an error; no automated test suite is configured.

For manual checks, start the server and exercise the UI and relevant `/api` routes. Use a copy of `data/db.json` when checking flows that write data.

## Coding Style

Follow the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use descriptive lower camel case for variables and functions; route modules and business modules use lowercase filenames such as `routes/orders.js` and `lib/inventory.js`. Keep request handling in `routes/` and reusable business rules in `lib/`. No formatter or linter is configured.

## Testing Guidelines

There is no test framework or coverage requirement in the repository. If adding tests, place them in a clearly named test directory or alongside the related module, use descriptive names, and document a runnable command in `package.json`. Until then, verify changes by running the server and manually exercising affected behavior; avoid changing the tracked JSON data as part of a check.

## Commits and Pull Requests

Git metadata is not present in this checkout, so an established commit-message convention cannot be confirmed. Use a short imperative subject that explains the change (for example, `Add order date filter`). Pull requests should describe the behavior changed, note manual checks or tests run, link the related issue when applicable, and include a screenshot for visible UI changes.

## Configuration and Data

The app reads and writes `data/db.json` directly. Keep the JSON valid and preserve its existing collections and ID counters. Configure the listening port with `PORT`; review `config.js` before changing shop details, tax rules, or inventory defaults. Do not commit credentials or private customer data.
