# Draft autosave

The write form keeps an unsaved post in this browser.

> **Why:** [ADR 024](../adr/024-draft-autosave.md)

## What is stored

Title, subtitle, TipTap body, domains, tags, and content type, plus the time it was stored. New posts use `civblogs-write-draft`. Edits use `civblogs-write-draft:` plus the article id.

The form waits until that copy is read, then shows it. About 800ms after a change it writes again. The status line says “Saved on this device”.

An empty new post clears the key. A successful save or publish clears it too. Entries older than 14 days are dropped.

This does not change a published story until the writer saves.

## Implementation status

- [x] Restore a local draft on the write form
- [x] Save after edits
- [x] Clear after a successful save
- [x] Ignore drafts older than 14 days
