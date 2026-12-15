# Changelog — ui-taste skill

Versions follow semver. Bump `VERSION` and add an entry here on every change;
tag releases as `ui-taste-vX.Y.Z`.

## 1.1.0 — 2026-12-15
Independent advisor and concrete layout rules.
- **Independent advisor (new default path).** `scripts/advisor.mjs` runs the critique
  in a fresh, isolated `claude -p` session that sees only screenshots, the brand and
  the rules: empty temp folder, CLAUDE.md and auto memory disabled, `--bare` or
  `--safe-mode`, `--restricted`, Read/Glob only, no MCP, no session saved, spend cap.
  `--model` lets it run on a different model than the builder. It returns findings,
  a target spec and numbered acceptance criteria the builder must meet; `verify`
  checks the after-shots against them (exit 0 ACCEPT, 2 REVISE). Briefs in
  `advisor/`, guide in `references/independent-advisor.md`.
- **New rules with IDs:** `references/layout.md` (page structure and archetypes,
  content width, grouping and density, spacing ladder, margins and padding values,
  alignment and grid, typography rhythm) and `references/controls.md` (button
  hierarchy, placement, labels, sizing, destructive actions; forms; tables; loading,
  empty, error and feedback states). Critique, spec and checklist cite the IDs.
- Principle 11 now means consistency with the target system, not with how the app
  looks today (it was feeding the echo).
- `screenshot.mjs` finds Playwright in the project you run it from, not only next to the script.

## 1.0.0 — 2026-12-15
First versioned release.
- Screenshot-first workflow: capture, blind critique with code closed, visual target
  spec, map to code, after-shot compare.
- Branding intake: ask once for collateral, retrieve it, save to `BRAND.md`
  (house brand in `brand/`).
- Rebuild-vs-modify cost check before implementing.
- Minimal copy and commentary as a core taste rule.
- Tokens (`assets/tokens.css`), component and anti-pattern references,
  self-review checklist, worked example, and `scripts/screenshot.mjs`.
