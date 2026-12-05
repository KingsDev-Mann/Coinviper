# CoinViper improvement and workflow audit plan

Date: 2026-12-05

## Executive recommendation

CoinViper should be treated as a public-facing showcase prototype until the backend replaces the browser-owned identity and financial state. The visual foundation is strong enough to continue modernizing, but production readiness depends on moving authentication, authorization, balances, transactions, approvals, settings, and audit logs to the server.

The safest path is an incremental migration:

1. Keep the current React demo available for design review.
2. Build the backend API and MariaDB schema behind stable contracts.
3. Replace browser `localStorage` operations with authenticated API calls.
4. Add automated workflow and responsive tests.
5. Deploy only the demo surface until server-side security controls are complete.

## Current audit findings

### Strengths

- Clear product concept and recognizable visual identity.
- Working React landing page with market cards, chart, plans, legal pages, help pages, and dashboards.
- Existing database adapter seam and MariaDB migration foundation.
- Build and smoke test are available.
- Responsive CSS exists across landing and dashboard surfaces.

### Priority weaknesses

- The current browser demo owns users, passwords, sessions, balances, transactions, approvals, settings, and logs.
- Browser storage can be edited by any user; it cannot protect an admin dashboard or financial workflow.
- The demo admin credentials are environment-driven but still embedded into a CRA client bundle when enabled.
- Real email delivery and server-side email verification are not wired yet.
- Market data is fetched directly from the browser and the chart can fall back to simulated values.
- Large components combine routing, data access, business rules, and presentation.
- Existing tests cover only the landing heading; dashboard, auth, permissions, transactions, and errors need coverage.
- Build output still reports lint warnings, especially hook dependencies, unused code, and accessibility issues.
- The rider prototype should remain outside the primary CoinViper navigation until it has a clear product boundary and shared backend contract.

## Target architecture

```text
public_html/        static React frontend
backend/            API, auth, domain services, repositories
backend/migrations/ MariaDB schema changes
database adapter    MariaDB now; alternate adapter behind the same interface later
email provider      verification, password reset, security notifications
observability       structured logs, health checks, error tracking, uptime checks
```

### Backend responsibilities

- Hash passwords with Argon2id or bcrypt; never store plaintext passwords.
- Issue secure, short-lived sessions using HttpOnly, Secure, SameSite cookies.
- Enforce roles on the server; never trust `isAdmin` from the browser.
- Validate every request with schemas and reject invalid amounts, symbols, addresses, and state transitions.
- Use MariaDB transactions for balance changes and approval workflows.
- Require idempotency keys for deposits, withdrawals, and other repeatable financial actions.
- Store only hashed email-verification and password-reset tokens with expiry times.
- Add rate limits for login, signup, verification, password reset, and admin actions.
- Write immutable audit events for authentication, role changes, balance changes, approvals, rejections, and settings changes.

## Authentication workflow to implement

### Account creation

1. User submits username, email, and password over HTTPS.
2. API validates format, password strength, uniqueness, and abuse limits.
3. API stores a password hash and an unverified user record.
4. API creates a random verification token, stores only its hash and expiry, and sends an email through the configured provider.
5. User opens the verification link.
6. API consumes the token once, marks the email verified, and records an audit event.
7. User can sign in and receives a server-side session.

### Sign-in

1. API applies rate limiting and constant-shape failure responses.
2. API verifies the password hash and email-confirmed state.
3. API checks account status and role server-side.
4. API creates a secure session and records the event without logging credentials or tokens.
5. Frontend loads the current user from `/api/auth/me`.

### Sign-out

- Revoke the server-side session.
- Clear the session cookie.
- Clear only client cache; do not treat local storage as the source of truth.
- Record the event where appropriate.

### Admin access

- Use a separate admin role, not a special username.
- Require MFA before production admin access.
- Add recent-login checks for sensitive actions.
- Restrict admin routes with server middleware and frontend route guards.
- Add an emergency disable switch and credential rotation procedure.
- Do not publish real admin credentials. For a public showcase, use a disposable read-only demo role with seeded, non-sensitive data.

## Dashboard audit checklist

### User dashboard

- Current user and balances come from the API.
- Every balance has currency/asset, available, locked, and last-updated values.
- Deposit and withdrawal forms use accessible fields instead of `prompt()`.
- Amounts are validated server-side and displayed with consistent precision.
- Transaction states are explicit: pending, approved, rejected, failed.
- Empty, loading, error, and retry states are present.
- Session expiry returns the user to sign-in without exposing data.

### Admin dashboard

- Route requires server-verified admin role.
- Users, assets, transactions, settings, and logs are paginated.
- Destructive actions require a confirmation modal and reason where appropriate.
- Approvals show the full transaction context and cannot be double-applied.
- Settings changes show who changed what and when.
- Audit logs are filterable, exportable only with explicit authorization, and never silently cleared in production.
- Sensitive identifiers are masked where possible.

## Responsive and display audit

Test at minimum:

| Class | Viewports | Required checks |
|---|---|---|
| Mobile | 320x568, 375x667, 430x932 | no horizontal overflow, readable forms, touch targets, modal scrolling |
| Tablet | 768x1024, 1024x1366 | dashboard stacking, chart sizing, navigation wrapping |
| Desktop | 1280x800, 1440x900, 1920x1080 | balanced grid, table readability, modal centering |
| Large | 2560x1440 | content max-width, no stretched cards, stable typography |

For each viewport, verify keyboard navigation, focus visibility, contrast, reduced motion, error text, loading states, and orientation changes.

## Performance and reliability plan

- Proxy and cache market data through the backend instead of calling providers from every browser.
- Add request timeouts, retries with backoff, stale-data labeling, and provider failure fallbacks.
- Lazy-load charts and dashboard-only bundles.
- Compress and size images; use local assets or a controlled CDN policy.
- Add error boundaries around the app shell, chart, profile, and admin dashboard.
- Add health/readiness endpoints for API and database.
- Add structured server logs with correlation IDs and redact secrets.
- Track page load, API latency, failed requests, login failures, and transaction state transitions.
- Add backups, migration checks, and a rollback procedure before deployment.

## Test plan

### Automated

- Unit tests for validation, token expiry, role checks, and transaction state transitions.
- API tests for signup, verification, login, logout, session expiry, and admin authorization.
- Database integration tests using a disposable MariaDB instance.
- React tests for auth modal, verification UI, dashboard loading/error states, and modal behavior.
- End-to-end tests for the public landing page, account creation, verification, sign-in, sign-out, user actions, and admin approval flow.

### Release gates

- `npm test -- --watchAll=false --runInBand`
- `npm run build`
- backend syntax and migration checks
- no committed secrets
- dependency audit with documented exceptions
- responsive smoke test at mobile, tablet, desktop, and large desktop sizes
- health endpoint and database connectivity check in the deployment environment

## Recommended delivery phases

### Phase 1 — demo hardening

- Remove fake claims and clearly label simulated/demo data.
- Finish modal and dashboard visual consistency.
- Replace placeholder links and contacts.
- Add loading/error/empty states.
- Add the responsive smoke-test matrix.

### Phase 2 — backend identity

- Implement auth endpoints, password hashing, sessions, email delivery, verification, password reset, and role middleware.
- Add API client and replace `AuthContext` local storage mutations.

### Phase 3 — financial domain

- Implement repository/service layers, transaction boundaries, idempotency, balance locking, approvals, and audit logs.
- Move market-data proxying and caching server-side.

### Phase 4 — deployment readiness

- Move the frontend fully under `public_html/`.
- Add CI, database migration execution, secrets management, backups, monitoring, and rollback documentation.
- Publish only the disposable demo role until the production security review is complete.

## Administrative dashboard access note

The repository should contain only a handoff template, never a real password. The public demo should use environment-injected, disposable credentials or a read-only demo account. Real administrators should use the backend, MFA, a password manager, and a secret manager. See `ADMIN_CREDENTIALS.md` and `.env.example` for the current demo configuration rules.
