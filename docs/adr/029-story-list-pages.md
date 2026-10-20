# ADR 029 — Story list pages

## Status

Accepted (2026)

## Context

The home list asked the API for one page and stopped. The API already accepts `page` and returns `totalPages`, but the page never used them, so stories after the first 20 were unreachable.

## Decision

| Topic | Choice |
|--------|--------|
| Size | 20 stories per page, the API default |
| Controls | Previous and Next under the list, plus “Page 2 of 5” |
| Address | `page` on `/`, omitted on page 1 |
| Kept | The current tab, topic, and search stay on the next page |
| Reset | Changing tab, topic, or search returns to page 1 |
| Past the end | A page number past the last page opens the last page |

Detail: [Home feed](../architecture/home-feed.md).

## Consequences

- A reader can reach every story in Latest, Trending, All, Following, and search.
- One page of results does not show the controls.
