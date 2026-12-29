# Design

## Context

The overview page already loads the full author set in one `serviceWorkerClient.listAuthors()` call and sorts it client-side by `lastUpdated` (newest first) in `OverviewPage.vue`; `AuthorList.vue` (mounted only by OverviewPage) renders that entire array, and `AuthorListItem.vue` shows avatar stub, name, `videoCount`, and stars. The toolbar row in `OverviewPage.vue` is an empty `aria-hidden` placeholder reserved since the two-pane catalog change. Storage side: `authorReviews` is keyed by `alias` with an exact-match `name` index and no `lastUpdated` index; author records are tiny and the DB is local-only. See proposal.md — Why (YRC-57) for motivation.

## Goals / Non-Goals

**Goals:**

- Filter and incremental reveal implemented entirely in the pages layer as Vue state over the existing single in-memory author list.
- Extend the existing components (`OverviewPage.vue`, `AuthorList.vue`) and test patterns (`tests/pages/`, chrome stub, Rating mock) — no new abstractions.
- Keep every existing overview behavior intact when no filter is applied and the catalog is small (≤ 20 authors behave exactly as today).

**Non-Goals:**

- Storage-side paging, cursors, or a new SW message action (rejected — see decision 1).
- Infinite scroll, pagination controls, virtual scrolling.
- Showing handles in author rows; persisting the filter across page opens.
- Changes to the author-overview page, video pane, or avatar stubs.

## Decisions

1. **Client-side filter + slice, no storage changes.** The existing single `listAuthors()` load stays; filtering and paging are computed values in `OverviewPage.vue`. Rationale: author records are ~100 bytes in a local IndexedDB, so `getAllAuthors()` stays in the millisecond range even at thousands of authors — the real cost this change addresses is DOM row count, which the slice caps. Alternative: a paged `listAuthorsPage` SW action — rejected because it needs a new message action, a `lastUpdated` index (DB version bump), and substring matching does not map onto IDB indexes anyway. Storage shape, stores, indexes, and message actions are all untouched: **no IndexedDB migration risk in this change** (per project constraint, reinstall-free refresh is all an update needs).
2. **State in OverviewPage, footer in AuthorList.** `OverviewPage.vue` owns `filterQuery` and `revealedCount` refs; computed chain: `sortedAuthors` (existing) → `filteredAuthors` (match filter) → `shownAuthors` (slice of `revealedCount`). `AuthorList.vue` receives the shown slice plus a `matchedCount` prop and renders two new footer states: the load-more control (emits `load-more`) and the no-match block (emits `clear`). This keeps the existing parent-owns-state / child-emits split; AuthorList's only consumer is OverviewPage, so extending it is safe.
3. **Filter matching: case-insensitive substring over `name` and `alias`.** Query is trimmed and lowercased once per keystroke; each author matches when either lowercased field contains the query. Empty/whitespace query means no filtering. No debounce needed — the source array is in memory and the computed is cheap. Alternatives considered: name-only matching (rejected in exploration — handle-only queries would miss), fuzzy/regex matching (rejected — substring is predictable and trivially testable).
4. **Page size 20 as a named constant; `revealedCount`, not a page index.** `PAGE_SIZE = 20` exported near the page state; load more sets `revealedCount += PAGE_SIZE`; the slice naturally clamps to the match count. A `watch` on `filterQuery` resets `revealedCount = PAGE_SIZE`. A count beats a page index here because there are no page controls to jump with — only append.
5. **Selection derives from the filtered list.** `selectedAuthor` becomes `filteredAuthors.find(a => a.alias === selectedAlias) ?? filteredAuthors[0] ?? null`. That single expression gives all four spec behaviors for free: still-matching selection keeps the pane; a miss falls back to the first match; deleting the selected author while filtered falls back the same way; zero matches yields `null` so `AuthorDetail` is not rendered. The existing `onAuthorUpdated` delete path simplifies accordingly (remove from `authors`; no manual reselect needed). Clicking an author still just sets `selectedAlias`.
6. **Toolbar and counts.** The `aria-hidden` toolbar placeholder is replaced by the filter `<input>` (labelled with aria-label/placeholder, matching the page's existing aria care), keeping the toolbar's border/sizing styles. Header count shows `X of N authors` while a filter is active, plain `N authors` otherwise. The load-more label reads `Load more — <shown> of <matched>`, and the button is not rendered when `shown >= matched`.
7. **No-match is a list-pane state.** When a filter is active but `filteredAuthors` is empty, `AuthorList`'s footer shows `No authors match "<query>"` with a clear-filter action. The page-level `NoReviewsYet` stays reserved for a genuinely empty author store; because it is keyed on the unfiltered list being empty, the two states cannot both appear.

## Risks / Trade-offs

- [Client-side approach means the initial `getAll` grows with the catalog] → Accepted: personal local-only DB, tiny records; revisit storage paging only if catalogs reach tens of thousands of authors.
- [Alias-only matches look arbitrary because rows never show the handle] → Accepted per exploration decision (name+alias matching was chosen over name-only); row design stays out of scope.
- [Extending the shared `AuthorList.vue` could break other mounts] → Verified its only consumer is `OverviewPage.vue`; new props/events are optional so the surface stays backward compatible.
- [Filter typing re-sorts/re-slices on every keystroke] → Cheap in-memory computed; no debounce by design.

## Migration Plan

None. No storage, schema, service-worker, or message-protocol changes; rollback is reverting the two page components and their tests.
