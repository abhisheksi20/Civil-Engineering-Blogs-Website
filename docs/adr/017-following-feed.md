# ADR 017 — Following feed

## Status

Accepted (2026)

## Context

Readers can follow a writer from a story. The home list has Latest, Trending, and All, and none of those are limited to writers the reader follows.

## Decision

| Topic | Choice |
|--------|--------|
| Sort | `sort=following` on `GET /api/articles` |
| Who | Published articles whose author is in the reader’s `follows` rows |
| Order | Newest `publishedAt` first. No 7-day window |
| Auth | A session is required. Without one the API returns 401 |
| Topics | `domain` still narrows the list |

Detail: [Home feed](../architecture/home-feed.md).

## Consequences

- The Following tab is on the home page. Signed-out readers see a sign-in prompt.
- An empty follow list is an empty feed, not an error.
- Author profile lists still ignore `sort`.
