# Tasks

Implementation only. Each `## Commit N` is a **hard git commit boundary**: finish its checkboxes, commit via `/www-git-commit`, then start the next. Do not mix adjacent sections. Never use `(apply)` / `(partial)` in subjects.

Behavior detail (denorms, delete cascades, field names) lives in `design.md` / specs — follow those; do not re-derive in ad hoc ways.

---

## Commit 1 — Storage

**Boundary:** `infrastructure/storage` only.

**Suggested subject:** `YRC-12: storage: reshape VideoReview and AuthorReview into two stores`

- [x] 1.1 Schema cutover: reshape `VideoReview` / `AuthorReview` entities; replace `AuthorReviewsDb*` with `dbConfig` / `dbManager` / `rankerDb` (`authorReviews` + `videoReviews`, multiEntry on `authorIds`); update barrel exports; verify DB opens with both stores
- [x] 1.2 Storage API: reads + rate/skip/delete-video + collab-safe delete-author (protective upsert, recompute `averageRating`/`videoCount`, orphan-author cleanup on last video delete — per design); verify multi-author rate, delete-video, and delete-author fixtures

---

## Commit 2 — Service worker

**Boundary:** SW storage messages, cache, broadcasts only (keep existing filenames).

**Suggested subject:** `YRC-12: service-worker: wire multi-author storage handlers and broadcasts`

- [x] 2.1 Retire authorUrl-centric actions; wire handlers + cache + broadcasts to the new storage API (rate/skip/delete-video/delete-author/list/get); verify SW payloads round-trip

---

## Commit 3 — Client

**Boundary:** `serviceWorkerClient` + related event/notification typings only.

**Suggested subject:** `YRC-12: infrastructure: extend serviceWorkerClient for video-centric ratings`

- [x] 3.1 Update client methods and broadcast typings to the new SW contract; verify the client module typechecks

---

## Commit 4 — Overview UI

**Boundary:** `pages/overview`, `pages/author-overview`, `pages/__shared` only.

**Suggested subject:** `YRC-12: overview: list AuthorReviews with averages and linked VideoReviews`

- [x] 4.1 Adapt overview + author-overview + shared cards/tables to authors-first (`averageRating`, `videoCount`), videos by author sorted by `lastUpdated`, alias/channel links, delete-video + collab-safe delete-author confirm copy; verify list/expand/delete flows

---

## Commit 5 — Shared rating UI

**Boundary:** `VideoRatings` / `VideoRatingsInject` (+ closely related `infrastructure/components`) only.

**Suggested subject:** `YRC-12: shared-ui: show video rating and all co-author averages`

- [x] 5.1 Switch props/load/save/delete to video `id` + `authors[]`; show each author’s `averageRating` beside the video rating; verify 1- and 2+-author layouts

---

## Commit 6 — Watch-main

**Boundary:** watch-main content-script only.

**Suggested subject:** `YRC-12: watch: extract co-authors and restore editable collab rating`

- [x] 6.1 Scrape co-authors + wire `injectRatings` (remove collab early-return); verify editable widget and multi-author save (manual: watch-main; snapshots OK)

---

## Commit 7 — Other surfaces

**Boundary:** home / search / watch-sidebar / channel inject, plus minimal shared scraping helper extraction/alignment needed to support those surfaces. No OpenSpec archive here.

**Suggested subject:** `YRC-12: content-scripts: pass co-authors on readonly surfaces`

- [x] 7.1 Pass best-effort `{ id, name, alias? }` on remaining surfaces; for now do not inject when no author id is scrapable (door open later for author-less cards); verify readonly widgets when authors are present (manual: home, search, watch-sidebar, channel)

---

## Agent notes

- Stop at each commit fence; commit before the next slice.
- Intermediate builds may be incomplete until Commit 6+.
- Archive / spec sync is owner-handled, not part of these tasks.
