# Tasks

## 1. Failing tests for the featured location — commit boundary: `channel: featured-video tests` (tests only, no production code)

- [x] 1.1 Add fixture `tests/content-scripts/_fixtures/channel/featured-video.html` derived from the provided live snapshot (`ytd-channel-video-player-renderer` with title `/watch?v=` anchor and metadata area, player internals stubbed, plus one lockup card; neutral content; linked to `human-preview.css`) and verify `loadFixture('channel', 'featured-video')` exposes both the featured title anchor and the card marker in the DOM
- [x] 1.2 Add failing scrape test to `tests/content-scripts/channel/channel.scrape.test.ts` — id + title from the featured title anchor only (author scenarios — byline alias, author-less — are out of scope per user direction; the fixture mirrors live chrome and invents no authors) — leave existing tests untouched
- [x] 1.3 Add failing inject tests to `tests/content-scripts/channel/channel.inject.test.ts` — `.rating-root` at the featured metadata target and the widget rendering read-only only (failure-alert, alert-upgrade, and target-absent scenarios are out of scope per user direction — the fixture mirrors the real page as-is, no invented situations) — leave existing tests untouched
- [x] 1.4 Run `npm test` and record the expected failures: every new featured test fails for the expected reason while all pre-existing tests stay green — this red state is intentional for this commit (tests-only, per YRC-53 plan)

## 2. Featured-video scrape implementation — commit boundary: `channel: featured-video scrape`

- [ ] 2.1 Implement `scrapeChannelFeatured` in `src/content-scripts/surfaces/channel/scrape.channel.ts` (DOM-only: `videoInfoFromLink` on the title anchor, `authorFromDom` on the byline, empty authors tolerated) and verify the featured scrape tests pass and the featured inject tests are the only remaining failures (`npm test`)

## 3. Featured-video inject implementation — commit boundary: `channel: featured-video inject`

- [ ] 3.1 Extend `injectChannelVideos` in `src/content-scripts/surfaces/channel/inject.channel.ts` with the featured-video step (inject target `#metadata-container`, read-only `injectRatings('channel', …)`, `injectFailureAlert` on scrape failure, skip when `.rating-root` already present, no alert when the featured renderer or its target is absent) and verify the full channel set is green (`npm test`)
- [ ] 3.2 Run the full suite (`npm test`) and the project build/lint to confirm every test is green and nothing outside the channel surface regressed
