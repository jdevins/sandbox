# Independent advisor: an outside eye that can't see the code

## Why
An agent that has already read the app's code, CLAUDE.md or project memory can't
un-know it. Asked for a "blind" critique, it describes what exists as if it were the
target, and the spec comes back nearly identical to the current page. Money spent,
taste unchanged. Telling it to ignore what it knows doesn't work.

So the critique comes from a **separate session that never had that context**. It
gets screenshots, the brand and these rules, nothing else, and it writes the spec.
You (the builder) implement that spec; you don't write or soften it.

## Roles
| | Builder (you) | Advisor (fresh session) |
|---|---|---|
| Sees | the code, the repo, the conversation | `shots/`, `rules/`, `brand/BRAND.md`, optional `job.txt` |
| Tools | everything | Read and Glob only, confined to an empty temp folder |
| Writes | code | `critique.md` (findings, target spec, acceptance criteria), then `verify.md` |
| Must not | rewrite, merge or drop acceptance criteria | see the code, ask questions, use the network |

## Run it

```bash
S=~/.claude/skills/ui-taste/scripts        # wherever the skill is installed

# 1. Critique (captures 1440/390, light/dark, then runs the advisor)
node $S/advisor.mjs critique --url http://localhost:3000/jobs \
  --job "Operators find failed jobs and restart them" --model opus --out ui-advice

# 2. Build to ui-advice/critique.md (see "Builder rules" below)

# 3. Verify against the spec, with fresh after-shots
node $S/advisor.mjs verify --spec ui-advice/critique.md --before ui-advice/shots \
  --url http://localhost:3000/jobs --model opus --out ui-advice
# exit 0 = ACCEPT, exit 2 = REVISE (fix list in ui-advice/verify.md)
```

Options: several `--url`s for multi-screen work; `--shots <dir>` to use screenshots
you took yourself (logged-in pages, dialogs, empty and error states); `--brand
<path>` for an app's own BRAND.md (default: the skill's `brand/BRAND.md`);
`--deviations <file>` on verify; `--budget <usd>` (default 2); `--dry-run` to see
the folder and command without spending; `--keep` to inspect the folder after.

### What isolates the advisor
The script builds a fresh folder under the system temp dir (it refuses to run if a
`CLAUDE.md`, `AGENTS.md`, `.claude/`, `.git` or `.mcp.json` sits above it), copies in
only the inputs above, and runs `claude -p` there with:
- `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`: no user,
  project or auto memory.
- `--bare` when `ANTHROPIC_API_KEY` is set (it needs an API key), otherwise
  `--safe-mode`: no skills, plugins, hooks, MCP servers or CLAUDE.md, normal sign-in.
- `--restricted`: no Bash or WebFetch, file tools confined to the folder.
- `--tools Read,Glob`, `--strict-mcp-config`, `--disallowedTools "mcp__*"`,
  `--permission-mode dontAsk`, `--no-session-persistence`, `--max-budget-usd`.
- `--system-prompt` with `advisor/critic.md` or `advisor/verify.md`, replacing the
  default coding-agent prompt.
It checks `claude --help` and only passes flags that version has, and records what
it used in `run.json`. Older CLIs may lack `--safe-mode` / `--restricted`; upgrade
if `run.json` doesn't list them.

### Use a different model
`--model` picks the advisor's model. Use a different one than the builder (builder on
Sonnet → advisor on Opus, or the reverse) so it doesn't share the same habits. The
stronger model is worth it for the critique; verify can use a cheaper one.

### What you may tell it
Only `--job`: one line, at most 300 characters, about what users do on the screen
("Operators find failed jobs and restart them"). Never describe the current design,
the stack, the component library or your own opinion of the page. That is exactly
the context the advisor exists to avoid.

## Builder rules
1. **Don't open styling code before the critique exists.** Capture, run the advisor,
   then read code (as in the rest of the skill).
2. **The acceptance criteria are a contract.** Implement every one. You may not drop,
   merge, reword or "interpret" one into something easier.
3. **Deviations only for real constraints** (an API can't provide a field, a route
   can't move). Write each to a file, one line with the criterion number and the
   constraint, and pass it to verify with `--deviations`. "It's a bigger change" and
   "the existing component does it differently" are not constraints.
4. **Rebuild or modify** is still yours to decide (`screenshot-first.md` Step 2d),
   using the advisor's verdict as an input. It doesn't change what the result must
   look like.
5. **Verify, at most two rounds.** Run verify after building. On REVISE, apply the fix
   list and verify once more. If it still fails, stop and report the failing criteria
   to the person instead of looping.
6. **Report:** advisor verdict and model, the rebuild/modify decision, accepted
   deviations, final verify verdict, `ui-advice/` paths and the cost from `run.json`.

## When you can't run it
- No `claude` CLI or no sign-in on the machine: ask the person to run the critique
  command themselves, or to paste the screenshots into a new chat with
  `advisor/critic.md` as the instructions and the rules files attached.
- Another agent (Codex, Cursor, custom): the same pattern works with any headless
  model call: empty folder, screenshots + rules + brand only, `advisor/critic.md`
  as the system prompt, no repo, no tools beyond reading those files.
- Never fall back to writing the critique yourself after you've read the code. If you
  must (the person says so), say in the report that the critique is not independent.
