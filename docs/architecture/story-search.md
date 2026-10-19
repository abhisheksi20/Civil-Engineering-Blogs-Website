# Story search

A header field that filters the home feed.

> **Why:** [ADR 022](../adr/022-story-search.md)

## What a search matches

| Field | Match |
|--------|--------|
| Title | Substring |
| Subtitle | Substring |
| Tag | The whole tag, compared in lower case |
| Writer | Substring of the display name |

The article body is not included. Drafts stay off the public list. Results are the newest published stories first.

## Page

The header field updates the home feed about 300ms after the last keystroke. Enter does not run a search. A non-empty query opens `/?q=...`. If the reader is already on a topic or a feed tab at `/`, that `domain` and `sort` stay. While that page is loading, the magnifying glass becomes a spinner.

An empty field drops `q` and shows every story for the current topic and tab. When a query matches nothing, the home page says so.

## Implementation status

- [x] Header search field
- [x] Title, subtitle, tag, and writer matching
- [x] Empty search result on the home page
- [x] Spinner while a search is loading
- [x] Debounced search; Enter does not submit
- [x] Empty query lists every story
- [ ] Search inside the article body
