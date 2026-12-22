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
- Honest fixture tests: cards no longer show author rows; header tests use live ContentMetadata chrome and cover mount, stored-average show, skip-only overview without stars, and missing-author hide.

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

4. **Make video inject author display configurable; channel hides authors**  
   Extend `injectRatings` with a required `hideAuthors` flag after `readOnly` and before the scrape payload, with no default. `VideoRatingsInject` takes the same required `hideAuthors` prop. When `hideAuthors` is true, those mounts skip author loading, pass an empty authors list into `VideoRatings`, skip author reloads in later save/delete handlers, and ignore `AUTHOR_REVIEW_CHANGED` even when the alias is still in scraped `data.authors`. Leave scrape payloads unchanged. Channel card and featured inject pass `hideAuthors: true`. Home, search, and watch pass `hideAuthors: false`. Channel widgets are read-only, but the flag should stay consistent.  
   *Alt rejected:* strip authors from channel scrape results — the proposal keeps scrape for possible later use.  
   *Alt rejected:* infer the flag from `context === 'channel'` only — an explicit required flag keeps each inject path’s author UI choice visible at the call site.

5. **Mount the header widget even when there is no average yet**  
   After a successful header identity read, mount once, call `getAuthor` once, show the overview link when `videoCount` is greater than 0, show stars only when `averageRating` is numeric, and listen for `AUTHOR_REVIEW_CHANGED` for that alias. A later rating can then appear without waiting for a header DOM rebuild. Skip-only authors keep `videoCount` greater than 0 with `averageRating` null, so the overview link stays available without painting 0 stars.  
   *Alt rejected:* skip mount until an average exists — a rating saved in another tab would stay hidden until the header node was recreated.  
   *Alt rejected:* hide the overview link whenever `averageRating` is null — a skip-only author still has saved videos worth opening.

6. **Idempotent remount keyed by alias**  
   If the header already has a widget for the current alias, skip. If the stamped alias differs, unmount the stale widget and mount for the new alias. If YouTube replaces `#page-header`, the next interval tick sees a missing widget and injects again.  
   *Alt rejected:* skip whenever any header widget exists — SPA channel switches can reuse the header node.

7. **Tests and fixtures**  
   Keep channel scrape tests. In a first test commit, extend the existing channel-card inject tests so each mounted `.rating-root` also asserts no `.author-rating` after a flush. Do not add extra channel-card inject cases for the missing author row. Extend the existing featured inject tests the same way; that check is regression coverage and is already true because featured scrape returns `authors: []`. In a later test commit, add header inject tests on `no-card-author` (live ContentMetadata) covering: the header widget mounts under `#page-header`; a stored average shows `.author-rating` with stars; a skip-only author with `videoCount` greater than 0 and `averageRating` null shows `.author-rating` without stars; a missing storage author still mounts the widget and hides `.author-rating`. Do not add header fixture cases for remount, overview click, alias stamp, or author-review notifications. Do not drive header tests from happy-path or featured fixtures that still use HeadlineMetadata. The unrated header case uses `storedAverageAliases: []` so `getAuthor` returns no average. Follow existing `tests/content-scripts/` layout, AAA labels, and `flushAsyncRender` for Vue loads.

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
