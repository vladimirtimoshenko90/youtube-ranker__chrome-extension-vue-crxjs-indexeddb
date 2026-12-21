# Design

## Context

See proposal.md — Why (**YRC-54**). `scrapeChannelCard` classifies collab vs single, then reads a card `/@…` author from the first `.ytContentMetadataViewModelMetadataRow`. Live byline-less cards (channel Home lockups whose metadata row is views/age only) miss that link, so the first apply added a header fallback. Live channel header chrome nests `#page-header` → `yt-page-header-view-model`, with the display name in `h1.dynamicTextViewModelH1` and the handle in `.ytPageHeaderViewModelContentMetadata`.

Live compact pages (`channel__no-author-1.html`, `channel__no-author-2.html`) put `@handle`, a delimiter, a verified icon, and subscriber/video counts in that same ContentMetadata block. Concatenated `textContent` is handle-plus-counts, so `aliasFromText` can swallow trailing count digits into the alias. Author averages are keyed by alias, so a wrong handle hides the author-average row even though scrape returned some author. The current `no-card-author` fixture puts only `@animalplanet` in that block, so unit tests stay green. Pretty-printed snapshot HTML can insert whitespace that hides the concatenation; fixtures must stay compact.

On those live cards the first metadata row is views/age, with no card `/@…` link. Current scrape still names that first row as the author element. `authorFromDom` then misses because there is no `/@` link, so header fallback can still run, but a card byline must be a real `/@…` author link. One snapshot keeps a card avatar button; the other does not. Avatar chrome is not an author source.

Older channel-videos fixtures still put `@handle` text in `.ytPageHeaderViewModelHeadlineMetadata`; this change leaves that fixture spine in place. Happy-path currently puts the same `@animalplanet` handle on the card byline and the header, and `assertHappyPathScrape` only checks that some alias exists, so that fixture cannot prove card-first.

## Goals / Non-Goals

**Goals:**

- Keep channel classify-then-route, then add a single-author header fallback after a card `/@…` miss.
- Honest fixtures + scrape/inject tests (TDD: failing tests first) for header fallback, card-first when handles differ, and single-author header miss.
- One header reader that parses the live handle from `#page-header` ContentMetadata even when subscriber/video counts sit in the same block.
- Treat a card byline as a card `/@…` author link; views/age metadata is a miss, then header fallback.
- Follow-up TDD: live-like fixtures and failing tests first, then header handle scrape, then card byline detection with the full suite green.

**Non-Goals:**

- Channel featured-video author scrape.
- Header fallback on home/search/watch surfaces.
- Reading lockup `ytInitialData` avatar `canonicalBaseUrl` for single-author cards.
- Rewriting existing channel-videos fixtures to live-only header chrome.

## Decisions

1. **Classify first, header last for single-author only**  
   Collab (`yt-avatar-stack-view-model`) stays JSON-only. Single-author tries a card `/@…` author link first. Only if that misses, read the channel header.  
   *Alt rejected:* “if the card has no `/@…`, use the header” before classification — collab cards also lack card `/@…` links, so that would drop co-authors and stamp the page owner.

2. **Header identity is name + live `@handle` text under `#page-header`**  
   Scope the reader to the channel page header. Take the display name from `h1.dynamicTextViewModelH1`. Take the handle from the live `@handle` text in `.ytPageHeaderViewModelContentMetadata`, not from concatenated ContentMetadata `textContent`. Live chrome places delimiter, verified icon, and subscriber/video counts in that same block. Reuse `aliasFromText` on the handle text. Require both name and handle; otherwise leave authors empty and keep today’s author-less channel mount. Never use `UC…` or avatar display-name inventing. Do not scrape fixture-only `.ytPageHeaderViewModelHeadlineMetadata`.  
   *Alt rejected:* parse the whole ContentMetadata `textContent` — compact live pages concatenate handle and counts, so the alias can include count digits.  
   *Alt rejected:* also parsing existing fixture HeadlineMetadata — that class is absent from the live snapshots, and production scrape should follow live chrome.  
   *Alt rejected:* page path `/@handle` only — channel URLs may be `/channel/UC…` while the header still shows the handle. Header text covers both.

3. **Card byline is a card `/@…` author link**  
   On a single-author card, a byline exists only when the card has a `/@…` author link. A first `.ytContentMetadataViewModelMetadataRow` of views/age is not an author. If that link is absent, header fallback runs. Do not invent an alias from views/age text, avatar `aria-label`, or display name.  
   *Alt rejected:* treat the first metadata row as the author element even when it has no `/@` link — live byline-less cards put views/age there.

4. **Header scrape lives next to channel card scrape**  
   Add a small header reader used only from `scrape.channelVideos.ts`. Do not change `injectChannelVideos`: it already passes scrape authors into `injectRatings`. Do not change featured scrape.

5. **Fixtures + tests**  
   Keep existing happy-path and collab fixtures. Update:
   - `no-card-author.html`: single-author lockup with inject target, title/`v=`, views/age metadata, no card `/@`, plus `#page-header` name + compact live ContentMetadata (`@handle`, empty delimiter span, subscriber/video counts). Keep that header block compact so ContentMetadata `textContent` joins `@animalplanet` directly to a count digit; use `prettier-ignore` if Prettier would insert whitespace. Keep one truncated neutral lockup derived from the live snapshots. Do not copy pretty-printed snapshot whitespace as the only header shape, and do not paste full snapshots or real channel names. The scrape test must expect the header handle alias and fail on current concatenated-header code, where `aliasFromText` does not return `animalplanet`.
   - `card-author-differs-from-header.html`: card `/@` alias/name different from the header handle/name. Scrape must return the card author. This is the card-first lock; happy-path cannot provide it.
   - `no-card-author-missing-header.html`: same byline-less single-author lockup, with no usable header name + `@handle`. Scrape returns `authors: []`.
   Channel happy-path scrape may additionally assert the card byline alias/name, but that is still a weak guard because the header matches. Collab missing-JSON already expects `authors: []`. Classify-then-route keeps collab cards off the header even when those older fixtures still show HeadlineMetadata handle text. The header-fallback success path is `no-card-author`, which uses live ContentMetadata.  
   The no-card-author scrape assertion on the exact header handle is the lock. The no-card-author inject path MUST make `getAuthor` return a stored average only for that expected handle so `.author-rating` cannot appear for a concatenated alias.

6. **Commit slices**  
   See tasks.md `##` sections (first red/green header fallback; then live-fixture red; then header handle scrape; then card byline detection with the full suite green).

## Risks / Trade-offs

- **[Risk] Older channel fixtures still use HeadlineMetadata while live pages use ContentMetadata** → Mitigation: the header reader follows live ContentMetadata; `no-card-author` uses that live chrome. Existing fixtures with a card byline or collab JSON do not need the header fallback.
- **[Risk] Pretty-printed fixture HTML or Prettier inserts whitespace between handle and counts** → Mitigation: keep the no-card-author header compact, matching live concatenated ContentMetadata, and `prettier-ignore` that block if needed. Whitespace would let current `aliasFromText` still return `animalplanet`, so the red scrape test would not fail.
- **[Risk] After the header handle fix, views/age + header fallback already returns the handle** → Mitigation: keep the card `/@` byline slice as the invariant lock; the no-card-author scrape test may already cover that miss.
- **[Risk] A byline-less card is not owned by the page channel** → Accepted for this change: on the observed channel Home layout the omitted byline means the page owner. Mixed-author shelves stay out of scope; collab chrome still uses JSON.
- **[Trade-off] Header handle is page-level, not per-card JSON** → Accepted; matches the agreed fallback and stays in explicit DOM.

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change.
