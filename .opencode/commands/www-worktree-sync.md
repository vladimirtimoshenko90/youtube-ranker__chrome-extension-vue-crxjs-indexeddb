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

## Required final response

Always end with an explicit, plain-language outcome, including when a check refuses the operation:

- On a completed rebase, start with `Result: SUCCESS — rebased <branch> onto local main.` Then show `git status -sb` and `git log --oneline main..HEAD`; say clearly if no branch-only commits remain.
- If local `main` is already an ancestor of `HEAD`, start with `Result: SUCCESS — this branch already has the latest local main; no rebase was needed.`
- If a check refuses the operation or the rebase fails, start with `Result: NOT COMPLETED — <reason>.` Identify the failed check or Git error and say whether anything changed. Claim the branch is unchanged only after confirming `HEAD` matches the recorded starting commit. For rebase conflicts, include the conflicting files and whether the rebase was aborted.
- Do not end with command output alone or ambiguous wording. Never label a refused or failed operation as successful.
