---
name: www-openspec-code-review
description: >-
  Read-only review of uncommitted work against the active OpenSpec change:
  correctness, task coverage, and tech-debt risk. Use when the user asks for
  www-openspec-code-review, OpenSpec code review, review pending/uncommitted
  changes before commit, or when an implementing agent wants a cold second
  opinion so a dirty commit is avoided. Never edits files or commits.
disable-model-invocation: true
---

# www-openspec-code-review

**Job:** Review uncommitted changes. Write a clear résumé. Stop.

**Do not:** edit files, stage, commit, push, update task checkboxes, or “just
fix” findings.

Assume **no chat history**. Ignore any implementer narrative you were given;
re-derive from git + OpenSpec only.

## 1. Load evidence

In parallel:

- `git status`
- `git diff` and `git diff --cached`
- Read untracked source files that belong to the work (skip junk/secrets)

No uncommitted changes → say so and stop. Mixed tree → review only
OpenSpec-related paths (or ask); list the rest under Ignored paths.

## 2. Load intent

- Active change in `openspec/changes/` (not `archive/`), or the one named.
- `tasks.md`: map the diff to the relevant `## Commit N` slice (**Boundary:**
  + checkboxes). If no fences, map to the unchecked tasks the paths imply.
- Skim `design.md` / delta specs / `proposal.md` only as needed for behavior.
- Skim `openspec/config.yaml` `context` for layer/API constraints.

## 3. Judge the diff

Ask only:

1. **Coverage** — Does the code finish that slice? Any `[x]` without real
   behavior? Work outside **Boundary:**?
2. **Correctness** — Will this break or quietly violate design/spec
   invariants? Spot-check call sites of changed symbols.
3. **Debt** — Did this diff add much noise (dead helpers, needless
   abstraction, drive-by refactors)? Pre-existing mess is out of scope
   unless worsened here.
4. **Fit** — Follow `openspec/config.yaml` context (layers, client/SW
   boundaries, no parallel APIs).

Optional: run a cheap readonly check the repo already uses (e.g.
`npx vue-tsc --noEmit`). If a task says “verify” and you did not verify,
say that — do not claim pass.

## 4. Résumé (only output)

```markdown
## OpenSpec code review (uncommitted)

**Change:** ...
**Slice:** ...
**Verdict:** Approve | Approve with notes | Changes requested

### Summary
...

### Findings
- [blocker|should-fix|nit] `path`: ... → do this instead: ...

### Verification gaps
...

### Ignored paths
...
```

- **blocker** anywhere → Changes requested  
- Load-bearing **should-fix** for the slice → Changes requested  
- Otherwise Approve / Approve with notes  

Suggest `/www-git-commit` only on Approve (or notes the human accepts).
On Changes requested: implementer fixes, then re-run this skill.
