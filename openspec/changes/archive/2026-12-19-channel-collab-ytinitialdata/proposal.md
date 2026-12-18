# Proposal

## Why

**YRC-48** (under **YRC-41** stabilize surface injection): On channel video grids, collab (multi-author) cards replace the single `/@…` author link with plain-text co-author names and an avatar stack. Channel scrape then returns `missing-author`, so inject mounts the failure alert instead of the readonly rating widget. Co-author handle aliases are often available in script `ytInitialData` on per-lockup collab dialogs (`showDialogCommand` → `listItems`), the same alias shape watch-main already uses.

## What Changes

- On **channel only**, classify each lockup card as single- vs multi-author from card chrome, then scrape authors from exactly one preferred source: **single →** DOM `/@…`; **multi →** script `ytInitialData` lockup collab dialog aliases for that video id (never UC… as identity).
- When id/title scrape succeeds but the chosen author path still yields zero authors, **mount the readonly channel rating widget with `authors: []`** instead of the inject-failure alert (channel remains non-editable; storage still rejects author-less saves).
- Add a channel **multi-author fixture** plus scrape/inject unit tests covering collab chrome (no DOM `/@`), `ytInitialData` co-author aliases when present, and author-less mount when JSON has no authors for that card.
- Update `multi-author-ratings` and `surface-injection` so channel may use classify-then-route author sources and author-less mount as specified above.

### Out of scope

- Home, search, watch-main, or watch-sidebar behavior changes
- Making channel inject editable or allowing author-less saves
- Reintroducing UC… as AuthorReview keys or VideoReview author links
- Scraping Polymer `.data`, inventing aliases from display names, or using channel-page header meta as the primary multi-author success path
- Storage / overview / SW API changes

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Channel classifies single vs multi card chrome, then uses DOM `/@` (single) or `ytInitialData` lockup collab dialog aliases (multi); when authors are still empty after a successful id/title scrape, channel may mount readonly without authors (failure alert MUST NOT be used for missing authors on channel in that case).
- `surface-injection`: Channel author sources become classify-then-route (DOM vs `ytInitialData`); add channel multi-author fixture expectations; channel author-less mount after successful id/title when authors cannot be resolved.

## Impact

- **Primary layer:** `content-scripts` (channel scrape/inject; shared `ytInitialData` lockup/dialog helpers as needed; fixtures + scrape/inject tests under `tests/content-scripts/channel/`).
- **Specs:** delta updates to `multi-author-ratings` and `surface-injection`.
- No service-worker, pages, or IndexedDB schema changes.
