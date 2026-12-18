# Tasks

Apply in order (**TDD**: red → green). Each `##` section is one git commit boundary (no commit checkboxes — operator commits after the section’s tasks are done).

Suggested subjects:

- Commit 1: `YRC-48: tests: add failing channel multi-author scrape/inject coverage`
- Commit 2: `YRC-48: content-scripts: channel collab authors from ytInitialData with empty-authors fallback`

After Commit 1, the new channel multi-author / multi-author-missing-ytinitialdata tests are expected **red** until Commit 2 lands. Do not treat apply as finished while they stay red.

## 1. Red — fixtures + failing tests first

- [x] 1.1 Add `tests/content-scripts/_fixtures/channel/multi-author.html` mirroring live collab channel lockup: `.ytLockupViewModelContentImage`, title `a.ytLockupMetadataViewModelTitle` with `/watch?v=`, `yt-avatar-stack-view-model`, plain-text co-author metadata, **no** `a[href*="/@"]` under the card; embed minimal script `ytInitialData` with that video’s lockup `contentId` and collab dialog `listItems` (≥2 handle aliases, e.g. `NatGeo` / `NatGeoAnimals`); verify `loadFixture('channel', 'multi-author')` loads and `document.querySelector('yt-lockup-view-model a[href*="/@"]')` is null
- [x] 1.2 Add `tests/content-scripts/_fixtures/channel/multi-author-missing-ytinitialdata.html` (collab chrome, id/title present, no DOM `/@`, lockup JSON with no usable dialog aliases for that video id); verify it loads via `loadFixture('channel', 'multi-author-missing-ytinitialdata')`
- [x] 1.3 Update `loadFixture.ts` comments so channel `multi-author` and `multi-author-missing-ytinitialdata` may carry script `ytInitialData` when needed (happy-path stays DOM-only); verify comments mention channel multi-author alongside watch-main
- [x] 1.4 Add channel scrape + inject unit tests for multi-author (expect ≥2 aliases from JSON, `.rating-root`, no failure alert) and for multi-author-missing-ytinitialdata (`authors.length === 0`, `.rating-root`, no author-average rows, no `missing-author` alert); verify these new tests **fail** against current channel scrape/inject while existing channel happy-path tests still **pass**

## 2. Green — implement until those tests pass

- [ ] 2.1 Add or extend `ytInitialData.util` helpers to resolve lockup-by-`contentId` collab dialog `listItems` authors (reuse dialog alias rules: `aliasFromPath(canonicalBaseUrl) ?? aliasFromText(subtitle)`; never `UC…`); keep watch-main owner helpers working
- [ ] 2.2 Update `scrapeChannelCard` to classify card chrome (multi when `yt-avatar-stack-view-model` present): single → DOM `/@…` only; multi → `ytInitialData` lockup dialog authors only; when id/title exist and authors are still empty, return `{ videoId, videoTitle, authors: [] }` instead of `missing-author`; verify multi-author and multi-author-missing-ytinitialdata scrape tests pass and happy-path still returns a DOM `/@` alias
- [ ] 2.3 Adjust `injectChannelVideos` only if needed so successful scrapes with empty authors mount `.rating-root` (no `injectFailureAlert` for missing authors); verify multi-author and multi-author-missing-ytinitialdata inject tests pass
- [ ] 2.4 Run full `npm test` and verify the suite is green (new channel cases + happy-path + other surfaces)

## Workflow follow-up

- Archive the change after apply is complete and review is satisfied.
- Spec sync for `multi-author-ratings` and `surface-injection` happens at archive as usual.
