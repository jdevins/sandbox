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

## B. The 2-second test
- [ ] I can tell what this screen is for and what the primary action is in 2 seconds.
- [ ] There is exactly one primary (filled accent) button in view.

## C. Hierarchy and type
- [ ] At most 3–4 text sizes on screen, all from the scale.
- [ ] Only weights 400/500/600 (700 only for the page title, if at all).
- [ ] Labels muted, values in full text color.
- [ ] Sentence case throughout. No emoji.
- [ ] Mono for code/IDs/paths; tabular numbers in tables and stats.

## D. Spacing and alignment
- [ ] All spacing from the scale; gaps between groups clearly larger than within groups.
- [ ] Left edges line up. Nothing is centered that shouldn't be.
- [ ] Comfortable page gutter; content widths are capped (prose, forms).
- [ ] No card inside a card.

## E. Color
- [ ] Only tokens used; no raw hex or palette utilities.
- [ ] Mostly neutral; accent only on primary action, links, focus, selection.
- [ ] Semantic colors only where they carry meaning, always paired with text or an icon.
- [ ] Contrast: body text ≥ 4.5:1, large text and meaningful borders ≥ 3:1.
- [ ] Dark mode (if supported) looks intentional, not inverted.

## F. States
- [ ] Loading state designed (skeleton or local spinner, no layout shift).
- [ ] Empty state with a message and the next action.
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
