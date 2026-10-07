# ADR 006 — Postgres + Prisma for Core Data

## Context

The platform started on MongoDB/Mongoose. We need PostgreSQL for current relational domains while reserving MongoDB for optional future document-heavy features.

## Decision

- **PostgreSQL** is the system of record for: users, sessions, articles, engagement, reports.
- **Prisma** is the ORM/migration tool for Postgres.
- **MongoDB** is not required at startup; future Mongo domains will use Mongoose separately when introduced.

## Consequences

- `DATABASE_URL` (or `POSTGRES_URI`) required for the API.
- Run `pnpm --filter @civblogs/api prisma migrate dev` locally after schema changes.
- Postgres access uses a `pg` pool (default max **5** via `DATABASE_POOL_MAX`) behind `@prisma/adapter-pg`.
- Docker build runs `prisma generate` before TypeScript compile.
