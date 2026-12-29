---
name: www-review
description: >-
  Read-only review of uncommitted work: correctness, fit, and tech-debt risk.
  When an OpenSpec change is open, also check task coverage against that
  change. Use when the user asks for www-review, www-openspec-review,
  OpenSpec review, OpenSpec code review, code review, review
  pending/uncommitted changes before commit, or when an implementing agent
  wants a cold second opinion so a dirty commit is avoided. Optional
  parameter is a worktree folder name and limits the review to that
  checkout. Never edits files or commits.
disable-model-invocation: true
---

# www-review

**Job:** Review uncommitted changes for bugs, fit, and debt. If an OpenSpec
change is open, also check missing code vs the slice. Write a clear résumé.
Stop.

**Do not:** edit files, stage, commit, push, update task checkboxes, or “just
fix” findings. **Do not** demand proof of manual verify, ding checked
“verify…” clauses you cannot reproduce, invent QA/process nits, or treat
“I didn’t click through it” as a finding.

Assume **no chat history**. Ignore any implementer narrative you were given;
re-derive from git, and from OpenSpec when a change is open.

## 0. Pick the tree

Review **one** checkout only. Worktrees are optional.

The skill name alone (`/www-review`) is **no parameter**. The only
supported parameter is a worktree **folder** name (e.g.
`www-review-reply`). Branch names and OpenSpec change names are not
parameters.

**No parameter** (launch checkout):

- Always review this checkout — the folder the skill was launched from,
  even if that folder is itself a worktree under `.worktrees/`.
- Do **not** run `git worktree list`.
- Do **not** look for, open, or review any **other** checkout.
- Missing `.worktrees/` is normal. Continue with this checkout.

**Parameter given:**

- Then run `git worktree list`.
- Match the worktree path **basename** to the folder name. If none
  match, or more than one matches, say so and stop.
- Review only that worktree (`git -C <path>`). Do not review the
  launch checkout or any other worktree.

After the tree is chosen, steps 1–3 run with that tree as root:
git, file reads, OpenSpec paths, and any optional check
(`npx vue-tsc --noEmit` from that tree). Load OpenSpec from the
chosen tree only.

## 1. Load evidence

In the chosen tree, in parallel:

- `git status`
- `git diff` and `git diff --cached`
- Read untracked source files that belong to the work (skip junk/secrets)

No uncommitted changes → say so and stop.

Review the pending work in that tree. If some paths are unrelated junk,
list those under Ignored paths. Do not ignore files just because they sit
outside an OpenSpec change.

## 2. Load intent

Skim `openspec/config.yaml` `context` for layer/API constraints.

If an active change exists in the chosen tree’s `openspec/changes/`
(not `archive/`):

- `tasks.md`: map the diff to the relevant `## Commit N` slice (**Boundary:**
  + checkboxes). If no fences, map to the unchecked tasks the paths imply.
- Skim `design.md` / delta specs / `proposal.md` only as needed for behavior.

If no OpenSpec change is open, skip slice and coverage. Still review the
pending diff.

## 3. Judge the diff

Ask:

1. **Coverage** — only when an OpenSpec change is open. Does the **code**
   finish that slice? Any `[x]` whose *implementation* is missing or
   stubbed? Work outside **Boundary:**? Trust checked manual-verify /
   “verify…” wording — that is the implementer’s responsibility, not the
   reviewer’s.
2. **Correctness** — Will this break or quietly violate design/spec
   invariants? Spot-check call sites of changed symbols.
3. **Debt** — Did this diff add much noise (dead helpers, needless
   abstraction, drive-by refactors)? Pre-existing mess is out of scope
   unless worsened here.
4. **Fit** — Follow `openspec/config.yaml` context (layers, client/SW
   boundaries, no parallel APIs) and project rules.

Optional: run a cheap readonly check the repo already uses (e.g.
`npx vue-tsc --noEmit`) **in the chosen tree**. Report only failures
that matter to this diff.
Do not claim the human’s manual verify passed or failed; do not list
“unverified” as a gap.

## 4. Résumé (only output)

```markdown
## Code review (uncommitted)

**Tree:** ...
**Change:** ...
**Slice:** ...
**Verdict:** Approve | Approve with notes | Changes requested

### Summary
...

### Findings
- [blocker|should-fix|nit] `path`: ... → do this instead: ...

### Tooling notes
...

### Ignored paths
...
```

- **Tree** is the launch branch when there is no parameter, or the
  worktree folder name when a parameter was given.
- Omit **Change** and **Slice** when no OpenSpec change is open.
- Omit **Tooling notes** unless a cheap check actually failed for a
  reason tied to the work (skip unrelated pre-existing tooling noise).
- Omit **Ignored paths** unless something was ignored.
- **blocker** anywhere → Changes requested
- Load-bearing **should-fix** for the work → Changes requested
- Otherwise Approve / Approve with notes

Suggest `/www-git-commit` only on Approve (or notes the human accepts).
On Changes requested: the implementer addresses findings
(`/www-review-address`), then re-run this skill.
