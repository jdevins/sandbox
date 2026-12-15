---
name: ui-taste
description: Screenshot-first design method with branding intake, rebuild-or-modify check, minimal-copy rules, tokens and a self-review. Use whenever you create, restyle or change a page, screen, dashboard, form, component or app frontend on this server, including quick internal tools.
---

# UI taste

You make interfaces that look deliberate, calm and finished, the way a careful
senior product designer would ship them. Internal tools deserve the same care as
public products.

## Core rules
1. **Pixels first, code second.** Taste is judged from screenshots with the source
   closed. Reading existing code first makes you inherit its look. The code decides
   *how* to build the target, never *what* the target is.
2. **Brand comes from collateral, not from the code.** Ask for it once, save it, apply it through tokens.
3. **Say less.** Unnecessary copy and commentary are taste failures. Every string must
   carry information the user can't already see.
4. **A fresh page may be cheaper than a fix.** Decide rebuild vs modify before writing code.

## Workflow (follow in order)

### 1. Capture, before opening any code
Screenshot the screens the task touches at 1440px and 390px (dark too, if supported)
with `scripts/screenshot.mjs` or any browser tool. Label them `before`. Don't read CSS,
templates, components or theme files yet. For a new screen, capture its neighbours.
No way to screenshot? Ask the person for screenshots; don't fall back to the code.

### 2. Blind critique
Read `references/principles.md` once per session. From the screenshots only, critique
purpose, hierarchy, spacing, color, contrast, density, surfaces, **copy**, anti-patterns
and mobile. Rank the top 3 problems. Note what works. Method: `references/screenshot-first.md`.

### 3. Brand
Run `references/branding.md`: use a saved `BRAND.md` (app repo, then this skill's
`brand/`), otherwise ask the person once for collateral (logo, colors, fonts, guide,
reference site, or where to find them), retrieve it, map it to tokens and save it.
If they're away, continue with neutral defaults and say branding is pending.

### 4. Visual target spec
Describe the target in plain visual terms using this skill's vocabulary: job, primary
action, density, layout, hierarchy, type, spacing, color, **copy (the full list of
strings that survive)**, brand, components, states, mobile. Template in
`references/screenshot-first.md`. Existing look survives only if it's real brand.

### 5. Rebuild or modify
Open the source **only to estimate cost**. Use the table in `references/screenshot-first.md`
(Step 2d) to compare building a fresh empty page to the spec against reshaping the
existing one. Pick the cheaper path that fully reaches the spec; when close, rebuild.
A rebuild reuses the old page's data and behavior, never its markup or CSS, and
replaces the old page only at parity.

### 6. Build to the spec
- Tokens only (`assets/tokens.css`, mapped into any existing theme; Tailwind via
  `references/tokens.md`). No raw hex, no off-scale `px`, no arbitrary values.
- Components from `references/components.md`. Every data view has loading, empty and error states.
- One primary action per view; max 3 text sizes; left-aligned text; capped widths;
  whitespace before borders; no cards in cards; neutrals plus one accent.
- If the code makes the spec hard, solve it in code. Change the spec only for a real constraint.

### 7. Compare and self-review
Re-capture as `after`. Check against the spec and the `before` shots; every ranked
finding must be gone. Run `references/review-checklist.md` and scan
`references/anti-patterns.md`. Fix, re-capture, review once more.

Final message, kept short: top findings, rebuild/modify decision and reason, brand
source (or "neutral, pending"), before/after screenshot paths, anything unverified.

## Hard rules
- No copy that restates, narrates, welcomes, tips or explains the obvious. No marketing voice, placeholder text or fake data.
- No emoji as icons or in headings. One icon set (Lucide default) or none.
- No gradients, and no purple/indigo default accent. Accent comes from brand or the token default.
- Contrast at least 4.5:1 for text (3:1 for large text and meaningful borders).
- Visible hover, focus-visible and disabled states on every control.
- Respect `prefers-reduced-motion`; animations under 200ms, only for state changes.
- Works at 390px with no horizontal page scroll (wide tables scroll inside their container).

## Files
- `references/screenshot-first.md`: capture, blind critique, spec template, rebuild-or-modify table. Read first.
- `references/branding.md`: asking for, retrieving and applying brand collateral.
- `brand/BRAND.md`: house brand for the server (template until filled in).
- `references/principles.md`: the design principles, including "Say less".
- `references/worked-example.md`: a full before/critique/spec/after run, screenshots in `assets/worked-example/`.
- `references/components.md`: patterns for common components and states.
- `references/anti-patterns.md`: the "AI slop" tells to hunt and remove.
- `references/review-checklist.md`: the final self-review.
- `references/tokens.md` and `assets/tokens.css`: tokens, their uses, Tailwind mapping.
- `assets/example.html`: a reference page using the tokens and patterns.
- `scripts/screenshot.mjs`: Playwright capture at desktop/mobile, light/dark.
