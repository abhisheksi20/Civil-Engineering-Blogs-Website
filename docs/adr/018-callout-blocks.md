# ADR 018 — Callout blocks

## Status

Accepted (2026)

## Context

Civil posts lean on codes, warnings, and worked examples. A quote or a heading does not label those blocks, so readers cannot tell a note from a calculation.

## Decision

| Topic | Choice |
|--------|--------|
| Storage | A TipTap `callout` node in the article JSON |
| Kinds | `note`, `code`, `example` |
| Unknown kind | Stored and rendered as `note` |
| Editor | Toolbar buttons wrap the current block, or insert an empty callout |

Detail: [Callouts](../architecture/callouts.md).

## Consequences

- Older articles have no callout nodes and render as they do today.
- The kind is an attribute, not a new table.
- Code is a styled block. It does not run.
