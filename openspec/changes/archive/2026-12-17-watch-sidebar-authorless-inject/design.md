# Design

## Context

See proposal.md — Why (**YRC-45**). Live related lockups are `yt-lockup-view-model` with title `/watch?v=` and thumbnail inject targets intact, but channel identity is a plain metadata span (plus avatar button), not `a[href*="/@"]`. Current `scrapeWatchSidebarCard` requires `authorFromDom` on `.ytContentMetadataViewModelMetadataRow a` and returns null → `injectWatchSidebar` skips. Fixture still fabricates a `/@` link, so tests pass. Sidebar inject is already `readOnly: true`. Storage `upsertVideoReview` rejects empty authors and stays that way.

## Goals / Non-Goals

**Goals:**

- Mount readonly video-rating UI on watch-sidebar without authors.
- Align sidebar fixture + scrape/inject tests with live DOM and the new contract.
- Keep author-required inject on every other surface; keep author-less saves forbidden.

**Non-Goals:**

- Author-less inject on home / search / channel / watch-main.
- Reading aliases from `ytInitialData`, Polymer `.data`, or inventing aliases from display names.
- Making sidebar editable or changing IndexedDB schema / `upsertVideoReview` author requirement.
- Restoring author-average display on sidebar by loading stored `authorAliases` for the video id (display follows scraped authors only for this surface).

## Decisions

1. **Sidebar-only exception at scrape, not a global “authors optional” flag**  
   Change `scrapeWatchSidebarCard` to return `{ videoId, videoTitle, authors: [] }` after a successful video id/title scrape, and remove the author DOM lookup entirely for this surface.  
   *Why:* Matches “don’t even try” and keeps other surfaces’ fail-closed behavior untouched.  
   *Alt:* Shared helper option `authorsRequired: false` — deferred; only one surface needs it.

2. **UI: empty authors ⇒ no author-average rows**  
   Rely on / lightly harden `VideoRatings` so an empty authors list renders video metrics only (no `.author-rating` rows). `VideoRatingsInject` already maps scraped authors into loads/saves; empty list means no `getAuthor` calls and no author UI.  
   *Why:* User-visible contract without inventing identity.  
   *Alt:* Hydrate authors from stored `VideoReview.authorAliases` on sidebar — out of scope; would show averages without scrape.

3. **Fixture mirrors live related card**  
   Rewrite `watch-sidebar/happy-path.html`: keep lockup + title link + `yt-thumbnail-view-model`; replace author `<a href="/@…">` with a plain `ytContentMetadataViewModelMetadataText` span (channel display name only).  
   *Why:* Stops false greens.  
   *Alt:* Keep old `/@` fixture plus a second “name-only” fixture — unnecessary if sidebar never scrapes authors.

4. **Tests**  
   Sidebar scrape: assert id, title, `authors.length === 0` (do not use shared `assertHappyPathScrape` as-is). Sidebar inject: `.rating-root` present, video UI present (e.g. `.video-metrics` / `.rate-prompt`), no `.author-rating`.  
   *Why:* Encodes the exception explicitly.

5. **No storage / SW changes**  
   Readonly sidebar never calls `rateVideo` with empty authors. Leave the reject-empty-authors guard in place.

## Risks / Trade-offs

- **[Risk] YouTube later adds `/@` links on related cards** → Mitigation: sidebar still intentionally ignores authors; video widget remains; revisit if product wants averages there.
- **[Trade-off] Already-rated videos on sidebar show video stars but not author averages** → Accepted; averages stay on surfaces that scrape aliases (and overview).
- **[Risk] `querySelectorAll('yt-lockup-view-model')` can hit non-sidebar lockups on watch** → Pre-existing; out of scope unless it blocks this fix.
- **[Risk] Shared happy-path scrape helper still assumes authors** → Mitigation: sidebar tests assert locally; do not weaken the helper for other surfaces.

## Migration Plan

No IndexedDB migration. Refresh the loaded unpacked extension after ship (do not reinstall).
