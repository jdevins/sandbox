# Component patterns

Specs are in token terms: what each component looks like. When, where and how many
are in `controls.md` (buttons, forms, tables, states) and `layout.md` (page
structure, spacing). `assets/example.html` shows most of them working.

## App shell
- Default for multi-page tools: left sidebar (220–240px, `--surface`, right border)
  + top bar inside the content area with the page title and the page's primary action on the right.
- Single-purpose utilities: no sidebar. A slim header (app name left, a few links right)
  and a centered content column at `--content-max`.
- Page header: title (`--text-xl`, 600). Add a one-line description in `--text-muted`
  only if it says something the title and content don't (scope, retention, a constraint). Usually omit it. Primary action aligned right on the same row.
- Mobile (<768px): sidebar becomes a top bar with a menu button. Page gutter `--space-4`.

## Buttons
- Height `--control-h`, padding `0 var(--space-3)`, radius `--radius-sm`, weight 500, `--text-base`.
- **Primary:** `--accent` background, `--accent-contrast` text. One per view.
- **Secondary:** `--surface` background, 1px `--border-strong` border, `--text` color.
- **Ghost:** transparent, `--text-muted`, `--surface-sunken` background on hover. For toolbars and row actions.
- **Danger:** secondary style with `--danger` text; filled `--danger` only inside the confirm dialog.
- Icon + label: 16px icon, `--space-2` gap. Icon-only buttons need `aria-label` and a tooltip.
- Labels are verbs: "Save changes", "Restart", "Delete 3 files". Never "Submit" or "OK".
- Loading: keep the width, swap the label for a spinner + "Saving…", disable it.

## Forms
- One column. Label above the field, `--text-sm`, weight 500, `--text` color.
- Inputs: height `--control-h`, 1px `--border-strong`, radius `--radius-sm`,
  `--surface` background, focus = accent border + `--focus-ring`.
- Hint text below in `--text-subtle` `--text-xs`. Error text replaces the hint in `--danger`,
  and the border turns `--danger`. Say what to do: "Port must be between 1 and 65535."
- Group related fields under a small section title with `--space-8` between groups.
- Actions at the bottom, left-aligned with the fields: primary first, then "Cancel" as ghost/secondary.
- Mark optional fields "(optional)" rather than starring required ones, if most are required.
- Max width `--content-form`. Don't stretch inputs to 1400px.

## Tables (the most important component for tools)
- Container: `--surface`, 1px `--border`, radius `--radius-md`, `overflow: auto`.
- Header row: `--surface-sunken`, `--text-xs` or `--text-sm`, weight 500, `--text-muted`. Sticky if the table scrolls.
- Rows: height ~`--row-h`, 1px `--border` between rows, no zebra stripes,
  subtle `--surface-sunken` on hover.
- Text left-aligned; numbers right-aligned with tabular-nums; dates in a consistent short format with full timestamp in a `title`.
- IDs, hashes, paths, commands: `--font-mono`, truncated with ellipsis, full value on hover and a copy button.
- Status column: colored dot (8px) + text label, not a colored full-width badge.
- Row actions: a ghost "…" menu at the right, or ghost icon buttons revealed on row hover (still focusable).
- Above the table: a toolbar with search on the left, filters, and count ("128 jobs") in `--text-muted`.
- Many rows: paginate or virtualize; show the total.

## Cards and panels
- `--surface`, 1px `--border`, radius `--radius-md`, padding `--space-5`/`--space-6`. No shadow, or `--shadow-sm` at most.
- A card has a reason to be a card (a separate object or section). Don't wrap every block in one.
- Never put a card inside a card. Inside a card, separate with dividers or spacing.

## Stats / dashboard
- Stat tile: label (`--text-sm`, `--text-muted`) above value (`--text-2xl`, 600, tabular-nums),
  optional delta below in `--text-xs` with success/danger color and an arrow.
- 3 to 4 stat tiles in a row max; then the main content (chart or table) below.
- The dashboard should answer a question ("Is everything healthy?"), not show every number available.
- Charts: one accent color for the main series, grays for comparison, no 3D, no pie charts with >4 slices, label axes, light gridlines.

## Badges and status
- Small (`--text-xs`, weight 500), radius `--radius-full` or `--radius-sm`, padding `2px var(--space-2)`,
  `--*-soft` background with the matching `--*` text. Neutral badges use `--surface-sunken` + `--text-muted`.
- Use status color only for status. Tags/categories are neutral.

## Navigation
- Sidebar items: `--text-base`, `--text-muted`, 32px height, radius `--radius-sm`, 16px icon.
  Active: `--accent-soft` background + `--text` (or `--accent`) color, weight 500.
- Group sections with a small `--text-xs` `--text-subtle` uppercase label with letter-spacing.
- Tabs: text with a 2px accent underline for the active tab, not boxed pill tabs.

## Dialogs, menus, toasts
- Dialog: `--surface`, `--radius-md`, `--shadow-lg`, max-width 480px, padding `--space-6`,
  backdrop `rgb(0 0 0 / 0.4)`. Title, one or two sentences, actions bottom-right (cancel then confirm).
- Destructive confirm names the thing: "Delete 'backup-cron'? This can't be undone."
- Menus: `--shadow-md`, 1px `--border`, items 32px.
- Toasts: bottom-right, short, auto-dismiss after ~4s, errors persist until dismissed.
- Close on Escape, trap focus, return focus to the trigger.

## The three required states
**Loading**
- Under ~300ms: show nothing. Longer: skeletons that match the final layout
  (gray `--surface-sunken` bars), or a small spinner inside the area that is loading.
  Never a full-page spinner for a partial update.

**Empty**
- Centered in the area, small muted icon (24px), a short title ("No jobs yet"),
  at most one line saying what to do, and the primary action as a button.
  If the button label already says it, drop the line.
- Distinguish "nothing exists" from "no results for this filter" (offer "Clear filters").

**Error**
- Say what happened in plain language, what the user can do, and offer "Try again".
  Show technical details (status code, message) in a collapsible `--font-mono` block.
- Inline errors stay near the thing that failed. Don't wipe the page for one failed widget.

## Logs and terminal output
- `--font-mono`, `--text-sm`, `--surface-sunken` background, line-height 1.45,
  wrap toggle, auto-scroll with a "jump to latest" button when the user scrolls up,
  timestamps in `--text-subtle`, errors highlighted with `--danger` text (not red backgrounds).

## Icons
- One set (Lucide by default; inline SVG is fine), 16px in controls, 20px in nav/headers, stroke 1.5–2, `currentColor`.
- Icons support labels; they rarely replace them.
