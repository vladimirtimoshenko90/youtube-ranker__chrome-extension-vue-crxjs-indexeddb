# Tasks

**YRC-62** — channel page shows the author average once in the header.

Apply in order (**TDD**: red → green). Each `##` section is a commit boundary.

## 1. Red — existing channel inject tests have no author block

- [x] 1.1 Update existing tests in `tests/content-scripts/channel-videos/channel-videos.inject.test.ts` so each mounted card `.rating-root` also asserts no `.author-rating` after a flush; keep scrape tests untouched; do not add extra channel-card inject cases; verify the updated assertions are present
- [x] 1.2 Update existing tests in `tests/content-scripts/channel-featured/channel-featured.inject.test.ts` so the featured `.rating-root` also asserts no `.author-rating` after a flush; treat this as regression coverage because featured scrape already returns `authors: []`; do not add an extra featured inject case; verify that assertion is present and already green on current code
- [x] 1.3 Run `npm test` and verify the updated channel-card inject tests fail because `.author-rating` is still present, the featured video-only assertion stays green as regression coverage, and channel scrape tests and other surfaces stay green

## 2. Red — channel header inject tests

- [ ] 2.1 Extend `tests/content-scripts/_stubs/chrome.stub.ts` so tests can return `averageRating: null`, record `getAuthor` aliases, record `openAuthorOverview` aliases, and deliver author-review notifications; verify existing inject tests still get a numeric average by default
- [ ] 2.2 Add `tests/content-scripts/channel-header/channel-header.inject.test.ts` using `loadFixture('channel-videos', 'no-card-author')` live ContentMetadata chrome: rated author shows header average + overview control and looks up / stamps alias `animalplanet` (use `storedAverageAliases: ['animalplanet']` so a concatenated handle-plus-counts alias cannot satisfy the stub); unrated or `averageRating: null` still mounts the header widget but hides both the average and the overview control; second handler call does not duplicate the header widget; absent `#page-header` (load `no-card-author` and remove that node) mounts neither the header widget nor an inject-failure alert; missing handle (`no-card-author-missing-header`) mounts neither the header widget nor an inject-failure alert; later miss removes a mounted widget; alias change replaces the stale widget; overview click opens that alias; a later author-review notification can reveal or hide the average; handler runs without the interval; verify those tests exist and do not use happy-path or featured HeadlineMetadata fixtures
- [ ] 2.3 Run `npm test` and verify the new header inject tests fail for the expected missing handler, the updated channel-card inject tests still fail because `.author-rating` is present, the featured video-only assertion stays green, and channel scrape tests and other surfaces stay green

## 3. Green — channel video widgets stay video-only

- [ ] 3.1 Add a `loadAuthors` flag to `injectRatings` / `VideoRatingsInject`, defaulting to today’s author load-and-show behavior; when the flag is off, skip `loadAuthors` on mount and in save/delete handlers, and ignore `AUTHOR_REVIEW_CHANGED` so `VideoRatings` authors stay empty across author-review notifications; verify home, search, and watch inject paths still compile against the default
- [ ] 3.2 Pass the flag off from `injectChannelVideos` and `injectChannelFeatured` so those mounts load only the video review, pass no authors into `VideoRatings`, and stay video-only after a later author-review notification for a scraped alias; leave scrape payloads unchanged; verify channel card scrape still returns authors
- [ ] 3.3 Run `npm test` and verify the updated channel card inject tests pass, including no `.author-rating` on mounted cards, featured inject tests pass, channel scrape tests stay green, and header inject tests remain the failing set

## 4. Green — channel header author rating

- [ ] 4.1 Move the live `#page-header` name + ContentMetadata `@handle` reader into a shared helper used by channel card scrape and header inject; verify channel scrape tests still pass with the same header-fallback aliases
- [ ] 4.2 Add `injectChannelHeaderAuthor` plus a header inject Vue mount: skip when `#page-header` is absent or the handle is missing, no inject-failure alert, unmount the Vue app via a WeakMap (matching inject-failure alerts) when removing a stale widget on later miss or alias replace, distinct header root class, `data-author-alias` stamp, one `getAuthor` load, stars + overview icon only when `averageRating` is numeric, `openAuthorOverview` on the icon, `AUTHOR_REVIEW_CHANGED` refresh, skip remount for the same alias, replace on alias change; poll it from the existing channel branch in `main.ts`; verify the handler is callable without the interval
- [ ] 4.3 Run `npm test` and verify the header inject tests pass, including rated alias `animalplanet`, unrated, duplicate-skip, absent-header, missing-handle, later-miss removal, alias-replace, overview-open, and author-review notification cases
- [ ] 4.4 Run full `npm test` and verify the suite is green, including channel scrape/inject, featured inject, header inject, and all pre-existing surfaces
