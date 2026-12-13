# Proposal

## Why

**YRC-42** (under **YRC-41** stabilize surface injection): After client-side navigation from the home feed to a watch page, the watch-main rating widget does not appear. A full reload on the same watch URL restores it. Watch-main scrape fails to resolve a stable author channel id (`UC…`) because SPA leaves home-shaped script payloads and handle-only owner links, while author ids remain available elsewhere on the page.

## What Changes

- Extend watch-main author scrape with SPA-safe fallbacks so a valid `UC…` author can be resolved after home → watch soft navigation
- Add a fixture + scrape (and inject if needed) test covering the post-SPA / handle-only owner case

## Capabilities

### New Capabilities
- (none)

### Modified Capabilities
- `surface-injection`: Require watch-main scrape to succeed when owner chrome is handle-only and watch-shaped `ytInitialData` is absent, as long as a stable channel id is still available on the watch page

## Impact

- **Primary layer:** content-scripts (`scrape.watchMain` / shared scrape helpers; inject path unchanged once scrape succeeds)
- **Tests:** new or extended fixture under `tests/content-scripts/`
- **Out of scope:** broader YRC-41 work (other SPA inject failures, stale widget teardown / YRC-17, navigation event rewrite); storage/SW/overview; rewriting the content-script poller; live E2E
