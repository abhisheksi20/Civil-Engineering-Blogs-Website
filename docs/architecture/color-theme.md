# Color theme

How light and dark mode share one set of design tokens.

> **Why:** [ADR 014](../adr/014-color-theme.md)

## Tokens

Defined in `apps/web/src/app/globals.css`. Light values live on `:root`. `html.dark` replaces the same names.

| Token | Light | Dark | Utility |
|--------|--------|------|---------|
| `--bg` | `#ffffff` | `#0a0a0a` | `bg-bg` page |
| `--surface` | `#ffffff` | `#141414` | `bg-surface` cards, header, drawer |
| `--ink` | `#0a0a0a` | `#f5f5f5` | `text-ink` |
| `--ink-soft` | `#404040` | `#d4d4d4` | `text-ink-soft` |
| `--ink-muted` | `#6b6b6b` | `#a3a3a3` | `text-ink-muted` |
| `--line` | `#e5e5e5` | `#2e2e2e` | `border-line` |
| `--hover` | `#f5f5f5` | `#1f1f1f` | `bg-hover` |
| `--chip` | `#e5e5e5` | `#2a2a2a` | `bg-chip` skeletons |
| `--primary` | `#171717` | `#f5f5f5` | `bg-primary` buttons and active chips |
| `--primary-hover` | `#262626` | `#e5e5e5` | `hover:bg-primary-hover` |
| `--primary-foreground` | `#ffffff` | `#0a0a0a` | `text-primary-foreground` |
| `--progress` | `#0a0a0a` | `#c6ff3d` | `bg-progress` reading progress fill |
| `--progress-track` | `#8f8f8f` | `#5c5c5c` | `bg-progress-track` reading progress track |

Danger and warning banners use `--tone-danger-*` and `--tone-warning-*`, exposed as `bg-danger-bg`, `text-danger-text`, `bg-warning-bg`, and the matching border utilities.

`@theme inline` points each Tailwind color at the CSS variable, so a class such as `bg-surface` updates when `.dark` changes. Do not set `a { color }` outside `@layer base`.

## Switch

- Control: `ThemeToggle` in the site header (`apps/web/src/components/theme-toggle.tsx`).
- Storage key: `civblogs-theme`, value `light` or `dark`.
- The header script in `apps/web/src/app/layout.tsx` reads that key, or `prefers-color-scheme` when the key is missing, and adds `dark` on `<html>` before the page paints.
- `color-scheme` follows the same class so native inputs and scrollbars match.
- Toasts listen for the `civblogs-theme` event and use the same light or dark theme.

## Implementation status

- [x] Light and dark token sets
- [x] Tailwind utilities bound to those tokens
- [x] Header switch with local persistence and no flash on reload
- [x] First visit follows the system theme
- [x] Primary controls keep a light label on a dark fill, and a dark label on a light fill
- [x] Editor, scrollbar, and toasts use the same tokens
