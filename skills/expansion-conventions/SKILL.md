---
name: "expansion-conventions"
description: "Install or update expansion-first conventions (node/edge/registry data, config-driven UI) in a project's instruction files, replacing conflicting rules. Use when asked to adopt, install or sync them."
---

# Expansion conventions: install

Make the conventions below the project's go-forward rules, and find and replace instructions that conflict with them. This skill edits instruction files only. It never refactors application code; use `expansion-audit` for that.

## Procedure

1. **Inventory.** Find every file that instructs an agent: `CLAUDE.md` and `CLAUDE.local.md` at any depth, `.claude/rules/`, `.claude/agents/`, `.claude/commands/`, `.claude/skills/`, `AGENTS.md`, `.cursorrules`, `.cursor/rules/`, `.github/copilot-instructions.md`, plus any architecture or contributing docs they point to. Skip `node_modules` and vendored code. Report user-level files (outside the repo) but do not edit them unless asked.
2. **Learn the project.** Read the manifest, the schema or models, and one representative route and page. Note the user, their goal, the stack and where the data layer lives. If the audience or goal is not written down anywhere, ask. Do not invent it.
3. **Classify** each existing instruction that touches data shape, relationships, UI structure, scope or testing:
   - **Conflict**: following it would break a convention (example: "store children as an array on the parent").
   - **Overlap**: says the same thing in other words.
   - **Exception**: conflicts, but for a sound reason listed under Exceptions.
   - **Unrelated**: leave untouched.
4. **Propose.** Show a table: file and line, current text, class, proposed action (replace, merge, keep as exception, leave). Show the final conventions block too. Wait for approval before editing.
5. **Apply.** Check `git status` first; if target files have uncommitted changes, say so and ask. Put the block in the root `CLAUDE.md` between the markers below. If the markers exist, replace what is between them, so reruns never duplicate it. Remove or reword approved conflicts where they occur. Never leave an old rule beside the new one.
6. **Verify.** Search again for conflicts, confirm the block appears exactly once, and show the diff. Do not commit unless asked.

## Block to install

Fill in the bracketed parts. Change names to match the stack. Keep it under about 40 lines, because it is loaded in every session.

```markdown
<!-- expansion-conventions:start -->
## Intent
- User: [who uses this]
- Goal: [what they are trying to get done]
- We iterate sandbox-style. The final product is not known. Expect new item types, relationships, pages and variants.

## Data
- Sample and pilot items are examples, never the schema.
- Everything that has its own identity is a node: id, type, attrs. Children are nodes too.
- Objects never store references to other objects: no parent_id, no children[].
- Every relationship is an edge with its own id: from, to, type, attrs. Order, role, dates and confidence belong on the edge.
- If a relationship needs relationships of its own, promote it to a node.
- The registry declares each node type (fields, validation, display hints) and each edge type (role, allowed endpoints, cardinality, cycles, delete behavior).
- Writes go through one validated path. Features read links only through helpers, by role and not by edge type.
- A new item type changes the registry, not core code.

## UI
- Pages are config: a list of sections, each with a query, a view and options.
- Views render from registry display hints. No item-type names in shared views.
- Adding or reordering a page or section is a config edit.
- Build a custom component only after a generic view has proved insufficient.

## Working rules
- Before building, name two likely next changes and what each would cost.
- Test shared features against at least three dissimilar fixtures, with no type-specific branches in core.
- If a request seems to need a narrow shape, say so and offer the general one before coding.

## Exceptions
- [path or table]: [reason]
<!-- expansion-conventions:end -->
```

## Exceptions

Fixed, purpose-built tables are often right for auth and sessions, money and ledgers, append-only logs and metrics, high-volume fixed-shape records, and schemas owned by a third party. References in those are fine. Record each exception with its path and reason. Do not force them into the graph.

## Enforcement

Instructions can be missed, so after installing, offer (do not add unasked) the smallest checks that fit the project's test runner:
- fail if a registry type defines a field holding another object's id
- fail if edges are queried outside the link helpers
- run shared features over the dissimilar fixtures

If the registry or helpers do not exist yet, say plainly that the rules describe a target the code does not meet, and suggest running `expansion-audit` next.