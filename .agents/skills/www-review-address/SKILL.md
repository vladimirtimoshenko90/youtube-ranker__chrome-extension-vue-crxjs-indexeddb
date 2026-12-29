---
name: www-review-address
description: >-
  Evaluate another agent's code-review notes on the pending changes in
  the current folder, then fix what is real and worthwhile and skip the
  rest. Use when the user asks for www-review-address, or to address,
  apply, or fix code-review notes/findings. Edits files but never
  stages, commits, or pushes.
disable-model-invocation: true
---

# www-review-address

**Job:** Address pasted code-review notes on the pending changes in the
current folder. Fix what is real and worthwhile, skip the rest, then
report. Stop.

**Do not:** stage, commit, push, or touch unrelated work.

## 1. Check the notes

- No review notes in the message → ask for them and stop.
- Derive the pending changes from Git in the current checkout and
  judge each note against them. Re-read whatever code is useful.
- If the notes are clearly about other changes, say so and stop.

## 2. Pick an action for each note

- **fix** — real and worth fixing. You may use a better solution than
  the reviewer suggested.
- **improve** — not raised by the reviewer, but a directly relevant
  improvement that clearly makes the code better.
- **skip** — incorrect, out of scope, not worthwhile, or would make
  the project worse.

## 3. Apply

Fix and improve in place. Run relevant checks and format edited files
as required by project rules. Preserve unrelated work.

## 4. Report

Concise, professional summary of what changed and the checks run, or
why you chose not to change anything.
