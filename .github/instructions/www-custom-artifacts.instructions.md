---
applyTo: "**"
---

# www- prefix for custom Cursor artifacts

When creating **new project-owned** Cursor rules, skills, or slash commands in this repo:

- Use a `www-` prefix on the artifact `name`, directory name, and filename (e.g. `www-git-commit.md`, `www-no-git-push.mdc`).
- Prefer `www-` + kebab-case purpose.
- Do **not** rename or prefix third-party / library / OpenSpec (`openspec-*`) / Cursor built-in artifacts.

# Agent commands

- A `www-` command under `.cursor/commands/` must have the same command under `.opencode/commands/` and vice versa (the `.opencode` copy adds a `description:` frontmatter). Rename or delete both together.
- Commands live only in those two folders; global skills under `.agents/` are never copied into agent folders.
- A new rule file under `.cursor/rules/` must be registered in `.opencode/opencode.json` `instructions`.
