# ADR 023 — Equations and tables

## Status

Accepted (2026)

## Context

Civil posts need worked equations and small tables. A callout or a paragraph cannot show either one.

## Decision

| Topic | Choice |
|--------|--------|
| Tables | TipTap `table`, `tableRow`, `tableHeader`, and `tableCell` |
| Equations | `inlineMath` and `blockMath` nodes whose only attribute is `latex` |
| Render | KaTeX, with errors shown as source rather than thrown |
| Length | `MATH_LATEX_MAX_LENGTH` is 400 characters |

Detail: [Equations and tables](../architecture/editor-math-tables.md).

## Consequences

- The same nodes render in the editor and on the article page.
- LaTeX is stored as text. It is not executed.
- An unknown or broken equation still shows KaTeX’s error text.
