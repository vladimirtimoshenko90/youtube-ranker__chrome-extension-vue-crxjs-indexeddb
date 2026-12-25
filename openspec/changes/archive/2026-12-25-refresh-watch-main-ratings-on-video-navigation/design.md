# Design

## Context

See `proposal.md` for the YRC-29 motivation and `specs/surface-injection/spec.md` for the behavior contract. The existing content-script interval invokes `injectWatchMain()` repeatedly. Today, a mounted `.rating-root` makes watch-main return early, and `injectRatings()` passes scrape data as initial Vue props. The ratings component loads video and author reviews through `serviceWorkerClient`; the watch-main widget also owns the editable video-review state.

## Goals / Non-Goals

**Goals:**

- Remount the watch-main ratings widget whenever a successful interval scrape returns a different `videoId` than the mounted widget.
- Replace a mounted watch-main widget with the existing failure alert when a later scrape fails.

**Non-Goals:**

- Change injection lifecycle on sidebar, playlist, or other surfaces.
- Change storage records, review identity, or service-worker APIs, or add a new navigation event system.

## Decisions

- **Use the existing interval and compare only the video ID.** `injectWatchMain()` scrapes on every poll, including when a root is mounted. Compare the scraped `videoId` with the mounted widget’s `videoId`. If it differs, unmount the existing widget and mount a new one with the current scrape data; if it is the same, leave the mounted widget alone.
- **Keep scraping rules independent of this update path.** Consume the existing `ScrapedVideoData` regardless of how many authors it contains; do not add single-author or collab-specific scrape checks as part of this change.
- **Remount rather than update in place.** Remounting keeps the implementation simple: `VideoRatingsInject.vue` stays unchanged, and watch-main reuses the existing `injectRatings()` mount path, which now returns a small unmount handle so the previous widget can be torn down cleanly before a new one is mounted.
- **Replace failed watch-main widgets with the failure alert.** If watch-main scraping fails while a ratings root is mounted, unmount the ratings app and mount the existing inject-failure alert for that target. A later successful scrape removes the alert and mounts ratings again. This ensures old video and author ratings are no longer displayed after a failed scrape; the content script does not read IndexedDB directly.
- **Let remounting reset local state.** Because a changed `videoId` replaces the widget, its review loads start from the new scrape data and the edit modal resets automatically.

## Risks / Trade-offs

- [Risk] The URL-derived video ID can change before title or author fields settle, briefly producing mixed data. → Keep scraping on every interval and remount only when the video ID changes; same-ID metadata changes leave the mounted widget alone.
- [Trade-off] Remounting resets the widget’s local state on every changed scrape, but it keeps the implementation small and avoids a custom reactive update path.

No storage migration or deployment migration is required.
