# ADR 024 — Draft autosave

## Status

Accepted (2026)

## Context

A writer can lose a long post by refreshing the write page. The form only kept what had been sent to the server.

## Decision

The write form stores the title, subtitle, body, domains, tags, and content type in `localStorage` about 800ms after a change.

| Key | When |
|-----|------|
| `civblogs-write-draft` | A new post |
| `civblogs-write-draft:<articleId>` | An edit |

A stored draft older than 14 days is ignored. A successful save removes that key. The copy is on this browser only. It is not a published update.

Detail: [Draft autosave](../architecture/draft-autosave.md).

## Consequences

- Refreshing the write page brings the local copy back.
- Another browser does not see it.
- Saving or publishing clears it, so the server copy is what remains.
