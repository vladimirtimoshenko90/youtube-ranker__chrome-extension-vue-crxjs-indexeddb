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

1. **Use a set of watch-main path predicates in a dedicated `surfaces/watch-main/path.watchMain.ts` module, consumed by `main.ts` and the watch-main scraper.** `isWatchMainPath(pathname)` accepts exactly `/watch`; `isLivePath(pathname)` accepts exactly `/live/<video-id>`; `isWatchMainCompatiblePath(pathname)` — their union — gates the watch-main router call; and `livePathVideoId(pathname)` extracts the live ID and defines `isLivePath`, so the router cannot accept a live shape that the scraper cannot read. The module stays in the watch-main surface folder — it is watch-main-only, not a cross-surface helper — but in its own file so path classification is a single responsibility separate from DOM scraping. The watch-playlist call remains guarded by `isWatchMainPath` (classic watch only); the watch-sidebar branch is unchanged. *Alternatives:* duplicate a `/live` regex in multiple files — rejected because the conditions could drift; one combined predicate — rejected because call sites need the distinct shapes (the router wants surface compatibility, the playlist guard wants classic watch only); unsuffixed predicate names (`isWatchMain`, `isWatchMainCompatible`) — rejected because every predicate takes a pathname and should name its argument kind; house the predicates inside `scrape.watchMain.ts` — rejected because routing classification and DOM scraping are separate responsibilities (SRP); place them in `shared/` — rejected because `shared/` is for helpers split across surfaces.

2. **On live pages, derive the ID from `window.location.pathname`; otherwise retain `urlUtils.queryParam('v')`.** Query strings remain outside pathname matching, and a live pathname ID takes precedence over any incidental `v` parameter. *Alternative:* parse the canonical `/watch?v=` link — rejected because URL identity is already explicit in the current location and canonical DOM can lag during SPA navigation.

3. **Reuse the existing happy-path fixture with `loadFixture(..., { url })` overrides.** Add scrape assertions for a live URL with an underscore-containing ID and a timestamp query parameter, an inject assertion at a live URL, and classifier coverage proving `/live/<video-id>` is recognized while unrelated paths are not. Existing happy-path tests continue to guard `/watch?v=`. *Alternative:* add a duplicate live DOM fixture — rejected because the bug is URL handling, not a new DOM shape.

## Risks / Trade-offs

- [A broad live-path matcher could invoke watch-main on unrelated nested routes] → Match exactly one video-ID segment and reuse that matcher for scraping.
- [Testing only the handler could miss the original router failure] → Unit-test the same exported path classifier consumed by `main.ts`, in addition to direct scrape/inject tests.
- [A live URL carrying an unrelated `v` value could identify the wrong video] → Prefer the live pathname ID whenever the live-path form matches.
