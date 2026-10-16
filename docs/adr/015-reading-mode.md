# ADR 015 — Reading mode

## Status

Accepted (2026)

## Context

An article page shows the site header, topic sidebar, likes, and comments around the story. A reader who wants to stay with the text has to ignore that chrome. Civil engineering posts are long and broken into headings, so the reader also needs a way to see how far they are and to jump to a section.

## Decision

| Topic | Choice |
|--------|--------|
| Surface | A full-screen view on the article page. Header, sidebar, likes, and comments stay mounted underneath |
| Session | `sessionStorage` key `civblogs-reading`. The next article in the same visit opens in reading mode. Closing the tab clears it |
| Type and width | `localStorage` keys `civblogs-reading-size` and `civblogs-reading-width` |
| Progress | Scroll position inside the reading column. Time uses 200 words per minute, the same count as the feed cards |
| Headings | `h2` and `h3` already in the TipTap document. The view stamps ids on those elements |
| Figures | A click on an article image opens it on a dark scrim. Escape closes the figure before it closes reading mode |
| Next story | The next published article in the same domain from `GET /api/articles?sort=all` |
| Scroll resume | Not in this change. Reading history still records that the article was opened, not how far the reader got |

Detail: [Reading mode](../architecture/reading-mode.md).

## Consequences

- Reading mode is a view, not a second copy of the article in the database.
- A short story that fits on the screen shows the full progress bar and the total read time.
- The next story is whatever follows this one in the first page of that domain, newest first.
