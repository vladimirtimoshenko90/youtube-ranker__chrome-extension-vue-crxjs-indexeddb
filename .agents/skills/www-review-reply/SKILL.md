---
name: www-review-reply
description: >-
  Read-only author opinion on pasted code review notes about the pending
  changes in the current folder: agree, partially agree, skip, or disagree
  with each note, then a short bottom line. Use when the user asks for
  www-review-reply, review reply, or an opinion on review notes. Never edits
  files or implements the notes.
disable-model-invocation: true
---

# www-review-reply

**Job:** Give the author's opinion on pasted code review notes about the
pending changes in the current folder. Stop.

**Do not:** edit files, stage, commit, push, or start fixing the notes.

## 1. Check the notes

- No review notes in the message → ask for them and stop.
- Judge each note against the pending changes in the current folder.
  Re-read whatever code is useful.
- If the notes are clearly about other changes, say so and stop.

## 2. Pick a stance for each note

- **agree** — right; do it as suggested.
- **partially agree** — real problem, but a different fix is better.
- **skip** — fair, but not worth doing (cosmetic, no real gain).
- **disagree** — wrong, out of scope, or makes the work worse.

## 3. Reply

Cover every note, in order. Add no new findings. If there are several
reviews, number the notes R1.1, R2.1, … and don't explain duplicates
twice.

```markdown
## Review reply

1. **<stance>** — <why, and what to change if anything>

## Bottom line

1. <stance> — <one short line>
```

End after the bottom line.
