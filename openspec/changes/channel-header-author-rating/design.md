# Design

## Context

See proposal.md — Why (**YRC-62**). Channel pages already scrape lockup cards and the Home featured video, then mount read-only `VideoRatingsInject` widgets through `injectRatings`. Those widgets always call `getAuthor` for scraped aliases, and `VideoRatings` renders `.author-rating` rows when an average exists. Featured scrape currently returns an empty authors list, so featured widgets already omit author rows, but they still go through the same author-loading path. Channel inject is display-only; rating saves happen on watch-main from scraped aliases, not from loaded `AuthorReview` records.

Live channel header chrome is `#page-header` → `h1.dynamicTextViewModelH1` plus `.ytPageHeaderViewModelContentMetadata` `@handle` text. `scrape.channelVideos.ts` already has a private header reader for card-author fallback. Several older fixtures still put the handle in `HeadlineMetadata`; production header inject must follow live ContentMetadata, same as that scrape reader.

`main.ts` already polls channel paths every second and runs `injectChannelFeatured` plus `injectChannelVideos`. Handlers skip remount when their inject target already has a widget. Failure-alert inject already unmounts Vue apps through a WeakMap; header remounts should do the same.

## Goals / Non-Goals

**Goals:**

- One header author-rating mount per channel page, using the existing interval and missing-then-inject pattern.
- Channel card and featured widgets stay video-only and stop loading author reviews.
- Share one live header handle reader between card scrape fallback and header inject.
- Honest fixture tests: cards no longer show author rows or look up authors; header tests use live ContentMetadata chrome.

**Non-Goals:**

- Changing channel card or featured author scrape behavior.
- Header inject on home, search, or watch pages.
- New storage or service-worker APIs.
- Updating older fixtures from HeadlineMetadata to live ContentMetadata except where a header test needs live chrome.

## Decisions

1. **New `injectChannelHeaderAuthor` handler, polled next to the other channel handlers**  
   Add a sibling handler under `content-scripts/surfaces/channel-header/` and call it from the existing channel path branch in `main.ts`. Keep it invocable without the interval.  
   *Alt rejected:* fold header inject into `injectChannelVideos` — featured already has its own handler, and the header is page-level, not a lockup.

2. **Share the live header author reader**  
   Move the existing `#page-header` name + ContentMetadata `@handle` reader into a shared helper used by card scrape and header inject. Do not parse HeadlineMetadata, concatenated ContentMetadata `textContent`, display-name-only identity, or `UC…`. If `#page-header` is absent or the reader misses, return without mounting and without an inject-failure alert. If a previous header widget is still present after a miss, unmount its Vue app and remove it so a stale average cannot linger.  
   *Alt rejected:* derive the alias from the `/@…` path — `/channel/UC…` URLs still show the handle in the header.  
   *Alt rejected:* keep a private reader in card scrape and copy it for header inject — two parsers would drift.

3. **Distinct header root, inline in the handle row**  
   Mount into `.ytPageHeaderViewModelContentMetadata` with a header-specific root class and a `data-author-alias` stamp. Do not reuse video `.rating-root` as the header presence check, and do not use the absolute thumbnail overlay styles. Show readonly stars plus a small lucide overview icon; omit the author name because the header already shows it. Unmount the Vue app on replace or later miss, matching the failure-alert WeakMap pattern, so `useServiceWorkerEvent` drops its `chrome.runtime.onMessage` listener.  
   *Alt rejected:* keep showing author averages on cards and also in the header — that is the duplication this change removes.

4. **Make video inject author loading configurable; channel passes it off**  
   Extend `injectRatings` / `VideoRatingsInject` with a `loadAuthors` flag that defaults to today’s load-and-show behavior. Channel card and featured inject pass the flag off so those mounts load only the video review and pass an empty authors list into `VideoRatings`. Leave scrape payloads unchanged. Home, search, and watch stay on the default. If the flag is off, later save/delete handlers must not call `loadAuthors` either, and `AUTHOR_REVIEW_CHANGED` must not write an `AuthorReview` into the widget authors list even when the alias is still in scraped `data.authors`. `loadAuthors: false` keeps `VideoRatings` authors empty across author-review notifications. Channel widgets are read-only, but the flag should stay consistent.  
   *Alt rejected:* strip authors from channel scrape results — the proposal keeps scrape for possible later use.  
   *Alt rejected:* infer the flag from `context === 'channel'` only — an explicit flag matches the requested configurability and keeps the default path unchanged.

5. **Mount the header widget even when there is no average yet**  
   After a successful header identity read, mount once, call `getAuthor` once, hide stars and the link unless `averageRating` is numeric, and listen for `AUTHOR_REVIEW_CHANGED` for that alias. A later rating can then appear without waiting for a header DOM rebuild.  
   *Alt rejected:* skip mount until an average exists — a rating saved in another tab would stay hidden until the header node was recreated.

6. **Idempotent remount keyed by alias**  
   If the header already has a widget for the current alias, skip. If the stamped alias differs, unmount the stale widget and mount for the new alias. If YouTube replaces `#page-header`, the next interval tick sees a missing widget and injects again.  
   *Alt rejected:* skip whenever any header widget exists — SPA channel switches can reuse the header node.

7. **Tests and fixtures**  
   Keep channel scrape tests. Change the no-card-author card inject test so it no longer expects `.author-rating` on the card, and assert the card did not call `getAuthor`. Add a flushed happy-path card inject assertion that a stored author average still yields no card author row, then deliver `AUTHOR_REVIEW_CHANGED` for the scraped alias and assert the card still shows no `.author-rating`. Add a flushed featured inject assertion that the featured widget stays video-only; that check is regression coverage and is already true because featured scrape returns `authors: []`. Add header inject tests on `no-card-author` (live ContentMetadata): rated author shows average + overview control and `getAuthor` / `data-author-alias` is `animalplanet` (stub averages only for that alias); unrated/null average still mounts the widget and hides both; second call does not duplicate; absent `#page-header` (remove the node after loading `no-card-author`) skips with no alert; missing handle skips with no alert; later miss removes a mounted widget; alias change replaces the widget; overview click opens that alias; a later author-review notification can reveal or hide the average. Reuse `no-card-author-missing-header` for the handle-miss path. Do not drive header tests from happy-path or featured fixtures that still use HeadlineMetadata. Extend the chrome stub so tests can return `averageRating: null`, record `getAuthor` aliases, record `openAuthorOverview` aliases, and deliver author-review notifications. Follow existing `tests/content-scripts/` layout, AAA labels, and `flushAsyncRender` for Vue loads.

## Risks / Trade-offs

- **[Risk] Live header selectors drift** → Mitigation: keep the reader on the same ContentMetadata handle path already used by card scrape; fixture tests pin that chrome.
- **[Risk] Older fixtures lack ContentMetadata, so header inject no-ops there** → Mitigation: header tests use `no-card-author`; card scrape tests that do not need header inject stay as they are.
- **[Risk] Collab cards lose co-author averages on the channel page** → Accepted: header shows only the page author; watch-main still shows co-author averages.
- **[Risk] Mounting a hidden header widget on unrated channels** → Accepted: one `getAuthor` per page is cheaper than per-card loads, and it keeps live updates working.
- **[Trade-off] Channel cards still scrape authors they no longer display** → Accepted for this change.

## Migration Plan

- No IndexedDB or message-API migration.
- Refresh the existing unpacked extension load; do not reinstall.

## Open Questions

- None. Header placement, icon link, hide-when-unrated, every-tab header inject, and keeping scrape were decided in exploration.
