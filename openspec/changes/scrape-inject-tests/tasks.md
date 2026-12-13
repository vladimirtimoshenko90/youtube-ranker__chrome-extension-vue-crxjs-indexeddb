# Tasks

Each numbered section is one incremental commit unless noted. Scope: one lightweight happy path per existing surface. **Scrape tests and inject tests are separate sets** (not one consolidated test per surface).

## 1. Production prep — export surface handlers

- [x] 1.1 Extract/export all five surface handlers so each is callable without `setInterval`; leave `main.ts` as a thin interval caller; verify `npm run build`
- [x] 1.2 Manual check: at least watch-main and one list surface (home or search) still show rating UI after refreshing the existing unpacked load (do not reinstall)

**Suggested subject:** `YRC-34: content-scripts: export surface handlers for fixture tests`

## 2. Test runner setup

- [x] 2.1 Add Vitest (+ DOM environment), Vitest config with `@` → `src` alias, `npm test` script, and `include` for `tests/content-scripts/**/*.{test,spec}.ts`; create empty `tests/content-scripts/` (or placeholder) so discovery is wired; verify `npm test` exits successfully with no real cases yet

**Suggested subject:** `YRC-34: tooling: add Vitest harness for content-script fixtures`

## 3. Happy-path fixtures (all surfaces)

- [x] 3.1 Add one trimmed happy-path HTML fixture per surface under `tests/content-scripts/_fixtures/` (`home`, `search`, `watch-main`, `watch-sidebar`, `channel`) plus a small load helper; verify each fixture loads into the test DOM (no scrape/inject assertions in this commit)

**Suggested subject:** `YRC-34: content-scripts: add happy-path HTML fixtures per surface`

## 4. Scrape test set

- [x] 4.1 Add scrape-only tests for all five happy-path fixtures (home, search, watch-main, watch-sidebar, channel): assert video id, non-empty title, ≥1 `UC…` author; no inject / no SW; verify `npm test` passes for the scrape suite

**Suggested subject:** `YRC-34: content-scripts: add scrape happy-path fixture tests`

## 5. Inject test set

- [x] 5.1 Add SW/`chrome` stubs (empty ratings) shared by inject tests; verify a minimal mount path does not throw
- [x] 5.2 Add inject-only tests for all five surfaces: call the exported handler on each fixture; assert `.rating-root` under that surface’s inject target; verify `npm test` passes for scrape + inject suites

**Suggested subject:** `YRC-34: content-scripts: add inject happy-path fixture tests`

## 6. Process rule for scrape/inject bugs

- [x] 6.1 Add a short rule to `openspec/config.yaml` (tasks and/or context): when fixing a scrape or inject bug, add a fixture test for that case (in the matching scrape or inject set) and keep all tests green; verify the rule text is present (process only — no product-spec change)

**Suggested subject:** `YRC-34: tooling: require fixture tests for scrape/inject bug fixes`

## Workflow follow-up

- Ticket: **YRC-34**. Suggested apply commits: (1) handler exports, (2) Vitest setup, (3) fixtures, (4) scrape tests, (5) inject tests, (6) config rule — then archive with the final apply commit per project operations, or fold 6 + archive into the last commit if preferred.
- Commit plan after propose (`YRC-34: … (plan)`). Archive so `surface-injection` lands in main specs.
