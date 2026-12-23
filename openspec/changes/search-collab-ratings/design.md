# Design

## Context

See proposal.md — Why (**YRC-64**). Today `scrapeSearchCard` reads `a#video-title`, then `authorFromDom` on `ytd-channel-name a`, and returns `missing-author` when that link has no `/@…` href. Live collab search rows hide `ytd-channel-name`, show `yt-avatar-stack-view-model`, and put a combined label such as “and 2 more” on a byline `<a>` with no href. The first `ytd-channel-name a` is that href-less node, so inject mounts the thumbnail failure alert. Nearby single-author rows still expose `ytd-channel-name a[href*="/@"]`.

Search script `ytInitialData` is `twoColumnSearchResultsRenderer` / `videoRenderer`, not lockup `contentId`. Collab co-authors live in `showDialogCommand` list items under `longBylineText` / `ownerText` / `shortBylineText`. Those list-item browse endpoints are `UC…` only; handle aliases are in the subtitle `@handle` text. `lockupCollabAuthorsFromYtInitialData` therefore cannot read search JSON. `aliasFromText` currently keeps only ASCII `[\w.-]+`, so a live non-ASCII subtitle handle is dropped. Collab rows may also keep a hidden `#channel-thumbnail` `/@…` href for one channel; that is not the co-author list.

Search inject is already read-only, mounts ratings on the `ytd-video-renderer`, and looks up stored video ratings by video id. Author-average rows already hide when the authors list is empty.

## Goals / Non-Goals

**Goals:**

- Search classify-then-route: single-author → DOM `/@…` only; collab → `videoRenderer` `ytInitialData` dialog aliases.
- Collab search author-less successful scrape + readonly mount when id/title exist but authors cannot be resolved.
- Honest search multi-author fixture + scrape/inject tests for collab JSON authors, including a non-ASCII handle. Happy-path search tests stay green.

**Non-Goals:**

- Channel-search, home, watch, or channel lockup behavior changes.
- Single-author search `ytInitialData` fallback.
- Using hidden `#channel-thumbnail` as search author identity.
- Editable search inject or author-less saves.

## Decisions

1. **Classify on row chrome, then choose author sources**  
   Treat a search row as multi-author when it contains `yt-avatar-stack-view-model`, the same primary signal home and channel use. Single-author → current DOM `/@…` path; still `missing-author` on miss. Collab → `videoRenderer` dialog aliases only.  
   *Alt rejected:* empty-authors mount on every search DOM miss — that would freeze a normal row scraped before its `/@` byline appears, because a mounted `.rating-root` suppresses later inject.  
   *Alt rejected:* collab prefers any row DOM `/@…` when present — a hidden thumbnail handle would then stand in for the full co-author list.

2. **Add a search `videoRenderer` collab helper; do not reuse the lockup finder**  
   Add `videoRendererCollabAuthorsFromYtInitialData(videoId, data)` that finds `videoRenderer` by `videoId`, walks that object for collab dialog `listItems`, and reuses `authorsFromDialogListItems`. Search scrape uses `parseYtInitialDataScript` + that helper. Do not call `lockupCollabAuthorsFromYtInitialData` on search JSON. Never use `UC…` as alias.

3. **Widen subtitle handle parsing for Unicode**  
   `authorsFromDialogListItems` already falls back to `aliasFromText(subtitle)`. Extend `aliasFromText` so a real handle may contain Unicode letters, not only ASCII `[\w.-]`. Keep stripping YouTube bidi marks. This is required for “all co-authors” on the live search dump.

4. **Empty authors is success only on collab search rows when id/title exist**  
   After the collab `ytInitialData` path, if authors are still `[]`, return `{ videoId, videoTitle, authors: [] }`. `injectSearchVideos` already mounts ratings on scrape success, so a successful empty-authors scrape mounts `.rating-root` and does not call `injectFailureAlert`. Missing id/title still fail. Single-author misses still alert `missing-author` on the thumbnail.

5. **Fixture + tests, TDD**  
   Add `tests/content-scripts/_fixtures/search/multi-author.html`: live-shaped collab search row (`ytd-video-renderer`, `a#video-title` `/watch?v=`, `ytd-thumbnail`, avatar stack, plain-text co-authors, no row `/@`) plus minimal script `ytInitialData` with that `videoRenderer.videoId` and dialog `listItems` (≥2 handle aliases, including one non-ASCII handle). Add one search scrape test (collab aliases from JSON) and one search inject test (`.rating-root` mounts). Keep the happy-path search fixture DOM-only. Update `loadFixture` comments so the search multi-author fixture may carry script JSON. Do not add extra search fixtures for missing JSON, hidden thumbnail `/@`, or single-author `/@` miss.

6. **Commit slices**  
   See tasks.md `##` sections (fixtures + failing tests, then scrape/inject green).

## Risks / Trade-offs

- **[Risk] Search results loaded after first paint, or after SPA search, are missing from script `ytInitialData`** → Mitigation: collab author-less mount when JSON misses.
- **[Risk] YouTube changes `videoRenderer` dialog JSON** → Mitigation: keep dialog walking in `ytInitialData.util`; fixture + unit tests.
- **[Risk] `dialogListItemsFrom` returns the first dialog under a `videoRenderer`** → Mitigation: live search collab dialogs are the byline `showDialogCommand` lists; fixture pins that shape.
- **[Trade-off] Author-less collab search mounts show video stars without author averages** → Accepted; averages still show when aliases were scraped.
- **[Risk] A collab row without `yt-avatar-stack-view-model` would still fail as single-author** → Mitigation: live search collab chrome in the dump uses the avatar stack.

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change.
