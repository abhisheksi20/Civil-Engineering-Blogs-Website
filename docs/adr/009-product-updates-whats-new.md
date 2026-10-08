# ADR 009 — Product updates (“What’s new”)

## Status

Accepted (2026)

## Context

Users need a clear, maintainable way to learn about new features without reading git history. Marketing copy should live in the database so admins can publish updates without redeploying the web app.

## Decision

- **`product_updates` table** stores title, summary, optional body, `released_at`, publish flag, sort order.
- **Public read:** `GET /api/product-updates` returns published rows (newest first).
- **Unread state (signed-in):** `users.product_updates_seen_at` watermark; items with `released_at` after that are unread; opening the popover calls `PATCH /api/users/me/product-updates/ack`.
- **Admin write:** `POST` / `PATCH` `/api/product-updates` (admin only) to add or edit entries.
- **Web:** header **What’s new** button + popover lists updates from the API.

Living detail: [Product updates](../architecture/product-updates.md).

## Consequences

- Run migration `20251008140000_product_updates` (includes seed rows).
- New announcements = admin API or SQL insert + optional `released_at` in the past/present.
- Guests see the list; badge/count only for authenticated users.
