# Installing the ui-taste skill

Version: see `VERSION` and `CHANGELOG.md`. Source of truth is `skills/ui-taste/` in
the sandbox repo; releases are tagged `ui-taste-vX.Y.Z`.

Copy the `ui-taste/` folder (or unzip `ui-taste.zip`) onto the server.
`INSTALL.md`, `CHANGELOG.md` and `previews/` can be left out of the installed copy.

## How it works
1. **Screenshots first.** Agents capture the screens and critique them blind, with the
   code closed, so the existing markup and CSS can't set the taste.
2. **Brand from collateral.** Agents use a saved `BRAND.md`, or ask you once for a logo,
   colors, fonts, a guide or a reference site, fetch what they need and save it.
3. **Visual spec**, including the short list of words allowed on screen.
4. **Rebuild or modify.** Before coding, agents check whether a fresh empty page built
   to the spec is cheaper than fixing the old one, and say which they chose and why.
5. **Build, then screenshot again** and check the result against the spec.

Minimal copy is a core rule: text that restates, narrates or explains the obvious is
treated as a design flaw.

## Claude Code agents
- **Every project on the machine:** `~/.claude/skills/ui-taste/`
  (for the user account the agents run as)
- **One app only:** `<app-repo>/.claude/skills/ui-taste/` and commit it.

```bash
mkdir -p ~/.claude/skills && unzip ui-taste.zip -d ~/.claude/skills/
ls ~/.claude/skills/ui-taste/SKILL.md   # should exist
```
Start a new session after installing, then check with `/skills`.

## Make it stick (recommended)
Add this to each app's `CLAUDE.md` (or `~/.claude/CLAUDE.md` for all projects):

> For any UI or frontend work, use the ui-taste skill. Screenshot the screens and
> write the blind critique and target spec before reading any styling code, and
> finish with its self-review checklist.

## Branding (optional, saves a question)
Set a house brand once and every app uses it:
- Fill in `ui-taste/brand/BRAND.md` and put logo files next to it, or
- leave it, and the first agent that needs it will ask you and fill it in.

For a single app with its own brand, put a `BRAND.md` in that app's repo.

## Screenshots (needed for the screenshot-first step)
```bash
npm i -D playwright && npx playwright install chromium
node ~/.claude/skills/ui-taste/scripts/screenshot.mjs http://localhost:3000/page ui-shots before
```
Any browser tool the agent already has (a browser MCP, Puppeteer) works too.
Agents must be able to view images (Claude models can). If an agent can't take
screenshots, the skill tells it to ask you for them rather than start from the code.

## Other agents (Codex, Cursor, Aider, custom)
They don't read SKILL.md natively. Put the folder somewhere stable (e.g. `/opt/ui-taste/`)
and add to `AGENTS.md`, `.cursorrules` or the system prompt:

> For any UI work, read /opt/ui-taste/SKILL.md first and follow it, including the files it references.
