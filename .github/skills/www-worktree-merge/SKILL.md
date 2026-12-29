---
name: www-worktree-merge
description: Fast-forward local main to the current worktree branch, keeping the worktree
disable-model-invocation: true
---

# www-worktree-merge

Bring the current worktree branch into local `main`: `git merge --ff-only`. One direction only (worktree branch → `main`). The worktree and its branch stay, so work can continue there. Invoked via `/www-worktree-merge`.

## Safety

- Local only — no `git fetch`, `git pull`, or `git push` (project rule `www-no-git-push`).
- When a check fails, **refuse**: say why, change nothing, and stop. Do not stash, commit, or clean up to make it pass.
- Fast-forward only — never create a merge commit, rebase, or resolve conflicts here. That belongs to `/www-worktree-sync`.
- Never delete the worktree or its branch.

## Checks

Run in the current folder, in order:

1. **Inside a worktree:** `git rev-parse --path-format=absolute --git-dir --git-common-dir` prints two different paths. Same path → this is the main project folder → refuse.
2. **On its own branch:** `git branch --show-current` is not empty and not `main`.
3. **Nothing unfinished:** `git status` reports no merge, rebase, cherry-pick, or revert in progress.
4. **Nothing uncommitted:** `git status --porcelain` is empty (untracked files count).
5. **Has the latest `main`:** `git merge-base --is-ancestor main HEAD` exits 0. Otherwise refuse and suggest `/www-worktree-sync` first.
6. **Anything to merge:** `git log --oneline main..HEAD` is not empty. Empty → `main` already has everything → say so and stop.
7. **`main` is checked out:** in `git worktree list --porcelain`, find the path whose branch is `refs/heads/main`. None → refuse. `git -C <main-path> status` must also report nothing unfinished.

Uncommitted changes in the main folder are fine: Git refuses by itself if the merge would overwrite them.

## Procedure

1. Run `git -C <main-path> merge --ff-only <branch>`.
2. If it fails, report Git's message and that `main` is unchanged. Do not retry another way. Stop.
3. If it succeeds, report the commits `main` received (the list from check 6) and `git -C <main-path> status -sb`. Never push.

## Required final response

Always end with an explicit, plain-language outcome, including when a check refuses the operation:

- On a completed fast-forward, start with `Result: SUCCESS — fast-forwarded local main to <branch>.` Then list the commits received and show `git -C <main-path> status -sb`. Confirm the worktree and branch remain; never imply anything was pushed.
- If check 6 finds no commits to merge, start with `Result: SUCCESS — local main already contains this branch; nothing needed merging.`
- If a check refuses the operation or the merge fails, start with `Result: NOT COMPLETED — <reason>.` Identify the failed check or Git error and say that no merge was performed; for a failed merge command, state that `main` is unchanged.
- Do not end with command output alone or ambiguous wording. Never label a refused or failed operation as successful.
