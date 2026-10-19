# Equations and tables

Tables and LaTeX in the article editor.

> **Why:** [ADR 023](../adr/023-equations-and-tables.md)

## Editor

The toolbar inserts a 3×3 table with a header row, an inline equation, or a display equation. An equation opens an in-page dialog (a React portal on `document.body`) with a LaTeX field and a live KaTeX preview. Insert stores `latex` on the node, cut at 400 characters. Escape and Cancel close the dialog without inserting.

Sanitize keeps only that `latex` string for `inlineMath` and `blockMath`.

## Reading

KaTeX draws the equation in the editor and in the read-only article. `throwOnError` is off, so a bad formula stays visible as an error instead of breaking the page.

Tables use the page border and hover tokens.

## Implementation status

- [x] Table toolbar button
- [x] Inline and block equations
- [x] Equation dialog with live preview (no browser prompt)
- [x] Sanitize equation text
- [x] Styles for tables and equations
