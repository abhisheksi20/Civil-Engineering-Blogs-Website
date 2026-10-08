# ADR 006 — Postgres + Prisma for Core Data

## Context

The platform started on MongoDB/Mongoose. We need PostgreSQL for current relational domains while reserving MongoDB for optional future document-heavy features.

## Decision

- **PostgreSQL** is the system of record for: users, sessions, articles, engagement, reports.
- **Prisma** is the ORM/migration tool for Postgres.
- **MongoDB** is not required at startup; future Mongo domains will use Mongoose separately when introduced.

## Consequences

- `DATABASE_URL` (or `POSTGRES_URI`) required for the API.
- After schema changes: add a migration under `prisma/migrations/`, then apply with `pnpm --filter @civblogs/api db:migrate:deploy` (works on hosts/users without `CREATEDB`).
- Use `db:migrate` (`migrate dev`) only when your DB user can create databases, or set `shadowDatabaseUrl` / `SHADOW_DATABASE_URL` in `schema.prisma` (see `apps/api/.env.example`).
- Postgres access uses a `pg` pool (default max **5** via `DATABASE_POOL_MAX`) behind `@prisma/adapter-pg`.
- Docker build runs `prisma generate` before TypeScript compile.
