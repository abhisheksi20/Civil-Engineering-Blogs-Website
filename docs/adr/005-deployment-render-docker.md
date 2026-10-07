# ADR 005 — Deployment (Render + PostgreSQL)

## Status

**Updated** for the Postgres + Prisma stack (see [ADR 006](./006-postgres-prisma-core-data.md)).

## Context

The product must deploy for production demos and iteration with a managed database and two runnable services (API + web).

## Decision

- **API:** Render Web Service — Node, repo root, pnpm monorepo build (`@civblogs/shared` then `@civblogs/api`)
- **Web:** Render Web Service — Node, Next.js (`output: "standalone"`), same repo
- **Database:** Render PostgreSQL or external Postgres (Neon, Supabase, etc.) via `DATABASE_URL`
- **Migrations:** `pnpm --filter @civblogs/api start:prod` on API start (`migrate deploy` then `node dist/server.js`); use pre-deploy on paid plans if preferred
- **Health check:** `GET /health` on API

Docker images are optional; native Node builds on Render are sufficient for MVP.

## Environment (production)

**API**

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | PostgreSQL connection string |
| `WEB_ORIGIN` | Public web URL(s), comma-separated |
| `API_ORIGIN` | Public API URL (HTTPS) |
| `CLOUDINARY_*` | Image uploads (optional until editor images needed) |

**Web**

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | `production` |
| `API_URL` | Server-side fetches + BFF proxy target (API public URL) |

Render sets `PORT` on each service; web start command must bind to `$PORT` (not hardcoded 3000 only).

## Trade-offs

- Two web services + DB: three Render resources
- Free tier cold starts; plan accordingly
- Bearer auth: no cookie domain alignment required between API and web origins for MVP (browser uses Next `/api/*` BFF)

## Consequences

- No MongoDB or `SESSION_SECRET` / cookie config for auth
- CORS: set `WEB_ORIGIN` to exact Next.js public URL
- See root README for local parity before deploy
