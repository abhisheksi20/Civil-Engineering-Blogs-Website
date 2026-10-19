# Comments & threading

How article comments and one-level replies work in civblogs (API, database, web).

> Decisions locked in [ADR 008](../adr/008-nested-comments.md).

---

## System context

```mermaid
flowchart LR
  subgraph Web["apps/web"]
    Page["Article page"]
  end
  subgraph BFF["Next.js /api/*"]
    Proxy["Route proxy"]
  end
  subgraph API["apps/api"]
    Routes["GET/POST /articles/:articleId/comments"]
    Svc["engagement.service"]
  end
  subgraph DB["PostgreSQL"]
    Comments[("comments")]
    Articles[("articles")]
  end
  Page --> Proxy --> Routes --> Svc --> Comments
  Svc --> Articles
```

---

## Data model

| Column | Purpose |
|--------|---------|
| `article_id` | Owning article (required) |
| `author_id` | Comment author |
| `parent_id` | `NULL` = top-level; else direct parent (must be depth 0 today) |
| `root_id` | `NULL` on roots; on replies, id of the top-level comment |
| `depth` | `0` = article comment, `1` = reply |
| `reply_count` | Number of direct replies (maintained on parent root) |
| `is_hidden` | Moderation; hidden rows omitted from public list |

Self-relations: `parent_id` and `root_id` → `comments.id`, `ON DELETE CASCADE`.

Indexes: `(article_id)`, `(article_id, parent_id, created_at)`, `(article_id, root_id, created_at)`, `(parent_id)`.

---

## Create comment

**Endpoint:** `POST /api/articles/{articleId}/comments` (auth required)

**Body:**

```json
{ "body": "string", "parentId": "optional-cuid" }
```

**Rules:**

1. Article must be `published`.
2. Without `parentId`: create root (`depth = 0`, `root_id = null`).
3. With `parentId`: parent exists, same `article_id`, not hidden, `depth === 0`; create reply with `depth = 1`, `root_id = parent.id`.
4. If parent is already a reply (`depth >= 1`): `400 INVALID_COMMENT_PARENT`.
5. Transaction: insert comment, increment `articles.comment_count`, increment parent `reply_count` when replying.

**Response:** `201` with `{ comment }` and `Location: /api/comments/{id}`.

Shared constant: `COMMENT_MAX_DEPTH` in `@civblogs/shared` (currently `1`).

---

## List comments

**Endpoint:** `GET /api/articles/{articleId}/comments` (public)

Returns `{ comments: [...] }` — flat array, `created_at` ascending, excluding `is_hidden`.

Each item includes: `id`, `articleId`, `parentId`, `rootId`, `depth`, `replyCount`, `body`, `createdAt`, `author`.

**Client grouping (MVP):**

- Roots: `parentId == null`
- Replies: `parentId === root.id` (or `depth === 1` && `rootId === root.id`)

---

## Future optimization: lazy-loaded replies

**Today:** `GET /api/articles/{articleId}/comments` returns every visible root and reply in one response; the article page groups client-side. This is fine for small threads and keeps the MVP simple.

**Target behavior:** Load only **root** comments on first paint; fetch **replies per root** when the reader expands a thread (e.g. “Show replies” / “View N replies”). Same single `comments` table and indexes—no schema split required for depth 1.

### Proposed API (additive)

| Step | Endpoint | Purpose |
|------|----------|---------|
| 1 | `GET /api/articles/{articleId}/comments?rootsOnly=1&page=&limit=` | Paginated roots only (`parent_id IS NULL`, `is_hidden = false`) |
| 2 | `GET /api/articles/{articleId}/comments/{commentId}/replies?cursor=&limit=` | Replies for one root (`parent_id = commentId` or `root_id = commentId` and `depth = 1`); verify `commentId` is a root on that article |

Keep existing flat `GET` (no query params) until clients migrate, or narrow it to roots-only once the web app uses lazy load.

**Pagination:** Cursor on `(created_at, id)` for stable ordering. Default page size for roots (e.g. 20); smaller first page for replies (e.g. 10) with “Load more” inside the thread.

### Query pattern (no JOIN on lazy path)

- Roots: `WHERE article_id = ? AND parent_id IS NULL … ORDER BY created_at DESC LIMIT ?`
- Replies: `WHERE article_id = ? AND parent_id = ? … ORDER BY created_at ASC LIMIT ?`

Uses existing indexes `(article_id, parent_id, created_at)` and `(article_id, root_id, created_at)`.

### Web UX

1. Render root list from step 1; show `replyCount` on each root (already denormalized).
2. On expand: call step 2; cache replies in component state (or SWR/React Query) keyed by `commentId`.
3. After posting a reply: append to cached list and bump local `replyCount`; optional refetch of that thread only.

### When to prioritize

- Articles with many roots or long reply threads.
- Slower first load or large JSON payloads on comment-heavy pages.

### Out of scope for this optimization

- Splitting replies into a separate table (optional later if policies or volume diverge; see ADR 008 consequences).
- Reply-to-reply (would require raising `COMMENT_MAX_DEPTH` and revisiting UI/API).

---

## Moderation & reports

- Admin: `PATCH /api/comments/{commentId}` with `{ "isHidden": true }` (unchanged).
- Reports: `targetType: "comment"` per row (roots and replies).
- Hiding a root does **not** auto-hide replies in v1; replies may still appear unless hidden individually.

---

## Implementation status

- [x] Prisma schema + migration (`comment_threading`)
- [x] `createComment` / `listComments` threading fields and validation
- [x] Shared `createCommentSchema` + `COMMENT_MAX_DEPTH` + `COMMENT_BODY_MAX_LENGTH` (2,000 characters)
- [x] Article page: roots, indented replies, reply composer on roots only
- [x] Author can delete their own comment or reply (`DELETE /api/comments/:commentId`)
- [ ] Paginated root comments + lazy-loaded replies — see [Future optimization: lazy-loaded replies](#future-optimization-lazy-loaded-replies)
- [ ] Cascade or placeholder UX when hiding a root with replies (future)
