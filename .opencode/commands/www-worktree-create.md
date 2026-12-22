---
description: Create a linked worktree and branch from local main; main worktree only
---

# www-worktree-create

Create `.worktrees/<name>` on a new branch `<name>` from local `main`. Invoked via `/www-worktree-create <name>`.

Main vs linked: `git rev-parse --path-format=absolute --git-dir --git-common-dir` — same path means the main worktree.

Refuse if this is not the main worktree, `<name>` is missing or not a single folder name, or `.worktrees/<name>` or branch `<name>` already exists. Otherwise run `git worktree add -b <name> .worktrees/<name> main` and report the path. Never push.
