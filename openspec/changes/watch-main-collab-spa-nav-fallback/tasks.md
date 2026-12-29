# Tasks

Each `##` section below is a separate git commit: when applying this change, land every task in a section together as one standalone commit, in section order.

## 1. Test fixture

- [ ] 1.1 Adopt the pre-generated `tests/content-scripts/_fixtures/watch-main/multi-author-spa-nav.html` as-is — it was generated and verified during planning from the live DOM snapshots, so keep it unchanged. It mirrors the SPA-navigation state: collab owner chrome with hidden `ytd-channel-name` and no `/@…` owner anchors, channel-shaped script `ytInitialData` (no `currentVideoEndpoint` / `twoColumnWatchNextResults`), and a `videoRenderer` for `v=--7Nufi5d9s` carrying the two-author collab dialog (`NationalGeographic`, `NatGeoAnimals`). Verify it loads via `loadFixture('watch-main', 'multi-author-spa-nav')`.

## 2. Fixture-shape test

- [ ] 2.1 Add fixture-shape assertions (a `watch-main.fixture.test.ts` following the playlist fixture-test pattern) that the fixture's owner renderer has no `a[href*="/@"]` author link and its script `ytInitialData` has no `currentVideoEndpoint` / `twoColumnWatchNextResults`; verify the test passes.

## 3. Watch-main collab fallback

- [ ] 3.1 Extend the private `scrapeAuthorsFromYtInitialData` in `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` with the fallback chain — watch-shaped extraction first, then `videoRendererCollabAuthorsFromYtInitialData`, then `lockupCollabAuthorsFromYtInitialData`, first non-empty result wins — importing only existing exports and leaving `shared/ytInitialData.util.ts` untouched; verify the existing watch-main scrape tests still pass.
- [ ] 3.2 Add the SPA-navigation scrape test in `tests/content-scripts/watch-main/watch-main.scrape.test.ts`: `scrapeWatchMain()` on `loadFixture('watch-main', 'multi-author-spa-nav')` returns the current video id, a non-empty title, and at least two distinct handle aliases that are not channel ids; verify it passes.
- [ ] 3.3 Add the both-shapes-miss scrape test: derive a miss fixture from `multi-author-spa-nav.html` (a copy whose `videoRenderer` `videoId` does not match the loader's `v=`, so no collab dialog matches the current video), then assert `scrapeWatchMain()` on it returns `{ reason: 'missing-author' }` and invents no aliases; verify it passes.

## 4. Inject mounting

- [ ] 4.1 Add the SPA-navigation inject test in `tests/content-scripts/watch-main/watch-main.inject.test.ts`: running the watch-main handler on `loadFixture('watch-main', 'multi-author-spa-nav')` mounts a `.rating-root` under the watch-main inject target and mounts no inject-failure alert; verify it passes.
- [ ] 4.2 Run the full `npm test` suite and confirm every existing surface suite (watch-main, search, home, channel-videos, channel-header, channel-featured, channel-search, watch-sidebar, watch-playlist, history, playlist) stays green.

## Workflow follow-up

- Archive the change after the implementation is reviewed, following the default separate-archive guidance.
