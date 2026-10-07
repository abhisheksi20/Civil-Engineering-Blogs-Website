# ADR 007 — REST API Azure alignment

## Status

Accepted (2025)

## Context

The civblogs API grew with mixed identifiers (`/articles/:slug` vs `/articles/id/:id`), RPC-style paths (`/mine`, `/like`), and a separate `/api/engagement` prefix.

## Decision

Align with [Azure REST API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design):

| Before | After |
|--------|--------|
| `GET /api/articles/:slug` | `GET /api/articles/by-slug/:slug` |
| `PATCH/DELETE /api/articles/id/:id` | `PATCH/DELETE /api/articles/:articleId` |
| `GET /api/articles/mine` | `GET /api/articles?authorId=me` (auth required) |
| `/api/engagement/articles/.../like` | `/api/articles/:articleId/likes` |
| `/api/engagement/.../bookmark` | `/api/articles/:articleId/bookmarks` |
| `/api/engagement/.../comments` | `/api/articles/:articleId/comments` |
| `GET /api/engagement/bookmarks` | `GET /api/users/me/bookmarks` |
| `/api/engagement/users/:id/follow` | `POST/DELETE /api/users/me/follows/:userId` |
| `POST /api/engagement/comments/:id/hide` | `PATCH /api/comments/:commentId` (admin, `{ "isHidden": true }`) |

Create responses should send **`Location: /api/articles/{articleId}`** on 201.

## Consequences

- Web app and tests must use new paths (no legacy aliases in MVP).
- Cursor rule `.cursor/rules/rest-api-azure.mdc` guides future endpoints.
