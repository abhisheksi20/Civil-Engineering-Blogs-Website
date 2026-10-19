# ADR 022 — Story search

## Status

Accepted (2026)

## Context

The article list already accepted a `q` parameter, but the site had no search box. A reader could not look up a story, a tag, or a writer from the page.

## Decision

| Topic | Choice |
|--------|--------|
| Box | A search field in the site header |
| Query | `q` on the home page, trimmed, at most 200 characters |
| Matches | Title, subtitle, an exact tag, or the writer’s display name |
| Case | Matching ignores letter case |
| Order | Newest published stories first |

Detail: [Story search](../architecture/story-search.md).

## Consequences

- The article body is not searched.
- A tag matches only the whole tag, such as `concrete`, not a fragment of it.
- A topic filter on the home page stays in place when you search.
