# ADR 010 — Reading history in PostgreSQL (Option A)

## Status

Accepted (2026)

## Context

Signed-in readers need a “recently read” list on their profile. View events could grow large if stored as an append-only log.

## Decision

- **Store one row per (user, article)** in `article_read_history` with `last_viewed_at` and `view_count`.
- **Upsert** on each published article read when the viewer is authenticated.
- **List** only for `GET /api/users/me/reading-history` (private; not on public profiles).
- **Pagination** via cursor on `(last_viewed_at, article_id)`.
- Stay on **PostgreSQL** (ADR 006); no Cassandra/event store for MVP.

Detail: [Reading history](../architecture/reading-history.md).

## Consequences

- Migration `20251008160000_article_read_history`.
- Article slug read endpoint records history best-effort (does not fail the read).
- Future: retention cap, debounce, or public “recently read” opt-in.
