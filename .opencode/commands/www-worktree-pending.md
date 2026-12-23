---
description: Move pending main-worktree changes into a new linked worktree; agent chooses the name
---

# www-worktree-pending

Move pending work from the main worktree into a new linked worktree. The agent chooses the worktree name from those pending changes. Invoked via `/www-worktree-pending` with no parameters. Leave `/www-worktree-create <name>` for a clean `main` start.

## Safety

- Local only — no `git fetch`, `git pull`, or `git push` (project rule `www-no-git-push`).
- When a check fails, **refuse**: say why, change nothing, and stop.
- Transfer with `git stash push -u` only. Do not copy, move, or patch files by hand.
- Do not commit, apply, archive, or otherwise continue the change in this command.
- Never push.

## Checks

Run in the current folder, in order:

1. **Main worktree:** `git rev-parse --path-format=absolute --git-dir --git-common-dir` prints the same path twice. Different paths → this is a linked worktree → refuse.
2. **On `main`:** `git branch --show-current` is `main`. Otherwise refuse.
3. **Nothing unfinished:** `git status` reports no merge, rebase, cherry-pick, or revert in progress.
4. **Pending changes:** `git status --porcelain` is not empty (untracked files count). Empty → refuse.
5. **One change set:** inspect `git status --porcelain`, `git diff`, `git diff --staged`, and untracked paths. If the pending files are mixed or unrelated, refuse and ask. Do not guess a name for mixed work.
6. **Name from the pending work:**
   - Base name: 2–4 short kebab-case words. Not verbose. Folder name = branch name = one path segment (no slashes).
   - Driving Jira ticket: if exactly one `YRC-N` clearly belongs to this pending work, prefix `<name>` as `YRC-N__<base-name>`. Ignore parent/epic keys mentioned only as context.
   - Several driving tickets, or no safe short name → refuse and ask.
7. **Name free:** `.worktrees/<name>` and branch `<name>` must not already exist. Otherwise refuse.

## Procedure

1. Record the pending paths from `git status --porcelain`.
2. Run `git stash push -u -m "<name>"`. If it fails, report Git's message and stop. Main must be clean after a successful stash; if it is not, stop.
3. Run `git worktree add -b <name> .worktrees/<name> main`. If it fails:
   - Run `git stash pop` in the main worktree to restore the pending work.
   - Report both Git messages and whether main was restored. Stop.
4. Run `git -C .worktrees/<name> stash pop`. A successful pop applies the pending work in the new worktree and removes that stash entry. If it fails:
   - Do not copy files by hand.
   - Report Git's message, that the stash may still exist (`git stash list`), and the status of both trees. Stop.
5. Verify all of the following. If any check fails, report the statuses / stash list and stop. Do not commit.
   - Worktree exists: `.worktrees/<name>` is present and `git -C .worktrees/<name> branch --show-current` is `<name>`.
   - Main is clean: `git status --porcelain` is empty.
   - Changes moved: `git -C .worktrees/<name> status --porcelain` shows the pending paths recorded in step 1.
   - Stash removed: `git stash list` has no entry whose message is `<name>`. If the worktree already has the pending paths and that named stash is still listed, drop only that entry (`git stash drop` for its `stash@{n}`), then re-check `git stash list`. Leave any other stashes untouched.
6. Report `<name>`, `.worktrees/<name>`, that `main` is clean, that the transfer stash is gone, and that later work for this change belongs in that worktree. Never push.
