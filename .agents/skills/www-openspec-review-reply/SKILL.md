---
name: www-openspec-review-reply
description: >-
  Read-only helper for replying to a code review from another AI agent. Use
  when the user pastes review Summary plus Findings and wants the current
  implementer agent to say whether they agree or disagree, without making any
  changes.
disable-model-invocation: true
---

# www-openspec-review-reply

**Job:** The user pastes a code review from another AI agent. Reply to that
review as the current implementer/author agent. Say whether you agree or
disagree with each finding, explain why, and stop.

**Never:** edit files, stage, commit, push, update task checkboxes, or apply any
code changes.

**Assume:** no chat history. Ignore any implementer narrative you were given;
derive everything from the review summary content the user provides.

## Input
The user message contains a pasted block like:

- `## OpenSpec code review (uncommitted)`
  - `**Change:** ...`
  - `**Slice:** ...`
  - `**Verdict:** ...`
  - `### Summary`
  - `### Findings`
  - `### Verification gaps`
  - `### Ignored paths`

## What this skill means
Treat the user input as if it said:

```text
Here is a code review from another AI agent.
Please review that review and tell us whether you agree or disagree with it.
If you disagree, explain why.
Do not apply any changes at this step.
```

## Steps
1. Extract `Change`, `Slice`, `Verdict`, `Summary`, `Findings`, and
   `Verification gaps` from the pasted review resume.
2. Read the review as the implementer/author agent who owns the current changes.
3. Reply to the review itself, not to the underlying code directly.
4. For each finding:
   - say `agree` or `disagree`
   - explain why in detail
   - when disagreeing, cite concrete evidence, missing context, or reviewer misunderstanding
5. If useful, comment on the overall `Summary` and `Verdict`.
6. Stay strictly review-only in this step. Give opinion only. Make no changes.

## Output (only)
Return a verbose response in chat with this structure:

```markdown
## Review Response

**Change:** <Change>
**Slice:** <Slice>
**Reaction to verdict:** <brief reaction>

### Summary response
<your opinion on the reviewer summary>

### Finding responses
- **Finding 1 - Agree|Disagree:** ...
- **Finding 2 - Agree|Disagree:** ...

### Verification response
<what was verified, what was not, and whether that affects the review>

### Resolution (plain language)
- **Decision:** <one sentence, plain language, unambiguous>
- **I will do:** <1-3 concrete next actions, or "nothing in this step">
- **I will not do:** <explicit non-actions, e.g., no code edits / no staging>
```

Keep the response focused on evaluating the external review. Apply no code
changes in this step.

End every response with the **Resolution (plain language)** section. Keep this
section short and direct so a human can understand the outcome in under
10 seconds.
