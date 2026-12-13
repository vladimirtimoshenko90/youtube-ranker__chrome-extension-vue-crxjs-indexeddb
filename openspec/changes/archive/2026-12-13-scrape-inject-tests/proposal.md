# Proposal

## Why

**YRC-34**: Scrape and inject are unstable across surfaces, so rating UI often fails to appear. We introduce minimal automated fixture tests — one lightweight happy path per existing scrape/inject surface — with scrape and inject covered as separate test sets, and grow edge cases later when bugs show up.

## What Changes

- Add Vitest and `tests/content-scripts/` with one lightweight HTML fixture per existing surface: home, search, watch-main, watch-sidebar, channel
- Small content-scripts split so all surface handlers are callable without `setInterval`
- **Scrape test set:** per-surface happy-path scrape assertions (video id, title, ≥1 author)
- **Inject test set:** per-surface happy-path inject assertions (`.rating-root`; storage mocked empty), separate from scrape tests
- Record in `openspec/config.yaml` that scrape/inject bug fixes must add a fixture test covering the case

## Capabilities

### New Capabilities
- `surface-injection`: Scrape video metadata from page surfaces and inject rating UI; one happy-path fixture check per existing surface, with scrape and inject verified separately

### Modified Capabilities
- (none)

## Impact

- **Primary layer:** content-scripts
- **Dev deps:** Vitest + DOM environment; thin SW/`chrome` mocks for inject mount
- **Out of scope:** multi-author and other edge fixtures; live page E2E; extension load in tests; interval/timing; storage/broadcast; asserting UI beyond `.rating-root`
