# Proposal

## Why

When a multi-author (collab) watch page is reached by YouTube SPA navigation (for example, clicking a video card on a channel page), the watch-main ratings injection fails permanently with a `missing-author` inject-failure alert, while a full page reload of the same URL injects successfully. Root cause: SPA navigation never replaces the page's `<script>` tags, so the only script `ytInitialData` in the document stays the previous page's (browse-shaped) data. The watch-main collab scrape reads co-authors only from the watch-shaped `ytInitialData` owner collab dialog (`currentVideoEndpoint` / `twoColumnWatchNextResults`), which does not exist in that stale script, so authors stay empty and the widget never mounts. DOM snapshots confirming both the failure (`missing-author` alert, no `rating-root__watch-main`) and the successful full-reload case were captured as `watch-main__multi-author__after-nav*.html`. This fixes YRC-67 — Multi-author video ratings fail to load after in-page navigation from a channel page.

## What Changes

- Watch-main collab scrape gains a fallback: when the watch-shaped `ytInitialData` extraction yields no authors for the current `v=`, try extracting collab dialog aliases for that video id from the same script's `videoRenderer` (search-shaped) and lockup (home/channel-shaped) entries, reusing the existing shared extractors, before failing with `missing-author`.
- The watch-shaped path stays primary; the fallback only runs where the current code already returns zero authors, so currently-working scrapes (full reload, single-author routing, all other surfaces) behave identically.
- New watch-main fixture mirroring the SPA-navigation state — collab owner chrome plus a channel-shaped script `ytInitialData` whose `videoRenderer` entry for the current `v=` carries the collab dialog — with covering scrape and inject tests.
- Spec deltas for the two affected capabilities.

Out of scope:

- Guaranteeing authors after SPA navigation from pages that do not list the target video as a card (for example, sidebar/watch-next clicks); those keep today's `missing-author` alert.
- Reading `window.ytInitialData` from the MAIN world or calling YouTube InnerTube APIs.
- Any change to single-author watch-main routing or to the search, home, channel, sidebar, or playlist scrapes.
- Storage, keying, migration, or overview changes.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `multi-author-ratings`: The "Watch-main injects for multi-author videos" requirement changes so collab watch-main may also take co-author aliases from `ytInitialData` collab dialog list items for the current video id in non-watch shapes (`videoRenderer` / lockup) when the watch-shaped owner dialog is absent or yields no aliases — the SPA-navigation case. Owner DOM `/@…` aliases and `UC…` ids remain forbidden.
- `surface-injection`: The "Scrape sources are explicit and ordered" requirement's watch-main multi routing gains the same fallback, the "Watch-main scrape after SPA home navigation" requirement extends to multi-author pages via the fallback, and a new requirement covers the SPA-navigation multi-author fixture.

## Impact

- Primary layer: content-scripts. No service-worker, pages, or infrastructure changes.
- Code: `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` — the private `scrapeAuthorsFromYtInitialData` gains fallback extractor calls. `src/content-scripts/shared/ytInitialData.util.ts` is unchanged; existing exports are reused.
- Tests: `tests/content-scripts/watch-main/watch-main.scrape.test.ts`, `tests/content-scripts/watch-main/watch-main.inject.test.ts`, and a new fixture under `tests/content-scripts/_fixtures/watch-main/`.
- No storage/IndexedDB schema changes, no new APIs or dependencies.
