# Anti-patterns: the "AI-made UI" tells

Search your output for each of these and remove them. If you have a reason to
keep one, you should be able to say it in one sentence.

## Color
- [ ] Purple/indigo/violet accent or purple-to-blue gradients chosen by default.
- [ ] Gradients on backgrounds, buttons, headings or "glow" effects.
- [ ] More than one accent color; rainbow icon tiles; each card a different color.
- [ ] Pure `#000` text on pure `#fff`, or gray text on a colored background with poor contrast.
- [ ] Raw Tailwind palette (`bg-blue-500`, `text-gray-400`) or hex codes instead of tokens.
- [ ] Big saturated semantic blocks (solid red error banners, solid green success panels).

## Layout
- [ ] Everything centered, including paragraphs, forms and tables.
- [ ] Hero section with a giant headline on an internal tool.
- [ ] Cards inside cards; every section boxed with border + shadow + rounded corners.
- [ ] Grid of identical feature cards with an icon, a title and a vague sentence.
- [ ] Inputs or text stretched across a 1600px screen.
- [ ] Inconsistent gaps (12px here, 18px there, 22px elsewhere).
- [ ] Cramped page edges, or content glued to the top of the viewport.
- [ ] Horizontal page scroll on mobile. Common cause: a grid or flex child holding a wide table without `min-width: 0` (use `minmax(0, 1fr)` columns).

## Typography
- [ ] Five or more font sizes on one screen; random weights (300, 500, 700, 800 mixed).
- [ ] Title Case Everywhere or ALL CAPS buttons.
- [ ] Gradient or "shimmer" text.
- [ ] Huge headings (48px+) on a utility page.
- [ ] Monospace missing on IDs, paths, commands, logs; or monospace used for regular prose.
- [ ] Numbers in columns not using tabular figures.

## Decoration
- [ ] Emoji used as icons, bullet points or in headings ("🚀 Deploy", "✨ Features").
- [ ] Mixed icon sets or icons on every single label.
- [ ] Heavy drop shadows on resting cards; glassmorphism/blur panels; neon glows.
- [ ] Very large border radii (24px+) on everything, or pill-shaped everything.
- [ ] Decorative blobs, grain, mesh backgrounds, animated gradients.
- [ ] Entrance animations, bouncing, pulsing, hover effects that scale cards up.

## Content and copy (unnecessary words are a taste failure, not a style choice)
- [ ] Page descriptions or subtitles that restate the title or the obvious.
- [ ] Narration of the UI ("Here you can view and manage all your backups below").
- [ ] Welcome text, intros, tips, "Pro tip:", "Note:" asides on a tool screen.
- [ ] Helper text under fields that repeats the label ("Enter your name" under Name).
- [ ] Placeholders that duplicate the label.
- [ ] Wordy success/status messages ("Your changes have been successfully saved!") instead of "Saved".
- [ ] Status chatter and filler ("All systems operational!", "Looking good!").
- [ ] Section headings over sections that need none (one table under a "Table" heading).
- [ ] Tooltips or (i) icons explaining obvious controls.
- [ ] Explanatory paragraphs where a better label or layout would remove the need.
- [ ] Lorem ipsum, "John Doe", fake metrics, made-up testimonials.
- [ ] Marketing voice in a tool ("Supercharge your workflow!", "Unlock the power of...").
- [ ] Vague buttons ("Submit", "Click here", "Go") and exclamation marks.
- [ ] Redundant labels ("Name: " above a field already labeled Name), or a heading repeating the nav label and the page title.
- [ ] Error messages like "Something went wrong" with no next step.

## Behavior and states
- [ ] No loading, empty or error state; a blank screen while fetching.
- [ ] Full-page spinner for a small update.
- [ ] Buttons without hover/focus/disabled states; `outline: none` without a replacement.
- [ ] Clickable `div`s instead of `button`/`a`; inputs without labels.
- [ ] Destructive actions with no confirmation, or confirmations for harmless actions.
- [ ] Layout shift when data arrives.

## Structure
- [ ] Inline styles scattered through markup instead of classes and tokens.
- [ ] A new one-off component that duplicates one the app already has.
- [ ] Three primary buttons on one screen.
