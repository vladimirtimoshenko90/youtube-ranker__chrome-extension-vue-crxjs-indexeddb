# Tasks

**YRC-55** — overview becomes a full-tab two-pane catalog.

Apply in order. Each `##` section is a commit boundary. Each group lands the tests its own work needs.

## Commit 1 — Page test harness

- [x] 1.1 Widen `vitest.config.ts` `test.include` to also match `tests/pages/**/*.{test,spec}.ts` and verify `npm test` still runs the existing content-script suite
- [x] 1.2 Add a page chrome stub (reuse or extend `tests/content-scripts/_stubs/chrome.stub.ts`) that can return configured `listAuthors`, `getAuthor`, and `getVideosByAuthor` payloads, including skip-only authors, and verify a tiny stub self-check or the first page test can call those actions

## Commit 2 — Shared shell, stub avatar, video rows

- [x] 2.1 Add `AuthorAvatar` that renders a fixed-size stub with the author-name initial (fallback `?`) and verify a `tests/pages` mount shows that stub for a named author
- [x] 2.2 Update shared page styles so `.page` is full-tab with modest padding, low-contrast catalog colors, and no default full YouTube URL line; restyle `VideoReviewRow` / `VideoReviewsTable` to the same quiet table language and verify the existing row still shows title, rating or skip, comment, date, and delete
- [x] 2.3 Restyle `LoadingState`, `NoReviewsYet`, and `AuthorNotFound` to the full-tab quiet empty/loading look and verify those components still render their current messages

## Commit 3 — Author detail surface

- [x] 3.1 Add `AuthorDetail` with stub avatar, name linking to `https://www.youtube.com/@{alias}`, `videoCount`, average stars only when `averageRating` is numeric, delete-author confirm using the existing copy, `getVideosByAuthor` load, restyled video rows, and `author-updated` after delete; verify a page test mounts it for a stored author and shows that author’s videos
- [x] 3.2 Add an author-overview page test that mounts author-overview for a stored alias and verifies stub, name, count, and videos; add a missing-alias case that verifies the not-found state
- [x] 3.3 Point `AuthorOverviewPage` at `AuthorDetail` instead of `AuthorCard` and verify the author-overview page tests pass

## Commit 4 — Overview two-pane catalog

- [x] 4.1 Add `AuthorListItem` and `AuthorList` showing stub, name, `videoCount`, and stars only when average is present; selecting a row emits that alias; verify a page test lists two authors newest `lastUpdated` first and hides stars for a skip-only author
- [x] 4.2 Rework `OverviewPage` into a full-tab header (title, author count, empty toolbar row) plus two-pane list/detail: select the first author on load, swap `AuthorDetail` on select, stack panes under ~800px, keep loading/empty states; after delete author select the next remaining author or show empty; verify overview page tests cover open-selects-newest, select-swaps-videos, skip-only list row, and empty list
- [x] 4.3 Remove unused `AuthorCard` and drop page imports of `ExpandToggle`; verify no remaining page references to `AuthorCard` and `npm test` stays green

## Commit 5 — Suite

- [x] 5.1 Run `npm test` and verify content-script tests and the new page tests are green
- [x] 5.2 Run `npx prettier --write` on edited `src/` and `tests/` paths and verify `npm run format:check` is clean for those paths
