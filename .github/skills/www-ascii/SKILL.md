---
name: www-ascii
description: Draw one clear plain-ASCII diagram of a topic or the latest chat context
disable-model-invocation: true
argument-hint: <topic>
---

# www-ascii

Draw one clear plain-ASCII diagram. Invoked explicitly via `/www-ascii`.

## Topic selection

1. **Args after the command / explicit topic** (e.g. `/www-ascii world map`, `/www-ascii storage schema`) → diagram **that** topic only.
2. **No topic** (bare `/www-ascii` or "draw ascii for this") → diagram the **latest substantive chat context** (last decided design, flow, or comparison — not small talk).
3. If both chat context and a topic exist, **topic wins**.
4. If bare invoke and context is empty/ambiguous, ask one short clarifying question; do not invent a random diagram.

## Output rules

- The diagram is the deliverable. Short label/caption OK; no long essay unless asked.
- **Plain ASCII only**: borders `+` `-` `|`, arrows `-->` `<--` `^` `v`, markers `*` `x`. No Unicode box-drawing or emoji.
- Prefer one focused figure. Add a second only if one cannot carry the idea.
- Match diagram kind to the topic: schema/ER, flow, state, comparison table, map/layout, sequence — whichever fits.
- Ground in real chat/code facts when the topic is this project; do not invent APIs or stores.
- Do not implement code, edit files, or start OpenSpec changes unless the user separately asks.

## Examples

**With topic**

```text
User: /www-ascii world map
→ ASCII world/region map for that request
```

**From chat (no topic)**

```text
User: /www-ascii
(chat just settled a videos + authors IndexedDB shape)
→ ASCII schema of that storage design
```
