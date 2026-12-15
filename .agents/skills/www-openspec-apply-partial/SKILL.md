---
name: www-openspec-apply-partial
description: >-
  Commit-scoped OpenSpec apply: same as openspec-apply-change, but only the next
  incomplete ## Commit N slice in tasks.md, then stop for /www-git-commit. Use when
  the user asks for www-openspec-apply-partial, partial apply, next commit
  slice, or commit-fenced apply — not when they want every remaining task applied.
  Strict fence: never pull later commits’ work to make tests green.
disable-model-invocation: true
---

# www-openspec-apply-partial

Same job as stock **`openspec-apply-change`**, but **one git-commit slice at a
time**. Do not re-implement apply mechanics here; do not edit OpenSpec library
skills or commands.

## Steps

1. **Locate** the project skill **`openspec-apply-change`** and follow it for how
   to select a change, read apply context, implement tasks, update checkboxes,
   and pause on blockers.
2. **Identify** the pending OpenSpec change (active change under
   `openspec/changes/`, or the one the user named).
3. **Identify** the next commit’s boundaries and scope from that change’s
   `tasks.md`: the first `## Commit N` section that still has unchecked tasks
   (or the commit section the user named). Treat that section’s heading,
   **Boundary:**, task list, and any suggested subject as the slice scope.
4. **Implement** only those tasks by running **`openspec-apply-change`** within
   that scope — then **stop**. Do not continue into later `## Commit` sections
   even if more tasks remain.

If `tasks.md` has no `## Commit N` sections, ask whether to add fences, name an
explicit task range, or use full `openspec-apply-change` instead. Do not invent
slice boundaries.

## Hard scope fence (non-negotiable)

Commit fences in `tasks.md` are intentional: lightweight, atomic, reviewable
slices. Crossing them is a failure mode — not helpful initiative.

**In scope:** only the current `## Commit N` heading, its **Boundary:** (if any),
and that section’s unchecked tasks (and the production/planning files those
tasks name).

**Out of scope — do not touch without asking first:**

- Later `## Commit` sections’ tasks, even when they look like “needed cleanup”
- Fixtures, test helpers, asserts, or suite rewrites owned by a later commit
- “While I’m here” refactors, overview/UI follow-ons, or adjacent surfaces not
  listed in this slice
- Expanding scope so `npm test` / a suite goes green when green tests belong to
  a later fence

**Red tests are allowed.** If this slice’s code leaves tests failing because
fixtures/asserts are Commit N+1, report that in the handoff and stop. Do **not**
silently implement the next commit to satisfy “verify … tests pass.”

**Verify wording in tasks:** interpret verification as “within this slice” —
run relevant checks, note failures caused by deferred work. Full-suite green is
only required when this slice’s own tasks explicitly own that outcome (e.g. the
fixtures/tests commit).

**Disagree or see a must-do outside the fence?** Ask in chat before doing it.
Never absorb out-of-fence work on your own.

## After the slice

Report which commit slice finished, overall task progress, and any expected
red tests deferred to later commits. Hand off to **`/www-git-commit`** before
another partial apply.
This skill does not create git commits.
