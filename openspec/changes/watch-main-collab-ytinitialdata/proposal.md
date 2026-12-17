# Proposal

## Why

Live YouTube collab watch pages hide classic `ytd-channel-name` and show a combined owner label as a `role="button"` with **no** per-author DOM `/@…` links. Watch-main scrape then returns no authors, so the editable rating widget never mounts — the most important surface for this extension. Unit tests stay green because the multi-author fixture invents `/@` anchors that real pages do not have. Co-author aliases **are** available in watch-shaped script `ytInitialData` (owner collab dialog `listItems`). This restores YRC-12’s collab watch-main intent after the alias-only DOM-only rule removed that fallback. No open YRC ticket drives this change.

## What Changes

- Rewrite the watch-main **multi-author fixture** to match real collab owner chrome (attributed button, hidden channel-name, no owner `/@` hrefs) so current scrape/inject tests fail for the right reason until scrape is fixed.
- On watch-main, **classify** the current video as single- vs multi-author from owner chrome, then scrape authors from exactly one source: **multi →** watch-shaped `ytInitialData` collab dialog `listItems`; **single →** owner DOM `/@…` only (alias from subtitle / handle text in JSON; never store UC… as identity).
- Keep watch-main **author-required inject**: if the chosen path yields zero authors, do **not** mount the rating widget (watch-sidebar remains the only author-less inject surface).
- Update `multi-author-ratings` and `surface-injection` requirements that currently forbid any `ytInitialData` author identity on watch-main.
- Re-wire existing dead helpers in `ytInitialData.util.ts` (or equivalent) so watch-main can use them; leave home/search/channel/sidebar on DOM `/@…` only.

### Out of scope

- Author-less inject or author-less saves on watch-main
- Reintroducing UC… as AuthorReview keys or VideoReview author links
- Using `ytInitialData` for author identity on home, search, channel, or watch-sidebar
- DOM `/@` author scrape on collab-shaped watch-main pages (multi path is JSON-only)
- Scraping authors from description text, schema.org-only partial lists as the collab success path, or Polymer `.data`
- Storage / overview / SW API changes
- Soft-nav SPA recovery beyond “if the chosen path yields no authors → no inject”

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Watch-main classifies single vs multi owner chrome, then uses DOM `/@` (single) or watch-shaped `ytInitialData` collab dialog aliases (multi); keep author-required mount; inventing DOM `/@` links in collab fixtures is invalid.
- `surface-injection`: Replace the blanket “watch-main must not use ytInitialData for authors” rule with classify-then-route sources; multi-author fixture must mirror live collab chrome.

## Impact

- **Primary layer:** `content-scripts` (watch-main scrape/inject; `ytInitialData.util` export/reuse; fixtures + scrape/inject tests under `tests/content-scripts/watch-main/`).
- **Specs:** delta updates to `multi-author-ratings` and `surface-injection`.
- No service-worker, pages, or IndexedDB schema changes.
