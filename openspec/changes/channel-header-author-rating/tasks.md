# Tasks

**YRC-62** — channel page shows the author average once in the header.

Apply in order (**TDD**: red → green). Each `##` section is a commit boundary.

## 1. Red — existing channel inject tests have no author block

- [x] 1.1 Update existing tests in `tests/content-scripts/channel-videos/channel-videos.inject.test.ts` so each mounted card `.rating-root` also asserts no `.author-rating` after a flush; keep scrape tests untouched; do not add extra channel-card inject cases; verify the updated assertions are present
- [x] 1.2 Update existing tests in `tests/content-scripts/channel-featured/channel-featured.inject.test.ts` so the featured `.rating-root` also asserts no `.author-rating` after a flush; treat this as regression coverage because featured scrape already returns `authors: []`; do not add an extra featured inject case; verify that assertion is present and already green on current code
- [x] 1.3 Run `npm test` and verify the updated channel-card inject tests fail because `.author-rating` is still present, the featured video-only assertion stays green as regression coverage, and channel scrape tests and other surfaces stay green

## 2. Red — channel header inject tests

- [x] 2.1 Keep the default chrome stub returning a numeric author average; allow tests to make `getAuthor` return no average via `storedAverageAliases: []`; verify existing inject tests still get a numeric average by default
- [x] 2.2 Add `tests/content-scripts/channel-header/channel-header.inject.test.ts` using `loadFixture('channel-videos', 'no-card-author')` live ContentMetadata chrome, covering only these branches: the header handler mounts `.header-author-rating-root` under `#page-header`; when storage returns an average, that widget shows `.author-rating`; when storage returns no average (`storedAverageAliases: []`), the widget still mounts and `.author-rating` is hidden. Do not add skip, remount, overview-click, alias-stamp, or author-review notification cases. Do not use happy-path or featured HeadlineMetadata fixtures. Verify those two tests exist.
- [x] 2.3 Run `npm test` and verify the new header inject tests fail for the expected missing handler, the updated channel-card inject tests still fail because `.author-rating` is present, the featured video-only assertion stays green, and channel scrape tests and other surfaces stay green

## 3. Green — channel video widgets stay video-only

- [x] 3.1 Add a required `hideAuthors` flag to `injectRatings` after `readOnly` and before the scrape payload, with no default, and the same required prop on `VideoRatingsInject`; when the flag is on, skip `loadAuthors` on mount and in save/delete handlers, and ignore `AUTHOR_REVIEW_CHANGED` so `VideoRatings` authors stay empty across author-review notifications; pass `hideAuthors: false` from home, search, and watch inject paths so those widgets keep loading and showing authors
- [x] 3.2 Pass `hideAuthors: true` from `injectChannelVideos` and `injectChannelFeatured` so those mounts load only the video review, pass no authors into `VideoRatings`, and stay video-only after a later author-review notification for a scraped alias; leave scrape payloads unchanged; verify channel card scrape still returns authors
- [x] 3.3 Run `npm test` and verify the updated channel card inject tests pass, including no `.author-rating` on mounted cards, featured inject tests pass, channel scrape tests stay green, and header inject tests remain the failing set

## 4. Green — channel header author rating

- [x] 4.1 Move the live `#page-header` name + ContentMetadata `@handle` reader into a shared helper used by channel card scrape and header inject; verify channel scrape tests still pass with the same header-fallback aliases
- [x] 4.2 Add `injectChannelHeader` plus a header inject Vue mount: skip when `#page-header` is absent or the handle is missing, no inject-failure alert, unmount the Vue app via a WeakMap (matching inject-failure alerts) when removing a stale widget on later miss or alias replace, distinct header root class, `data-author-alias` stamp, one `getAuthor` load, overview icon when `videoCount` is greater than 0, stars only when `averageRating` is numeric, `openAuthorOverview` on the icon, `AUTHOR_REVIEW_CHANGED` refresh, skip remount for the same alias, replace on alias change; poll it from the existing channel branch in `main.ts`; verify the handler is callable without the interval
- [x] 4.3 Run `npm test` and verify the header inject tests pass: the widget mounts under `#page-header`, a stored average shows `.author-rating` with stars, a skip-only author with `videoCount` greater than 0 and `averageRating` null shows `.author-rating` without stars, and a missing storage author still mounts the widget with no `.author-rating`
- [x] 4.4 Run full `npm test` and verify the suite is green, including channel scrape/inject, featured inject, header inject, and all pre-existing surfaces
