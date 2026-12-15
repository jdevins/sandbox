---
name: ui-taste
description: Design method where an isolated advisor session critiques screenshots and writes a binding spec, with concrete layout, spacing, button, form, table and state rules, branding intake, tokens and a self-review. Use whenever you create, restyle or change a page, screen, dashboard, form, component or app frontend on this server, including quick internal tools.
---

# UI taste

You make interfaces that look deliberate, calm and finished, the way a careful
senior product designer would ship them. Internal tools deserve the same care as
public products.

## Core rules
1. **The critique comes from outside.** You can't un-know code you've read, so you
   don't judge the design yourself. A fresh, isolated advisor session that sees only
   screenshots, the brand and these rules writes the critique and the spec
   (`scripts/advisor.mjs`). You build what it specifies.
2. **Pixels first, code second.** The code decides *how* to build the target, never *what* the target is.
3. **Brand comes from collateral, not from the code.** Ask for it once, save it, apply it through tokens.
4. **Say less.** Unnecessary copy and commentary are taste failures. Every string must
   carry information the user can't already see.
5. **Rules are concrete.** Layout, spacing, buttons, forms, tables and states follow the
   numbered rules in `references/layout.md` and `references/controls.md`. Findings and
   acceptance criteria cite their IDs.
6. **A fresh page may be cheaper than a fix.** Decide rebuild vs modify before writing code.

## Workflow (follow in order)

### 1. Brand
Run `references/branding.md`: use a saved `BRAND.md` (app repo, then this skill's
`brand/`), otherwise ask the person once for collateral and save it. If they're away,
continue with neutral defaults and say branding is pending.

### 2. Capture and get the independent critique (default path)
Before opening any styling code, run:
```
node <skill>/scripts/advisor.mjs critique --url <page> [--url <page>...] \
  --job "<what users do here, one line>" --model <a different model than yours> \
  [--brand <app BRAND.md>] --out ui-advice
```
Use `--shots <dir>` instead of `--url` for states a plain URL can't reach (logged in,
dialogs open, empty, error). Read `references/independent-advisor.md` for flags,
isolation and what you may put in `--job` (the task, never the design).
Output: `ui-advice/critique.md` with ranked findings, a target spec and numbered
**acceptance criteria**. Those are a contract: no softening, merging or dropping.

Can't run it (no `claude` CLI, no sign-in)? Follow "When you can't run it" in
`independent-advisor.md`. Only if the person explicitly accepts it, write the
critique yourself per `references/screenshot-first.md` and label it "not independent".

### 3. Rebuild or modify
Open the source **only to estimate cost**. Use the table in `references/screenshot-first.md`
(Step 2d) and the advisor's verdict. Pick the cheaper path that fully reaches the spec;
when close, rebuild. A rebuild reuses the old page's data and behavior, never its
markup or CSS, and replaces the old page only at parity.

### 4. Build to the spec
- Tokens only (`assets/tokens.css`, mapped into any existing theme; Tailwind via
  `references/tokens.md`). No raw hex, no off-scale `px`, no arbitrary values.
- Page skeleton, widths, spacing ladder, alignment and type from `references/layout.md`.
- Buttons, forms, tables and states from `references/controls.md`; their look from
  `references/components.md`.
- A criterion you truly can't meet (technical constraint, not preference) goes in a
  deviations file with the reason.

### 5. Verify with the advisor
```
node <skill>/scripts/advisor.mjs verify --spec ui-advice/critique.md \
  --before ui-advice/shots --url <page> [--deviations <file>] --out ui-advice
```
Exit 0 = ACCEPT. On REVISE, apply `ui-advice/verify.md`'s fix list and verify once
more; still failing, stop and report. Then run `references/review-checklist.md`.

Final message, kept short: advisor verdict and model, rebuild/modify decision and
reason, brand source (or "neutral, pending"), deviations, final verify verdict,
before/after screenshot paths, cost from `ui-advice/run.json`.

## Hard rules
- No copy that restates, narrates, welcomes, tips or explains the obvious. No marketing voice, placeholder text or fake data.
- No emoji as icons or in headings. One icon set (Lucide default) or none.
- No gradients, and no purple/indigo default accent. Accent comes from brand or the token default.
- Contrast at least 4.5:1 for text (3:1 for large text and meaningful borders).
- Visible hover, focus-visible and disabled states on every control.
- Respect `prefers-reduced-motion`; animations under 200ms, only for state changes.
- Works at 390px with no horizontal page scroll (wide tables scroll inside their container).

## Files
- `references/independent-advisor.md`: why and how the critique runs in an isolated session. Read first.
- `scripts/advisor.mjs`: runs the isolated advisor (critique and verify). `advisor/critic.md` and `advisor/verify.md` are its briefs.
- `references/layout.md`: page structure, content shape, spacing, alignment, type rhythm (rules P, C, S, A, T).
- `references/controls.md`: buttons, forms, tables, states (rules B, F, D, X).
- `references/screenshot-first.md`: capture, critique lenses, spec template, rebuild-or-modify table.
- `references/branding.md`: asking for, retrieving and applying brand collateral.
- `brand/BRAND.md`: house brand for the server (template until filled in).
- `references/principles.md`: the design principles, including "Say less".
- `references/worked-example.md`: a full before/critique/spec/after run, screenshots in `assets/worked-example/`.
- `references/components.md`: what each component looks like, in tokens.
- `references/anti-patterns.md`: the "AI slop" tells to hunt and remove.
- `references/review-checklist.md`: the final self-review.
- `references/tokens.md` and `assets/tokens.css`: tokens, their uses, Tailwind mapping.
- `assets/example.html`: a reference page using the tokens and patterns.
- `scripts/screenshot.mjs`: Playwright capture at desktop/mobile, light/dark.
