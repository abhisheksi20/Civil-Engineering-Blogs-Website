# ADR 008 — Nested comments (max depth 1)

## Status

Accepted (2026)

## Context

Comments were flat: one row per article with no replies. Product requires readers to reply to top-level comments, without deep threads (Medium-style two-level discussion).

Stack: PostgreSQL, Prisma, REST under `/api/articles/{articleId}/comments` ([ADR 007](./007-rest-api-azure-alignment.md)).

## Decision

| Topic | Choice |
|--------|--------|
| Data model | **Adjacency list** — optional `parent_id` self-FK on `comments` |
| Denormalization | `root_id` (top-level comment id for replies), `depth` (0 = article comment, 1 = reply), `reply_count` (direct replies on roots) |
| Max depth | **`COMMENT_MAX_DEPTH = 1`** (two levels total: article → comment → reply only) |
| Create API | `POST /api/articles/{articleId}/comments` with `{ body, parentId? }`; `parentId` must reference a **depth-0** comment on the same article |
| List API (MVP) | `GET` same path returns flat list with threading fields; clients group by `parentId` |
| Article `comment_count` | Increments for every new visible comment (roots and replies) |
| Moderation | `is_hidden` applies to **one row** only (no cascade to children in v1) |

Living implementation detail: [Comments & threading](../architecture/comments-and-threading.md).

## Consequences

- Migration adds nullable `parent_id` / `root_id`; existing rows remain roots (`depth = 0`).
- Web UI shows replies indented under roots; no reply action on depth-1 comments.
- Raising max depth later is mostly app validation + UI; schema already supports deeper trees.
- Optional follow-up: paginate roots and lazy-load replies by `root_id` without breaking the API shape.
