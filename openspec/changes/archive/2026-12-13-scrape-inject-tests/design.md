# Design

## Context

See proposal.md — Why (**YRC-34**). Today `main.ts` polls five surfaces: home, search, watch-main, watch-sidebar, channel. This change adds a minimal harness, one happy-path fixture per surface, and **two separate test sets** (scrape vs inject). No IndexedDB changes. Edge cases come later when bugs appear. Commits 1–2 landed handler exports and Vitest setup; remaining work (tasks 3–6): fixtures, scrape suite, inject suite, process rule.

## Goals / Non-Goals

**Goals:**
- Vitest + `tests/content-scripts/`
- Export all five surface handlers for direct calls
- One happy-path fixture per surface
- Separate scrape tests and inject tests (not one consolidated test per surface)

**Non-Goals:**
- Choosing or documenting scrape implementation strategy
- Multi-author / negative / other edge fixtures in this change
- Live pages, extension harness, interval behavior
- Asserting UI beyond `.rating-root`

## Decisions

### 1. Layout: `tests/content-scripts/`
Fixtures under `tests/content-scripts/_fixtures/<surface>/` as **flat scenario files** (no per-scenario subfolders):
- Baseline stem shared across surfaces: `happy-path.html`
- Later scenarios: semantic kebab-case stems beside it (`multi-author.html`, …)
- **HTML only** — parse DOM; if needed, embed global `ytInitialData` in the same HTML. No polymer `.data` / `*.data.json` harness
- **No URL files** — `loadFixture` sets surface location defaults in code; rare overrides via `loadFixture(surface, scenario, { url })`
- **Minimal in-file page shell** — each fixture wraps the real scrape/inject target in top-level YouTube hosts (`ytd-app`, `#masthead-container`, `#guide`, `#columns`, `#primary` / `#secondary`, grid/list placeholders). Empty sibling hosts render as rectangles; trailing `<style>` targets existing selectors only for single-file preview

Scrape and inject tests are separate files or suites (e.g. `*.scrape.test.ts` / `*.inject.test.ts`). Not under `src/`. Full multi‑MB page dumps stay outside the repo; commit trimmed shortcuts only.

### 2. Vitest + a DOM environment
Reuse `@` alias. Use jsdom or happy-dom — whichever mounts cleanly during apply.

### 3. Two test sets
- **Scrape set:** load fixture → call scrape → assert id / title / ≥1 `UC…` author. No inject, no SW required.
- **Inject set:** load fixture → call surface handler (or scrape + `injectRatings` as production does) → assert `.rating-root`. SW/`chrome` stubbed to empty ratings.

### 4. Small export only
Export all handlers used by the interval; `setInterval` stays a thin caller. No broad content-scripts rewrite.

### 5. Grow later + process rule
When a scrape/inject bug appears, add a fixture + test in the matching set, then fix. Encode that in `openspec/config.yaml` (process only).

### 6. Atomic apply
Prep → Vitest → fixtures → scrape suite → inject suite → process rule (see `tasks.md`).

## Risks / Trade-offs

- [Five fixtures still miss edge cases] → Accepted; expand when bugs appear  
- [Fixtures go stale] → Update fixture or code when that surface’s happy path breaks live  
- [DOM env gaps for Vue mount] → Affects inject set mainly; switch jsdom/happy-dom during apply if needed  

## Migration Plan

Dev-only test tooling. No extension ID / storage impact. Rollback = remove tests/config; handler exports are harmless.

Apply commits match `tasks.md` sections.
