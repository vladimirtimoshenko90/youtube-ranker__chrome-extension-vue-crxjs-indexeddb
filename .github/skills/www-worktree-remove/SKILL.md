---
name: www-worktree-remove
description: Remove a named linked worktree and its branch only from the main worktree
argument-hint: <name>
disable-model-invocation: true
---

# www-worktree-remove

Remove a named linked worktree and its branch after confirmation. Invoked via `/www-worktree-remove <name>` only from the main worktree. If the invocation directory is any linked worktree, refuse and stop before inspecting or changing the target.

Main vs linked: `git rev-parse --path-format=absolute --git-dir --git-common-dir` — same path means the main worktree. Main path = first `worktree` entry in `git worktree list --porcelain`.

**Target**
- First check the invocation directory: if it is a linked worktree, refuse and stop. Do not inspect or change any worktree.
- Missing name → refuse. List available linked worktrees from `git worktree list --porcelain` (excluding the main worktree), ask the user for a linked worktree name, and stop without changing anything.
- Name given → resolve `<path>` from porcelain as `.worktrees/<name>`, and `<branch>` from that worktree.
- Missing worktree, the main worktree, or branch `main` → refuse.

Show `<path>`, `<branch>`, `git -C <path> status --short`, and whether `<branch>` is merged into `main` (`git merge-base --is-ancestor <branch> main`). If not merged, `git log --oneline main..<branch>`. This is information only; it does not block. Ask `Delete this worktree and its branch? (yes/no)`. Only `yes` continues.

Run `git -C <main-path> worktree remove <path>` with no `--force`. If remove fails, stop and keep the branch. If it succeeds, run `git -C <main-path> branch -D <branch>`. Report the result. Never push.
