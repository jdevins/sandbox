# Layout rules: page structure, content shape, spacing, alignment, type rhythm

Every rule has an ID. The critique cites IDs, the spec's acceptance criteria cite
IDs, and the checklist checks them. A rule is either met or not: if you can't tell
from a screenshot, it's written badly. Values are in px at 1x; tokens in brackets.

---

## P. Page structure and information architecture

**P1. Three answers, top of the page.** Within the top 300px at 1440x900 the user
can read: where am I (page title, active nav item), what is this (the first piece
of real content), what can I do (the primary action). Fail: title or primary action
below the fold, or the first 300px spent on a banner, intro text or empty space.

**P2. Fixed vertical order.** Top to bottom: app shell / nav → page header (optional
breadcrumb, title, status, page actions on the right) → page-level controls (tabs,
filters, search) → primary content → secondary content. No footer on tools. Nothing
sits above the page header except the shell.

**P3. One H1, headings in order.** One page title. Section titles one level down.
No more than three heading levels visible on one screen. No skipped levels.

**P4. Pick the archetype first.** Every page is one of these; use its skeleton.
| Archetype | Skeleton |
|---|---|
| List / index | header (title + "New X") → toolbar (search, filters, count) → table → pagination |
| Detail | header (object name, status badge, actions) → key facts (2-4 key-value pairs or stat row) → sections or tabs |
| Form / settings | header → sections (title + fields) in one column at `--content-form` → actions at the end |
| Dashboard | header → max 4 stat tiles → one main chart or table → secondary content |
| Workbench / tool | input panel left, output right at ≥1024px (40/60 or 1/3-2/3); stacked below 1024px, input first |
| Empty / single task | one centered column ≤ 480px (sign-in, one-question setup) |
A page that mixes two archetypes is usually two pages, or one archetype with a tab.

**P5. Group by the user's task, not the data model.** Sections are named for what
the user does ("Schedule", "Notifications"), not for tables or API objects.

**P6. Tabs only for peers.** Use tabs for 3-6 sections that are siblings and not
needed at the same time. Never one tab. Never tabs nested in tabs. Over 6: use a
sidebar or a section nav.

**P7. Navigation depth ≤ 2.** Sidebar groups → items. Deeper hierarchy goes into the
page (tabs, breadcrumbs), not into a third nav level.

**P8. Progressive disclosure.** Rare or advanced controls sit behind "Advanced"
(collapsed) or an overflow menu, not in the main flow. The first screen shows the
80% case.

**P9. Fewer, bigger regions.** Count the distinct boxed regions in the first
viewport. Above 6 is clutter: merge, remove or move below.

---

## C. Content shape: width, grouping, density

**C1. Cap widths.** Prose ≤ 70ch (`--content-prose`). Forms ≤ 560px
(`--content-form`). Tables, dashboards and workbenches ≤ 1280px (`--content-max`)
unless the data genuinely needs more (logs, very wide tables), in which case the
whole page goes full width with the gutter, not one element.

**C2. One left edge for the page column.** Narrow blocks (a form under a wide
header) left-align to the same edge as everything else. Don't center a narrow
form inside a wide page with a left-aligned title above it.

**C3. One density per page.** Choose from the table and apply it everywhere on the page.
| Density | Use for | Row / control | Body text | Gap within group | Gap between groups |
|---|---|---|---|---|---|
| Compact | logs, big tables, admin | 32-36 | 13 (`--text-sm`) | 8 | 16-24 |
| Balanced (default) | most tools, detail pages | 36-40 | 14 (`--text-base`) | 12-16 | 24-32 |
| Airy | forms, settings, onboarding | 40-44 | 14-16 | 16 | 32-48 |

**C4. Choose the container by item count and shape.** 8+ similar items with the
same fields → table. 2-7 items → list. Cards only when items are heterogeneous or
visual (thumbnails, charts) or need independent actions. Never a grid of cards for
tabular data.

**C5. Key-value pairs in two aligned columns.** Labels muted in a fixed-width column
(120-200px), values in full text color aligned on one edge. At 390px, stack label
above value.

**C6. Columns.** Task pages: max 2 content columns. Detail pages may add a right
meta column of 280-320px. Dashboards use an even grid (2, 3 or 4 across) with
one gap value. No three-column forms.

**C7. Group size.** A group has 2-7 items. One item is not a group (drop the
heading or box). Over 7: split into sub-groups or use a table.

**C8. Fill, but don't sprawl.** At 1440px nothing important is a lonely small
element floating in a large empty area, and no line of text runs past C1 widths.

---

## S. Spacing: margins, gutters, padding

**S1. Scale only.** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 (`--space-1` … `--space-16`).
Any other value (10, 14, 15, 18, 22, 30) is a defect.

**S2. Page gutter.** 24px at ≥ 1024px, 16px below 768px, 20px between. Content never
touches the viewport edge. The gutter is the same on every page.

**S3. Spacing ladder.** Each level is clearly larger than the one inside it:
| Between | Value |
|---|---|
| Icon and its label, label and its input | 4-8 |
| Items inside a group (fields, list rows, buttons in a group) | 8-16 |
| Groups inside a section | 24-32 |
| Sections of a page | 32-48 |
| Page header and first content | 24-32 |

**S4. Proximity ratio.** Space between groups ≥ 2x the space within them. If a
heading is equally far from the content above and below it, it fails.

**S5. Headings belong to what follows.** Space above a section title ≥ 2x the space
below it (e.g. 32 above, 12 below).

**S6. Padding ≤ the space around the container.** A card's inner padding is no
larger than the gap between cards; otherwise boxes read as floating islands.

**S7. Padding values.**
| Element | Padding |
|---|---|
| Card / panel | 20-24 desktop, 16 mobile; equal on all four sides |
| Dialog | 24 |
| Button | 0 12 (default 36h), 0 8 (small 28h), 0 16 (large 44h) |
| Input / select | 0 12 |
| Table cell | 8-12 vertical, 12-16 horizontal; first and last cell match the container's padding |
| Badge | 2 8 |
| Popover / menu | 4 outer, items 0 8-12 |

**S8. One separator per level.** Separate with space, or with a 1px border, or with
a surface change. Not all three. Don't put a big gap and a divider in the same spot.

**S9. Consistent gaps.** Siblings in a row or stack use one gap value. Uneven gaps
between identical items are a defect.

---

## A. Alignment and grid

**A1. Few left edges.** At most 3 distinct left edges per screen (page gutter,
one indent, a second column). Count them in the screenshot.

**A2. Text aligns left.** Center only: empty states, single-task pages (P4), short
loading messages. Never center paragraphs, forms, tables or headings over
left-aligned content.

**A3. Numbers align right** in tables and stat columns, with tabular figures; their
column headers align right too.

**A4. Rows share a centerline.** Controls in one row have the same height
(`--control-h`). Icons are vertically centered with their text. Text in a row sits
on one baseline.

**A5. Inner content lines up with outer content.** Card titles, table first-column
text and section titles share a left edge, or are inset by exactly the container
padding, consistently.

**A6. Grid gaps are uniform.** One gap value per grid, horizontal and vertical equal
unless there's a reason. Grid items in a row have equal heights.

---

## T. Typography rhythm

**T1. ≤ 4 sizes per screen**, all from the scale (12, 13, 14, 16, 18, 22, 28).

**T2. Weights 400, 500, 600.** 700 only for the page title, if at all. Never more
than 3 weights per screen.

**T3. Line height.** Body 1.5, dense tables 1.4, headings 1.2-1.3.

**T4. Line length 45-75 characters** for any text longer than one line.

**T5. Section title ≥ body.** Section titles 16-18px/600; sub-section 14px/600.
Never smaller than the body text they introduce.

**T6. Hierarchy by size + weight + color together.** Secondary text is smaller or
muted (not only a different weight). Labels quieter than values.

**T7. Case.** Sentence case everywhere. All caps only for 11-12px overline labels
with 0.04-0.08em letter-spacing, at most one kind per screen.

**T8. Paragraph spacing** 0.75-1em; no first-line indents; no justified text.
