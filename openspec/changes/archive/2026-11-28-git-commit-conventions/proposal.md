# Proposal

## Why

OpenSpec phases and multi-step applies make commit timing and message style easy to reinvent every session. We agreed on house rules (when to commit) and a naming strategy, but they live only in chat. Encoding them in OpenSpec config plus a project commit skill/command makes later work consistent and one invocation away.

## What Changes

- Document git + OpenSpec **commit cadence** and **commit subject naming** in `openspec/config.yaml` (`operations` guidance + a short `context` pointer) and fully in the commit skill (area vocabulary lives only in the skill). **Cadence default:** (1) commit after propose — freeze planning artifacts; (2) commit after apply **and** archive together. **Exception:** multi-apply sessions may add intermediate implementation commits; the last still finishes apply + archive. **Naming:** `[YRC-N: ]<area>: <what was done>[ (plan|archive)]` — ticket when present; fixed app **area** vocabulary; natural-language what/why; trailing `(plan)`/`(archive)` only for plan-only or archive-only commits; never `(apply)`/`(partial)`; never lead with `openspec` or require the change-folder kebab name.
- Add a project Cursor skill under `.agents/skills/` named with the `www-` prefix (`www-git-commit-pending`) that analyzes pending changes, classifies OpenSpec phase vs unrelated work, picks a consistent message, stages safely, and commits when invoked. Skill must refuse `git push` even if asked (aligns with existing project rule `www-no-git-push`).
- Add a project slash command `.cursor/commands/www-git-commit.md` so `/www-git-commit` runs that workflow.
- No YouTube Ranker product/runtime behavior changes.

## Capabilities

### New Capabilities

- None — `skip_specs: true` (tooling/docs only; no product requirement changes).

### Modified Capabilities

- None.

## Impact

- `openspec/config.yaml` — operations (+ optional context) for agent-visible commit conventions.
- `.agents/skills/www-git-commit-pending/` — new skill.
- `.cursor/commands/www-git-commit.md` — new slash command.
- Future agent sessions that commit or run OpenSpec — follow the documented cadence/naming.
- Out of scope: creating Cursor rules `www-custom-artifacts` / `www-no-git-push` (done outside this change); user-global copies of those rules; changing global `~/.cursor/commands/git-name.md`; inventing conventional-commit `feat:`/`fix:` prefixes for all history; rewriting past commits.
