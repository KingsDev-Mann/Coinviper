# CoinViper admin access record

This file is intentionally a safe handoff note. **Do not write real usernames, passwords, recovery codes, API keys, or mailbox credentials here.** Store those in the deployment secret manager or a local ignored `.env` file.

## Demo environment variables

Configure these only in the environment used to build the demo:

```text
REACT_APP_DEMO_ADMIN_USERNAME=...
REACT_APP_DEMO_ADMIN_PASSWORD=...
REACT_APP_DEMO_ADMIN_EMAIL=...
```

These values are embedded in a CRA browser bundle and are therefore not suitable for production security. Production admin login must use the backend, hashed passwords, server-side role checks, secure sessions, MFA, rate limiting, and an audited recovery process.

## Deployment checklist

- Use a password manager or secret manager for the actual credentials.
- Never commit `.env`, `.env.*`, exported browser storage, or screenshots containing credentials.
- Rotate demo credentials before sharing a public deployment.
- Disable demo admin login before production deployment.
