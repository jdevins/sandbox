# Screenshot-first: judge what it looks like, not how it's built

## Why
When you read the existing code first, you inherit its taste. Its class names,
its hard-coded colors, its component library defaults and its layout quirks
quietly become "the way this app looks", and your changes end up matching
them. Users never see the code. They see pixels.

So taste decisions are made from screenshots, with the source closed.
The code only decides *how* to build the target, never *what* the target is.

**Who runs Steps 1-2b:** by default the isolated advisor (`scripts/advisor.mjs`,
see `independent-advisor.md`), whose brief follows the lenses and template below.
Do them yourself only when the advisor can't run and the person accepts a
non-independent critique; then label it that way.

## The firewall
Until Step 3 you must NOT open, grep or read:
- the app's CSS, Tailwind config, theme files, component source or templates
- the component library's docs or defaults

You MAY read the task request, the route/URL list and how to start the app.
If you've already seen the code in this session, say so in the critique and
deliberately judge only the image.

---

## Step 1: Capture
Screenshot every screen the task touches, plus one neighbouring screen for context.
- Widths 1440 and 390. Dark mode too if the app has it.
- Capture real states you can reach: a populated view, an empty one, an error, an open dialog or menu.
- Use `scripts/screenshot.mjs` (see the top of that file), or any browser tool you have.
- If you're building a screen that doesn't exist yet, capture the closest existing
  screens so you know the surroundings, and skip to Step 2 with a blank slate.
- If the person gave you screenshots, or reference screenshots of products they like, use those too.

No way to take screenshots at all? Ask the person for them. Don't silently
fall back to reading the code first; that is exactly what this step prevents.

## Step 2a: Blind critique
Look at each screenshot. Write the critique as a list, in plain visual language.
Describe what you see, not what you think the code does.

Go through these lenses in order:
1. **Purpose (2-second test):** What does this screen seem to be for? What's the primary action? Can you tell?
2. **Hierarchy:** Where does the eye land first? Is that the most important thing? Count the text sizes and weights.
3. **Structure (layout.md P, C):** Which archetype is it? Do the top 300px answer where/what/do? Are widths capped, one density, the right container for the item count?
3b. **Spacing and alignment (layout.md S, A):** Every gap on the scale? Gutter, section, group and item gaps follow the ladder with a 2x ratio? How many left edges? Padding ≤ the gap around the box?
4. **Color:** How many colors carry meaning? Is the accent reserved for the primary action? Anything loud that shouldn't be?
5. **Contrast and legibility:** Any text that's hard to read? Low-contrast borders doing important work?
6. **Density:** Does density fit the job (dense for data, airy for tasks)? Wasted space or crammed?
7. **Surfaces:** Boxes in boxes? Shadows everywhere? Inconsistent radii?
7b. **Copy:** List every string that restates, narrates, explains the obvious or pads. Count them. Treat unnecessary copy as a design flaw like misalignment.
8. **Anti-patterns:** Anything from `anti-patterns.md` visible?
8b. **Buttons, forms, tables (controls.md B, F, D):** Count filled accent buttons. Are actions in their fixed homes, labelled verb + object, destructive ones separated? Forms one column with labels above? Tables in the right column order, numbers right-aligned?
9. **States and mobile (controls.md X):** How do the 390px and empty/error/loading shots hold up?

Each finding cites the rule IDs it breaks.

Rank the findings: the top 3 that most hurt the screen come first.
Note what is *good* too, so you don't break it.

## Step 2b: Visual target spec
Describe the screen as it *should* look, still without code. Write it as if
briefing a designer, using this skill's vocabulary (token names, scale steps,
component patterns). Keep it short; a page of notes is enough.

Template:
```
Screen: <name>   Job: <one line>   Primary action: <one>
Density: dense | balanced | airy
Layout: <shell, columns, content width, what sits where, top to bottom>
Hierarchy: <what the eye hits 1st, 2nd, 3rd>
Type: <sizes used, e.g. title text-xl/600, body text-base, table text-sm>
Spacing: <page gutter, gap between sections, gap within groups>
Color: <neutral surfaces; accent only on X; status colors on Y>
Components: <e.g. table per components.md with status dots; stat tiles x3; empty state>
Copy: <the only strings on screen: title, labels, button verbs, and any line that carries real info. Everything else is cut.>
Brand: <from BRAND.md / collateral, or 'neutral default'>
States: <loading, empty, error, and how each looks>
Mobile (390px): <what stacks, what hides, what scrolls>
Keep: <things from the critique that already work>
Fixes: <the ranked findings, each mapped to the spec line that resolves it>
```
Follow it with numbered **acceptance criteria**: binary, checkable from a screenshot,
each citing a rule ID (see `advisor/critic.md`).

If an existing visual choice is genuinely brand (a logo color, a named font the
person chose), keep it and say so. "That's how the CSS happens to be" is not brand.

## Step 2c: Brand
Before finalizing the spec, run `references/branding.md`: use a saved BRAND.md, or ask
the person for collateral once and retrieve it. Brand comes from collateral only,
never from the colors the current code happens to use.

## Step 2d: Rebuild or modify? (decide before writing any code)
Assume a fresh, empty page built to the spec may be cheaper than reshaping the old one.
Now open the source **only to estimate cost**, not to judge looks. Answer:

| Signal | Points to **rebuild** | Points to **modify** |
|---|---|---|
| Ranked findings | Top 3 are structural (layout, hierarchy, page shape) | Top 3 are local (spacing, colors, copy, one component) |
| Spec vs current | More than about half the spec lines differ | Most spec lines already true |
| Styling | Inline styles, one-off CSS, `!important`, global overrides, a library fighting the spec | Already token-based or easy to point at tokens |
| Markup | Div soup, wrong elements, deeply nested wrappers | Semantic, shallow, close to the target structure |
| Logic coupling | Data fetching and handlers are separable from markup | Logic is woven through the markup and risky to move |
| Shared impact | The page's CSS leaks into other pages (changing it breaks them) | Styles are scoped to this page |

Then estimate both paths roughly (files touched, lines changed or written, risk of
regressions) and pick the cheaper path that fully reaches the spec.
**Default to rebuild when the decision is close**: fewer inherited compromises.

**If rebuilding:** create the new page/component empty, build it from the spec and
tokens, and reuse only the old page's *data and behavior* (API calls, handlers,
validation, routes), not its markup or CSS. Keep the old version until the new one
reaches parity: same data, same actions, same states. Then swap it in and delete the
old markup and styles so nothing dead is left behind.

**If modifying:** change in place, but replace rather than patch where a component
can't render the spec.

State the decision and the one-line reason in your final message, e.g.
"Rebuilt: 5 of 7 spec lines differ and the page CSS uses inline styles throughout."

## Step 3: Map to code
Now open the source. Translate the spec into the stack:
- Find where the target can be expressed with existing components and styles. Reuse them
  **only if they can render the spec**. If they can't, change or replace them.
- Bring in `assets/tokens.css` (or map its values into the existing theme) so the spec's
  tokens exist in code.
- When the code pushes back ("the library makes this hard"), solve it in code.
  Change the spec only for a real constraint, and write down why.
- Keep changes scoped to the task, but don't preserve ugliness for consistency's sake.
  If the fix should spread app-wide, finish the task and recommend that as a follow-up.

## Step 4: Compare against the target
After building, capture the same screens again and put them next to the spec
(and the original screenshots). Check:
- Every ranked finding from 2a is resolved.
- The result matches the spec, line by line.
- Then run `review-checklist.md` as usual.

In your final message include: the top findings, a short version of the spec,
and before/after screenshot paths.
