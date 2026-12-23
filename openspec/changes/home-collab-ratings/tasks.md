# Tasks

**YRC-63** — home collab cards show video ratings even when co-author handles cannot be read.

Apply in order (TDD: red → green). Each `##` section is one implementation slice.

After section 1, the new home collab tests are expected red until section 2 lands.

## 1. Red — fixtures + failing tests first

- [x] 1.1 Add `tests/content-scripts/_fixtures/home/multi-author.html` mirroring a live collab home lockup: `yt-lockup-view-model`, title `a.ytLockupMetadataViewModelTitle` with `/watch?v=`, `yt-avatar-stack-view-model`, plain-text co-author metadata, **no** `a[href*="/@"]` under the card; embed minimal script `ytInitialData` with that video’s lockup `contentId` and collab dialog `listItems` (≥2 handle aliases); verify `loadFixture('home', 'multi-author')` loads and `document.querySelector('yt-lockup-view-model a[href*="/@"]')` is null
- [x] 1.2 Update `loadFixture.ts` comments so home `multi-author` may carry script `ytInitialData` when needed (happy-path stays DOM-only); verify comments mention that home fixture alongside watch-main and channel-videos
- [x] 1.3 Add one home scrape test and one home inject test on the multi-author fixture: scrape expects ≥2 aliases from JSON; inject expects `.rating-root`; verify those new collab tests **fail** against current home scrape/inject while existing home happy-path tests still **pass**

## 2. Green — implement until those tests pass

- [ ] 2.1 Update `scrapeHomeCard` to classify collab chrome (`yt-avatar-stack-view-model`): single-author → DOM `/@…` only and still `missing-author` on miss; collab → card DOM `/@…` when present, otherwise `lockupCollabAuthorsFromYtInitialData` for that video id; when collab id/title exist and authors are still empty, return `{ videoId, videoTitle, authors: [] }`; do not use `homeAuthorsFromYtInitialData`; verify the multi-author scrape test passes and happy-path still returns a DOM `/@` alias
- [ ] 2.2 Adjust `injectHomeVideos` only if needed so successful collab scrapes with empty authors mount `.rating-root` (no `injectFailureAlert` for missing authors on that path); verify the multi-author inject test passes
- [ ] 2.3 Run full `npm test` and verify the suite is green (new home collab cases + happy-path + other surfaces)
