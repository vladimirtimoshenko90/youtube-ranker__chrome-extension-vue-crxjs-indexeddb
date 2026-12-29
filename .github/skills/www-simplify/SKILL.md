---
name: www-simplify
description: Rephrase the latest answer shorter and clearer, or a named topic from it
disable-model-invocation: true
argument-hint: <topic>
---

# www-simplify

Rephrase the latest answer so it is shorter and easier to read. Invoked explicitly via `/www-simplify`.

## Topic selection

1. **Args after the command / explicit topic** (e.g. `/www-simplify the corrections`, `/www-simplify fallback branch`) → rephrase **that** part only.
2. **No topic** (bare `/www-simplify`) → rephrase the **latest substantive assistant reply** in this chat (not small talk, not tool noise).
3. If both chat context and a topic exist, **topic wins**.
4. If bare invoke and there is nothing clear to simplify, ask one short clarifying question; do not invent a new explanation.

## Output rules

- **Same meaning.** Do not add new ideas, caveats, options, or recommendations that were not in the source reply.
- **Shorter.** Cut repetition, throat-clearing, and nested hedging. Prefer fewer sentences.
- **Plain language.** Everyday words. Avoid jargon unless the source used it as a necessary term — then keep the term and give a short plain gloss only if the source already needed one.
- **Human-readable.** Short paragraphs or a tight bullet list. No essay structure unless the source was a list of distinct points that still need separation.
- **No meta.** Do not apologize, narrate that you are simplifying, or quote these instructions.
- Deliverable is the rewritten answer only (a one-line lead-in is OK if it helps orientation).
- Do not implement code, edit files, or start OpenSpec changes unless the user separately asks.

## Examples

**Bare**

```text
User: /www-simplify
(assistant's previous reply was long and hard to follow)
→ Same points, half the length, plain wording
```

**With topic**

```text
User: /www-simplify the corrections
→ Only the "corrections" part of the last reply, rewritten clearly
```
