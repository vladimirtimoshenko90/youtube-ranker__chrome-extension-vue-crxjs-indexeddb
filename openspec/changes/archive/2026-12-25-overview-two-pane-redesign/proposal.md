# Proposal

## Why

**YRC-55** (subtask of **YRC-14** overview page updates): the all-authors overview opens as a full browser tab, but the UI is a narrow centered column of accordion cards. On a typical monitor that leaves large empty sides, repeats full YouTube URLs on every row, and looks unfinished for a ratings catalog. The same `AuthorCard` also drives author-overview, so a visual rewrite of overview alone would split two pages that are meant to stay one family.

## What Changes

- Redesign the overview page as a full-tab, low-contrast, two-pane catalog: author list on the left, the selected author’s videos on the right.
- On overview open with at least one author, select the first author in the existing newest-`lastUpdated` order so the right pane is filled.
- Keep current rating actions: channel name opens YouTube, average stars when `averageRating` is present, skip-only authors without fake stars, `videoCount` from the author record, delete author and delete review with the existing confirms, loading and empty states.
- Show a same-size stub avatar (channel initial) on every author in the list and on the author detail header. Real channel images stay a later scrape/storage change; this change only reserves the slot.
- Restyle author-overview with the same detail header, stub avatar, and video table so YouTube-opened author pages match overview.
- Replace the shared accordion `AuthorCard` with list and detail components. Keep and restyle the video table/row pieces.
- Leave a quiet header/toolbar area on overview for later search/filter (**YRC-57**) and JSON export/import (**YRC-56**). This change does not implement those features.
- On a narrow window, stack the author list above the video pane.

## Capabilities

### New Capabilities

- `overview-pages`: Full-tab overview and author-overview layout, two-pane author selection, stub avatars, and the shared author-detail video surface.

### Modified Capabilities

- (none)

## Impact

- **Primary layer:** `pages` (overview, author-overview, shared page components and styles).
- **Code:** `src/pages/overview/`, `src/pages/author-overview/`, `src/pages/__shared/`. `ExpandToggle` is used only by `AuthorCard` today and can leave the pages once the accordion is gone.
- **Unchanged:** IndexedDB shape, `serviceWorkerClient` / service-worker message actions, content-script injects, YouTube `openAuthorOverview` tabs keyed by `alias`.
- **Tests:** existing `tests/content-scripts/` stay as they are. `vitest.config.ts` currently includes only that tree; page tests would need that include widened if added.
- **Out of scope:** scraping or storing channel logos; JSON export/import; author/video search or filtration; 3–4 column author card grid; content-script or storage API work; new npm UI libraries.
