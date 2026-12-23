---
name: www-openspec-drop
description: >-
  Drop uncommitted OpenSpec change-set files from the pending work and leave
  every other pending file untouched. Use when the user asks for
  www-openspec-drop or to drop the pending OpenSpec changeset. If there are no
  pending OpenSpec change-set files, say there is nothing to drop and stop.
  Never archives, commits, or edits other files.
disable-model-invocation: true
---

# www-openspec-drop

Sometimes an OpenSpec change has already been implemented, and the OpenSpec
artifacts for that change are now redundant. This skill exists so those
planning files can be thrown away while the implementation stays pending.
Later, the implementation can be committed without the OpenSpec artifacts.

Review the pending git changes in the current folder.

Look for uncommitted OpenSpec change-set files. These are the planning
artifacts of an in-progress OpenSpec change, for example `proposal.md`,
`design.md`, `tasks.md`, the change metadata file, and any delta spec files
that belong to that same pending change.

If such pending OpenSpec change-set files are present, fully drop them. Remove
the whole pending change set, not only one artifact from it.

If no pending OpenSpec change-set files are present, do nothing else. Say that
there is nothing to drop, and stop.

Keep every other pending change untouched. That includes product code, tests,
README files, and any other pending work that is not part of the OpenSpec
change set being dropped.

Do not archive the change, do not sync main specs, do not commit, and do not
push.
