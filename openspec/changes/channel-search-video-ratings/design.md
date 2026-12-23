# Design

## Context

See proposal.md — Why (**YRC-20**). `main.ts` already treats `/@…` and `/channel/UC…` as channel pages and polls header, featured, and lockup-card handlers. Channel search uses those same path prefixes, so the header widget can already mount. Video ratings do not: channel cards look for `yt-lockup-view-model`, and the live snapshot (`channel-search.html`) has search-shaped `ytd-video-renderer` rows instead. Global search inject runs only on `/results` and requires a `/@…` author link. Most live channel-search rows in the snapshot are collabs: `ytd-channel-name` is hidden and the byline `<a>` has no href.

Live row chrome:

- `ytd-video-renderer` → `ytd-thumbnail` and `a#video-title` with `/watch?v=<id>` (some hrefs also carry `t=`)
- Collab byline text such as “and 2 more”, avatar stack, no usable `/@…` author href
- One single-author row in the snapshot does expose `/@dekonstruct2`; this change still ignores author chrome

`videoInfoFromLink` already reads `v=` from such hrefs. `injectRatings` already supports read-only + `hideAuthors`. Channel widgets already use left-side overlay CSS.

## Goals / Non-Goals

**Goals:**

- A channel-search handler on the existing poll loop, with path matching for both agreed URL shapes.
- Thumbnail overlay ratings, author-less scrape, and thumbnail failure alerts.
- One scrape test and one inject test on the live-snapshot happy-path fixture loaded at the `/@handle/search` URL.

**Non-Goals:**

- Reusing or relaxing global search author rules.
- Teaching channel lockup scrape to understand `ytd-video-renderer`.
- Header, storage, or overview changes.

## Decisions

1. **New `channel-search` handler, not a search or lockup-card extension**  
   Add `surfaces/channel-search/` scrape + inject and poll it from `main.ts` only when the pathname is a channel search page. Keep the handler callable without the interval.  
   *Alt rejected:* call `injectSearchVideos` on this path — search still requires authors and shows author averages.  
   *Alt rejected:* fold rows into `injectChannelVideos` — that handler is lockup-shaped and would mix two DOM models.

2. **Exact segment rules inlined in `main.ts`**  
   Inside the existing channel-page branch in `main.ts`, split `location.pathname` on `/` and drop empty parts. Use two independent `if`s:
   - length 2, first starts with `@`, second is `search`
   - length 3, first is `channel`, second matches `UC…`, third is `search`  
   Ignore the query string. Keep existing header/featured/lockup polling on the broader channel prefix; lockup inject is a no-op when no lockups exist.  
   *Alt rejected:* `pathname.includes('/search')` — that would also match unrelated extra segments.  
   *Alt rejected:* a separate path helper file — the nested checks in `main.ts` make the channel-search URLs visibly sit under channel pages.

3. **Scrape id + title only, reuse `videoInfoFromLink` on `a#video-title`**  
   Authors always `[]`. No byline read, no header fallback, no `ytInitialData`. Missing id/title return the existing typed scrape failures.  
   *Alt rejected:* scrape the single-author `/@…` byline when present — collab rows would still miss, and the header already shows the page author.

4. **Inject ratings and failure alerts on `ytd-thumbnail`**  
   Skip a row when `.rating-root` is already under the thumbnail. If scrape fails and the thumbnail exists, mount the alert there. If the thumbnail is absent, mount neither ratings nor alert. Use `injectRatings(..., 'channel', true, true, scrape)` so the existing left overlay and hidden-authors path apply.  
   *Alt rejected:* mount ratings on the whole `ytd-video-renderer` like global search — the agreed visual is a thumbnail overlay, and alerts already belong on the thumbnail for this row layout.  
   *Alt rejected:* add a new `RatingsInjectContext` — `channel` already has the needed overlay side and video-only widget behavior.

5. **Fixture and loader follow existing surface layout**  
   Add `channel-search` to `loadFixture` with default URL `https://www.youtube.com/@animalplanet/search?query=lions` and marker `ytd-video-renderer a#video-title`. Happy-path fixture is one truncated collab-shaped live row, neutral content, no invented `/@…` author link. Automated coverage is one scrape happy-path test and one inject happy-path test on that alias URL. The inline `/channel/UC…/search` check still matches in the same change.

## Risks / Trade-offs

- [YouTube rewrites `/channel/UC…/search` to `/@…/search` after load] → Support both path shapes; the poll loop re-reads pathname every second.
- [Collab rows have no author href] → Author-less scrape and mount; no `missing-author` alert.
- [Search-shaped DOM drifts] → Keep selectors in the channel-search scrape/inject pair; fixture tests pin current chrome.
- [Thumbnail not yet a positioning context] → Reuse the same overlay approach as other thumbnail injects; fixture preview CSS already positions inject hosts.

## Migration Plan

No storage or API changes. Rollback is reverting the content-script and fixture slice. The feature is additive on channel search paths.
