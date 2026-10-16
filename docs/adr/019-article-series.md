# ADR 019 — Article series

## Status

Accepted (2026)

## Context

Several posts on one project only share a topic chip. Reading mode can offer the next story in the same domain, which is a different project as often as it is the next part.

## Decision

| Topic | Choice |
|--------|--------|
| Fields | `seriesTitle` (text, default empty) and `seriesPart` (integer 1–99, nullable) on `articles` |
| Group | Same author and the same title, compared without case |
| Label | `Part N of M`, where M is the highest part number in the visible group |
| Visible parts | Published parts, plus the draft itself when the author is reading it |
| Next | Reading mode links to the next part in the series when one exists |

A title without a part number is rejected. An empty title clears the series.

Detail: [Article series](../architecture/article-series.md).

## Consequences

- Part numbers are chosen by the writer. A gap stays a gap.
- Unpublished siblings stay off the public list.
- The domain “next story” remains when the series has no later part.
