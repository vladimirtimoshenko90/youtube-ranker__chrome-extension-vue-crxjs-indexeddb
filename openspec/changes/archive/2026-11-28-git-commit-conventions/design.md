# Design

## Context

See proposal.md — Why. OpenSpec is configured; commit cadence/naming need to land in config + a commit skill/command. Project Cursor rules `www-custom-artifacts` and `www-no-git-push` already exist outside this change. Global `/git-name` proposes three messages and does not commit. Project skills live under `.agents/skills/`.

## Goals / Non-Goals

**Goals:**

- Make commit cadence + naming discoverable to OpenSpec/Cursor agents via `openspec/config.yaml`.
- Provide an explicit invoke path (`skill` + slash command) that classifies pending work and commits with one consistent message.
- Stay compatible with PowerShell on Windows and existing informal commit tone.

**Non-Goals:**

- Creating or editing `.cursor/rules/www-custom-artifacts.mdc` / `www-no-git-push.mdc` (already present outside this change).
- Replacing or editing global `~/.cursor/commands/git-name.md`.
- Agent-driven remote publish — banned by existing `www-no-git-push` rule; skill must still refuse push even if asked.
- Amend or skipping hooks unless the user’s separate commit-safety rules explicitly allow a rare amend case.
- Enforcing conventional-commit `feat:`/`fix:` across the whole history.
- Product extension behavior.

## Decisions

### 1. Encode cadence in `operations` (primary), not a long `context` essay

**House rule (authoritative):**

1. **Commit 1 — after propose:** planning artifacts only (`openspec/changes/<name>/…`). Freezes the spec/plan for that ticket/change.
2. **Commit 2 — after apply + archive:** implementation + checked-off tasks + archive move (+ synced main specs if any).

That **two-commit path is the default** for nearly every YRC/OpenSpec change.

**Exception — multiple apply executions:** if apply is split across sessions/slices, add **extra commits during apply** (partial apply), still ending with one commit that finishes remaining apply work **and** archive. Do not treat “separate archive-only commit” as the normal path.

Add under `openspec/config.yaml`:

```yaml
operations:
  apply:
    guidance:
      - "Default git cadence for a change: (1) commit plan after propose, before apply; (2) commit once after apply and archive together."
      - "If apply runs in multiple sessions/slices, commit each coherent partial apply; the final commit should include finishing apply plus archive."
      - "Commit subjects: [YRC-N: ]<area>: <what was done>. Areas are a fixed vocabulary (see www-git-commit-pending). Natural language after the area; no OpenSpec change-folder name required. Trailing (plan)/(archive) only for plan-only or archive-only commits — never (apply)/(partial). Never start with openspec."
  archive:
    guidance:
      - "Prefer folding archive (folder move + any spec sync) into the post-apply commit; do not require a third commit for archive in the default path."
```

Note: quote guidance strings — unquoted `:` breaks YAML and OpenSpec ignores the block.

Add a short `context:` one-liner that commit cadence/naming are under `operations` and `/www-git-commit` (`www-git-commit-pending`). Do not paste the full area table into `context:` — the skill owns the vocabulary (Decision 2).

**Alternatives considered:** Always three phase commits — rejected as default (ceremony). Single commit for everything — rejected (loses plan freeze). README-only — rejected (agents may not load it).

### 2. Naming strategy (subject ≤100 chars)

**Shape:** `[YRC-N: ]<area>: <what was done>[ (plan|archive)]`

1. Optional **`YRC-N:`** when a ticket exists.
2. **`<area>:`** from a fixed vocabulary (where the change lives) — see skill `www-git-commit-pending` (source of truth for the list).
3. **`<what was done>`** — brief natural language; do **not** require the OpenSpec change-folder kebab name.
4. Trailing **`(plan)`** / **`(archive)`** only for plan-only or archive-only commits; never `(apply)` / `(partial)`.
5. Never start with `openspec`. Multi-area commits → pick primary area or split the commit.

**Area vocabulary (≈ dozen; full table + path hints live only in the skill):** `home`, `search`, `watch` (code `watch-main`), `watch-sidebar`, `channel`, `content-scripts`, `service-worker`, `storage`, `overview`, `author-overview`, `shared-ui`, `infrastructure`, `tooling`, `build`.

| Kind | Example |
|------|---------|
| Plan | `YRC-29: watch: plan fix for ratings not reloading on navigation (plan)` |
| Implementation | `YRC-29: watch: reinject ratings when navigating between videos` |
| Tooling | `tooling: add commit cadence config and www-git-commit skill` |
| Archive-only | `YRC-30: tooling: sync playlist ratings specs into main (archive)` |

**Alternatives considered:** Free-form area phrases every time — rejected (inconsistent). Always tagging `(apply)` — rejected. Requiring change-folder kebab names — rejected.

### 3. Rely on existing `www-` / no-push Cursor rules

Project rules already enforce:

- `www-` prefix for new custom rules/skills/commands (`www-custom-artifacts`).
- Never `git push` even if asked (`www-no-git-push`).

This change only **consumes** those conventions (skill/command names must be `www-…`; skill must refuse push).

### 4. Skill location and trigger

- Path: `.agents/skills/www-git-commit-pending/SKILL.md`
- Frontmatter `name: www-git-commit-pending`
- `disable-model-invocation: true` — only when user invokes the skill/command (commits are intentional).
- Description must mention: commit pending changes, OpenSpec plan/apply/archive, `/www-git-commit`.

### 5. Slash command

- Path: `.cursor/commands/www-git-commit.md`
- Body: short pointer to follow the `www-git-commit-pending` skill (analyze → classify → name → stage → commit → verify). Keep thinner than the skill; skill owns the full procedure.

### 6. Skill procedure (high level)

1. Run `git status`, `git diff`, `git diff --staged`, `git log -15 --oneline`; inspect `openspec/changes/` (active) and recent `openspec/changes/archive/` if relevant.
2. Classify: `plan` | `apply` | `apply-partial` | `archive` | `apply+archive` | `unrelated` | `mixed` (if mixed/ambiguous, ask before committing).
3. Draft **one** subject from Decision 2 (optionally show 3 for user pick if they asked for choices; default: one message and proceed when the user invoked commit).
4. Stage intentional paths; never stage secrets (`.env`, credentials). Prefer staging the classified set, not blind `git add -A` when unrelated junk is present — if unclear, ask.
5. Commit with PowerShell-safe message (`git commit -m @'...'@` on Windows). No `--no-verify`, no amend unless user explicitly requested and safety rules allow.
6. Show `git status` + new hash. **Never push** — refuse if asked (same as `www-no-git-push`).

### 7. `skip_specs: true`

Tooling/docs only; no product requirement deltas.

## Risks / Trade-offs

- [Misclassification → wrong subject] → Ask on `mixed`; prefer showing classification in the reply.
- [Skill vs global git-name confusion] → Different names (`/www-git-commit` commits; global `/git-name` only suggests).
- [operations guidance ignored] → Skill duplicates the cadence/naming so commit path does not depend only on OpenSpec apply/archive prompts.

## Migration Plan

1. Update `openspec/config.yaml` operations (+ optional context one-liner).
2. Add skill + slash command (both `www-` prefixed).
3. Smoke: consistency check across config, existing rules, skill, command.
4. Use this change itself as the template: plan commit → apply → archive → second commit (or more only if apply was split).
