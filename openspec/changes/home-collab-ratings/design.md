# Design

## Context

See proposal.md — Why (**YRC-63**). Today `scrapeHomeCard` requires `authorFromDom` on `.ytLockupMetadataViewModelMetadata a` and returns `missing-author` when that link is absent. Live home collab lockups show `yt-avatar-stack-view-model` and plain-text co-author names with no card `/@…` href, so inject mounts the failure alert. Channel already classifies the same avatar-stack chrome and reads lockup collab dialog aliases via `lockupCollabAuthorsFromYtInitialData`. Home inject is already read-only and looks up stored video ratings by video id. A live home dump for this bug showed the collab card absent from script `ytInitialData`, so JSON is best-effort and author-less mount is what unblocks that page.

## Goals / Non-Goals

**Goals:**

- Home classify-then-route: single-author → DOM `/@…` only; collab → card DOM `/@…` when present, otherwise lockup `ytInitialData` dialog aliases.
- Collab home author-less successful scrape + readonly mount when id/title exist but authors cannot be resolved.
- Honest home fixtures + scrape/inject tests for collab JSON, author-less collab mount, collab DOM `/@` winning over JSON, and single-author `/@` miss still failing so the poll can retry.

**Non-Goals:**

- Search/watch/channel behavior changes.
- Playlist/mix home cards without avatar-stack chrome.
- Single-author home `ytInitialData` fallback.
- Editable home inject or author-less saves.

## Decisions

1. **Classify on card chrome, then choose author sources**  
   Treat a home lockup as multi-author when it contains `yt-avatar-stack-view-model`, the same primary signal channel uses. Single-author → current DOM `/@…` path; still `missing-author` on miss. Collab → card DOM `/@…` first if a link exists, otherwise lockup dialog aliases.  
   *Alt rejected:* empty-authors mount on every home DOM miss — that would freeze a normal card scraped before its `/@` byline appears, because a mounted `.rating-root` suppresses later inject.  
   *Alt rejected:* copy channel’s “collab ignores DOM `/@`” rule — home collab should still prefer a card `/@` when YouTube actually renders one.

2. **Reuse the channel lockup dialog helper; do not revive the private home metadata reader**  
   Collab aliases come from `parseYtInitialDataScript` + `lockupCollabAuthorsFromYtInitialData` (dialog `listItems`, `aliasFromPath(canonicalBaseUrl) ?? aliasFromText(subtitle)`). Do not export or call `homeAuthorsFromYtInitialData` (single-author metadata `canonicalBaseUrl`). Never use `UC…` as alias. Never take a handle from page guide chrome.

3. **Empty authors is success only on collab home cards when id/title exist**  
   After the collab author path, if authors are still `[]`, return `{ videoId, videoTitle, authors: [] }`. `injectHomeVideos` already mounts ratings on scrape success, so a successful empty-authors scrape mounts `.rating-root` and does not call `injectFailureAlert`. Missing id/title still fail. Single-author misses still alert `missing-author`.

4. **Fixture + tests, TDD**  
   Add `tests/content-scripts/_fixtures/home/multi-author.html`: live-shaped home collab lockup (avatar stack, plain-text co-authors, no card `/@`, title `/watch?v=`) plus minimal script `ytInitialData` with that `contentId` and dialog `listItems` (≥2 handle aliases). Add `multi-author-missing-ytinitialdata.html` with the same DOM and JSON that lacks aliases → scrape `authors: []` and inject still mounts `.rating-root` without a failure alert. Add `multi-author-with-dom-author.html`: avatar stack plus a card `/@…` link whose alias differs from JSON co-authors → scrape returns the DOM alias. Add `single-author-missing-author.html`: single-author lockup, id/title, no `/@`, no avatar stack → scrape `missing-author` and inject mounts the failure alert. Keep the happy-path home fixture DOM-only. Update `loadFixture` comments so home multi-author fixtures may carry script JSON. New home inject tests that assert `.author-rating` presence or absence `await flushAsyncRender()`.

5. **Commit slices**  
   See tasks.md `##` sections (fixtures + failing tests, then scrape/inject green).

## Risks / Trade-offs

- **[Risk] Home feed cards loaded after first paint are missing from `ytInitialData`** → Mitigation: collab author-less mount when JSON misses.
- **[Risk] YouTube changes lockup dialog JSON** → Mitigation: reuse existing `ytInitialData.util` helpers; fixture + unit tests.
- **[Trade-off] Author-less collab home mounts show video stars without author averages** → Accepted; averages still show when aliases were scraped.
- **[Risk] A collab card without `yt-avatar-stack-view-model` would still fail as single-author** → Mitigation: live home collab chrome in the dump uses the avatar stack; playlist cards without that stack stay out of scope.

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change.
