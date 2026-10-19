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

## Trial palettes

`data-palette` on `<html>` in `apps/web/src/app/layout.tsx` overlays a named set on the same token names. The neutral values above stay in `:root` and `html.dark`. Delete the attribute to restore them. Change the value to switch trials. Unused blocks in `globals.css` do nothing.

| Value | Palette | Accent | Left alone |
|---|---|---|---|
| `peach` | Golden Peach Sand: White page, Jet Black text, steel-blue cards in dark mode | Coral Glow `#ef8354` with Jet Black labels on buttons, the selected tab, and the reading bar | `--danger` stays red |
| `deep-sea` | Deep Sea: White page, Ink Black text, Deep Space Blue cards in dark mode | Cerulean `#007ea7` with white labels on buttons and the selected tab. Fresh Sky `#00a8e8` is only the reading bar | `--danger` stays red |
| `harmony` | Monochrome Harmony: Ivory page, Shadow Grey text, Dust Grey lines, Graphite cards in dark mode | Tuscan Sun `#f5cb5c` with Shadow Grey labels on buttons, the selected tab, and the reading bar | `--danger` and the error banner tones stay red |
| `coastal` | Cool Coastal | Flag Red / Strawberry Red | Danger was also remapped in that trial |

Tuscan Sun is a light fill, so its label is Shadow Grey in both themes. Dust Grey is for lines, hover, and chips. It is too close to Ivory to use as sentence text, so quiet text is a darker grey in the same family.

## Implementation status

- [x] Light and dark token sets
- [x] Tailwind utilities bound to those tokens
- [x] Header switch with local persistence and no flash on reload
- [x] First visit follows the system theme
- [x] Primary controls keep a light label on a dark fill, and a dark label on a light fill
- [x] Editor, scrollbar, and toasts use the same tokens
- [x] Coastal trial overlay, selected with `data-palette="coastal"`
- [x] Harmony trial overlay, selected with `data-palette="harmony"`; gold accent, red kept for errors
- [x] Deep Sea trial overlay, selected with `data-palette="deep-sea"`; cerulean actions, sky reading bar, red kept for errors
- [x] Peach trial overlay, selected with `data-palette="peach"`; coral accent with dark labels, red kept for errors
