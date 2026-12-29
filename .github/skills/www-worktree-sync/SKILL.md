---
name: www-worktree-sync
description: Sync local main into the current worktree branch — commits pending work first, rebases, falls back to a merge with agent-resolved conflicts
disable-model-invocation: true
---

# www-worktree-sync

Bring the latest local `main` into the current worktree branch, doing whatever preparation is needed along the way: if the tree is dirty, commit the pending work first (per `/www-git-commit`); then `git rebase main`; if the rebase fails, fall back to `git merge main` and resolve the conflicts yourself. One direction only (`main` → worktree branch); `main` itself never changes. Invoked via `/www-worktree-sync`.

## Safety

- Local only — no `git fetch`, `git pull`, or `git push` (project rule `www-no-git-push`).
- Structural checks (1–3) refuse outright: say why, change nothing, and stop.
- Never stash, discard, or clean up (`git stash`, `git restore`, `git checkout --`, `git clean`) to make a check pass. The **one** allowed fix-up is check 6's commit-first path, and only via `/www-git-commit` — if that command would ask (mixed/ambiguous tree) or refuse (secrets), this command refuses too.
- Never resolve conflicts **during the rebase** — abort it and use the merge fallback instead.
- The merge fallback resolves conflicts by editing files, but never rewrites branch history: the branch only gains a merge commit, and `main` is never touched.
- Commits made by this command are local and never pushed; the user can undo them with `/www-git-soft-reset`.

## Checks

Run in the current folder, in order:

1. **Inside a worktree:** `git rev-parse --path-format=absolute --git-dir --git-common-dir` prints two different paths. Same path → this is the main project folder → refuse.
2. **On its own branch:** `git branch --show-current` is not empty and not `main`.
3. **Nothing unfinished:** `git status` reports no merge, rebase, cherry-pick, or revert in progress.
4. **Anything to sync:** `git merge-base --is-ancestor main HEAD` exits 0 → the branch already has the latest `main` → say so and stop (nothing is committed and nothing changes).
5. **Branch not published:** `git rev-list --count main..HEAD` and `git rev-list --count HEAD --not main --remotes` print the same number. Different → some of its commits are already on a remote and a rebase would rewrite them → skip the rebase and go straight to the merge fallback (a merge is safe for published branches; it adds a merge commit without rewriting anything).
6. **Nothing uncommitted:** `git status --porcelain` is empty (untracked files count) → proceed. If not empty, do not refuse yet: commit the pending work first by following `/www-git-commit` — its classification, naming, staging, and safety rules apply as-is. After committing, re-run `git status --porcelain` and continue only if it is empty.

## Procedure

### Phase A — try the rebase (skip entirely when check 5 found published commits)

1. Note the current commit — after any commit made in check 6: `git rev-parse HEAD`.
2. Run `git rebase main`.
3. If it fails:
   - Note Git's error message and any conflicting files: `git diff --name-only --diff-filter=U`.
   - If `git status` shows a rebase in progress, run `git rebase --abort`.
   - Confirm `git rev-parse HEAD` is the commit from step 1. If it is not, stop and report — do not attempt the merge.
   - Continue with Phase B.

### Phase B — merge fallback

1. Note the current commit if not already noted: `git rev-parse HEAD`.
2. Run `git merge main`.
3. If it completes without conflicts, continue at step 5.
4. If it stops with conflicts:
   - List the conflicting files: `git diff --name-only --diff-filter=U`.
   - If any conflict cannot be fixed by editing text (binary files, rename/delete fights), run `git merge --abort`, confirm `git rev-parse HEAD` matches the commit from step 1, and report `NOT COMPLETED` with the reason. Stop.
   - Otherwise resolve every conflict by editing the files. For each conflicted region, inspect both sides (`git log -p main -- <file>` and the branch's own commits) and choose: take `main`'s side where the branch's change is cosmetic or already superseded by `main`; take the branch's side where it adds something `main` lacks; combine both sides when they add different content in the same place.
   - Verify no conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) remain in the resolved files.
   - `git add` the resolved files, then `git commit --no-edit` to finish the merge with Git's default merge message.
   - If resolved files include code (`src/`, `tests/`), run `npm test` and include the result in the report. On failure, flag it clearly — do not revert the merge on your own.
5. Report `git status -sb` and `git log --oneline main..HEAD` (empty = the branch has no commits of its own). When the fallback ran, also report the merge commit, the resolved files, and a one-line note per file on how each conflict was resolved.

## Required final response

Always end with an explicit, plain-language outcome, including when a check refuses the operation:

- If check 6 committed pending work before syncing, list that commit (hash + subject) immediately after the `Result:` line.
- On a completed rebase, start with `Result: SUCCESS — rebased <branch> onto local main.` Then show `git status -sb` and `git log --oneline main..HEAD`; say clearly if no branch-only commits remain.
- On a completed merge fallback after a failed rebase, start with `Result: SUCCESS — rebase failed, merged local main into <branch> and resolved the conflicts.` When check 5 skipped the rebase because the branch is published, start with `Result: SUCCESS — branch is published, merged local main into <branch> without rewriting history.` Then show `git status -sb` and `git log --oneline main..HEAD`, list the resolved files with one line each on the chosen resolution, and include test results if tests were run.
- If local `main` is already an ancestor of `HEAD`, start with `Result: SUCCESS — this branch already has the latest local main; no rebase was needed.`
- If a check refuses the operation, or both the rebase and the merge fallback fail, start with `Result: NOT COMPLETED — <reason>.` Identify the failed check or Git error and say whether anything changed. Claim the branch is unchanged only after confirming `HEAD` matches the recorded starting commit. Include the conflicting files and whether the rebase and/or merge was aborted.
- Do not end with command output alone or ambiguous wording. Never label a refused or failed operation as successful.
