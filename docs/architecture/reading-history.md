# Reading history

Private “recently read” list for signed-in users (Option A: upsert per user + article).

> [ADR 010](../adr/010-reading-history-postgres.md). Progress: [ADR 016](../adr/016-reading-progress.md).

---

## Data model

| Column | Purpose |
|--------|---------|
| `user_id`, `article_id` | Composite primary key |
| `last_viewed_at` | Updated on each read |
| `progress` | 0–1 scroll position for this reader. Updated while they read. Does not change `last_viewed_at` |

Index: `(user_id, last_viewed_at DESC)`.

Cascade delete with user or article.

---

## Write path

When `GET /api/articles/by-slug/:slug` returns a **published** article and `currentUser` is set:

1. Increment public `view_count` (existing).
2. Upsert `article_read_history` (best-effort; errors do not block the response).

Draft reads are not recorded.

---

## Read path

`GET /api/users/me/reading-history?limit=20&cursor=`

- Auth required.
- Returns published articles only, newest `last_viewed_at` first.
- Cursor: `{iso}|{articleId}` from previous page’s `meta.nextCursor`.

---

## Web UI

- Profile `/u/{slug}`: **Recently read** section when `slug` matches the signed-in user (`ProfileReadingHistory`).
- Load more via cursor.

---

## Implementation status

- [x] Schema + migration
- [x] Record on published article view
- [x] List API + profile UI
- [x] Save scroll progress and resume a partly read story
- [ ] Retention / max rows per user
- [ ] Debounce writes (e.g. once per 5 minutes per article)
- [ ] Optional public display on profile
