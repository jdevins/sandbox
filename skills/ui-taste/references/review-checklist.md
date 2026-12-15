# Self-review checklist

Run this before you say the UI work is done. Fix what fails, then run it again.
Report in your final message: which checks you ran (screenshots or code review),
what you fixed, and anything you couldn't verify.

## A. Look at it
Re-capture with `scripts/screenshot.mjs <url> <dir> after` (or any browser tool)
and put the shots next to the `before` shots and the target spec from
`screenshot-first.md`. Every ranked finding from the blind critique should be gone.

Open each screenshot and look at it the way a picky designer would.
Squint test: blur your eyes. Is the most important thing the most visible thing?

## A2. Advisor verdict
- [ ] `ui-advice/verify.md` says ACCEPT (or every failing criterion is an accepted deviation).
- [ ] If the advisor couldn't run, the report says the critique is not independent.

## B. The 2-second test
- [ ] I can tell what this screen is for and what the primary action is in 2 seconds.
- [ ] There is exactly one primary (filled accent) button in view.

## C. Hierarchy and type (layout.md T)
- [ ] At most 4 text sizes on screen, all from the scale (T1).
- [ ] Section titles never smaller than body; space above them ≥ 2x below (T5, S5).
- [ ] Body line height 1.5, multi-line text 45-75 characters wide (T3, T4).
- [ ] Only weights 400/500/600 (700 only for the page title, if at all).
- [ ] Labels muted, values in full text color.
- [ ] Sentence case throughout. No emoji.
- [ ] Mono for code/IDs/paths; tabular numbers in tables and stats.

## C2. Page structure and content shape (layout.md P, C)
- [ ] The page follows one archetype skeleton (P4) in the fixed order (P2).
- [ ] Title, first real content and primary action are in the top 300px at 1440x900 (P1).
- [ ] One H1; ≤ 3 heading levels; tabs only for 3-6 peers (P3, P6).
- [ ] ≤ 6 boxed regions in the first viewport (P9).
- [ ] Widths capped: prose ≤ 70ch, forms ≤ 560px, page ≤ 1280px (C1); one left edge (C2).
- [ ] One density for the whole page (C3); table for 8+ similar items, no card grids for tabular data (C4).
- [ ] Groups have 2-7 items (C7).

## D. Spacing and alignment (layout.md S, A)
- [ ] Every gap and padding is on the scale 4/8/12/16/20/24/32/40/48/64 (S1).
- [ ] Gutter 24px desktop, 16px mobile (S2).
- [ ] Ladder: item 8-16 < group 24-32 < section 32-48; between-group ≥ 2x within-group (S3, S4).
- [ ] Space above section titles ≥ 2x space below (S5).
- [ ] Card padding ≤ gap between cards; equal on all sides (S6, S7).
- [ ] One separator per level: space, or border, or surface, not stacked (S8).
- [ ] ≤ 3 left edges (A1); text left, numbers right (A2, A3); controls in a row share height (A4).
- [ ] No card inside a card.

## D2. Buttons, forms, tables (controls.md B, F, D)
- [ ] ≤ 1 filled accent button per view; ≤ 3 visible actions per region, rest in a menu (B2, B4).
- [ ] Buttons do, links go (B3).
- [ ] Actions sit in their fixed homes and order (B5): page header right, form end left-aligned, dialog bottom right.
- [ ] Labels are verb + object, sentence case; no Submit/OK/Yes/No (B9, B10).
- [ ] One button height per context; min-width 80px; full width only in narrow containers (B13, B14).
- [ ] Destructive actions never accent-filled, separated from safe ones, confirm names object and consequence (B17).
- [ ] Toggles apply immediately; form fields wait for Save; not mixed (B18).
- [ ] Forms: one column, labels above, placeholder ≠ label, right control per option count (F1, F4, F7).
- [ ] Tables: column order, ≤ 7 columns, headers don't wrap, count shown (D1-D3, D7).

## E. Color
- [ ] Only tokens used; no raw hex or palette utilities.
- [ ] Mostly neutral; accent only on primary action, links, focus, selection.
- [ ] Semantic colors only where they carry meaning, always paired with text or an icon.
- [ ] Contrast: body text ≥ 4.5:1, large text and meaningful borders ≥ 3:1.
- [ ] Dark mode (if supported) looks intentional, not inverted.

## F. States (controls.md X)
- [ ] Loading state designed (skeleton or local spinner, no layout shift).
- [ ] Empty state with a message and the next action; first-use, no-results and cleared designed separately (X3).
- [ ] Errors stay local to the failing region (X4); success feedback proportional, no success dialogs (X5).
- [ ] Error state with plain-language cause, a retry, and details tucked away.
- [ ] Long text truncates gracefully; 0, 1 and 1,000 items all look right.
- [ ] Hover, focus-visible, active and disabled states on every control.

## G. Responsiveness and access
- [ ] 390px wide: no horizontal page scroll, touch targets ≥ 36–44px, readable text.
- [ ] 1440px wide: content doesn't sprawl; no lonely tiny element in a huge space.
- [ ] Keyboard: everything reachable with Tab, visible focus, Escape closes overlays.
- [ ] Semantic HTML: real buttons, links, labels, headings in order, `alt` text, `aria-label` on icon buttons.
- [ ] `prefers-reduced-motion` respected.

## H. Copy (say less)
- [ ] Read every string on screen. For each, ask: would the user miss it if it were gone? Delete the ones they wouldn't.
- [ ] No subtitle, intro, narration, tip or helper text that restates what's visible.
- [ ] Remaining copy carries real information: units, consequences, constraints, error cause and fix, next step.
- [ ] Each string is the shortest true wording. No exclamation marks, "please", "simply", "successfully".
- [ ] Buttons are specific verbs. No "Submit".
- [ ] No placeholder or marketing copy.
- [ ] Error and empty messages tell the user what to do next.

## I. Anti-patterns
- [ ] Scanned `anti-patterns.md`; none present (or each one justified).
