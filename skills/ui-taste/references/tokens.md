# Tokens

The source of truth is `assets/tokens.css`. Components use the **semantic role
tokens** (`--bg`, `--surface`, `--text-muted`, `--accent`...), never the raw
gray or accent scales. That's what makes dark mode and rebranding a one-file change.

## Which token for what

| Need | Token |
|---|---|
| Page background | `--bg` |
| Cards, panels, table, sidebar | `--surface` |
| Code blocks, input wells, table header | `--surface-sunken` |
| Dividers, card and input borders | `--border` |
| Input border on hover, emphasized divider | `--border-strong` |
| Main text, values | `--text` |
| Labels, secondary text, table headers | `--text-muted` |
| Timestamps, hints, placeholders | `--text-subtle` |
| Primary button, links, focus, selected | `--accent` / `--accent-hover` |
| Selected row, active nav item background | `--accent-soft` |
| Status text/dot + tinted background | `--success`/`--success-soft` etc. |

## Type scale
Default UI text is `--text-base` (14px). Dense tables may use `--text-sm` (13px).
Page title `--text-xl`, section title `--text-lg`. `--text-2xl` only for headline
stat numbers. Don't invent sizes in between.

## Spacing
Use `--space-*` only. Common choices:
- Inside a button/input: `0 var(--space-3)`
- Inside a card: `var(--space-5)` or `var(--space-6)`
- Between fields in a form: `var(--space-4)`
- Between sections on a page: `var(--space-8)` to `var(--space-10)`
- Page gutter: `var(--space-6)` desktop, `var(--space-4)` mobile

## Rebranding
Change only `--accent-50/500/600` (and the dark accent values). Check that
white text on `--accent` still passes 4.5:1. If the brand color is too light,
use a darker shade for buttons and keep the brand color for small accents.

## Tailwind mapping
If the project uses Tailwind, import `tokens.css` in the global stylesheet and
extend the theme so utilities point at the variables:

```js
// tailwind.config.js (v3). For v4, put the same names in an @theme block.
theme: {
  extend: {
    colors: {
      bg: 'var(--bg)', surface: 'var(--surface)', sunken: 'var(--surface-sunken)',
      border: 'var(--border)', 'border-strong': 'var(--border-strong)',
      fg: 'var(--text)', muted: 'var(--text-muted)', subtle: 'var(--text-subtle)',
      accent: { DEFAULT: 'var(--accent)', hover: 'var(--accent-hover)', soft: 'var(--accent-soft)' },
      success: 'var(--success)', warning: 'var(--warning)', danger: 'var(--danger)',
    },
    borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)' },
    boxShadow: { sm: 'var(--shadow-sm)', md: 'var(--shadow-md)', lg: 'var(--shadow-lg)' },
    fontFamily: { sans: 'var(--font-sans)', mono: 'var(--font-mono)' },
  },
}
```
Then use `bg-surface text-fg border-border`, not `bg-white text-gray-900`.
No arbitrary values (`text-[15px]`, `p-[13px]`).

## Component libraries
If the app uses shadcn/ui, Radix, MUI, Mantine or similar, keep the library and
point its theme variables at these tokens rather than fighting it with overrides.
