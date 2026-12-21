# Design

## Context

See proposal.md — Why (**YRC-54**). `scrapeChannelCard` classifies collab vs single, then reads a card `/@…` author from the first `.ytContentMetadataViewModelMetadataRow`. Live byline-less cards (channel Home lockups whose metadata row is views/age only) miss that link, so scrape returns `authors: []`. Inject still mounts the readonly video widget, but author-average rows need an alias. The page header still shows the channel display name and `@handle` as text, not as an `authorFromDom` `/@…` anchor.

Live channel header chrome (from `channel__no-author-with-video.html` and `channel__multi-author.html`) nests `#page-header` → `yt-page-header-view-model`, with the display name in `h1.dynamicTextViewModelH1` and the handle in `.ytPageHeaderViewModelContentMetadata`. Older channel-videos fixtures still put `@handle` text in `.ytPageHeaderViewModelHeadlineMetadata`; this change leaves that fixture spine in place. Happy-path currently puts the same `@animalplanet` handle on the card byline and the header, and `assertHappyPathScrape` only checks that some alias exists, so that fixture cannot prove card-first.

## Goals / Non-Goals

**Goals:**

- Keep channel classify-then-route, then add a single-author header fallback after a card `/@…` miss.
- Honest fixtures + scrape/inject tests (TDD: failing tests first) for header fallback, card-first when handles differ, and single-author header miss.
- One header reader that parses live handle chrome under `#page-header`.

**Non-Goals:**

- Channel featured-video author scrape.
- Header fallback on home/search/watch surfaces.
- Reading lockup `ytInitialData` avatar `canonicalBaseUrl` for single-author cards.
- Rewriting existing channel-videos fixtures to live-only header chrome.

## Decisions

1. **Classify first, header last for single-author only**  
   Collab (`yt-avatar-stack-view-model`) stays JSON-only. Single-author tries card `authorFromDom` first. Only if that misses, read the channel header.  
   *Alt rejected:* “if the card has no `/@…`, use the header” before classification — collab cards also lack card `/@…` links, so that would drop co-authors and stamp the page owner.

2. **Header identity is name + live `@handle` text under `#page-header`**  
   Scope the reader to the channel page header. Take the display name from `h1.dynamicTextViewModelH1`. Take the handle from `@handle` text in `.ytPageHeaderViewModelContentMetadata`. Reuse `aliasFromText`. Require both name and handle; otherwise leave authors empty and keep today’s author-less channel mount. Never use `UC…` or avatar display-name inventing. Do not scrape fixture-only `.ytPageHeaderViewModelHeadlineMetadata`.  
   *Alt rejected:* also parsing existing fixture HeadlineMetadata — that class is absent from the live snapshots, and production scrape should follow live chrome.  
   *Alt rejected:* page path `/@handle` only — channel URLs may be `/channel/UC…` while the header still shows the handle. Header text covers both.

3. **Header scrape lives next to channel card scrape**  
   Add a small header reader used only from `scrape.channelVideos.ts`. Do not change `injectChannelVideos`: it already passes scrape authors into `injectRatings`. Do not change featured scrape.

4. **Fixtures + tests**  
   Keep existing happy-path and collab fixtures. Add:
   - `no-card-author.html`: single-author lockup with inject target, title/`v=`, views/age metadata, no card `/@`, plus `#page-header` name + `@handle`. Include the live handle location (`.ytPageHeaderViewModelContentMetadata`) so the success path is not fixture-spine-only. The new scrape test must expect the header alias and fail on current code.
   - `card-author-differs-from-header.html`: card `/@` alias/name different from the header handle/name. Scrape must return the card author. This is the card-first lock; happy-path cannot provide it.
   - `no-card-author-missing-header.html`: same byline-less single-author lockup, with no usable header name + `@handle`. Scrape returns `authors: []`.
   Channel happy-path scrape may additionally assert the card byline alias/name, but that is still a weak guard because the header matches. Collab missing-JSON already expects `authors: []`. Classify-then-route keeps collab cards off the header even when those older fixtures still show HeadlineMetadata handle text. The header-fallback success path is `no-card-author`, which uses live ContentMetadata.

5. **Commit slices**  
   See tasks.md `##` sections (failing tests → scrape fallback → suite green).

## Risks / Trade-offs

- **[Risk] Older channel fixtures still use HeadlineMetadata while live pages use ContentMetadata** → Mitigation: the header reader follows live ContentMetadata; `no-card-author` uses that live chrome. Existing fixtures with a card byline or collab JSON do not need the header fallback.
- **[Risk] A byline-less card is not owned by the page channel** → Accepted for this change: on the observed channel Home layout the omitted byline means the page owner. Mixed-author shelves stay out of scope; collab chrome still uses JSON.
- **[Trade-off] Header handle is page-level, not per-card JSON** → Accepted; matches the agreed fallback and stays in explicit DOM.

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change.
