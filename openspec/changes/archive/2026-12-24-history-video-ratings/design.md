# Design

## Context

See proposal.md — Why (**YRC-28**). `main.ts` never polls `/feed/history`, so history stays blank. The live snapshot (`history.html`) lists regular videos as horizontal `yt-lockup-view-model` cards. Each card has `a.ytLockupMetadataViewModelTitle` with `/watch?v=<id>` (often plus `t=` / `pp=`) and a `yt-thumbnail-view-model`. The byline is a plain-text channel name; lockups have no `/@…` author link. The same page also contains Shorts shelves (`ytd-reel-shelf-renderer` / `ytm-shorts-lockup-view-model`) and at least one Shorts `ytd-video-renderer` whose title href is `/shorts/<id>`.

`videoInfoFromLink` already reads `v=` from such watch hrefs and fails a `/shorts/…` href as `missing-video-id`. Watch-sidebar scrape already returns id/title with `authors: []`. `injectRatings` already supports read-only + `hideAuthors`.

## Goals / Non-Goals

**Goals:**

- A history handler on the existing poll loop, path-matched to `/feed/history`.
- Thumbnail overlay ratings, author-less scrape, and thumbnail failure alerts on regular lockups.
- One scrape test and one inject test on a live-shaped happy-path fixture.

**Non-Goals:**

- Shorts injection.
- Reusing home/search author-required scrape on history lockups.
- Author scrape, author averages, storage, or overview changes.

## Decisions

1. **New `history` handler, not a home or sidebar call on this path**  
   Add `surfaces/history/` scrape + inject and poll it from `main.ts` only when `location.pathname === '/feed/history'`. Keep the handler callable without the interval.  
   *Alt rejected:* call `injectHomeVideos` — home scrape requires a DOM `/@…` author and would alert `missing-author` on every history lockup.  
   *Alt rejected:* call `injectWatchSidebar` — that handler is tied to watch-page polling and sidebar fixtures; history needs its own path, fixture, and tests.

2. **Exact pathname match in `main.ts`**  
   Run the history handler only when pathname is `/feed/history`. Ignore the query string so in-page history search (`?query=`) still matches.  
   *Alt rejected:* `pathname.startsWith('/feed/')` — that would also match other feed pages this change does not cover.

3. **Scrape id + title only, reuse `videoInfoFromLink` on `a.ytLockupMetadataViewModelTitle`**  
   Authors always `[]`. No byline read, no `ytInitialData`. Missing id/title return the existing typed scrape failures. Iterate only `yt-lockup-view-model`, which leaves Shorts shelves and Shorts `ytd-video-renderer` rows untouched.  
   *Alt rejected:* classify single vs multi and scrape DOM `/@…` when present — live history lockups do not expose those links, and this change defaults authors to empty.  
   *Alt rejected:* parse `/shorts/<id>` — Shorts are out of scope.

4. **Inject ratings and failure alerts on `yt-thumbnail-view-model`**  
   Skip a lockup when `.rating-root` is already under the thumbnail. If scrape fails and the thumbnail exists, mount the alert there. If the thumbnail is absent, mount neither ratings nor alert. Use `injectRatings(..., 'history', true, true, scrape)` so the widget is read-only and does not load author reviews. Add `history` to `RatingsInjectContext` and give `.rating-root__history` the same right-side overlay as watch-sidebar, which uses the same horizontal lockup chrome.  
   *Alt rejected:* mount on the whole lockup like home — history rows are horizontal, and watch-sidebar already overlays the thumbnail.  
   *Alt rejected:* reuse the `watch-sidebar` context name — history is a separate surface and should keep its own overlay class.

5. **Fixture and loader follow existing surface layout**  
   Add `history` to `loadFixture` with default URL `https://www.youtube.com/feed/history` and marker `yt-lockup-view-model a.ytLockupMetadataViewModelTitle`. Happy-path fixture is one truncated live history lockup, neutral content, plain-text byline, no invented `/@…` author link. The title href MAY include `t=` like the live page. Automated coverage is one scrape happy-path test and one inject happy-path test. Do not add extra fixtures for Shorts, missing thumbnail, or `t=` in this change.

## Risks / Trade-offs

- [History lockups have no author href] → Author-less scrape and mount; no `missing-author` alert; author averages stay hidden.
- [Shorts chrome sits beside regular lockups] → Handler queries only `yt-lockup-view-model`.
- [YouTube rewrites history lockup selectors] → Keep selectors in the history scrape/inject pair; fixture tests pin current chrome.
- [Thumbnail not yet a positioning context] → Reuse the same overlay approach as watch-sidebar thumbnail injects.

## Migration Plan

No storage or API changes. Rollback is reverting the content-script and fixture slice. The feature is additive on `/feed/history`.
