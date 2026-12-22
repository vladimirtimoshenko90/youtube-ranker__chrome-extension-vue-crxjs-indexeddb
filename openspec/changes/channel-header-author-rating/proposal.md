# Proposal

## Why

**YRC-62** (top-level Task under **YRC-11** phase-2; not a child of **YRC-49** extra VideoRating injections): On a channel page the visitor is already looking at one author, yet each video rating widget still loads and can show that same channel author’s average. Repeating the channel rating on every card is redundant, and a page with many videos currently looks up the same author once per widget. The channel header already identifies the author, so the average belongs there once. This is a new channel-header rating display, separate from adding video ratings on more pages.

## What Changes

- Add a channel-page header injection that reads the page author’s handle from live `#page-header` chrome, loads that author’s stored review once, shows a small overview-link icon when `videoCount` is greater than 0, and shows the numeric average only when a numeric `averageRating` exists.
- Show that header rating on every channel tab whose page header is present. Reuse the existing content-script interval: inject when the header widget is missing, skip when it is already mounted, and replace a stale widget if the mounted alias no longer matches the current header author.
- Keep channel video-card and featured-video widgets read-only and video-only. Those widgets MUST NOT load or display author ratings. Channel card author scrape stays in place, including header fallback and collab `ytInitialData`.
- If the header cannot yield a usable `@handle`, skip silently and do not mount an inject-failure alert on the channel header.
- Update channel inject tests so cards no longer expect an author-average row, and add header inject fixture tests that cover mount, stored-average show, skip-only overview without stars, and missing-author hide. Scrape tests stay as they are.

### Out of scope

- Home, search, watch-main, and watch-sidebar author-average UI and author loading
- Removing or simplifying channel card / featured author scrape
- Showing co-author averages on collab cards on a channel page
- Making the header widget or any non-watch widget editable
- Channel search sub-page video-card ratings (YRC-20)
- Storage, IndexedDB, or new service-worker message actions
- Inventing a header alias from a display name, `UC…` id, or page path alone

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Channel pages gain a header author-rating injection location; channel card and featured video widgets stay video-only; header inject follows the existing missing-then-inject handler pattern and does not use the inject-failure alert.
- `multi-author-ratings`: Channel video widgets no longer display author averages; the channel header shows the page author’s overview link when `videoCount` is greater than 0, and shows the average only when a numeric average exists. Other surfaces keep per-video author-average rows.

## Impact

- **Primary layer:** `content-scripts` (new channel header handler, `main.ts` poll, channel video/featured inject config). Shared rating UI may gain a hide-authors switch; overview navigation reuses existing `openAuthorOverview`.
- **Tests / fixtures:** `tests/content-scripts/channel-videos/` inject tests; new header inject tests for mount and stored-average show/hide; reuse the live-header `no-card-author` fixture chrome. Channel scrape tests unchanged.
- **Specs:** delta updates to `surface-injection` and `multi-author-ratings`.
- No service-worker, pages, or IndexedDB schema changes.
