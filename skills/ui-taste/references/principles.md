# Design principles

These are the reasons behind the rules. When a rule doesn't cover a case,
decide by these.

## 1. Restraint is the default
Good UI uses fewer things, more consistently: fewer colors, fewer sizes,
fewer borders, fewer effects. Every decoration has to earn its place by
helping the user understand or act. When in doubt, remove it.

## 2. Hierarchy tells the user where to look
A screen should be scannable in two seconds: what is this, what matters,
what can I do.
- Make hierarchy with **size, weight and color together**, not size alone.
  A secondary label is smaller *and* muted, not just smaller.
- Use at most two font weights in body UI (400 and 600). 700 for the page title at most.
- De-emphasize instead of emphasizing. Making the secondary stuff quieter
  works better than making the important stuff louder.
- Labels are quieter than values. In "Status: Running", "Running" is the information.

## 3. Spacing creates structure
- Use the 4px-based spacing scale only. Consistent rhythm reads as quality.
- **Proximity:** related things are closer together than unrelated things.
  Space between groups should be clearly larger (about 2x) than space within a group.
- Generous outer padding, tighter inner spacing. A cramped page edge is a common tell.
- Align everything to a few shared edges. Ragged left edges look broken.

## 4. Color has a job
- 90% of the interface is neutral: backgrounds, surfaces, borders, text in 2–3 grays.
- One accent color, for the primary action, links, focus rings and selection.
- Semantic colors (success, warning, danger, info) appear only when they mean
  something, usually as small text, a dot, or a subtle tinted background. Never as big blocks.
- Do not use color alone to carry meaning. Pair it with text or an icon.

## 5. Typography does most of the work
- One typeface family for UI (system stack by default). A monospace family for
  code, IDs, hashes, logs and tabular numbers.
- Body text 14–16px, line height 1.5. Headings tighter (1.2–1.3) with slightly negative letter-spacing at large sizes.
- Use `font-variant-numeric: tabular-nums` for numbers in tables, stats and timers.
- Sentence case for everything: buttons, headings, labels. Not Title Case, not ALL CAPS
  (except tiny overline labels with letter-spacing, used sparingly).
- Write labels like a person: "Restart service", not "Execute Restart Operation".

## 6. Surfaces and depth
- Prefer flat layouts separated by whitespace and 1px borders.
- Shadows are for things that float above the page (menus, dialogs, toasts),
  not for every card.
- Corner radius is consistent across the app: one small radius for inputs and
  buttons, one larger for cards and dialogs.

## 7. Match density to the job
- Data tools (log viewers, tables, admin panels): compact rows, small text,
  more on screen. Users scan, filter and compare.
- Task screens (forms, settings, onboarding): more air, one column, a clear end.
- Do not turn a data tool into a hero-section landing page.

## 8. States are part of the design
Every screen has more states than the happy path: loading, empty, error,
partial data, long text, very many items, no permission, slow network.
A screen is not done until those look intentional.

## 9. Motion is feedback, not decoration
Use short transitions (120–200ms, ease-out) to show that something changed:
hover, open/close, a row being added. No bouncing, no parallax, no entrance
animations on page load for tools.

## 10. Say less
Every word on screen costs attention. Copy is part of the design and is held to
the same standard as color and spacing: if it doesn't help the user act or
understand something they couldn't already see, delete it.
- **Default to no copy.** A title, labels, values and specific button verbs are usually enough.
- **No restating.** A description that repeats the title ("Jobs: a list of your jobs"),
  a label that repeats its value, helper text that says what the field name already says.
- **No commentary.** No narration of what the UI does ("Here you can manage..."),
  no welcome text, no tips or onboarding blurbs on tools, no "Note:" asides, no
  explanations of obvious controls, no status chatter ("Everything looks great!").
- **Copy earns its place** only when it carries information the screen can't show
  otherwise: units, consequences ("This deletes 3 files"), constraints ("Max 10 MB"),
  the cause and fix of an error, or what to do in an empty state.
- **Shortest true wording.** "Saved", not "Your changes have been saved successfully!".
  Cut adverbs, exclamation marks, "please", "simply", "just".
- **Tooltips and help icons** are for genuinely non-obvious things, not a second copy of the label.
- **Fewer, better labels:** a column header can drop units if every value shows them.

The same goes for what you, the agent, add around the work: no explanatory comments
in markup for obvious elements, and a short final report.

## 11. Consistency with the system, not with the past
Use one pattern for one job across the app, taken from these rules and the tokens.
Consistency means matching the target system, not copying how the app happens to
look today: "the other pages do it this way" is not a reason to keep a pattern that
breaks a rule. When the fix should spread app-wide, do this page right and
recommend the rollout.
