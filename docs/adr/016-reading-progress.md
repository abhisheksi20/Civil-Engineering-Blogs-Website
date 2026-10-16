# ADR 016 — Resume a story

## Status

Accepted (2026)

## Context

Reading history records that a signed-in reader opened a published article. It does not record how far they got, so a long story always opens at the top.

## Decision

| Topic | Choice |
|--------|--------|
| Storage | `progress` on the existing `article_read_history` row, from 0 to 1 |
| Write | `PATCH /api/articles/:id/reading-progress` while the reader scrolls. This does not change `last_viewed_at` or the public view count |
| Resume | A value from 0.02 up to but not including 0.98 scrolls the article back to that point |
| Finished | 0.98 and above opens at the top |
| Home and profile | A **Continue** label on the card when the saved progress is in that range |
| Headings | Client-only. `h2` and `h3` get an id and a `#` control that copies `/articles/{slug}#{id}` |

Detail: [Reading history](../architecture/reading-history.md) and [Reading mode](../architecture/reading-mode.md).

## Consequences

- Progress is private to the signed-in reader. Guests always start at the top.
- A heading link in the address bar wins over the saved position.
- Scroll saves are best-effort. A failed save does not block reading.
