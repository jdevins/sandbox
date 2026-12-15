# Control rules: buttons, forms, tables, states

Usage rules: when, where, how many. For what each component looks like in tokens,
see `components.md`. IDs are cited by the critique, the spec and the checklist.

---

## B. Buttons

### Hierarchy
**B1. Four levels, used for meaning.**
| Level | Look | Use for |
|---|---|---|
| Primary | filled accent | the one action the view exists for |
| Secondary | outline / neutral | real alternatives next to the primary ("Cancel", "Export") |
| Tertiary (ghost) | text only, tint on hover | toolbars, row actions, low-stakes actions |
| Link | text link | going to another page with no side effect |

**B2. One primary per view.** A page has at most one filled accent button visible.
A dialog has its own one. A read-only page may have none. Two competing actions:
the less common one becomes secondary.

**B3. Buttons do, links go.** If it only navigates, it's a link. The exception is
a "New X" entry point in a page header, which may look like a button.

**B4. ≤ 3 visible actions per region.** Beyond that, keep the most-used 1-2 visible and
put the rest in an overflow menu ("…", ghost).

### Placement
**B5. Fixed homes.**
| Context | Where | Order |
|---|---|---|
| Page actions | page header, right, same row as the title | secondary, then primary at the far right |
| Form | after the last field, left-aligned with the fields | primary first, then "Cancel" |
| Dialog | bottom right | "Cancel", then primary at the far right |
| Toolbar | right side (search and filters left) | most used rightmost |
| Table row | last column, right-aligned | ghost icons or one "…" menu |
| Empty state | under the message, centered with it | primary only |

**B6. Same action, same place, same label** on every page of the app.

**B7. Long forms (taller than ~1.5 viewports) get a sticky action bar** at the bottom
with the same buttons, so "Save" is always reachable.

**B8. Mobile.** At 390px, form and dialog primaries go full width at the bottom,
stacked with the primary on top. Page header actions beyond one collapse into a menu.

### Labels
**B9. Verb + object, sentence case, 1-3 words.** "Create job", "Save changes",
"Delete 3 files". The label says what happens, so the user doesn't read anything else.

**B10. Never** "Submit", "OK", "Yes" / "No", "Click here", "Go", "Confirm" alone, or
"Proceed". A confirm button repeats the verb of the question ("Delete job?" →
"Delete job").

**B11. Trailing "…" only** when the button opens something that needs more input
before anything happens ("Rename…").

**B12. Icon-only buttons** only for universally known actions (close, more, copy,
search, edit in a dense row), always with `aria-label` and a tooltip.

### Sizing
**B13. One height per context.** 36px default (`--control-h`), 28px in dense tables
and toolbars (`--control-h-sm`), 40-44px on touch layouts. Buttons in one row share
a height.

**B14. Width from content.** Padding 0 12 (small 0 8, large 0 16), min-width 80px
for text buttons. Full width only in containers under ~400px (mobile, auth pages,
narrow dialogs).

**B15. Button groups use an 8px gap.** Related buttons sit together; unrelated
ones are separated by space or placed apart (B17).

### States and behavior
**B16. Every button has hover, active, focus-visible and disabled states.** Loading
keeps the width, shows a spinner with "Saving…", and blocks repeat clicks. Prefer an
enabled button that explains what's missing on click over a disabled one with no
reason; if disabled, show why (tooltip or hint).

**B17. Destructive actions.**
- Never accent-filled. Secondary or ghost with danger-colored text; filled danger only
  on the final confirm button.
- Separated from safe actions: in an overflow menu, or at the far end with a gap, or in
  a "Danger zone" section at the bottom of settings. Never next to the primary at the
  same weight.
- Confirm names the object and the consequence: "Delete 'backup-cron'? Its 14 runs are
  deleted too." Reversible, low-stakes deletes use an Undo toast instead of a dialog.
  Irreversible, high-stakes ones (whole project, production data) require typing the name.

**B18. Toggles act now; forms wait for Save.** A switch applies immediately with no
Save button. Checkboxes and fields in a form wait for Save. Don't mix both in one form.

---

## F. Forms

**F1. One column.** Labels above fields. Max width `--content-form` (560px).

**F2. Field width hints at the answer.** Short inputs (port, zip, count) are short;
URLs and descriptions use the full form width.

**F3. Group with section titles** (S3, S5) when there are more than ~6 fields.

**F4. Placeholders are examples, never labels.** Every field has a visible label.

**F5. Required vs optional: mark the minority.** Usually "(optional)" on the few
optional fields; no asterisk legends.

**F6. Validate on blur and on submit**, not on every keystroke. The message goes
under the field, says how to fix it, and the field keeps the user's input. Forms
longer than one screen also show a summary at the top on submit, linking to each error.

**F7. Pick the right control.** 2-5 visible options → radio group or segmented
control. 6-15 → select. More → searchable select / combobox. Single on/off that
applies now → switch; that waits for Save → checkbox.

**F8. Sensible defaults** pre-filled. Autofocus the first field only on create pages
and dialogs.

---

## D. Tables and lists

**D1. Column order:** selection checkbox → identifier/name → status → key attributes
→ timestamps → actions. The identifier column is the widest and links to the detail page.

**D2. ≤ 7 columns at 1440px.** More: hide the least used behind a column picker,
or move them to the detail page.

**D3. Headers never wrap.** Short noun labels, units in the header only if values
don't carry them.

**D4. Truncate, don't wrap**, with the full value on hover. Exception: one
description column may wrap to 2 lines.

**D5. Sorting** shows an arrow on the sorted column; default sort is stated by the
arrow, not by copy.

**D6. Selection** turns the toolbar into a bulk-action bar ("3 selected", actions,
"Clear").

**D7. Totals and pagination.** Show the count in the toolbar; pagination bottom right.

**D8. At 390px:** the table scrolls inside its container with the first column
sticky, or (≤ 4 meaningful columns) becomes a stacked list. The page itself never
scrolls sideways.

---

## X. States and feedback

**X1. Every data region has loading, empty and error designs.** Check all three exist.

**X2. Loading.** Under ~300ms: nothing. Longer: skeleton matching the final layout, or
a spinner inside the region that is loading. No full-page spinner for a partial
update. No layout shift when data arrives.

**X3. Empty has three kinds**, each designed: first use ("No jobs yet" + create
button), no results ("No jobs match" + "Clear filters"), and cleared ("All caught
up", no action).

**X4. Error stays local.** One failing widget shows its error in place; the rest of
the page keeps working. Message: what happened, what to do, "Try again"; technical
detail collapsed in mono.

**X5. Success feedback is proportional.** Inline "Saved" next to the button for ~2s
for in-place edits; a toast for background or off-screen results; navigate to the
new object after creating it. No success dialogs.

**X6. No-permission and read-only states** hide or disable actions with a reason;
never show a button that fails when clicked.

**X7. Content extremes.** A 60-character name, 0 items, 1 item and 1,000 items all
look intentional.
