# Tasks

## 1. Live-page regression coverage

- [x] 1.1 In `tests/content-scripts/watch-main/watch-main.scrape.test.ts`, add AAA coverage for `isWatchMainPath` and for scraping the existing happy-path fixture at `/live/i3XGxLxv_D8?t=7s`; assert the underscore-containing pathname ID, title, and DOM author, acceptance of `/watch` and exact live paths, and rejection of unrelated/nested paths. Verify the new live-page cases fail against the current implementation.
- [x] 1.2 In `tests/content-scripts/watch-main/watch-main.inject.test.ts`, add an AAA live-URL happy-path test asserting one `.rating-root` under the player target and no inject-failure alert. Verify it fails against the current implementation because the live URL has no `v` parameter.

## 2. Watch-main live-page support

- [x] 2.1 Implement the live-path ID matcher and the `isWatchMainPath` / `isLivePath` / `isWatchMainCompatiblePath` predicates in a dedicated `src/content-scripts/surfaces/watch-main/path.watchMain.ts` module, prefer the live pathname ID over `v` on live pages in `scrape.watchMain.ts` while retaining `v` for `/watch`, and consume the predicates in `main.ts` without enabling watch-sidebar or watch-playlist on live paths. Format the edited source/test paths with project Prettier, then verify the watch-main test sets, full `npm test`, and `npm run build` pass.
