# Tasks

Each `##` section below is a separate git commit: when applying this change, land every task in a section together as one standalone commit, in section order.

## 1. Test fixture

- [x] 1.1 Regenerate `tests/content-scripts/_fixtures/watch-main/multi-author-spa-nav.html` from the live snapshots `watch-main__multi-author__after-nav.html` / `watch-main__multi-author__after-nav-full-page-reload.html` (video `sTz4BIb2pDY`, co-authors Swag/`@javaswag` + Тысяча Фичей/`@apkhmv`): collab owner chrome with hidden empty `ytd-channel-name` and no `/@…` owner anchors, channel-shaped script `ytInitialData` (no `currentVideoEndpoint` / `twoColumnWatchNextResults`) whose `videoRenderer` for the current video id carries the collab dialog. The fixture keeps the real video id, so tests load it with `loadFixture('watch-main', 'multi-author-spa-nav', { url: 'https://www.youtube.com/watch?v=sTz4BIb2pDY' })`; verified it loads, the script parses via `parseYtInitialDataScript`, and the real `videoRenderer` dialog yields both aliases.

## 2. Failing bug-covering scrape test

- [x] 2.1 Add the SPA-navigation scrape test in `tests/content-scripts/watch-main/watch-main.scrape.test.ts`: `scrapeWatchMain()` on the regenerated fixture returns the current video id, the real title, and at least two distinct handle aliases (`javaswag`, `apkhmv`) that are not channel ids. Red until the Commit 3 fix lands — commit it failing so the bug is documented in history.

## 3. Watch-main collab fallback fix

- [ ] 3.1 Extend the private `scrapeAuthorsFromYtInitialData` in `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` with the fallback chain — watch-shaped extraction first, then `videoRendererCollabAuthorsFromYtInitialData`, then `lockupCollabAuthorsFromYtInitialData`, first non-empty result wins — importing only existing exports and leaving `shared/ytInitialData.util.ts` untouched; verify the Commit 2 scrape test turns green and the existing watch-main scrape tests stay green.
- [ ] 3.2 Add the both-shapes-miss scrape test: derive a miss fixture from `multi-author-spa-nav.html` (a copy whose `videoRenderer` `videoId` does not match the URL's `v=`, so no collab dialog matches the current video), then assert `scrapeWatchMain()` on it returns `{ reason: 'missing-author' }` and invents no aliases; verify it passes.

## 4. Inject mounting

- [ ] 4.1 Add the SPA-navigation inject test in `tests/content-scripts/watch-main/watch-main.inject.test.ts`: running the watch-main handler on `loadFixture('watch-main', 'multi-author-spa-nav', { url: 'https://www.youtube.com/watch?v=sTz4BIb2pDY' })` mounts a `.rating-root` under the watch-main inject target and mounts no inject-failure alert; verify it passes.
- [ ] 4.2 Run the full `npm test` suite and confirm every existing surface suite (watch-main, search, home, channel-videos, channel-header, channel-featured, channel-search, watch-sidebar, watch-playlist, history, playlist) stays green.

## Workflow follow-up

- Archive the change after the implementation is reviewed, following the default separate-archive guidance.
