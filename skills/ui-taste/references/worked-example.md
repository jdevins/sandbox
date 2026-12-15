# Worked example: screenshot-first on a "Backup Manager" page

Shots: `assets/worked-example/before-*.png` and `after-*.png`. Look at them.

## Step 2a: Blind critique (written from the before shots only)
Top 3:
1. **No clear purpose or primary action.** A centered marketing hero
   ("Supercharge your data protection workflow!") takes the top third. Three identical
   pink-gradient pill buttons (Create, Refresh, Settings) compete; nothing says which matters.
2. **The one urgent fact is buried.** db-hourly failed, but it's just one red pill in row 2,
   visually equal to the green ones. A backup tool's main question, "am I protected?", isn't answered.
3. **Everything shouts.** Purple gradient page, emoji in every heading and label, 52px title,
   uppercase bold buttons, heavy shadows, 24px radii, cards inside a card, every row has
   two loud buttons including a destructive Delete styled the same as Restore.

Copy: 9 strings cut. "Supercharge your data protection workflow!", "Dashboard Overview"
(the stats need no heading), 7 emoji. Labels in Title Case ("2 Hours Ago").

Also: all text centered including the table; dates are raw `2026-12-14 02:00:00`; Size
column not right-aligned; zebra stripes; "2 Hours Ago" in Title Case; at 390px the stat
tiles and table overflow the card and the page scrolls sideways.

Works: the right three stats were chosen; table columns are sensible.

## Step 2b: Visual target spec
```
Screen: Backups   Job: confirm data is protected; act on failures   Primary action: Create backup
Density: balanced
Layout: slim top bar (name left, Settings ghost right). Content column max 1280.
        Page head: title + one-line description left, Create backup right.
        Failure alert (only when something failed), then stats strip, then table.
Hierarchy: 1) failure alert  2) last successful backup  3) table
Type: title text-xl/600, section text-lg/600, body text-base, table text-sm, stats text-2xl tabular
Spacing: gutter space-6 (space-4 mobile); sections space-8; within groups space-1..3
Color: neutral surfaces; accent only on Create backup; danger only on the alert + failed dot
Components: alert (danger-soft, names the job, cause, View log + Retry);
            3 stats in ONE bordered strip with dividers (not 3 cards);
            table per components.md: dot+label status, right-aligned size,
            friendly dates with full timestamp on hover, ghost row actions,
            Delete moved into the ••• menu
Copy: title "Backups"; one line "Kept for 30 days." only because retention isn't visible
      elsewhere; stat labels; column headers; verbs Create backup / Retry / Restore / View log;
      alert = job name + cause. No hero, no section heading over the stats.
Brand: none on file -> neutral default, branding pending
States: no failures -> no alert; empty -> "No backups yet" + Create backup
Mobile: stats stack in the strip; table scrolls inside its container
Keep: the three stats, the column set
Fixes: #1 hero removed, one primary button. #2 alert at top. #3 neutral palette, no emoji,
       sentence case, flat surfaces, radius-md.
```

## Step 2d: Rebuild or modify
Rebuilt. 9 of 11 spec lines differ, the top 3 findings are structural, and the styling
is gradient and shadow overrides throughout. Kept the data and actions only.

## Step 3/4
Built with `assets/tokens.css`. After shots: every ranked finding resolved; no
horizontal page scroll at 390px; dark mode works with no extra code.
