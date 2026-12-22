# Tasks

**YRC-62** — channel page shows the author average once in the header.

Apply in order (**TDD**: red → green). Each `##` section is a commit boundary.

## 1. Red — failing channel inject tests first

- [ ] 1.1 Extend `tests/content-scripts/_stubs/chrome.stub.ts` so tests can return `averageRating: null`, record `getAuthor` aliases, record `openAuthorOverview` aliases, and deliver author-review notifications; verify existing inject tests still get a numeric average by default
- [ ] 1.2 Update `tests/content-scripts/channel-videos/channel-videos.inject.test.ts`: change the no-card-author case so a stored header-author average no longer expects `.author-rating` on the card and asserts `getAuthor` was not called for that card; add a flushed happy-path assertion that a stored author average still yields no card `.author-rating`; after that flush, deliver `AUTHOR_REVIEW_CHANGED` for the scraped alias and assert the card still shows no `.author-rating`; keep scrape tests untouched; verify the updated assertions are present
- [ ] 1.3 Add a flushed featured inject assertion in `tests/content-scripts/channel-featured/channel-featured.inject.test.ts` that the featured `.rating-root` stays video-only with no `.author-rating`; treat this as regression coverage because featured scrape already returns `authors: []`; verify that assertion is present and already green on current code
- [ ] 1.4 Add `tests/content-scripts/channel-header/channel-header.inject.test.ts` using `loadFixture('channel-videos', 'no-card-author')` live ContentMetadata chrome: rated author shows header average + overview control and looks up / stamps alias `animalplanet` (use `storedAverageAliases: ['animalplanet']` so a concatenated handle-plus-counts alias cannot satisfy the stub); unrated or `averageRating: null` still mounts the header widget but hides both the average and the overview control; second handler call does not duplicate the header widget; absent `#page-header` (load `no-card-author` and remove that node) mounts neither the header widget nor an inject-failure alert; missing handle (`no-card-author-missing-header`) mounts neither the header widget nor an inject-failure alert; later miss removes a mounted widget; alias change replaces the stale widget; overview click opens that alias; a later author-review notification can reveal or hide the average; handler runs without the interval; verify those tests exist and do not use happy-path or featured HeadlineMetadata fixtures
- [ ] 1.5 Run `npm test` and verify the updated channel-card inject tests and the new header inject tests fail for the expected missing behavior, the featured video-only assertion stays green as regression coverage, and channel scrape tests and other surfaces stay green

## 2. Green — channel video widgets stay video-only

- [ ] 2.1 Add a `loadAuthors` flag to `injectRatings` / `VideoRatingsInject`, defaulting to today’s author load-and-show behavior; when the flag is off, skip `loadAuthors` on mount and in save/delete handlers, and ignore `AUTHOR_REVIEW_CHANGED` so `VideoRatings` authors stay empty across author-review notifications; verify home, search, and watch inject paths still compile against the default
- [ ] 2.2 Pass the flag off from `injectChannelVideos` and `injectChannelFeatured` so those mounts load only the video review, pass no authors into `VideoRatings`, and stay video-only after a later author-review notification for a scraped alias; leave scrape payloads unchanged; verify channel card scrape still returns authors
- [ ] 2.3 Run `npm test` and verify the updated channel card inject tests pass, including the later `AUTHOR_REVIEW_CHANGED` assertion, featured inject tests pass, channel scrape tests stay green, and header inject tests remain the failing set

## 3. Green — channel header author rating

- [ ] 3.1 Move the live `#page-header` name + ContentMetadata `@handle` reader into a shared helper used by channel card scrape and header inject; verify channel scrape tests still pass with the same header-fallback aliases
- [ ] 3.2 Add `injectChannelHeaderAuthor` plus a header inject Vue mount: skip when `#page-header` is absent or the handle is missing, no inject-failure alert, unmount the Vue app via a WeakMap (matching inject-failure alerts) when removing a stale widget on later miss or alias replace, distinct header root class, `data-author-alias` stamp, one `getAuthor` load, stars + overview icon only when `averageRating` is numeric, `openAuthorOverview` on the icon, `AUTHOR_REVIEW_CHANGED` refresh, skip remount for the same alias, replace on alias change; poll it from the existing channel branch in `main.ts`; verify the handler is callable without the interval
- [ ] 3.3 Run `npm test` and verify the header inject tests pass, including rated alias `animalplanet`, unrated, duplicate-skip, absent-header, missing-handle, later-miss removal, alias-replace, overview-open, and author-review notification cases
- [ ] 3.4 Run full `npm test` and verify the suite is green, including channel scrape/inject, featured inject, header inject, and all pre-existing surfaces
