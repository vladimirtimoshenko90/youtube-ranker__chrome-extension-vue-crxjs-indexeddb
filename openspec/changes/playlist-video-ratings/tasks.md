# Tasks

**YRC-30** — show video ratings on the watch playlist panel and the playlist page.

Apply in order (TDD: red → green). Each `##` section is a commit boundary. After fixtures, finish watch-playlist slices before starting playlist-page slices. Each later slice touches only that surface.

## 1. Fixtures

- [x] 1.1 Add fixture `tests/content-scripts/_fixtures/watch-playlist/happy-path.html` derived from the live watch-playlist snapshot: one truncated `ytd-playlist-panel-video-renderer` with `a#wc-endpoint` whose href includes `/watch?v=`, `ytd-thumbnail`, `#video-title` text, a plain-text byline, no invented `/@…` author link, neutral content, linked to `human-preview.css`; verify the fixture file exposes the watch href, title text, and thumbnail and has no `a[href*="/@"]` inside the row
- [x] 1.2 Add fixture `tests/content-scripts/_fixtures/playlist/happy-path.html` derived from the live playlist snapshot: one truncated horizontal `yt-lockup-view-model` with `yt-thumbnail-view-model`, `a.ytLockupMetadataViewModelTitle` whose href includes `/watch?v=`, views/age metadata, no invented `/@…` author link, neutral content, linked to `human-preview.css`; verify the fixture file exposes the title link and thumbnail and has no `a[href*="/@"]` inside the lockup

## 2. Watch-playlist — red tests

- [x] 2.1 Add `watch-playlist` to `tests/content-scripts/_fixtures/loadFixture.ts` with a default watch `list=` URL and marker `ytd-playlist-panel-video-renderer ytd-thumbnail`; verify `loadFixture` accepts the watch-playlist surface and loads the watch-playlist happy-path fixture
- [x] 2.2 Add `tests/content-scripts/watch-playlist/watch-playlist.scrape.test.ts` with one happy-path test asserting a video id, a non-empty title, and `authors` equal to `[]`; verify the scrape test file exists
- [x] 2.3 Add `tests/content-scripts/watch-playlist/watch-playlist.inject.test.ts` with one happy-path test asserting `.rating-root` under the row thumbnail, video-rating UI present, and no `.author-rating` row; verify the inject test file exists
- [x] 2.4 Run `npm test` and verify the new watch-playlist tests fail for the expected missing handler while all pre-existing tests stay green

## 3. Watch-playlist — green scrape

- [x] 3.1 Implement `scrapeWatchPlaylistRow` reading `v=` from the row watch href and title from `#video-title`, always returning `authors: []`; verify the watch-playlist scrape test passes and the inject test remains failing (`npm test`)

## 4. Watch-playlist — green inject and poll

- [x] 4.1 Add `watch-playlist` to `RatingsInjectContext` and give `.rating-root__watch-playlist` the same right-side overlay as watch-sidebar; verify the type and CSS class exist
- [x] 4.2 Implement `injectWatchPlaylistVideos`: iterate `ytd-playlist-panel-video-renderer`, use `ytd-thumbnail` as inject-into, skip when that thumbnail already has `.rating-root`, mount `injectRatings(..., 'watch-playlist', true, true, scrape)` on success, mount a thumbnail failure alert on missing id/title, and skip alert when the thumbnail is absent; verify the watch-playlist inject test passes (`npm test`)
- [x] 4.3 Poll `injectWatchPlaylistVideos` from `main.ts` on `/watch`, leaving other surface polling unchanged; verify `npm test` stays green for watch-playlist and all pre-existing surfaces
- [x] 4.4 Run full `npm test` and verify the suite is green, including watch-playlist scrape/inject tests and all pre-existing surfaces

## 5. Playlist — red tests

- [ ] 5.1 Add `playlist` to `tests/content-scripts/_fixtures/loadFixture.ts` with a default `/playlist?list=…` URL and marker `yt-lockup-view-model a.ytLockupMetadataViewModelTitle`; verify `loadFixture` accepts the playlist surface and loads the playlist happy-path fixture
- [ ] 5.2 Add `tests/content-scripts/playlist/playlist.scrape.test.ts` with one happy-path test asserting a video id, a non-empty title, and `authors` equal to `[]`; verify the scrape test file exists
- [ ] 5.3 Add `tests/content-scripts/playlist/playlist.inject.test.ts` with one happy-path test asserting `.rating-root` under the lockup thumbnail, video-rating UI present, and no `.author-rating` row; verify the inject test file exists
- [ ] 5.4 Run `npm test` and verify the new playlist tests fail for the expected missing handler while watch-playlist and all pre-existing tests stay green

## 6. Playlist — green scrape

- [ ] 6.1 Implement `scrapePlaylistCard` using `videoInfoFromLink` on `a.ytLockupMetadataViewModelTitle` and always returning `authors: []`; verify the playlist scrape test passes and the inject test remains failing (`npm test`)

## 7. Playlist — green inject and poll

- [ ] 7.1 Add `playlist` to `RatingsInjectContext` and give `.rating-root__playlist` the same right-side overlay as watch-sidebar; verify the type and CSS class exist
- [ ] 7.2 Implement `injectPlaylistVideos`: iterate main horizontal playlist video lockups only, use `yt-thumbnail-view-model` as inject-into, skip recommended collection cards, skip when that thumbnail already has `.rating-root`, mount `injectRatings(..., 'playlist', true, true, scrape)` on success, mount a thumbnail failure alert on missing id/title, and skip alert when the thumbnail is absent; verify the playlist inject test passes (`npm test`)
- [ ] 7.3 Poll `injectPlaylistVideos` from `main.ts` on `/playlist`, leaving other surface polling unchanged; verify `npm test` stays green
- [ ] 7.4 Run full `npm test` and verify the suite is green, including watch-playlist and playlist scrape/inject tests and all pre-existing surfaces
