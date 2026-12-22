---
description: Rebase the current worktree branch onto the latest local main, refusing on conflicts
---

# www-worktree-sync

Bring the latest local `main` into the current worktree branch: `git rebase main`. One direction only (`main` → worktree branch); `main` itself never changes. Invoked via `/www-worktree-sync`.

## Safety

- Local only — no `git fetch`, `git pull`, or `git push` (project rule `www-no-git-push`).
- When a check fails, **refuse**: say why, change nothing, and stop. Do not stash, commit, or clean up to make it pass.
- Never resolve conflicts. Cancel the rebase and leave them to the user.

## Checks

Run in the current folder, in order:

1. **Inside a worktree:** `git rev-parse --path-format=absolute --git-dir --git-common-dir` prints two different paths. Same path → this is the main project folder → refuse.
2. **On its own branch:** `git branch --show-current` is not empty and not `main`.
3. **Nothing unfinished:** `git status` reports no merge, rebase, cherry-pick, or revert in progress.
4. **Nothing uncommitted:** `git status --porcelain` is empty (untracked files count).
5. **Anything to sync:** `git merge-base --is-ancestor main HEAD` exits 0 → the branch already has the latest `main` → say so and stop.
6. **Branch not published:** `git rev-list --count main..HEAD` and `git rev-list --count HEAD --not main --remotes` print the same number. Different → some of its commits are already on a remote and a rebase would rewrite them → refuse.

## Procedure

1. Note the current commit: `git rev-parse HEAD`.
2. Run `git rebase main`.
3. If it fails:
   - Note Git's error message and any conflicting files: `git diff --name-only --diff-filter=U`.
   - If `git status` shows a rebase in progress, run `git rebase --abort`.
   - Confirm `git rev-parse HEAD` is the commit from step 1.
   - Report the error, the conflicting files if any, and whether the branch is unchanged. For conflicts, the user runs `git rebase main` manually to resolve them. Stop.
4. If it succeeds, report `git status -sb` and `git log --oneline main..HEAD` (empty = the branch has no commits of its own).
