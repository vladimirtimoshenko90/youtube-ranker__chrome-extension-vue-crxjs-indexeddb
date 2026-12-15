# Tasks

## 1. Watch-main scrape (DOM-first + ytInitialData)

- [x] 1.1 Replace `shared/ytInitialData.ts` with watch-only thin helper `shared/ytInitialData.util.ts` (parse script + videoId guard + owner/collab authors); stop exporting home index/live-merge APIs — verify TypeScript compiles for the new exports
- [x] 1.2 Rewrite `scrape.watchMain` to DOM-first authors (owner / primary-column `/channel/UC…`), then the watch-only `ytInitialData` helper; remove all `.data` / polymer usage — verify watch-main scrape tests (happy-path, nav-after-home, multi-author) pass
- [x] 1.3 Confirm watch-main inject tests still pass (`npm test` filter for watch-main)

## 2. Shared helpers + non-watch surfaces

- [x] 2.1 Strip polymer helpers from `scrape.util` (`browseIdFromElementData`, `matchInNearbyData`, polymer title regex); keep explicit-DOM helpers and a small `browseEndpoint` only if still used by the watch `ytInitialData` helper — verify no remaining polymer-data imports
- [x] 2.2 Change `scrape.home` to DOM id/title + authors from DOM UC or lockup `browseId` in `ytInitialData`; live-shaped home fixture (`/@` + minimal script) — verify home scrape + inject tests pass
- [x] 2.3 Smoke search, watch-sidebar, and channel scrape/inject tests after helper slimming — verify those test files stay green

## 3. Slim fixtures

- [x] 3.1 Slim all `_fixtures/**/*.html` to a short YouTube-shaped spine plus scrape/inject tags/ids/classes; shared `_fixtures/human-preview.css` for preview look; no per-file style blobs / empty sibling cards — verify each surface’s scrape + inject tests still pass
- [x] 3.2 Confirm `ytInitialData` blobs are minimal watch-main ones (happy-path, multi-author, soft-nav leftover) plus home lockup author blob — verify watch-main + home scrape tests pass

## 4. Full verification

- [x] 4.1 Run full `npm test` and fix any remaining fixture/scrape fallout
- [x] 4.2 Manual check after refresh (not reinstall): watch-main single-author, one collab if available, one readonly surface (search or channel) — note pass/fail in the apply commit message or chat

## Workflow follow-up

- Archive the change after apply is complete and tests are green.
- Commit plan vs apply per project git cadence when the user asks.
