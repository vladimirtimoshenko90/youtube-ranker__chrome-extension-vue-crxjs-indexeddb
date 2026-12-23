# Proposal

## Why

**YRC-63** (under **YRC-41** stabilize surface injection): On the YouTube home feed, a collab (multi-author) video card shows stacked avatars and plain-text co-author names with no per-author `/@…` link. Home scrape then returns `missing-author`, so inject mounts the failure alert instead of the readonly video rating widget. Nearby single-author home cards still show ratings. Co-author handle aliases are sometimes present in script `ytInitialData` lockup collab dialogs, the same shape channel already uses; when those aliases cannot be read, the video rating should still appear.

## What Changes

- On **home only**, classify each lockup card as single- vs multi-author from card chrome. Single-author cards keep the current DOM `/@…` author rule and still fail with `missing-author` when that link is absent, so the poll can retry. Collab cards try a card DOM `/@…` alias first when one is present; otherwise they take co-author aliases from script `ytInitialData` lockup collab dialog list items for that video id.
- When a **collab** home card has a video id and title but authors still cannot be resolved, scrape succeeds with `authors: []` and inject mounts the readonly video rating widget. Author-average rows stay hidden. Home remains non-editable; storage still rejects author-less saves.
- Add home fixtures and scrape/inject unit tests covering collab chrome (no DOM `/@`), `ytInitialData` co-author aliases when present, author-less mount when JSON has no aliases for that card, collab DOM `/@` winning over JSON, and a single-author card without `/@` still failing `missing-author`. Happy-path home tests stay green and still require a DOM `/@` author. New home inject tests that assert `.author-rating` presence or absence use `flushAsyncRender`.
- Update `multi-author-ratings` and `surface-injection` so home may use classify-then-route author sources on collab cards and author-less mount on those cards as specified above.

### Out of scope

- Search, watch-main, watch-sidebar, or channel behavior changes
- Playlist/mix home cards that lack both a `/@…` link and collab avatar-stack chrome
- Single-author home cards filling authors from `ytInitialData` after a DOM miss
- Making home inject editable or allowing author-less saves
- Inventing aliases from display names, guide/sidebar handles, or `UC…` ids
- Storage / overview / SW API changes

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Home classifies collab vs single card chrome; collab home scrape may take co-author aliases from `ytInitialData`; collab home may mount readonly without authors when aliases cannot be resolved. Single-author home cards still require a DOM `/@…` alias to mount.
- `surface-injection`: Home author sources become classify-then-route for collab cards (DOM `/@` then lockup `ytInitialData`); add home multi-author, collab-with-`/@`, and single-author-missing-author fixture expectations; collab home author-less mount after successful id/title when authors cannot be resolved. Search stays DOM-only.

## Impact

- **Primary layer:** `content-scripts` (home scrape/inject; reuse shared `ytInitialData` lockup/dialog helpers; fixtures + scrape/inject tests under `tests/content-scripts/home/`).
- **Specs:** delta updates to `multi-author-ratings` and `surface-injection`.
- No service-worker, pages, or IndexedDB schema changes.
