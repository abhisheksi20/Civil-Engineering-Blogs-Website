# Callouts

Labeled blocks in the article body: Note, Code, and Example.

> **Why:** [ADR 018](../adr/018-callout-blocks.md)

## Editor

The write toolbar has three buttons after Quote. Each wraps the current paragraph in a `callout` node with `attrs.kind` of `note`, `code`, or `example`. Pressing the active kind lifts the block back to normal paragraphs. Pressing a different kind changes the label.

The same node renders in the article page and in reading mode.

## Stored JSON

```json
{
  "type": "callout",
  "attrs": { "kind": "code" },
  "content": [{ "type": "paragraph" }]
}
```

`sanitizeTipTapDocument` keeps only `kind`. Any other value becomes `note`.

## Appearance

| Kind | Surface |
|------|---------|
| Note | `--hover` with a `--line` border |
| Code | `--surface`, monospace body. In dark mode the left border uses `--progress` |
| Example | Warning tokens. The label uses the warning text color; the body stays `--ink` |

## Implementation status

- [x] TipTap node and toolbar
- [x] Sanitize unknown kinds
- [x] Styles in light and dark mode
- [x] Readonly render on the article and in reading mode
