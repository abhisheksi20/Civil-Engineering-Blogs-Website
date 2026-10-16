# Draft preview

Reading mode for the story as it stands in the editor, before or after publish.

> **Why:** [ADR 021](../adr/021-draft-preview.md)

## Flow

**Preview** on the write form reads the title, subtitle, domains, and series fields. It requires a title and at least one domain. A series title still needs a part number.

The overlay is the same reading view as a published story: progress, text size, column width, callouts, and headings. Closing it, or Escape, returns to the editor. The form is not submitted.

Nothing is written to reading history, and the public view count does not change.

## Series in the preview

If both series fields are set, the preview asks for the writer’s posts (`authorId=me`, limit 50) and builds “Part N of M” from those saved posts plus this draft. Other parts are plain text. The domain “next story” link is omitted.

## Implementation status

- [x] Preview control on the write form
- [x] Reading mode without progress or view writes
- [x] Series label from saved posts plus this draft
- [x] Other parts stay unlinkable during preview
