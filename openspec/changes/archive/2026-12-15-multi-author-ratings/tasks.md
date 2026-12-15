# Tasks

Implementation only. Each `## Commit N` is a **hard git commit boundary**: finish its checkboxes, commit via `/www-git-commit`, then start the next. Do not mix adjacent sections. Never use `(apply)` / `(partial)` in subjects.

Behavior detail (denorms, delete cascades, field names) lives in `design.md` / specs — follow those; do not re-derive in ad hoc ways.

**Remaining (9–12):** implement in order. Done commits 1–8 stay checked. Commit 11 replaces today’s unlink-on-delete-author storage with sole-owned-only (design §1d). Commit 12 adds fixture-backed watch-main multi-author scrape/inject unit tests (collab DOM; independent of 9–11 storage/SW work but listed last so apply order stays stable).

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

## Commit 8 — Readonly inject channel ids

**Boundary:** content-script scraping + `main.ts` surface gates. Watch-main scrape stays as-is unless a tiny shared helper is needed. One commit; separate tickets per surface that currently fails to show ratings.

**Suggested subject:** `YRC-12: content-scripts: scrape channel ids on readonly surfaces`

- [x] 8.1 **Home:** when card DOM only has `/@handle` or a plain name, read `UC…` / `browseId` from card/page data; keep `/@` as alias only; verify rating widgets inject on home cards when a channel id is available (still skip when none exists)
- [x] 8.2 **Search:** same channel-id scrape for `ytd-video-renderer` results; verify widgets inject on search results when a channel id is available
- [x] 8.3 **Watch-sidebar:** same for related/sidebar lockups (name-only DOM today); verify widgets inject on watch sidebar cards when a channel id is available
- [x] 8.4 **Channel:** same for channel tab lockups; also run the channel inject gate for `/channel/UC…` paths (not only `/@…`); verify widgets inject on channel videos when a channel id is available

---

## Commit 9 — Video review broadcasts

**Boundary:** SW notification types + broadcast helper + storage handlers; inject listeners on YouTube tabs that consume video changes. Author broadcasts stay as-is. Overview is not a broadcast consumer (load-on-open / local refresh after its own actions).

**Suggested subject:** `YRC-12: service-worker: broadcast video review changes`

- [x] 9.1 Add `VIDEO_REVIEW_CHANGED` (payload: video entity or null + `videoId`); fire on rate/skip, delete-video, and videos actually removed by delete-author; wire inject listeners for that video id on YouTube tabs only; verify another open YouTube tab updates when a video rating is saved or removed

---

## Commit 10 — Upsert dropped-author refresh

**Boundary:** `infrastructure/storage` only.

**Suggested subject:** `YRC-12: storage: refresh authors dropped from video upsert`

- [x] 10.1 On video upsert, load previous `authorIds`, then refresh or orphan-delete authors no longer listed; verify re-save that shrinks the author list updates `averageRating`/`videoCount` (or deletes the orphan)

---

## Commit 11 — Delete-author sole-owned only

**Boundary:** storage `deleteAuthor` + overview confirm copy (drop any unlink/rewrite path; SW only broadcasts deleted sole-owned videos + deleted author).

**Suggested subject:** `YRC-12: storage: delete-author removes sole-owned videos only`

- [x] 11.1 Change `deleteAuthor` to delete sole-owned videos only and leave shared/multi-author videos untouched (no unlink / no co-author recompute); update overview confirm copy to match; verify shared rows and co-author denorms stay unchanged while sole-owned videos and the AuthorReview are removed

---

## Commit 12 — Watch-main multi-author scrape/inject tests

**Boundary:** `tests/content-scripts/watch-main` (+ fixture under `_fixtures/watch-main`) only. No production scrape/inject changes unless a test reveals a real bug (then fix + keep tests green).

**Suggested subject:** `YRC-12: tests: cover watch-main multi-author scrape and inject`

- [x] 12.1 Add a watch-main collab fixture scenario (distinct from `happy-path` / `nav-after-home`) whose owner UI matches multi-author DOM/JSON — classic `ytd-channel-name` hidden or absent; co-authors via owner-renderer data and/or watch-shaped `ytInitialData` dialog `listItems` path (design §6)
- [x] 12.2 Extend `watch-main.scrape.test.ts` to load that scenario and assert scrape returns **2+** distinct `UC…` author ids (not only “≥1”); verify `npm test` covers this case
- [x] 12.3 Extend `watch-main.inject.test.ts` to load the same scenario and assert `.rating-root` mounts under the watch-main inject target; verify `npm test` stays green


---

## Agent notes

- Stop at each commit fence; commit before the next slice.
- Apply from Commit 9 onward; do not re-open 1–8 unless a regression forces it. Commit 12 may be applied out of order after 8 if preferred (no dependency on 9–11).
- Archive / spec sync is owner-handled, not part of these tasks.
