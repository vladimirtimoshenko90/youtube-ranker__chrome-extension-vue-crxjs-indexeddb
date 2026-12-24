# Tasks

**YRC-28** — show video ratings on the YouTube history page.

Apply in order (TDD: red → green). Each `##` section is a commit boundary.

## Commit 1: Fixture

- [x] 1.1 Add fixture `tests/content-scripts/_fixtures/history/happy-path.html` derived from the live snapshot: one truncated horizontal `yt-lockup-view-model` with `yt-thumbnail-view-model`, `a.ytLockupMetadataViewModelTitle` whose href includes `/watch?v=`, a plain-text channel name, no invented `/@…` author link, neutral content, linked to `human-preview.css`; verify the fixture file exposes the title link and thumbnail and has no `a[href*="/@"]` inside the lockup

## Commit 2: Red — loader, scrape, and inject tests

- [x] 2.1 Add `history` to `tests/content-scripts/_fixtures/loadFixture.ts` with default URL `https://www.youtube.com/feed/history` and marker `yt-lockup-view-model a.ytLockupMetadataViewModelTitle`; verify `loadFixture` accepts the new surface and loads the history happy-path fixture
- [x] 2.2 Add `tests/content-scripts/history/history.scrape.test.ts` with one happy-path test asserting a video id, a non-empty title, and `authors` equal to `[]`; verify that test exists
- [x] 2.3 Add `tests/content-scripts/history/history.inject.test.ts` with one happy-path test asserting `.rating-root` under the lockup thumbnail, video-rating UI present, and no `.author-rating` row; verify that test exists
- [x] 2.4 Run `npm test` and verify the new history tests fail for the expected missing handler while all pre-existing tests stay green

## Commit 3: Green — scrape

- [x] 3.1 Implement `scrapeHistoryCard` using `videoInfoFromLink` on `a.ytLockupMetadataViewModelTitle` and always returning `authors: []`; verify the scrape test passes and the inject test remains failing (`npm test`)

## Commit 4: Green — inject and poll

- [ ] 4.1 Add `history` to `RatingsInjectContext` and `.rating-root__history` with the same right-side overlay as watch-sidebar; verify the type and CSS class exist
- [ ] 4.2 Implement `injectHistoryVideos`: iterate `yt-lockup-view-model` only, use `yt-thumbnail-view-model` as inject-into, skip when that thumbnail already has `.rating-root`, mount `injectRatings(..., 'history', true, true, scrape)` on success, mount a thumbnail failure alert on missing id/title, and skip alert when the thumbnail is absent; verify the inject test passes (`npm test`)
- [ ] 4.3 Poll the history handler from `main.ts` only on `/feed/history`, leaving other surface polling unchanged; verify `npm test` stays green
- [ ] 4.4 Run full `npm test` and verify the suite is green, including history scrape/inject tests and all pre-existing surfaces
