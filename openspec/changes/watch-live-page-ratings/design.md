# Design

## Context

See proposal.md — Why and the `surface-injection` delta for the required behavior. `main.ts` currently calls `injectWatchMain()` only for `/watch`, while `scrapeWatchMain()` reads only `urlUtils.queryParam('v')`. The live snapshots otherwise contain the same player, title, and owner DOM already handled by watch-main.

## Goals / Non-Goals

**Goals:**

- Keep live-page route recognition and video-ID extraction consistent.
- Reuse the existing watch-main handler, scraper, and widget without changing their DOM behavior.
- Cover both the router predicate and live-URL scrape/inject behavior with lightweight tests.

**Non-Goals:**

- General URL routing redesign or a shared router framework.
- Live-page support for watch-sidebar or watch-playlist.
- Reading the canonical link or copying the large live DOM snapshots into fixtures.

## Decisions

1. **Use one watch-main path classifier in `scrape.watchMain.ts` and consume it from `main.ts`.** An exported `isWatchMainPath(pathname)` accepts `/watch` and exactly `/live/<video-id>`. A private live-path ID extractor supplies both the classifier and scraper, so the router cannot accept a live shape that the scraper cannot read. The watch-playlist call remains guarded by `path === '/watch'`; the watch-sidebar branch is unchanged. *Alternative:* duplicate a `/live` regex in both files — rejected because the two conditions could drift.

2. **On live pages, derive the ID from `window.location.pathname`; otherwise retain `urlUtils.queryParam('v')`.** Query strings remain outside pathname matching, and a live pathname ID takes precedence over any incidental `v` parameter. *Alternative:* parse the canonical `/watch?v=` link — rejected because URL identity is already explicit in the current location and canonical DOM can lag during SPA navigation.

3. **Reuse the existing happy-path fixture with `loadFixture(..., { url })` overrides.** Add scrape assertions for a live URL with an underscore-containing ID and a timestamp query parameter, an inject assertion at a live URL, and classifier coverage proving `/live/<video-id>` is recognized while unrelated paths are not. Existing happy-path tests continue to guard `/watch?v=`. *Alternative:* add a duplicate live DOM fixture — rejected because the bug is URL handling, not a new DOM shape.

## Risks / Trade-offs

- [A broad live-path matcher could invoke watch-main on unrelated nested routes] → Match exactly one video-ID segment and reuse that matcher for scraping.
- [Testing only the handler could miss the original router failure] → Unit-test the same exported path classifier consumed by `main.ts`, in addition to direct scrape/inject tests.
- [A live URL carrying an unrelated `v` value could identify the wrong video] → Prefer the live pathname ID whenever the live-path form matches.
