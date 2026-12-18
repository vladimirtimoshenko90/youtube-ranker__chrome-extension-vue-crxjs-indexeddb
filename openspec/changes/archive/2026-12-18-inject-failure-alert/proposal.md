# Proposal

## Why

**YRC-47**: When a surface finds an inject-into target but scrape cannot assemble the data needed to mount ratings, handlers today return silently. Users cannot see where injection is stuck on live YouTube pages, so scrape/DOM regressions stay invisible until someone digs in DevTools. An always-on, per-tile failure mark makes incomplete injects obvious immediately.

## What Changes

- When an injection surface has identified its inject-into element but scrape is incomplete, mount a compact always-on failure alert on that element (bright red chip with warning triangle + short reason, top-right of the inject block) instead of doing nothing.
- Expose a short typed scrape-failure reason (first missing required field) as brief on-screen text next to a warning-triangle mark so the failure is readable at a glance.
- Keep polling: while only the failure alert is present, handlers must keep retrying scrape; when scrape later succeeds, remove the alert and mount the normal ratings inject in its place.
- Happy-path inject behavior is unchanged when scrape succeeds on the first try.
- **Out of scope:** diagnostic/toggle mode; page-level or surface-level alerts when no inject-into target exists yet; delayed/debounced “stuck only” gating; free-form tooltip prose; service-worker / IndexedDB / overview-page changes; fixing underlying scrape selectors beyond what is needed to express failure reasons; new unit/fixture tests for the failure alert, typed scrape failures, or alert→ratings upgrade path (existing happy-path tests may be adjusted only to keep compiling/green).

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Require a visible inject-failure alert when inject-into is present but scrape cannot produce mountable video data; typed failure reason as short on-screen label; upgrade path from alert to ratings inject when scrape later succeeds.

## Impact

- **Primary layer:** content-scripts (per-surface inject handlers, scrape result shape, shared inject helpers / Vue mount for the alert).
- **Tests:** no new coverage for this feature in v1; only mechanical updates to existing happy-path tests if scrape/inject signatures change.
- No storage, service-worker, or overview UI impact.
