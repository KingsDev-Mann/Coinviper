# CoinViper audit — 2026-12-01

## Executive summary

CoinViper is a promising React prototype with a working landing page, market display, user profile, admin dashboard, legal/help pages, and a separate rider prototype. It is not production-ready because the application state and all security-sensitive operations are implemented in the browser.

The highest-priority work is to move identity, balances, transactions, approvals, settings, and audit logs behind a backend API. MariaDB will be the first persistence adapter; the API will depend on a small repository interface so another datastore can be added later without rewriting the UI.

## Current structure

- `src/` — CRA frontend, routes, pages, components, styles, and browser-only state.
- `public/` — CRA static assets and manifest.
- `rider-app/` — second CRA app with its own routes and package metadata; currently launched through an iframe to `localhost:3001`.
- `build/` — generated frontend output; should not be treated as source.
- No backend, migrations, API contract, server-side session layer, or deployment configuration exists yet.

## Functional inventory

- Public: landing page, market cards, simulated chart, about, blog, help, terms, privacy.
- Authentication: login and signup modal.
- User: profile, balance display, buy/deposit/withdraw requests, transaction history.
- Admin: users, transactions, coin configuration, settings, logs, approvals/rejections.
- Rider prototype: home, ride request, driver list, history, profile.

## Release blockers

1. Hard-coded administrator credentials (`Admin` / `Kingsman123`) are shipped in client code.
2. User passwords are stored in plaintext in `localStorage`.
3. Admin authorization is a client-side boolean and can be forged by editing browser storage.
4. Balances, deposits, withdrawals, approvals, users, settings, and logs are all client-controlled.
5. No server-side validation, authorization middleware, rate limiting, CSRF strategy, or audit trail exists.
6. Financial operations are not atomic and can be replayed or modified in the browser.
7. Market data is fetched directly from CoinGecko and chart data is explicitly simulated; this needs a server-side market-data policy and failure states.
8. The rider page depends on an independently running development server and a localhost iframe.

## Quality and maintainability findings

- `App.js`, `AuthContext.js`, `UserProfile.js`, and `AdminDashboard.js` are too large and combine routing, data access, domain rules, and presentation.
- The frontend has duplicated CoinGecko mappings and direct `fetch` calls in multiple screens.
- CRA build succeeds but reports unused variables, missing hook dependencies, and invalid placeholder anchors.
- The only test is a landing-page smoke test; auth, permissions, transaction rules, admin actions, and error states are untested.
- `prompt()` is used for financial inputs, which is difficult to validate and inaccessible.
- Remote image URLs are used without a controlled asset/fallback policy.
- There is no loading/error/empty-state contract for most data flows.

## Target structure

```text
coinviper/
  public_html/        # browser application and deployable static frontend
  backend/            # API, domain services, database adapters, migrations
  .env.example        # non-secret variable names only
  AUDIT.md
```

During the migration the existing CRA root remains runnable. The frontend move into `public_html/` should happen after the API contract and build/deploy scripts are in place, so we do not break the current prototype while replacing its data layer.

## Recommended delivery sequence

1. Establish backend health/configuration and the database adapter boundary.
2. Add MariaDB schema and migrations for users, sessions, assets, balances, transactions, settings, and audit logs.
3. Implement server-side auth with hashed passwords, secure cookies/tokens, role checks, validation, and rate limits.
4. Implement transaction services with database transactions and idempotency keys.
5. Replace `AuthContext` localStorage operations with API calls behind a frontend service layer.
6. Move market-data proxying and caching to the backend; label simulated data clearly until replaced.
7. Integrate the rider app through shared backend contracts rather than a localhost iframe.
8. Move the CRA frontend into `public_html/`, add CI checks, tests, and deployment configuration.

## Definition of done for the first milestone

- `backend` starts with a safe configuration check.
- `GET /api/health` reports API status and selected database driver without exposing secrets.
- MariaDB and a second adapter can be selected through configuration.
- No new secrets or credentials are committed.
- Existing frontend build remains available while the migration proceeds.
