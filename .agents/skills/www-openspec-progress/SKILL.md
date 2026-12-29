---
name: www-openspec-progress
description: >-
  Show active OpenSpec changes with a concise status summary for every
  completed and pending task. Use when asked for OpenSpec progress, task
  status, or to see where work stands across active changes.
disable-model-invocation: true
---

# www-openspec-progress

Show progress for every active OpenSpec change in the current repository, including a concise summary of every completed and pending task. This skill is read-only.

## Procedure

1. Run `openspec list --json` from the current repository.
2. If the returned `root` is `null`, report that this checkout has no OpenSpec root and stop. Do not initialize OpenSpec or create files.
3. If there are no active changes, report that there are no active OpenSpec changes and stop.
4. For each change in `changes`, run `openspec instructions apply --change "<name>" --json`. Use its task `id`, `description`, and `done` values as the source of truth.
5. Report one section per change in the order returned. Include the overall `N/M tasks complete` count and every tracked task in its original order:
   - Keep each task's number exactly as in the tasks file — the leading number of its description (e.g. `1.1`, `2.3`), falling back to its `id` when there is none; never renumber sequentially.
   - Mark completed tasks with a leading `✅`; leave pending task lines unmarked.
   - Summarize each description into one concise line without changing the task's intent.
   - Identify the next pending task, if any.
   - If all tracked tasks are complete, state that the active change has no pending tasks.
6. If apply instructions return `state: "blocked"`, clearly report the blocked state, the CLI's `instruction`, and any `missingArtifacts`. Do not infer completion or suggest implementation based on incomplete task data.
7. Surface CLI errors instead of guessing. Do not edit files, update task checkboxes, stage, commit, sync, or archive.

## Output

Use compact Markdown, for example:

```markdown
## Active OpenSpec progress

### `<change-name>` — 2/5 tasks complete
- ✅ 1.1 — Add the author filter.
- ✅ 1.2 — Keep or replace selection when filtering.
- 1.3 — Update the filtered author count.
- 1.4 — Show a no-match state with a clear action.
- 2.1 — Reveal authors incrementally.

Next: 1.3 — Update the filtered author count.
```

Task numbers match the tasks file exactly, and only completed tasks carry a leading `✅` — pending tasks are simply unmarked — so the report aligns with `tasks.md` line by line. Do not include full source paths or copy long task descriptions verbatim unless the user asks for the complete task text.
