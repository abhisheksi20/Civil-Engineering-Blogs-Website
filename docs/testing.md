# Testing

## Commands

| Command | Description |
|---------|-------------|
| `pnpm test` | Build shared, then run all package unit tests (including API integration when DB is configured). |
| `pnpm test:unit` | Unit tests only across shared, API, and web. |
| `pnpm test:e2e` | Playwright E2E (starts or reuses API `:4000` and web `:3000`). |

## API integration tests

Integration tests in `apps/api/test/integration/` use **real Postgres** via `DATABASE_URL` (or `POSTGRES_URI`) from `apps/api/.env`.

Skip them without a database:

```bash
SKIP_INTEGRATION=1 pnpm --filter @civblogs/api test
```

## E2E (Playwright)

First-time browser install:

```bash
pnpm exec playwright install chromium
```

Run with servers already up (faster local dev):

```bash
PLAYWRIGHT_NO_WEBSERVER=1 pnpm test:e2e
```

Ensure `apps/api/.env` has valid `DATABASE_URL`, `WEB_ORIGIN=http://localhost:3000`, and `API_ORIGIN=http://localhost:4000`.
