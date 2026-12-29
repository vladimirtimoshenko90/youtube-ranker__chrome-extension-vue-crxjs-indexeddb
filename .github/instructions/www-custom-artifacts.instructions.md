---
applyTo: "**"
---

# www- prefix for custom agent artifacts

When creating **new project-owned** agent rules, skills, or slash commands in this repo:

- Use a `www-` prefix on the artifact `name`, directory name, and filename (e.g. `www-git-commit.md`, `www-no-git-push.mdc`).
- Prefer `www-` + kebab-case purpose.
- Do **not** rename or prefix third-party / library / OpenSpec (`openspec-*`) / Cursor or Copilot built-in artifacts.

# Agent commands

- A `www-` command under `.cursor/commands/` must have the same command under `.opencode/commands/` and under `.github/skills/` as `www-<name>/SKILL.md`, and vice versa. Create, rename, or delete all three together.
- The body stays identical in all three; only the frontmatter differs: the `.opencode` copy adds `description:`, the `.github/skills` copy is an Agent Skills `SKILL.md` — `name:` matching the directory, `description:` verbatim, `disable-model-invocation: true` on every skill (commands are user-invoked only, same as in Cursor/OpenCode; plain-English asks are routed via `copilot-instructions.md`), plus `argument-hint:` for parameterized ones (`www-ascii`, `www-simplify`, `www-worktree-remove`).
- Commands live only in those three folders; global skills under `.agents/` are never copied into agent folders.
- A new rule file under `.cursor/rules/` must be registered in `.opencode/opencode.json` `instructions` and mirrored under `.github/instructions/` as `<name>.instructions.md`.
