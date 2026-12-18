# ai-ready

Read-only auditor that measures how ready a Node server is to be maintained by
AI agents only. Zero dependencies; point it at any repo.

```bash
node tools/ai-ready/audit.js [root]                 # static scan, markdown to stdout
node tools/ai-ready/audit.js [root] --trace "npm test"   # also observe real fs writes
node tools/ai-ready/audit.js [root] --json --out report.json
```

`--trace` runs the target's code. Run it in a throwaway `git worktree`, never on a
server you don't trust. Exit code is 1 when any `error` finding exists.

## Files

- `model.js`: the data model (five zones) and the finding catalog. Change the
  model here; checks only emit finding ids.
- `lib/repo.js`: one snapshot of the target (apps, sources, git tracked/ignored).
- `lib/checks/*.js`: pure functions `repo -> findings[]`, grouped by concern.
- `lib/trace/`: `preload.js` wraps fs writes in every child process;
  `run.js` classifies the observed paths.
- `lib/report.js`: markdown rendering.

## Adding a check

Add the id to `findings` in `model.js`, emit `{ id, app, where, detail }` from a
check, and cover it in `test/ai-ready.test.js`.

## Known limits

Static checks are heuristics (regex over source). Treat `data-outside-server`
from static scanning as a lead; trace confirms it. Not yet built: the `fix` mode
that moves data into zones and rewrites paths.
