# ADR 013 — Home feed sort

## Status

Accepted (2026)

## Context

The home list returned every published article, newest first. Readers need three views: what was just published, what people are responding to, and the full archive. A topic in the sidebar still narrows each view.

## Decision

| Topic | Choice |
|--------|--------|
| Controls | `sort=latest` (default), `sort=trending`, `sort=all` on `GET /api/articles` |
| Latest | Published in the last 7 days, newest `publishedAt` first |
| All | Every published article, newest first |
| Trending | Published in the last 7 days with a score above zero |
| Score | Computed when the list is read: `likes × 3 + comments × 5 + views × 1` |
| Storage | No score column. Counts already on `articles` are the inputs |
| Author lists | `authorId` ignores `sort`, so profiles and drafts stay unchanged |
| Topic | Existing `domain` filter applies to all three sorts, and to Following |

Detail: [Home feed](../architecture/home-feed.md).

## Consequences

- The home page sends `sort` and keeps `domain` when the reader switches tabs.
- Trending can be empty in a quiet week even when the archive has stories.
- A later analytics table can replace the score calculation without changing the three tabs.
