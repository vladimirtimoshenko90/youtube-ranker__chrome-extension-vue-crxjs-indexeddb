# Tasks

Each `##` section below is a separate git commit.

## 1. Author filter in the overview list

- [x] 1.1 Add `filterQuery` state and a `filteredAuthors` computed to `OverviewPage.vue` (trimmed, lowercased substring match over each author's `name` and `alias`), and replace the `aria-hidden` toolbar placeholder with the labelled filter input keeping the toolbar's existing styles; verify with new `tests/pages/overview.test.ts` cases that typing narrows the list live, matching is case-insensitive, and a handle-only query still matches by alias
- [x] 1.2 Derive `selectedAuthor` from `filteredAuthors` (find by `selectedAlias`, fall back to the first match, else `null`) and simplify the `onAuthorUpdated` delete path to rely on that fallback; verify with new overview page tests that a still-matching selection keeps the video pane, a filtered-out selection selects the first match, deleting the selected author while filtered selects the first remaining match, and no matches renders no author detail
- [x] 1.3 Show `X of N authors` in the overview header while a filter is active and the plain `N authors` total otherwise; verify with an overview page test that the header count follows the filter and returns to the total when cleared
- [x] 1.4 Add the no-match footer state to `AuthorList.vue` (message including the active query plus a clear-filter action that emits `clear`), wired in `OverviewPage.vue` to reset `filterQuery`; verify with an `AuthorList` test for the no-match block and `clear` emit, and an overview page test that a no-match filter shows this state instead of `NoReviewsYet`

## 2. Incremental author reveal via Load more

- [x] 2.1 Add a `PAGE_SIZE = 20` constant and `revealedCount` state with a `shownAuthors` slice computed in `OverviewPage.vue`, passing the slice to `AuthorList.vue`; verify with new overview page tests that opening with 45 stubbed authors lists only the newest 20 and opening with 7 lists all of them
- [x] 2.2 Add the load-more control to `AuthorList.vue`'s footer (emits `load-more`, label reads `Load more — <shown> of <matched>`, not rendered when every matching author is shown), incrementing `revealedCount` by `PAGE_SIZE` in `OverviewPage.vue` and passing `matchedCount` down; verify with `AuthorList` and overview page tests that activating it appends the next 20 newest-first with correct label counts and that it disappears once all are shown
- [x] 2.3 Reset `revealedCount` to `PAGE_SIZE` whenever `filterQuery` changes; verify with an overview page test that revealing 40 of 45 and then typing a filter matching 30 authors shows only the first 20 of those matches, and that the full suite stays green via `npm test`
