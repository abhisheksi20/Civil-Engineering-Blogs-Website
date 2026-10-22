# ADR 030 — Following list pages

## Status

Accepted (2026)

## Context

The sidebar listed every person a reader follows in one request. A long list had only a scrollbar, with no way to ask for the next set.

## Decision

| Topic | Choice |
|--------|--------|
| Size | 8 names at a time |
| Control | A **Show more** button under the list |
| Address | `page` and `limit` on `GET /api/users/me/follows` |
| Order | Newest follow first |
| Hidden accounts | Suspended people are left out before the page is counted |

Detail: [Reader sidebar](../architecture/reader-sidebar.md).

## Consequences

- The button appears only when more names remain.
- Eight or fewer names do not show the button.
