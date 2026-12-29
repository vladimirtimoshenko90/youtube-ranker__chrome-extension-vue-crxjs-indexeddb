---
applyTo: 'tests/**'
---

# Tests

- Match the existing layout under `tests/`; don't invent a parallel tree.
- Every `it`: `// arrange` → `// act` → `// assert` (lowercase labels; blank line between blocks).
- Prefer short `it(...)` titles that name the **behavior or failure mode**, not the fixture stem or DOM/setup details. Fixture id stays in `loadFixture(...)`.
- Bug fix for behavior under test → add/adjust a covering test → `npm test` green before done.
