---
name: www-openspec-apply-change-partial
description: >-
  Commit-scoped OpenSpec apply: same as openspec-apply-change, but only the next
  incomplete ## Commit N slice in tasks.md, then stop for /www-git-commit. Use when
  the user asks for www-openspec-apply-change-partial, partial apply, next commit
  slice, or commit-fenced apply — not when they want every remaining task applied.
disable-model-invocation: true
---

# www-openspec-apply-change-partial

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

## After the slice

Report which commit slice finished and overall task progress. Hand off to
**`/www-git-commit`** (`www-git-commit-pending`) before another partial apply.
This skill does not create git commits.
