# Tasks

**YRC-64** — search collab rows show video ratings even when co-author handles cannot be read.

Apply in order (TDD: red → green). Each `##` section is one implementation slice.

After section 1, the new search collab tests are expected red until section 2 lands.

## 1. Red — fixtures + failing tests first

- [x] 1.1 Add `tests/content-scripts/_fixtures/search/multi-author.html` mirroring a live collab search row: `ytd-video-renderer`, `a#video-title` with `/watch?v=`, `ytd-thumbnail`, `yt-avatar-stack-view-model`, plain-text co-author label, no resolvable `ytd-channel-name` / visible `/@` link under the row; only a hidden `a#channel-thumbnail`; embed minimal script `ytInitialData` with that video’s `videoRenderer.videoId` and collab dialog `listItems` (≥2 handle aliases, including one non-ASCII handle); verify `loadFixture('search', 'multi-author')` loads, `ytd-channel-name a` has no `/@` href, and the only row `/@` link is that hidden `#channel-thumbnail`
- [x] 1.2 Update `loadFixture.ts` comments so search `multi-author` may carry script `ytInitialData` when needed (happy-path stays DOM-only); verify comments mention that search fixture alongside home, watch-main, and channel-videos
- [x] 1.3 Add one search scrape test and one search inject test on the multi-author fixture: scrape expects ≥2 aliases from JSON including the non-ASCII handle; inject expects `.rating-root` and no thumbnail `missing-author` alert; verify those new collab tests **fail** against current search scrape/inject while existing search happy-path tests still **pass**

## 2. Green — implement until those tests pass

- [x] 2.1 Add `videoRendererCollabAuthorsFromYtInitialData` in `ytInitialData.util.ts` and widen `aliasFromText` for Unicode handles; verify a collab search scrape can read dialog subtitle aliases including the fixture’s non-ASCII handle, and home/channel lockup collab tests stay green
- [x] 2.2 Update `scrapeSearchCard` to classify collab chrome (`yt-avatar-stack-view-model`): single-author → DOM `/@…` only and still `missing-author` on miss; collab → `videoRendererCollabAuthorsFromYtInitialData` for that video id; when collab id/title exist and authors are still empty, return `{ videoId, videoTitle, authors: [] }`; do not use lockup collab helpers or hidden `#channel-thumbnail`; verify the multi-author scrape test passes and happy-path still returns a DOM `/@` alias
- [x] 2.3 Adjust `injectSearchVideos` only if needed so successful collab scrapes with empty authors mount `.rating-root` (no thumbnail `injectFailureAlert` for missing authors on that path); verify the multi-author inject test passes
- [x] 2.4 Run full `npm test` and verify the suite is green (new search collab cases + happy-path + other surfaces)
