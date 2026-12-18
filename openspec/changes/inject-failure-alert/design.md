# Design

## Context

See proposal.md — Why (**YRC-47**). Per-surface inject handlers (home, search, watch-main, watch-sidebar, channel) already resolve an inject-into element, call scrape, and either mount via `injectRatings` or return silently on `null`. Polling in `content-scripts/main.ts` re-invokes handlers every second. Early-exit today uses `.rating-root` presence only. See the `surface-injection` delta for behavioral requirements.

No IndexedDB / service-worker / overview changes.

## Goals / Non-Goals

**Goals:**
- Shared scrape failure result (typed reason) consumed by all surface handlers
- Shared mount helper for the failure alert under the same inject-into used for ratings
- Distinct DOM marker so poll retries while alert is present, then tear down alert and mount ratings on success

**Non-Goals:**
- Debounce / “stuck only after N polls”
- Diagnostic toggle
- Page-level health when inject-into never appears
- New state libraries or MutationObserver rewrite of the poll loop
- New unit/fixture tests for failure alert, typed scrape failures, or upgrade path (defer; keep existing happy-path suite green only)

## Decisions

### 1. Scrape returns success | failure(reason), not bare null

Change surface scrapes (and shared helpers as needed) so incomplete results carry a first-failure reason: `missing-video-id` | `missing-video-title` | `missing-author`.

- **Why:** Tooltips need a stable reason; today’s `null` discards which check failed.
- **Alternatives:** Generic “couldn’t inject” tooltip only (rejected — less useful for complaints); free-form strings (rejected — harder to test and inconsistent).
- **Note:** `videoInfoFromLink` currently collapses missing id and missing title into one `null`. Split or wrap that helper so callers can return the correct reason when only one field is missing.

### 2. Shared `injectFailureAlert(el_injectInto, reason)` beside `injectRatings`

Mount a small Vue (or lightweight DOM) root under inject-into, same pattern as `injectRatings` / `VideoRatingsInject.vue`. Visual: compact bright red chip, top-right; warning-triangle mark plus short on-screen reason label. Prefer extending the existing inject helper pattern over a parallel framework.

- **Why:** One mount path for all surfaces; keeps handlers thin.
- **Alternatives:** Inline DOM per handler (duplication); reuse `.rating-root` with a failure prop (overloads ratings component and complicates “skip if `.rating-root`”).

### 3. Distinct marker class for the alert (not `.rating-root`)

Handlers skip only when ratings `.rating-root` is present. Presence of the failure-alert marker alone MUST NOT skip retry. On successful scrape: remove the alert root (unmount if Vue), then `injectRatings`.

```
  inject-into
       |
       +-- has .rating-root?     --> skip
       +-- scrape ok?            --> remove alert if any; injectRatings
       +-- scrape fail + alert?  --> update reason if needed, or no-op
       +-- scrape fail, no alert --> injectFailureAlert
```

- **Why:** Satisfies “keep identifying points and upgrade when data appears” without treating failure as done.
- **Alternatives:** Encode failure inside `.rating-root` and special-case the skip check (more coupling).

### 4. Immediate always-on; first missing field wins

Show alert on first failed scrape after inject-into exists. No debounce in v1. Reason = first required check that fails for that surface (watch-sidebar never emits `missing-author`).

- **Why:** Matches locked product decisions; simplest implementation.
- **Trade-off:** Brief flashes during YouTube hydration are accepted for v1.

### 5. Defer automated tests for this feature

Do not add incomplete-scrape fixtures or upgrade-path tests in this change. Adapt existing happy-path scrape/inject tests only when signatures force it. Fixture coverage can land in a later change if regressions become painful.

## Risks / Trade-offs

- **[Risk] Hydration flash of red marks on slow cards** → Accepted for v1; debounce can be a later change if noisy.
- **[Risk] CSS specificity / YouTube layout clips the mark** → Position relative to inject-into with high z-index; adjust per surface only if live layout requires it.
- **[Risk] Reason taxonomy drift vs actual scrape checks** → Keep reasons aligned to real branches (video id, title, author).
- **[Risk] Vue app leak if alert removed without unmount** → Tear down via the same createApp/unmount pattern used for mounts, or document a single remove helper that unmounts then removes the node.
- **[Risk] No automated coverage of alert/upgrade paths** → Accepted for v1; rely on always-on UI visibility and a later test change if needed.

## Migration Plan

No storage migration. Ship with content-script refresh only (do not reinstall unpacked extension). Rollback = revert the change; no data shape to unwind.

## Open Questions

None that block specs or tasks; exact glyph/CSS for the mark is an implementer detail within “bright red chip, warning triangle, short on-screen reason, top-right.”
