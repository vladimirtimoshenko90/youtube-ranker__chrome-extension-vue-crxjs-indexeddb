---
name: www-git-soft-reset
description: Soft-reset the latest unpushed commit, keeping its changes staged for review
disable-model-invocation: true
---

# www-git-soft-reset

Undo the latest commit in soft mode: `git reset --soft HEAD~1`. The commit leaves history and its changes stay staged for review, then re-commit via `/www-git-commit`. Invoked via `/www-git-soft-reset` (or an explicit ask to soft-reset / undo the latest commit).

## Safety

- Soft only — never `--hard` or `--mixed`.
- Refuse if the latest commit is already pushed; no `git push` of any kind, ever (project rule `www-no-git-push`).

## Procedure

1. Push check: run `git branch -r --contains HEAD`. If it lists any remote-tracking branch, the commit is already pushed → **refuse** and tell the user. Empty output → the commit is unpushed → continue.
2. Pending changes? If `git status --short` shows any staged, unstaged, or untracked files, confirm with the user first — the undone commit's changes will be staged on top of and mixed with them.
3. Run `git reset --soft HEAD~1`.
4. Report: new `git log -1 --oneline`, `git status --short`, and `git diff --staged --stat`. Hand off to review (`git diff --staged` or `/www-review`) and re-commit via `/www-git-commit`. Never push.
