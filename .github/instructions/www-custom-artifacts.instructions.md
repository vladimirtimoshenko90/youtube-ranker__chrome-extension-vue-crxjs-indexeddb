---
applyTo: "**"
---

# www- prefix for custom agent artifacts

When creating **new project-owned** agent rules, skills, or slash commands in this repo:

- Use a `www-` prefix on the artifact `name`, directory name, and filename (e.g. `www-git-commit.md`, `www-no-git-push.mdc`).
- Prefer `www-` + kebab-case purpose.
- Do **not** rename or prefix third-party / library / OpenSpec (`openspec-*`) / Cursor or Copilot built-in artifacts.

# Agent commands vs global skills

Location is the classifier — both kinds share the same frontmatter style (`disable-model-invocation: true` everywhere), so never judge by content:

- **Commands** (invoked as `/www-<name>`) live only in the three mirrored homes: `.cursor/commands/www-<name>.md`, `.opencode/commands/www-<name>.md`, and `.github/skills/www-<name>/SKILL.md`. Create, rename, or delete all three together.
- The body stays identical in all three; only the frontmatter differs: the `.opencode` copy adds `description:`, the `.github/skills` copy is an Agent Skills `SKILL.md` — `name:` matching the directory, `description:` verbatim, `disable-model-invocation: true` on every skill (commands are user-invoked only, same as in Cursor/OpenCode; plain-English asks are routed via `copilot-instructions.md`), plus `argument-hint:` for parameterized ones (`www-ascii`, `www-simplify`, `www-worktree-remove`).
- **Global skills** (invoked as `@www-<name>`) live only under `.agents/skills/www-<name>/SKILL.md`. They are never copied into the command homes; a www-* skill there is complete as-is, and missing mirrors are not a review finding.
- New artifact? Slash-command UX → command (three homes); cross-harness, mention-invoked workflow → global skill (`.agents/` only).
- A new rule file under `.cursor/rules/` must be registered in `.opencode/opencode.json` `instructions` and mirrored under `.github/instructions/` as `<name>.instructions.md`.
