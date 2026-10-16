# ADR 021 — Draft preview

## Status

Accepted (2026)

## Context

Reading mode shows line length, headings, callouts, and series position. A writer could only see that view after the story was saved and opened on the article page.

## Decision

The write form has **Preview**. It opens reading mode with the title, subtitle, body, and series fields currently in the form. It does not save, and it does not record reading progress or a public view.

Detail: [Draft preview](../architecture/draft-preview.md).

## Consequences

- Unsaved text stays in the editor when the writer closes the preview.
- Other parts of the series are listed as text, so a click cannot leave the editor and drop unsaved work.
- The “of M” total uses this draft plus up to 50 saved posts by the same writer with that series title.
