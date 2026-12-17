---
name: "expansion-audit"
description: "Read-only audit of an app or feature for rigid data shapes, embedded relationships and hardcoded UI. Recommends leave, modify, rewire or rewrite, with token cost in dollars and break-even turns."
---

# Expansion audit

Find where code resists expansion, then say whether fixing it pays back. The audit is **read-only**: do not edit code, run migrations or touch data. Work starts only after the user picks an item from the report.

## 1. Set the scope and budget

Confirm the target (one app, feature or directory) and the expected number of future turns on it. If the user gives no number, show results for 10, 30 and 100 turns. Default audit budget: 60,000 tokens of code read. If the target needs more, stop and offer a narrower scope or a larger budget.

## 2. Scan cheaply first

Use search and counts before opening files. Exclude `node_modules`, build output, lockfiles, generated and vendored code.

- Size: bytes per source file. Estimate tokens as bytes / 4 and label it an estimate.
- Churn: `git log --since="6 months ago" --name-only --pretty=format:` then count per file.
- Candidates, adapted to the stack:

| Check | Look for |
|---|---|
| D1 Embedded relationships | `parent_id`, `parentId`, `children`, foreign keys or id arrays on objects |
| D2 Pilot-shaped schema | sample item names in types, enums, columns or core conditionals |
| D3 Type branching in core | `switch` or `if` on item type in shared code |
| D4 Scattered link access | joins or edge queries outside one helper module |
| D5 No registry or validation | types defined in several places, unvalidated JSON |
| U1 Hardcoded pages | a new file or route needed per page or section |
| U2 Type-specific shared views | item names or fixed field lists in shared components |
| T1 Narrow tests | fixtures that are all one shape |

Then open only the files with the most hits weighted by churn. Confirm each hit in context. A text match is a candidate, not a finding.

**Do not flag** sound fixed shapes: auth and sessions, money and ledgers, logs and metrics, high-volume fixed-shape records, third-party schemas, or exceptions recorded in `CLAUDE.md`.

## 3. Choose a verdict per area

- **Leave**: sound, rarely touched, or never pays back.
- **Modify in place**: the boundaries are fine and violations are local.
- **Rewire**: the logic is worth keeping but data access is wrong. Add helpers and a registry in front, move callers over, then migrate storage.
- **Rewrite**: pilot assumptions run through most files, behavior is small or well understood, and replacing it costs less than rewiring.

Prefer the cheapest verdict that removes the recurring friction. Recommend a rewrite only with a cost comparison against rewiring. If live data must migrate or tests are missing, add that work to the cost and raise the risk.

## 4. Estimate cost

Look up current prices for the model the user will use on Anthropic's official pricing page. State the model, the prices and the date. Never use remembered prices. If they cannot be looked up, ask for them or report tokens only. On a subscription plan, dollars are an API-equivalent figure, not a bill.

Agent sessions resend context each turn, so count that:

```
one_time_cost = turns x (avg_context x cache_read_price
                         + new_input x cache_write_price
                         + output x output_price)
```

- Use the plain input price for context if caching is not in use.
- Output: estimate changed lines x 12 tokens, times 1.5 for retries, plus tests and migration.
- Give low, expected and high values. Use at least 2x expected for high when tests are missing.

## 5. Estimate savings

Pick one or two typical future changes, such as "add an item type" or "add a page section". For each, compare today with after the change:

- files and tokens that must be read
- files that must be edited and output tokens
- correction turns. Use real session or git history if available; otherwise mark it as an assumption.

```
saving_per_turn  = cost_per_turn_now - cost_per_turn_after
break_even_turns = one_time_cost / saving_per_turn
net_at_N_turns   = N x saving_per_turn - one_time_cost
```

If the saving is zero or negative, say it never breaks even. Run the arithmetic in code. Report human time saved separately, since it is often the larger gain and tokens alone can undervalue a fix.

## 6. Report

Lead with the overall recommendation in two sentences. Then give:

| Area | Findings (file:line) | Verdict | Cost $ low / expected / high | Saving per turn $ | Break-even turns | Risk | Confidence |
|---|---|---|---|---|---|---|---|

After the table:
- assumptions, with measured values kept apart from guesses
- what was not scanned
- the single best first step, small enough to check the estimate

End by asking which item to do, if any.

## 7. Calibrate

After an approved item is done, compare actual usage with the estimate if usage data is available. Apply the ratio to the remaining estimates before recommending the next item.