# Proposal

## Why

YouTube watch history at `/feed/history` currently shows no ratings (**YRC-28**). The live page lists regular videos as horizontal `yt-lockup-view-model` cards whose title links carry `/watch?v=`, but the byline is plain text with no `/@…` author link, so existing home/search author-required scrape cannot mount widgets here. Users cannot see stored video ratings on history without opening each video.

## What Changes

- Detect the history page by pathname `/feed/history` (query strings ignored, including in-page history search).
- Add a history handler that scrapes each regular lockup for video id and title only, then mounts the existing read-only rating widget overlaid on the lockup thumbnail.
- Do not scrape author identity on this page. Authors stay empty. Video widgets stay video-only.
- Mount an inject-failure alert when a lockup cannot yield a video id or title. Do not alert for missing author.
- Cover only normal `/watch?v=` lockups. Skip Shorts shelves and Shorts rows.
- Add a truncated live-snapshot fixture plus one scrape test and one inject test. Keep other surfaces unchanged.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: History becomes a supported injection surface. Requirements change to cover path detection, id-and-title scrape with empty authors, thumbnail overlay inject, failure alerts, Shorts exclusion, and a live-shaped fixture.
- `multi-author-ratings`: History widgets mount without authors, stay video-only, and do not load author reviews.

## Out of Scope

- Shorts (`/shorts/…` rows, `ytd-reel-shelf-renderer`, `ytm-shorts-lockup-view-model`).
- Author scrape from DOM `/@…`, display names, `ytInitialData`, or Polymer `.data`.
- Author-average UI on history widgets.
- Playlists, mixes, and other not-yet-covered surfaces (playlist **YRC-30**).
- Changing home, search, watch, channel, or channel-search scrape/inject.
- Making non-watch widgets editable or allowing author-less saves.
- Storage, overview, or service-worker API changes.

## Impact

- **Primary layer:** content-scripts (`main.ts` path branch, new history scrape/inject handler, shared rating widget reuse).
- **Tests:** fixture under `tests/content-scripts/_fixtures/history/`, scrape/inject tests under `tests/content-scripts/history/`.
- **Specs:** delta updates to `surface-injection` and `multi-author-ratings`.
- No service-worker, pages, or IndexedDB schema changes.
