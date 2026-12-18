# Design

## Context

See proposal.md — Why (**YRC-48**). Today `scrapeChannelCard` always requires `authorFromDom` on the first `.ytContentMetadataViewModelMetadataRow`; collab cards have no `/@…` link, so inject mounts `missing-author`. Watch-main already classifies single vs multi and reads collab aliases from `ytInitialData` dialog `listItems` via `ytInitialData.util.ts`. Channel is already `readOnly: true` in `inject.channel.ts`. Live dumps show collab lockups often embed the same `showDialogCommand` → `listItems` shape keyed by lockup `contentId`, while some DOM cards are absent from the script blob entirely.

## Goals / Non-Goals

**Goals:**

- Channel classify-then-route: single → DOM `/@…`; multi → `ytInitialData` lockup collab dialog aliases.
- Author-less successful scrape + readonly mount when id/title exist but authors cannot be resolved.
- Honest channel multi-author fixture + scrape/inject tests (including author-less mount coverage).

**Non-Goals:**

- Home/search/watch-main/watch-sidebar behavior changes.
- Editable channel inject or author-less saves.
- Using channel header meta or display-name inventing as the multi success path.

## Decisions

1. **Classify on card chrome, then choose one author source**  
   Treat a channel lockup as multi-author when it shows collab chrome — primary signal: `yt-avatar-stack-view-model` under the card (plain-text multi-name metadata without `/@` is corroboration). Single → `authorFromDom` only (ignore JSON). Multi → lockup `ytInitialData` dialog authors only (no DOM `/@` scrape on that path).  
   *Alt rejected:* “try DOM, fall back to JSON on empty” — multi must not depend on a DOM miss.

2. **Extend shared JSON helpers for lockup dialogs; keep watch-main path intact**  
   Reuse `parseYtInitialDataScript` and the existing dialog `listItems` → `aliasFromPath(canonicalBaseUrl) ?? aliasFromText(subtitle)` logic. Add a lockup-by-`contentId` reader that prefers collab dialog `listItems` under that lockup’s metadata (not only metadata `canonicalBaseUrl`, which is empty on collabs). Do not change watch-main owner routing. Never use `UC…` as alias.

3. **Empty authors is success on channel when id/title exist**  
   After the classified author path, if authors are still `[]`, return `{ videoId, videoTitle, authors: [] }` instead of `{ reason: 'missing-author' }`. `injectChannelVideos` then mounts ratings via existing `injectRatings(..., true, scrape)` and does not call `injectFailureAlert` for missing authors. Missing id/title still fail and may alert as today.

4. **Fixture + tests**  
   Add `tests/content-scripts/_fixtures/channel/multi-author.html`: collab lockup DOM (no `/@` author anchors, avatar stack), inject target, title/`v=`, and a minimal script `ytInitialData` with that `contentId` lockup’s dialog `listItems` (≥2 handle aliases). Extend channel scrape/inject tests for multi-author success. Add a focused case (second fixture or parameterized fixture) where multi chrome is present but JSON lacks aliases → scrape `authors: []` and inject still mounts `.rating-root` without failure alert. Update `loadFixture` comments if needed so channel multi-author is allowed to carry script JSON like watch-main.

5. **Commit slices**  
   See tasks.md `##` sections (fixture → scrape/helpers → inject/tests green).

## Risks / Trade-offs

- **[Risk] Browse-shaped channel `/videos` pages omit lockup dialogs or continuation-loaded cards** → Mitigation: author-less mount when JSON misses; fixture locks the dialog shape we do support.
- **[Risk] YouTube changes lockup dialog JSON** → Mitigation: isolate parsing next to existing `ytInitialData.util` helpers; fixture + unit tests.
- **[Trade-off] Author-less channel mounts show video stars without author averages** → Accepted; averages remain on surfaces that scrape aliases (and overview).
- **[Risk] `querySelectorAll('yt-lockup-view-model')` on channel URLs can include non-grid lockups** → Pre-existing; out of scope unless it blocks this fix.

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change. (Whether every live channel-grid collab always embeds dialog JSON is accepted as “best effort + author-less fallback.”)
