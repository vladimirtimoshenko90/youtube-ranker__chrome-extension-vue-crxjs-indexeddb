# Design

## Context

See proposal.md - Why for the bug and snapshot evidence. Today `scrape.watchMain.ts` routes collab-shaped owner chrome to its private `scrapeAuthorsFromYtInitialData(videoId)`, which parses each script tag's `ytInitialData` and calls only `watchAuthorsFromYtInitialData` (watch-shaped: `currentVideoEndpoint` / `twoColumnWatchNextResults` owner collab dialog). On SPA navigation those script tags belong to the page the user navigated from, so that extractor always returns empty and the scrape fails with `missing-author`.

The shared library `shared/ytInitialData.util.ts` already exports two card-shape collab extractors used by other surfaces: `videoRendererCollabAuthorsFromYtInitialData(videoId, data)` (search, and observed in the channel-page snapshot's video grid) and `lockupCollabAuthorsFromYtInitialData(videoId, data)` (home, channel lockups). Both locate the entry by the current `videoId` and read its collab dialog list items through the same `authorsFromDialogListItems` alias rules (handle aliases only, never `UC…`).

## Goals / Non-Goals

**Goals:**

- Watch-main collab scrape returns co-author aliases after SPA navigation from listing pages (channel/home/search), using collab dialog data for the current video id already present in the page's stale script `ytInitialData`.
- Zero behavior change for every currently-working scrape path: watch-shaped success, single-author routing, and all other surfaces.

**Non-Goals:**

- Covering SPA navigation from contexts that do not list the target video (sidebar/watch-next clicks) — those keep today's `missing-author` alert.
- New data sources (MAIN-world `window.ytInitialData`, InnerTube API) — rejected in exploration; unnecessary for the observed case.
- Any storage, service-worker, or UI-widget change.

## Decisions

**1. Fallback lives in watch-main's private scraper, not the shared util.**
`scrapeAuthorsFromYtInitialData` in `scrape.watchMain.ts` becomes a chain per parsed script: `watchAuthorsFromYtInitialData` → `videoRendererCollabAuthorsFromYtInitialData` → `lockupCollabAuthorsFromYtInitialData`, returning the first non-empty result. Rationale: the codebase's pattern is surface-owned routing (search/home/channel each decide which extractor to call), and each surface's `scrapeAuthorsFromYtInitialData` is a separate private function — modifying only watch-main's copy limits the blast radius to the one failing path. Alternative: bake the fallback into the shared `watchAuthorsFromYtInitialData` — rejected because it blurs that extractor's one-shape contract and silently changes semantics for any future caller.

**2. No changes to `shared/ytInitialData.util.ts`.**
The two fallback extractors are already exported and tested via the search and home/channel surfaces. Reusing them keeps alias guarantees (`aliasFromPath` handle-only, subtitle fallback, no `UC…`) identical across surfaces. Alternative: writing a new combined extractor — rejected as duplicate abstraction.

**3. Fallback order: watch-shaped → `videoRenderer` → lockup.**
Watch-shaped stays primary so full-reload pages behave identically. `videoRenderer` before lockup matches the observed channel-page grid shape; both return empty quickly on miss, so order is not performance-critical.

**4. Failure behavior is unchanged.**
When all three extractors miss, the scrape still returns `{ reason: 'missing-author' }` and the handler mounts the inject-failure alert exactly as today (spec scenario: both script shapes miss).

**5. New fixture `multi-author-spa-nav.html` under `tests/content-scripts/_fixtures/watch-main/`.**
It mirrors the captured after-nav snapshot's shape: collab owner chrome (hidden `ytd-channel-name`, no `/@…` owner anchors), player inject target, current `v=` id, and one script `ytInitialData` that is channel-shaped (no `currentVideoEndpoint` / `twoColumnWatchNextResults`) whose `videoRenderer` for the current video id carries the co-author collab dialog. Content stays neutral, following the existing `multi-author.html` fixture conventions (distinct handle aliases, at least two authors). The fixture was first generated during planning and landed as its own commit; it was regenerated during apply from the latest live snapshot pair (`watch-main__multi-author__after-nav.html`, video `sTz4BIb2pDY`, co-authors Swag/`@javaswag` + Тысяча Фичей/`@apkhmv`) — the real dialog items carry no `commandRuns`/`canonicalBaseUrl`, so aliases come from subtitle `@handle` text via `aliasFromText` (bidi control chars stripped), verified against the real snapshot data with the production extractors. It keeps the real video id rather than the loader default, so tests load it with `loadFixture('watch-main', 'multi-author-spa-nav', { url: 'https://www.youtube.com/watch?v=sTz4BIb2pDY' })` and follow the AAA layout used in `watch-main.scrape.test.ts` / `watch-main.inject.test.ts`.

## Risks / Trade-offs

- [Added per-second deep JSON walk while the fallback also misses] → The failing path already re-parses the script each interval tick; the fallback adds two id-matched walks over the parsed object. If this ever measures as costly, memoize the parsed `ytInitialData` per script text inside the watch-main scraper — deliberately not included now to avoid premature complexity.
- [Stale from-page data could disagree with the current video's authors] → The fallback extractors match entries by the current `videoId` and read the collab dialog YouTube itself serves for that video, so they cannot pick another video's author list; the observed snapshots show identical author sets in both shapes.
- [YouTube renderer drift breaks the card shapes] → The same extractors already power search and home/channel collab scraping; a shape change would surface in those surfaces' fixture tests too, not silently in watch-main alone.
- [No storage change] → IndexedDB schema, keys, and service-worker handlers are untouched; no migration risk.

## Migration Plan

Content-script code and tests only; applying the change and refreshing the existing unpacked-extension load is the whole rollout. Rollback is reverting the implementation commit.
