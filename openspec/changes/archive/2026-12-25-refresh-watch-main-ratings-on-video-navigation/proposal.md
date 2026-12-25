# Proposal

## Why

YRC-29 reports that the main watch-page ratings stay tied to the previous video after YouTube client-side navigation reuses the player structure. The current watch-main injection exits when a `.rating-root` already exists, leaving the mounted component's video and author inputs unchanged.

## What Changes

- Keep the existing watch-main interval scraping after a ratings root is mounted. On a successful scrape, inject if there is no widget; otherwise compare only the video ID. If the video ID differs, unmount the existing widget and mount a new one with the current scrape data; if the video ID is the same, leave the widget alone.
- If a watch-main scrape fails, remove the mounted ratings widget and show the existing inject-failure alert; a later successful scrape replaces the alert with ratings.
- A remount naturally reloads the video and author reviews from the current scrape data whenever the video ID changes.
- Add reused-player fixture coverage for URL-first metadata settling using the existing `loadFixture('watch-main')` happy-path fixture.
- Out of scope: watch-sidebar, watch-playlist, and all non-watch-main injection surfaces; storage schema and review-key changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `surface-injection`: Specify that an existing watch-main ratings widget is remounted when the video ID changes after client-side video navigation.

## Impact

- Primary layer: `content-scripts`.
- Affected code: watch-main injection and a small unmount handle on the shared `injectRatings()` mount path.
- Affected tests: `tests/content-scripts/watch-main/watch-main.inject.test.ts`, watch-main fixtures, and `tests/content-scripts/_stubs/chrome.stub.ts` as needed.
- No storage, service-worker API, or dependency changes are expected.
