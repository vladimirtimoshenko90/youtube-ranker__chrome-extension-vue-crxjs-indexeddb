# Tasks

**YRC-20** — show video ratings on channel search results.

Apply in order (TDD: red → green). Each `##` section is a commit boundary.

## 1. Red — fixture, scrape, and inject tests

- [ ] 1.1 Add `channel-search` to `tests/content-scripts/_fixtures/loadFixture.ts` with default URL `https://www.youtube.com/@animalplanet/search?query=lions` and marker `ytd-video-renderer a#video-title`; verify `loadFixture` accepts the new surface
- [ ] 1.2 Add fixture `tests/content-scripts/_fixtures/channel-search/happy-path.html` derived from the live snapshot: one truncated collab-shaped `ytd-video-renderer` with `ytd-thumbnail`, `a#video-title` whose href includes `/watch?v=`, no invented `/@…` author link, neutral content, linked to `human-preview.css`; verify the loaded fixture exposes the title link and thumbnail
- [ ] 1.3 Add `tests/content-scripts/channel-search/channel-search.scrape.test.ts` with one happy-path test on the alias search fixture asserting a video id and a non-empty title; verify that test exists
- [ ] 1.4 Add `tests/content-scripts/channel-search/channel-search.inject.test.ts` with one happy-path test on the alias search fixture asserting `.rating-root` under the row thumbnail; verify that test exists
- [ ] 1.5 Run `npm test` and verify the new channel-search tests fail for the expected missing handler while all pre-existing tests stay green

## 2. Green — path match and scrape

- [ ] 2.1 Implement the channel-search path helper with the exact two-segment `/@…/search` and three-segment `/channel/UC…/search` rules
- [ ] 2.2 Implement `scrapeChannelSearchCard` using `videoInfoFromLink` on `a#video-title` and always returning `authors: []`; verify the scrape test passes and the inject test remains failing (`npm test`)

## 3. Green — inject and poll

- [ ] 3.1 Implement `injectChannelSearchVideos`: iterate `ytd-video-renderer`, use `ytd-thumbnail` as inject-into, skip when that thumbnail already has `.rating-root`, mount `injectRatings(..., 'channel', true, true, scrape)` on success, mount a thumbnail failure alert on missing id/title, and skip alert when the thumbnail is absent; verify the inject test passes (`npm test`)
- [ ] 3.2 Poll the channel-search handler from `main.ts` only on matching channel-search paths, leaving header/featured/lockup polling unchanged; verify `npm test` stays green
- [ ] 3.3 Run full `npm test` and verify the suite is green, including channel-search scrape/inject tests and all pre-existing surfaces
