# Design

## Context

See proposal.md — Why (**YRC-30**). `main.ts` already polls watch-main and watch-sidebar on `/watch`, but sidebar inject looks only at related `yt-lockup-view-model` cards. The live watch snapshot (`watch-playlist.html`) shows the playlist panel as `ytd-playlist-panel-renderer#playlist` with `ytd-playlist-panel-video-renderer` rows. Each row has `a#wc-endpoint` with `/watch?v=<id>&list=…&index=…`, a `ytd-thumbnail`, `span#video-title`, and a plain-text `span#byline`. The title is not an `<a>`, so `videoInfoFromLink` cannot be reused on the row link without picking up mixed row text.

The live playlist-page snapshot (`playlist.html`) is pathname `/playlist`. Main videos are horizontal `yt-lockup-view-model` rows with `a.ytLockupMetadataViewModelTitle` (`/watch?v=` plus `list=` / `index=` / sometimes `t=`) and `yt-thumbnail-view-model`. Metadata is views/age; rows have no `/@…` author link. Below the list, recommended playlist cards are vertical collection lockups that also expose a `/watch?v=` title link.

`injectRatings` already supports read-only + `hideAuthors`. Watch-sidebar overlay CSS is right-side, which fits these compact horizontal rows.

## Goals / Non-Goals

**Goals:**

- Two handlers on the existing poll loop: `watch-playlist` on `/watch`, `playlist` on `/playlist`.
- Thumbnail overlay ratings, author-less scrape, and thumbnail failure alerts.
- One scrape test and one inject test per surface on live-shaped happy-path fixtures.

**Non-Goals:**

- Author scrape, author averages, Mix/Shorts/collapsed-panel special cases.
- Reusing watch-sidebar lockup inject for playlist panel rows.
- Storage, overview, or watch-main editability changes.

## Decisions

1. **Two new handlers, not one playlist abstraction**  
   Add `surfaces/watch-playlist/` and `surfaces/playlist/` scrape + inject pairs. Poll `watch-playlist` when `location.pathname === '/watch'`. Poll `playlist` when `location.pathname === '/playlist'`. Keep both handlers callable without the interval.  
   *Alt rejected:* one handler for both pages — the row chrome is different (`ytd-playlist-panel-video-renderer` vs horizontal lockup).  
   *Alt rejected:* fold panel rows into `injectWatchSidebar` — sidebar is lockup-shaped and would mix two DOM models.

2. **Exact pathname matches; ignore query strings**  
   Watch-playlist uses the same `/watch` path already used by watch-main. Playlist uses exact `/playlist`. `list=` lives in the query string and must not affect path matching.  
   *Alt rejected:* `pathname.startsWith('/playlist')` — unnecessary for the live URL shape.

3. **Author-less scrape; watch-playlist title is not a link**  
   Watch-playlist scrape reads `v=` from the row watch href and title from `#video-title` text. Playlist scrape reuses `videoInfoFromLink` on `a.ytLockupMetadataViewModelTitle`. Authors always `[]`. No byline read, no header publisher, no `ytInitialData`. Missing id/title return the existing typed scrape failures.  
   *Alt rejected:* `videoInfoFromLink` on `a#wc-endpoint` — that anchor wraps index, thumbnail, title, and byline, so its text is not the video title.  
   *Alt rejected:* scrape the playlist header `/@…` publisher as the row author — that is the playlist owner, not necessarily every row, and author UI is out of scope.

4. **Inject ratings and failure alerts on the row thumbnail**  
   Watch-playlist inject-into is `ytd-thumbnail`. Playlist inject-into is `yt-thumbnail-view-model`. Skip a row when `.rating-root` is already under the thumbnail. If scrape fails and the thumbnail exists, mount the alert there. If the thumbnail is absent, mount neither ratings nor alert. Use `injectRatings(..., true, true, scrape)` so the widget is read-only and does not load author reviews. Add `watch-playlist` and `playlist` to `RatingsInjectContext` and give both overlay classes the same right-side placement as watch-sidebar.  
   *Alt rejected:* reuse the `watch-sidebar` or `channel` context name — these are separate surfaces and should keep their own overlay classes.  
   *Alt rejected:* mount on the whole row — both live layouts are horizontal thumbnail rows, and channel-search / sidebar already overlay the thumbnail.

5. **Playlist page injects only main horizontal video lockups**  
   Iterate horizontal playlist video lockups only. Recommended collection cards stay untouched.  
   *Alt rejected:* inject every lockup with a `/watch?v=` title — collection cards also have that href and would show a rating for the collection’s first video.

6. **Fixtures and loader follow existing surface layout**  
   Add `watch-playlist` and `playlist` to `loadFixture`. Default URLs: watch URL with `list=` for watch-playlist, `https://www.youtube.com/playlist?list=…` for playlist. Happy-path fixtures are one truncated live row each, neutral content, no invented `/@…` author link. Automated coverage is one scrape happy-path test and one inject happy-path test per surface. Fixture HTML files are created first as their own apply slice. After that, apply watch-playlist tests, scrape, and inject/poll as separate slices, then playlist tests, scrape, and inject/poll as separate slices. Keep each later slice to one surface so shared files (`loadFixture`, `RatingsInjectContext`, overlay CSS, `main.ts`) change for only that surface.

## Risks / Trade-offs

- [Watch panel rows have no title `<a>`] → Read id from the row href and title from `#video-title`.
- [Playlist page also contains collection lockups] → Select only main horizontal video lockups.
- [YouTube rewrites playlist selectors] → Keep selectors in each surface’s scrape/inject pair; fixture tests pin current chrome.
- [Thumbnail not yet a positioning context] → Reuse the same overlay approach as other thumbnail injects.

## Migration Plan

No storage or API changes. Rollback is reverting the content-script and fixture slice. The feature is additive on `/watch` playlist panels and `/playlist` pages.
