---
description: Remove a linked worktree and its branch after confirmation
---

# www-worktree-remove

Remove a linked worktree and its branch after confirmation. Invoked via `/www-worktree-remove <name>` from the main worktree, or `/www-worktree-remove` from inside that worktree.

Main vs linked: `git rev-parse --path-format=absolute --git-dir --git-common-dir` — same path means the main worktree. Main path = first `worktree` entry in `git worktree list --porcelain`.

**Target**
- Name given → must be in the main worktree. Resolve `<path>` from porcelain as `.worktrees/<name>`, and `<branch>` from that worktree.
- No name → must already be inside a linked worktree; that path and branch are the target.
- Missing worktree, the main worktree, or branch `main` → refuse.

Show `<path>`, `<branch>`, `git -C <path> status --short`, and whether `<branch>` is merged into `main` (`git merge-base --is-ancestor <branch> main`). If not merged, `git log --oneline main..<branch>`. This is information only; it does not block. Ask `Delete this worktree and its branch? (yes/no)`. Only `yes` continues.

Leave that folder first (`cd` to the main worktree path). Run `git worktree remove <path>` with no `--force`. If remove fails, stop and keep the branch. If it succeeds, run `git branch -D <branch>`. Report the result. Never push.
