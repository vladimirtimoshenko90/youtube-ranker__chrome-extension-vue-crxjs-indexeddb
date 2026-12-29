# Proposal

## Why

YRC-57 asks for UX enhancements on the overview author catalog: there is no way to find a specific channel among stored authors, and the list renders every author at once — a wall of rows that grows with every rated video. The ticket leaves the reveal mechanism open (scroll / "load more" / pagination); this change settles it on the simplest option and adds the missing filtration.

## What Changes

- Add a text filter input to the overview toolbar (the empty slot reserved since the two-pane catalog landed). The filter matches case-insensitive substrings against each author's display name **and** handle alias, narrowing the list live as the user types.
- Show only the first 20 authors of the current (filtered) newest-`lastUpdated` order instead of all authors. A "Load more" control appends the next 20 each time it is used, labeled with shown-of-matched counts (e.g. `Load more — 20 of 230`), and hides once every matching author is shown. A filter change resets back to the first 20. No pagination controls, no infinite scroll.
- While a filter is active, the overview header author count reflects the matched subset (e.g. `12 of 230 authors`).
- Keep the current selection when the selected author still matches the filter; when they no longer match, select the first visible match.
- Show an inline "no authors match" state inside the list pane (with a clear-filter affordance), distinct from the page-level empty state for a database with no authors.
- No storage, service-worker, schema, or message-action changes: filtering and paging happen entirely in the overview page from the existing single `listAuthors()` load.

## Capabilities

### New Capabilities

<!-- None: both behaviors extend the existing overview-pages capability. -->

### Modified Capabilities

- `overview-pages`: adds two requirements — author-list filtration by name or handle, and incremental author reveal via "Load more" — and amends "Overview lists authors with stub avatars" so its row rules describe the revealed subset rather than every stored author.

## Impact

- Primary layer: **pages**.
- `src/pages/overview/OverviewPage.vue` — filter input in the reserved toolbar slot, filter/page state, filtered + shown computed lists, selection fallback, header count.
- `src/pages/__shared/AuthorList.vue` — footer area for the load-more control and the no-match state.
- Tests: extend `tests/pages/overview.test.ts` and `tests/pages/author-list.test.ts`; the existing `tests/pages/_stubs/chrome.stub.ts` already serves static author arrays large enough to cover paging.
- Out of scope: author-overview page, the video pane (rows, ordering, delete), showing handles in list rows, storage/IndexedDB shape or indexes, service worker and `serviceWorkerClient`, stub avatar images, infinite scroll and pagination.
