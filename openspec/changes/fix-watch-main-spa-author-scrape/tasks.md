# Tasks

## 1. Fixture for SPA-shaped watch-main

- [ ] 1.1 Add trimmed `tests/content-scripts/_fixtures/watch-main/` scenario HTML (handle-only owner, non-watch/`ytInitialData` unusable for this `v=`, primary-scoped `/channel/UC…`, title + `#primary-inner` + `#player-container ytd-player`) and verify `loadFixture('watch-main', '<scenario>')` loads with the watch URL
- [ ] 1.2 Add failing scrape test for that scenario (expects video id, non-empty title, ≥1 `UC…` author) and verify it fails on current code before the scrape fix

## 2. Watch-main author fallbacks

- [ ] 2.1 Extend `watchMainAuthors` with SPA-safe fallbacks per design (owner nearby `browseId` / primary-scoped `/channel/UC…` + name/`@` alias; keep existing paths first) and verify the new scrape test passes
- [ ] 2.2 Add inject assertion for the same fixture (`.rating-root` under watch-main target) and verify scrape + inject suites stay green with `npm test`

## 3. Manual check

- [ ] 3.1 Manual: refresh the existing unpacked load (do not reinstall), from home soft-navigate to a watch video, confirm watch-main rating UI appears without a hard reload

## Workflow follow-up

- Archive the change after apply (fold into post-apply commit per project cadence).
- Broader YRC-41 slices remain separate (later subtasks / changes).
