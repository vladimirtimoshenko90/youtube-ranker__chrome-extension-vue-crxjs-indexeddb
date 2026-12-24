# Proposal

## Why

Playlist videos currently show no stored ratings (**YRC-30**). On a watch page the playlist panel sits in the top-right and uses `ytd-playlist-panel-video-renderer` rows, which watch-sidebar lockup inject does not cover. The standalone `/playlist` page lists the same videos as horizontal lockups and is not polled at all. Users cannot see ratings for playlist videos without opening each one.

## What Changes

- Add a `watch-playlist` handler on `/watch` that, when the playlist panel is rendered, scrapes each panel video row for video id and title only and mounts the existing read-only rating widget on the row thumbnail.
- Add a separate `playlist` handler on pathname `/playlist` that scrapes each main playlist video lockup for video id and title only and mounts the same read-only video widget on the lockup thumbnail.
- Do not scrape author identity on either surface. Widgets stay video-only. Watch-main remains the editable rating UI.
- Mount an inject-failure alert when a row cannot yield a video id or title. Do not alert for missing author.
- Skip recommended playlist collection cards on the `/playlist` page.
- Add two truncated live-snapshot fixtures, one per surface, plus one scrape test and one inject test per surface. Keep other surfaces unchanged.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Watch-playlist and playlist become supported injection surfaces. Requirements change to cover path detection, id-and-title scrape with empty authors, thumbnail overlay inject, failure alerts, playlist-page collection-card skip, and live-shaped fixtures.
- `multi-author-ratings`: Watch-playlist and playlist widgets mount without authors, stay video-only, and do not load author reviews.

## Out of Scope

- Author scrape from DOM `/@…`, playlist header publisher, `ytInitialData`, or Polymer `.data`.
- Author-average UI on playlist widgets.
- Mix-specific, Shorts-in-playlist, or collapsed-panel special cases.
- Changing watch-main, watch-sidebar, home, search, channel, or channel-search scrape/inject.
- Making non-watch widgets editable or allowing author-less saves.
- Storage, overview, or service-worker API changes.

## Impact

- **Primary layer:** content-scripts (`main.ts` path branches, new `watch-playlist` and `playlist` scrape/inject handlers, shared rating widget reuse).
- **Tests:** fixtures under `tests/content-scripts/_fixtures/watch-playlist/` and `tests/content-scripts/_fixtures/playlist/`, scrape/inject tests under `tests/content-scripts/watch-playlist/` and `tests/content-scripts/playlist/`.
- **Specs:** delta updates to `surface-injection` and `multi-author-ratings`.
- No service-worker, pages, or IndexedDB schema changes.
