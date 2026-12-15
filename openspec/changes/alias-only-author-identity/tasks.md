# Tasks

Each numbered section below is one **commit boundary** (land that section’s feature work together). Checkboxes are feature work only.

## 1. Commit boundary: storage + client/SW API

- [ ] 1.1 Update `AuthorReview` / `VideoReview` / `AuthorInput` to `alias` PK + `authorAliases` (drop UC `id`, denorm `alias`, `authorIds`); bump `DB_CONFIG` version and keyPath/indexes with **no** IndexedDB upgrade/migration handler (manual wipe only); verify those modules typecheck
- [ ] 1.2 Retarget `AuthorReviewsStorage` (upsert, get, delete, averages, videos-by-author) to alias keys; verify storage-facing tests are green or updated
- [ ] 1.3 Retarget `serviceWorkerClient`, SW storage/other handlers, author cache, and broadcasts from `authorId` to alias; verify types compile and handlers still respond

## 2. Commit boundary: scrape + inject (alias-only DOM)

- [ ] 2.1 Change shared scrape helpers so author success requires `/@…` alias + name (UC ignored for identity); leave `ytInitialData.util.ts` in tree unused by surfaces; verify via scrape tests
- [ ] 2.2 Update per-surface scrapes to alias-only authors and remove `ytInitialData` author fallbacks; verify each surface scrape test passes
- [ ] 2.3 Update inject UI to key/load authors by alias; verify inject tests mount `.rating-root` on happy paths

## 3. Commit boundary: fixtures + tests

- [ ] 3.1 Rewrite all surface happy-path fixtures to DOM `/@…` authors; strip author identity from `ytInitialData` blobs; replace UC-only search/sidebar/channel shapes; update `assertHappyPathScrape` to assert aliases not `UC…`; verify happy-path scrape + inject tests pass
- [ ] 3.2 Remove `nav-after-home` fixture and its soft-nav scrape/inject tests (UC-recovery case obsolete under alias-only); verify watch-main suite still green on happy-path (+ multi-author if kept)
- [ ] 3.3 Rewrite `multi-author` fixture/tests to DOM `/@` co-authors (from real snapshot shape) or drop the case and note the gap; verify no remaining tests require `ytInitialData` or UC for author identity; `npm test` green

## 4. Commit boundary: overview by alias

- [ ] 4.1 Switch overview / author-overview navigation and query param from `authorId` to `alias`; update `AuthorCard` / not-found as needed; verify UI opens author overview with `?alias=`
