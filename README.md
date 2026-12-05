# CoinViper

CoinViper is a React cryptocurrency dashboard prototype with a security-focused backend seam for MariaDB and future database adapters.

## Current status

- Frontend: Create React App under `src/` and `public/`
- Backend scaffold: Express service under `backend/`
- Database direction: MariaDB adapter plus an alternate adapter seam
- Authentication: demo-only browser flow with email-verification simulation; production authentication must move server-side before public launch
- Rider app: retained as a separate legacy workspace but removed from the primary CoinViper navigation and routes

## Run locally

```bash
npm install
npm start
```

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

## Demo admin configuration

Copy `.env.example` to `.env.local` and set the demo values locally. Never commit real credentials or production secrets. CRA variables are embedded into the browser bundle, so they are not suitable for production admin authentication.

## Release direction

See [AUDIT.md](AUDIT.md) and [COINViper_RECOMMENDATIONS.md](COINViper_RECOMMENDATIONS.md) for the audit findings, responsive/performance checklist, security gates, and MariaDB deployment plan.
