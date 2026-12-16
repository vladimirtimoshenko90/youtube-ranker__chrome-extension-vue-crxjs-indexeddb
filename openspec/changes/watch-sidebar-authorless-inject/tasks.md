# Tasks

**YRC-45** — watch-sidebar injection never happens.

## 1. Realistic sidebar fixture + test contract

- [ ] 1.1 Rewrite `tests/content-scripts/_fixtures/watch-sidebar/happy-path.html` so the related lockup has title `/watch?v=` + `yt-thumbnail-view-model` and a plain channel-name metadata span (no `/@` author `<a>`); verify the fixture loads via `loadFixture('watch-sidebar')` and `document.querySelector('a[href*="/@"]')` inside the lockup is null
- [ ] 1.2 Update `watch-sidebar.scrape.test.ts` to assert video id, non-empty title, and `authors.length === 0` (do not use unmodified `assertHappyPathScrape`); verify the scrape test fails against current scrape code until 2.1 lands, then passes after
- [ ] 1.3 Update `watch-sidebar.inject.test.ts` to assert `.rating-root` under the thumbnail, video UI present (e.g. `.video-metrics` / `.rate-prompt`), and no `.author-rating`; verify the inject test fails until scrape/UI allow empty authors, then passes

## 2. Watch-sidebar scrape + empty-author UI

- [ ] 2.1 Change `scrapeWatchSidebarCard` to succeed on video id/title only, always return `authors: []`, and remove author DOM lookup; verify `watch-sidebar.scrape.test.ts` passes
- [ ] 2.2 Confirm `VideoRatings` / inject path shows video UI and renders no `.author-rating` rows when `authors` is empty (harden template only if needed); verify `watch-sidebar.inject.test.ts` passes
- [ ] 2.3 Run `npm test` and verify the full suite is green (other surfaces still require authors via unchanged helpers/fixtures)

## Workflow follow-up

- Archive the change after apply is complete and review requirements are satisfied.
