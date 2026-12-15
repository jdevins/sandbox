# Branding: ask, retrieve, apply

Brand is the only thing besides the screenshots that may override this skill's
neutral defaults. It comes from the person's collateral, never from whatever
colors the existing code happens to use.

## Step 0: Look for a saved brand first
Check, in order, and use the first one that exists:
1. `<app-repo>/BRAND.md` (this app's brand)
2. `brand/BRAND.md` inside this skill folder (the house brand for the whole server)

If one exists and is filled in, use it and don't ask again. If the app is clearly
meant to be unbranded (a throwaway utility), say so and use neutral defaults.

## Step 1: Ask for collateral (once)
If there is no saved brand, ask the person, in one short message, before you
write the spec. Ask for whatever they have; any subset is fine:

> Before I design this, do you have branding I should use? Any of these helps:
> logo (SVG preferred), brand colors, fonts, a style guide or brand PDF, a website
> or app whose look this should match, or a folder/URL where these live.
> If not, I'll use a neutral style.

Don't block on the answer if the person is away: build with neutral defaults,
keep the accent in one token, and say that branding is pending.

## Step 2: Retrieve what you need
Work from what they gave you:
- **Folder or files:** read them. SVG logos give exact colors in `fill`/`stroke`.
- **Style guide / PDF:** extract primary and secondary colors, fonts, logo rules, voice notes.
- **Website or app URL:** screenshot it with `scripts/screenshot.mjs` and read its
  computed styles (with a browser tool: `getComputedStyle` on body, headings, primary
  buttons, links) to get the real colors, font families and radius.
- **Font names:** check the license and where to load it from. Prefer self-hosting
  (`@font-face` with woff2 in the app) over remote font CDNs on a private server.
- **Only a logo:** take the dominant non-neutral color as the brand color. Fonts stay system.

Collect only what UI needs: logo files, 1 primary color (+ optional secondary),
fonts, and any hard rules (logo clear space, forbidden colors, tone of voice).

## Step 3: Map brand to tokens
Brand changes a few tokens. It does not change the principles.
- **Brand primary -> `--accent-*`.** Generate 50/500/600 shades. Check white text on
  `--accent` is at least 4.5:1. If the brand color is too light or too loud for buttons,
  use a darker shade for buttons and keep the true brand color for the logo and small marks.
- **Dark mode accent:** lighten until it reads on `--surface` (at least 3:1 for UI, 4.5:1 for text links).
- **Secondary colors** are not extra accents. Use them only for charts or illustrations, if at all.
- **Fonts -> `--font-sans`** (and a display font only for the page title, if the brand insists).
  Keep the system stack as fallback. Keep the type scale.
- **Radius:** only if the brand has a clear shape language (sharp vs round); adjust `--radius-sm/md` together.
- **Logo:** top-left of the shell, 20 to 28px tall, linked home. Never stretched, recolored or decorated.
- **Neutrals stay neutral.** May be warmed or cooled slightly to sit with the brand color; never tinted heavily.
- **Voice:** brand tone applies to wording, but the minimal-copy rules still win in tool UIs.

## Step 4: Save it so nobody asks again
Write what you found to `BRAND.md` (template: `brand/BRAND.md` in this skill) in the app
repo, or to the skill's `brand/BRAND.md` if the person says it's the house brand.
Put logo files next to it. Record where each value came from.
