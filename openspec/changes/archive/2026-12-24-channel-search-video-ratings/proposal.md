# Proposal

## Why

Channel in-page search currently shows no video ratings (**YRC-20**). The page uses search-style `ytd-video-renderer` rows, while existing channel video injection looks for lockup cards. Users cannot see stored video ratings on this tab without opening each video. The channel header author rating already works and is enough for author display.

## What Changes

- Detect channel search pages by pathname:
  - `/@handle/search` (exactly 2 path segments; first starts with `@`; second is `search`)
  - `/channel/UC…/search` (exactly 3 path segments; first is `channel`; second is a `UC…` id; third is `search`)
- Add a channel-search handler that scrapes each result row for video id and title only, then mounts the existing read-only rating widget overlaid on the thumbnail.
- Do not scrape author identity on this page. Video widgets stay video-only; the author rating stays in the existing channel header.
- Mount an inject-failure alert when a row cannot yield a video id or title. Do not alert for missing author.
- Add a truncated live-snapshot fixture plus one scrape test and one inject test on the `/@handle/search` happy path. Keep global `/results` search and channel lockup scrape unchanged.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Channel search becomes a supported injection surface. Requirements change to cover path detection, id-and-title scrape with empty authors, thumbnail overlay inject, failure alerts, and a live-shaped fixture.
- `multi-author-ratings`: Channel-search widgets mount without authors, stay video-only, and do not load author reviews. Global search still requires a scrapable author.

## Out of Scope

- Changing channel header injection.
- Changing global `/results` search scrape, inject, or author rules.
- Changing channel lockup-card or featured-video scrape.
- Author-average UI on channel-search video widgets.
- Other channel URL shapes (`/c/…`, `/user/…`).
- History, playlists, storage, or service-worker APIs.
- Making non-watch widgets editable.

## Impact

- **Primary layer:** content-scripts (`main.ts` path branch, new channel-search scrape/inject handler, shared rating widget reuse).
- **Tests / fixtures:** `tests/content-scripts/channel-search/`, fixture under `tests/content-scripts/_fixtures/channel-search/`, `loadFixture` surface entry.
- No API, dependency, or IndexedDB changes.
