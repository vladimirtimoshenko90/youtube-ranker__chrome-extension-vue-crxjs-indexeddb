# Tasks

## 1. Remount the watch-main widget on a changed video ID

- [x] 1.1 Keep scraping on every interval invocation, including while mounted. Reuse the existing `injectRatings()` mount path and its new unmount handle. On failure, unmount the widget and mount the failure alert; on success, mount if absent, otherwise compare only the video ID and remount only when it differs. Add fixture assertions for changed IDs, same IDs with changed metadata, failure replacement, and later alert upgrade using `loadFixture('watch-main')`. Verify with `npx vitest run tests/content-scripts/watch-main/watch-main.inject.test.ts`.
- [x] 1.2 Keep `VideoRatingsInject.vue` unchanged and let a remount naturally reload video and author reviews from the current scrape data. Reuse the player across navigation and assert changed IDs remount with the latest reviews, same IDs preserve the mounted widget, and exactly one root remains. Verify with `npx vitest run tests/content-scripts/watch-main/watch-main.inject.test.ts`.

## 2. Verify integration

- [x] 2.1 Run `npm test` and confirm all content-script and project tests pass, including unchanged injection behavior on other surfaces.
