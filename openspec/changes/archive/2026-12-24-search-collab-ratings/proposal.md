# Proposal

## Why

**YRC-64** (under **YRC-41** stabilize surface injection): On YouTube search results, a collab (multi-author) video row shows stacked avatars and a plain-text co-author label with no per-author `/@…` link. Search scrape then returns `missing-author`, so inject mounts the failure alert instead of the readonly video rating widget. Nearby single-author search rows still show ratings. Co-author handle aliases are present in script `ytInitialData` `videoRenderer` collab dialogs; when those aliases cannot be read, the video rating should still appear.

## What Changes

- On **global `/results` search only**, classify each `ytd-video-renderer` row as single- vs multi-author from row chrome. Single-author rows keep the current DOM `/@…` author rule and still fail with `missing-author` when that link is absent. Collab rows take every co-author alias from script `ytInitialData` `videoRenderer` collab dialog list items for that video id.
- Collab dialog aliases MUST include Unicode handles (live search dialogs can list non-ASCII `@` handles). Aliases MUST NOT be invented from display names or `UC…` ids. Collab search scrape MUST NOT use the hidden row `#channel-thumbnail` `/@…` link as the author list.
- When a **collab** search row has a video id and title but authors still cannot be resolved, scrape succeeds with `authors: []` and inject mounts the readonly video rating widget. Author-average rows stay hidden. Search remains non-editable; storage still rejects author-less saves.
- Add a search multi-author fixture plus one scrape and one inject unit test covering collab chrome (no DOM `/@`) and `ytInitialData` co-author aliases. Happy-path search tests stay green and still require a DOM `/@` author.
- Update `multi-author-ratings` and `surface-injection` so search may use classify-then-route author sources on collab rows and author-less mount on those rows as specified above.

## Out of Scope

- Channel-search (`/@…/search` or `/channel/UC…/search`), home, watch-main, watch-sidebar, or channel lockup behavior changes
- Single-author search rows filling authors from `ytInitialData` after a DOM miss
- Using a hidden `#channel-thumbnail` `/@…` href as search author identity
- Making search inject editable or allowing author-less saves
- Inventing aliases from display names or `UC…` ids
- Storage / overview / SW API changes

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Search classifies collab vs single row chrome; collab search scrape may take co-author aliases from `ytInitialData` `videoRenderer` dialogs; collab search may mount readonly without authors when aliases cannot be resolved. Single-author search rows still require a DOM `/@…` alias to mount.
- `surface-injection`: Search author sources become classify-then-route (single-author DOM `/@`; collab `videoRenderer` `ytInitialData`); add a search multi-author fixture expectation; collab search author-less mount after successful id/title when authors cannot be resolved. Watch-sidebar stays author-less and JSON-free.

## Impact

- **Primary layer:** `content-scripts` (search scrape/inject; extend shared `ytInitialData` helpers for search `videoRenderer` collab dialogs; Unicode handle parsing; fixtures + scrape/inject tests under `tests/content-scripts/search/`).
- **Specs:** delta updates to `multi-author-ratings` and `surface-injection`.
- No service-worker, pages, or IndexedDB schema changes.
