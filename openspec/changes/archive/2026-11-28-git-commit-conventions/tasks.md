# Tasks

## 1. OpenSpec config — cadence + naming pointers

- [x] 1.1 Add `operations.apply` and `operations.archive` guidance to `openspec/config.yaml` exactly as in design.md Decision 1 (including the commit-subject naming bullet) and verify `openspec doctor` still reports root OK
- [x] 1.2 Add one short `context:` line pointing at `operations` + `www-git-commit-pending` / `/www-git-commit` for cadence/naming details — verify the line exists and does not embed the full naming table

## 2. Commit skill

- [x] 2.1 Create `.agents/skills/www-git-commit-pending/SKILL.md` with frontmatter (`name: www-git-commit-pending`, `description`, `disable-model-invocation: true`) and the procedure from design.md Decision 6 (classify, name, stage, commit, never push) including the naming table from Decision 2 — verify the file exists and YAML frontmatter parses
- [x] 2.2 Include safety rules in the skill (no secrets, no `--no-verify`, PowerShell-safe `-m`, ask on mixed/ambiguous trees, **refuse `git push` even if asked**) and verify those constraints appear in `SKILL.md`

## 3. Slash command

- [x] 3.1 Create `.cursor/commands/www-git-commit.md` that instructs the agent to follow the `www-git-commit-pending` skill end-to-end and verify the command file references that skill by name

## 4. Sanity

- [x] 4.1 Re-read config + existing committed `www-custom-artifacts` / `www-no-git-push` rules + skill + command; confirm naming patterns, cadence rules, `www-` prefixes, and no-push alignment match with no contradictions — fix any drift found

## Workflow follow-up

- Cursor rules `www-custom-artifacts` / `www-no-git-push` are already committed outside this change (`6ddb328`).
- Prefer for future tickets: plan commit with `(plan)`, then implementation commit(s) with area + natural language (no `(apply)`); fold archive into the last implementation commit unless archive-only → `(archive)`.
- Example subjects for *this* change: `tooling: document commit cadence and www-git-commit skill (plan)` · `tooling: add commit cadence config and www-git-commit skill`
- Post-apply cleanup: synced design Decision 1 YAML with live area naming; skill area table is SoT and maps surfaces to repo paths / `watch-main`.

