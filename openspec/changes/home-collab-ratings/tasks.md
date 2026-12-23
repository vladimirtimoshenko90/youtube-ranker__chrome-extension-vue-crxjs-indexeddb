# Tasks

**YRC-63** — home collab cards show video ratings even when co-author handles cannot be read.

Apply in order (TDD: red → green). Each `##` section is one implementation slice.

After section 1, the new home collab / missing-JSON tests are expected red until section 2 lands. The single-author missing-author tests may already pass against current scrape/inject; they still must stay green after section 2 so author-less mount cannot leak onto non-collab cards. The collab-with-DOM-author test may already pass if current scrape reads any card `/@`; it still must stay green after section 2 so a channel-style JSON-only collab path cannot ignore that link.

## 1. Red — fixtures + failing tests first

- [ ] 1.1 Add `tests/content-scripts/_fixtures/home/multi-author.html` mirroring a live collab home lockup: `yt-lockup-view-model`, title `a.ytLockupMetadataViewModelTitle` with `/watch?v=`, `yt-avatar-stack-view-model`, plain-text co-author metadata, **no** `a[href*="/@"]` under the card; embed minimal script `ytInitialData` with that video’s lockup `contentId` and collab dialog `listItems` (≥2 handle aliases); verify `loadFixture('home', 'multi-author')` loads and `document.querySelector('yt-lockup-view-model a[href*="/@"]')` is null
- [ ] 1.2 Add `tests/content-scripts/_fixtures/home/multi-author-missing-ytinitialdata.html` (collab chrome, id/title present, no DOM `/@`, lockup JSON with no usable dialog aliases for that video id); verify it loads via `loadFixture('home', 'multi-author-missing-ytinitialdata')`
- [ ] 1.3 Add `tests/content-scripts/_fixtures/home/multi-author-with-dom-author.html` (avatar stack, card `/@…` alias and display name, and script `ytInitialData` co-author aliases that differ from that DOM alias); verify it loads and the card `/@` alias is not one of the JSON aliases
- [ ] 1.4 Add `tests/content-scripts/_fixtures/home/single-author-missing-author.html` (single-author lockup, id/title present, no avatar stack, no card `/@`); verify it loads and the lockup has no `a[href*="/@"]` and no `yt-avatar-stack-view-model`
- [ ] 1.5 Update `loadFixture.ts` comments so home `multi-author`, `multi-author-missing-ytinitialdata`, and `multi-author-with-dom-author` may carry script `ytInitialData` when needed (happy-path and single-author-missing-author stay DOM-only); verify comments mention those home fixtures alongside watch-main and channel-videos
- [ ] 1.6 Add home scrape + inject unit tests: multi-author expects ≥2 aliases from JSON, `.rating-root`, and no failure alert; multi-author-missing-ytinitialdata expects `authors.length === 0`, `.rating-root`, no author-average rows, and no `missing-author` alert; multi-author-with-dom-author expects the card DOM alias and not the JSON aliases; single-author-missing-author expects scrape `missing-author`, inject failure alert, and no `.rating-root`; new inject tests that assert `.author-rating` presence or absence `await flushAsyncRender()`; verify the new collab / missing-JSON tests **fail** against current home scrape/inject while existing home happy-path tests still **pass**

## 2. Green — implement until those tests pass

- [ ] 2.1 Update `scrapeHomeCard` to classify collab chrome (`yt-avatar-stack-view-model`): single-author → DOM `/@…` only and still `missing-author` on miss; collab → card DOM `/@…` when present, otherwise `lockupCollabAuthorsFromYtInitialData` for that video id; when collab id/title exist and authors are still empty, return `{ videoId, videoTitle, authors: [] }`; do not use `homeAuthorsFromYtInitialData`; verify multi-author, multi-author-missing-ytinitialdata, multi-author-with-dom-author, and single-author-missing-author scrape tests pass and happy-path still returns a DOM `/@` alias
- [ ] 2.2 Adjust `injectHomeVideos` only if needed so successful collab scrapes with empty authors mount `.rating-root` (no `injectFailureAlert` for missing authors on that path); verify multi-author, multi-author-missing-ytinitialdata, and single-author-missing-author inject tests pass, including `flushAsyncRender` where `.author-rating` is asserted
- [ ] 2.3 Run full `npm test` and verify the suite is green (new home cases + happy-path + other surfaces)
