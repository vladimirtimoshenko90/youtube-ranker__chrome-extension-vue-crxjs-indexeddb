# Proposal

## Why

**YRC-71**: YouTube video pages opened through `/live/<video-id>` URLs show neither the editable watch-main rating widget nor an injection-failure alert, while equivalent `/watch?v=<video-id>` pages work. The content-script router never invokes watch-main for the live URL shape, and the scraper currently knows only the `v` query parameter.

## What Changes

- Recognize `/live/<video-id>` pages as watch-main injection locations, ignoring query strings.
- Read the current video ID from the live pathname while preserving the existing `v=` behavior for `/watch` pages.
- Reuse the existing watch-main scrape/inject handler and editable rating widget.
- Add watch-main scrape and injection fixture coverage using the existing happy-path DOM at a live-page URL.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `surface-injection`: watch-main supports YouTube live-page URLs and obtains their video IDs from the pathname.

## Impact

Primary layer: **content-scripts**. Changes are limited to the surface router, watch-main URL/video-ID scraping, and matching watch-main tests. No storage schema, service-worker API, dependency, or author-scraping behavior changes.

Out of scope: watch-sidebar and watch-playlist routing on `/live` pages, support for other URL shapes, and changes to rating persistence or widget behavior.
