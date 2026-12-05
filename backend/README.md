# CoinViper backend

This is the server boundary for CoinViper. It is separate from the current CRA frontend while the browser-only prototype is migrated.

## Local setup

```powershell
Copy-Item .env.example .env
npm install
npm start
```

The API exposes `GET /api/health`. Do not put production credentials in source control. `DB_DRIVER=mariadb` selects the MariaDB adapter. `alternate` is reserved for a future datastore and fails explicitly until implemented.
